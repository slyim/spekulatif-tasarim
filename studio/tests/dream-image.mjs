import assert from 'node:assert/strict'
import dream from '../api/dream.mjs'

// Isolated mock: never send a billable request in the test suite.
process.env.DREAM_PRESENTER = 'test'
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_PUBLISHABLE_KEY = 'test'
process.env.GEMINI_API_KEY = 'dummy'
let calls = 0
global.fetch = async (_, request) => {
  calls++
  assert.equal(request.headers['x-goog-api-key'], 'dummy')
  const body = JSON.parse(request.body)
  assert.equal(body.store, false)
  assert.ok(body.input[0].text.includes('["sis","sis"]'))
  return Response.json({ steps: [{ type: 'model_output', content: [{ type: 'image', data: 'YWJj' }] }] })
}
async function generate(words, key) {
  const response = {
    setHeader() {},
    status(code) { this.code = code; return this },
    json() {},
    end(data) { this.data = data },
  }
  await dream({ method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: { action: 'generate', words } }, response)
  return response
}
assert.equal((await generate(['sis'], 'guest')).code, 403)
assert.equal((await generate(['iki kelime'], 'test')).code, 400)
assert.equal((await generate(['sis','sis'], 'test')).data.toString(), 'abc')
delete process.env.GEMINI_API_KEY
assert.equal((await generate(['sis'], 'test')).code, 503)
assert.equal(calls, 1)
