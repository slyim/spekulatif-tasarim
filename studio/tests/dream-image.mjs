import assert from 'node:assert/strict'
import dream from '../api/dream.mjs'

// Isolated mock: never send a billable request in the test suite.
process.env.DREAM_PRESENTER = 'test'
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_PUBLISHABLE_KEY = 'test'
process.env.GEMINI_API_KEY = 'dummy'

let geminiCalls = 0
let mockEmptyImage = false

global.fetch = async (url, request) => {
  if (String(url).includes('/rest/v1/rpc/dream_room')) {
    const rpcBody = JSON.parse(request.body)
    if (rpcBody.action === 'open') return Response.json(true)
    if (rpcBody.action === 'read') return Response.json(['vapur', 'sis'])
    if (rpcBody.action === 'close') return Response.json(['vapur', 'sis'])
    return Response.json(true)
  }

  geminiCalls++
  assert.ok(String(url).includes('/v1beta/models/gemini-2.5-flash-image:generateContent'))
  assert.equal(request.headers['x-goog-api-key'], 'dummy')
  const body = JSON.parse(request.body)
  assert.deepEqual(body.generationConfig.responseModalities, ['IMAGE'])
  assert.equal(body.generationConfig.imageConfig.aspectRatio, '16:9')
  assert.ok(body.contents[0].parts[0].text.includes('"sis"'))
  if (mockEmptyImage) {
    return Response.json({ candidates: [{ content: { parts: [{ text: 'no image' }] } }] })
  }
  return Response.json({
    candidates: [
      { content: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: 'YWJj' } }] } },
    ],
  })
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
  return response
}

assert.equal((await callDream({ action: 'generate', words: ['sis'] }, 'guest')).code, 403)
assert.equal((await callDream({ action: 'generate', words: ['iki kelime'] }, 'test')).code, 400)

const genOk = await callDream({ action: 'generate', words: ['sis', 'sis'] }, 'test')
assert.equal(genOk.code, 200)
assert.equal(genOk.headers['Content-Type'], 'image/jpeg')
assert.equal(genOk.data.toString(), 'abc')

const openRes = await callDream({ action: 'open' }, 'test')
assert.equal(openRes.code, 200)
assert.equal(openRes.body.canGenerate, true)
assert.ok(openRes.body.room)

mockEmptyImage = true
assert.equal((await callDream({ action: 'generate', words: ['sis'] }, 'test')).code, 422)
mockEmptyImage = false

delete process.env.GEMINI_API_KEY
const openNoKey = await callDream({ action: 'open' }, 'test')
assert.equal(openNoKey.code, 200)
assert.equal(openNoKey.body.canGenerate, false)
assert.equal((await callDream({ action: 'generate', words: ['sis'] }, 'test')).code, 503)
assert.equal(geminiCalls, 2)
console.log('DREAM API UNIT CHECK OK')
