import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import dream from '../api/dream.mjs'

// Isolated mock: never send a billable request in the test suite.
process.env.DREAM_PRESENTER = 'test'
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_PUBLISHABLE_KEY = 'test'
delete process.env.DREAM_IMAGE_PROVIDER
delete process.env.GEMINI_API_KEY
delete process.env.GEMINI_TEXT_MODEL
delete process.env.GEMINI_IMAGE_MODEL
delete process.env.CLOUDFLARE_IMAGE_MODEL
process.env.CLOUDFLARE_ACCOUNT_ID = 'account'
process.env.CLOUDFLARE_API_TOKEN = 'token'

const words = ['vapur', 'sis']
const generation = { action: 'generate', words }
const fluxUrl = 'https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/black-forest-labs/flux-1-schnell'
const google = 'https://generativelanguage.googleapis.com/v1beta/models/'
const fallback = 'Photorealistic cinematic wide-angle dream scene at dawn over an Istanbul university campus by the Bosphorus, soft golden-blue atmospheric light, museum documentary photography, no text, no watermark, no collage, no purple or violet hues. Combine these dream motifs organically into one unified surreal scene: vapur, sis'
const translated = 'A ferry drifts through mist at dawn on the Bosphorus.'
const fluxImage = () => Response.json({ success: true, result: { image: 'YWJj' } })
const geminiPart = part => Response.json({ candidates: [{ content: { parts: [part] } }] })
const requests = []
const replies = []
let rpcReply = null

global.fetch = async (url, request) => {
  const body = JSON.parse(request.body)
  if (url === 'https://example.invalid/rest/v1/rpc/dream_room') {
    if (rpcReply) return rpcReply.shift()
    return Response.json(['read', 'close'].includes(body.action) ? words : true)
  }
  requests.push({ url, method: request.method, headers: request.headers, body })
  return replies.shift()
}

async function callDream(body, token = 'test') {
  const response = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.code = code; return this },
    json(payload) { this.body = payload; return this },
    end(data) { this.data = data; return this },
  }
  await dream(
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: 'Bearer ' + token } : {}),
      },
      body,
    },
    response
  )
  assert.equal(response.headers['Cache-Control'], 'no-store')
  return response
}

async function checkProvider(provider) {
  const open = await callDream({ action: 'open' })
  assert.equal(open.code, 200)
  const { room } = open.body
  assert.ok(room)
  const canGenerate = provider !== 'none'
  assert.deepEqual(open.body, { room, canGenerate, provider })
  for (const action of ['read', 'close']) {
    const response = await callDream({ action, room })
    assert.equal(response.code, 200)
    assert.deepEqual(response.body, { words, canGenerate, provider })
  }
}

async function checkImage(...responses) {
  replies.push(...responses)
  const result = await callDream(generation)
  assert.equal(result.code, 200)
  assert.equal(result.headers['Content-Type'], 'image/jpeg')
  assert.equal(result.data.toString(), 'abc')
  assert.equal(replies.length, 0)
  assert.equal(requests.length, responses.length)
}

function checkFlux(prompt) {
  assert.deepEqual(requests.shift(), {
    url: fluxUrl,
    method: 'POST',
    headers: { Authorization: 'Bearer token', 'Content-Type': 'application/json' },
    body: { prompt, steps: 4 },
  })
}

await checkProvider('cloudflare-flux')
assert.equal((await callDream(generation, 'guest')).code, 403)
for (const invalid of [[], ['iki kelime'], Array(101).fill('sis')]) {
  assert.equal((await callDream({ action: 'generate', words: invalid })).code, 400)
}
assert.equal(requests.length, 0)
await checkImage(fluxImage())
checkFlux(fallback)
for (const [reply, expected, errCode] of [
  [new Response(null, { status: 429 }), 429, null],
  [new Response(null, { status: 401 }), 502, 'cloudflare_auth'],
  [new Response(null, { status: 500 }), 502, 'cloudflare_error'],
  [Response.json({ success: false, result: { image: 'YWJj' } }), 422, null],
  [Response.json({ success: true, result: { image: '' } }), 422, null],
]) {
  replies.push(reply)
  const res = await callDream(generation)
  assert.equal(res.code, expected)
  if (errCode) assert.equal(res.body.code, errCode)
  checkFlux(fallback)
}

const statusOk = await callDream({ action: 'status' })
assert.equal(statusOk.code, 200)
assert.deepEqual(statusOk.body, { ok: true, canGenerate: true, provider: 'cloudflare-flux' })

rpcReply = [Response.json({ message: 'Access denied' }, { status: 400 })]
const rpcMismatch = await callDream({ action: 'open' })
assert.equal(rpcMismatch.code, 502)
assert.equal(rpcMismatch.body.code, 'supabase_secret_mismatch')
rpcReply = null

const liveRoom = randomUUID()
const phoneA = randomUUID()
const phoneB = randomUUID()
assert.deepEqual((await callDream({ action: 'submit', room: liveRoom, participant: phoneA, word: 'vapur' }, '')).body, { ok: true })
assert.deepEqual((await callDream({ action: 'submit', room: liveRoom, participant: phoneB, word: 'merdiven' }, '')).body, { ok: true })
assert.equal((await callDream({ action: 'submit', room: liveRoom, participant: phoneA, word: 'iki kelime' }, '')).code, 400)
rpcReply = [Response.json(false)]
assert.equal((await callDream({ action: 'submit', room: liveRoom, participant: phoneA, word: 'vapur' }, '')).code, 409)
rpcReply = null

process.env.GEMINI_API_KEY = 'dummy'
await checkProvider('cloudflare-flux')
for (const [reply, prompt] of [
  [geminiPart({ text: '  ' + translated + '\n' }), translated],
  [new Response(null, { status: 429 }), fallback],
  [geminiPart({ text: '  ' }), fallback],
]) {
  await checkImage(reply, fluxImage())
  const text = requests.shift()
  assert.equal(text.url, google + 'gemini-2.5-flash:generateContent')
  assert.equal(text.headers['x-goog-api-key'], 'dummy')
  assert.ok(text.body.contents[0].parts[0].text.includes('vapur, sis'))
  checkFlux(prompt)
}

process.env.DREAM_IMAGE_PROVIDER = ' Gemini '
await checkProvider('gemini')
delete process.env.CLOUDFLARE_ACCOUNT_ID
delete process.env.CLOUDFLARE_API_TOKEN
delete process.env.DREAM_IMAGE_PROVIDER
await checkProvider('gemini')
await checkImage(geminiPart({ inlineData: { mimeType: 'image/jpeg', data: 'YWJj' } }))
const image = requests.shift()
assert.equal(image.url, google + 'gemini-2.5-flash-image:generateContent')
assert.equal(image.headers['x-goog-api-key'], 'dummy')
assert.deepEqual(image.body.generationConfig.responseModalities, ['IMAGE'])
assert.equal(image.body.generationConfig.imageConfig.aspectRatio, '16:9')
assert.ok(image.body.contents[0].parts[0].text.includes('"sis"'))
replies.push(geminiPart({ text: 'no image' }))
assert.equal((await callDream(generation)).code, 422)
assert.equal(requests.shift().url, image.url)

delete process.env.GEMINI_API_KEY
await checkProvider('none')
const missing = await callDream(generation)
assert.equal(missing.code, 503)
assert.equal(missing.body.code, 'missing_provider_key')
assert.equal(requests.length, 0)
console.log('DREAM API UNIT CHECK OK')
