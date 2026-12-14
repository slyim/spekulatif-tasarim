import assert from 'node:assert/strict'
import quiz from '../api/quiz.mjs'

process.env.DREAM_PRESENTER = 'test-pin'
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_PUBLISHABLE_KEY = 'anon-key'

const rooms = new Map()

global.fetch = async (url, request) => {
  assert.ok(String(url).endsWith('/rest/v1/rpc/quiz_room'))
  const { action, room_code: code, payload } = JSON.parse(request.body)
  if (action === 'open') {
    rooms.set(code, {
      state: { phase: 'lobby', questionIdx: 0, counts: [0, 0, 0, 0], roster: [], leaderboard: [] },
      players: {},
      answers: {},
    })
    return Response.json({ ok: true, code })
  }
  const r = rooms.get(code)
  if (!r) return Response.json(null)
  if (action === 'join') {
    r.players[payload.clientId] = payload
    return Response.json({ ok: true, state: r.state })
  }
  if (action === 'answer') {
    r.answers[`${payload.questionIdx}:${payload.clientId}`] = payload
    return Response.json({ ok: true })
  }
  if (action === 'host_read') return Response.json(r)
  if (action === 'host_update') {
    r.state = payload
    return Response.json({ ok: true })
  }
  if (action === 'state') {
    return Response.json({ state: r.state, totalPlayers: Object.keys(r.players).length })
  }
  return Response.json({ ok: true })
}

async function callQuiz(body, token = '', method = 'POST') {
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this },
    json(data) { this.body = data; return this },
  }
  await quiz(
    {
      method,
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: 'Bearer ' + token } : {}),
      },
      body,
    },
    res
  )
  return res
}

assert.equal((await callQuiz({}, '', 'GET')).code, 405)
assert.equal((await callQuiz({ action: 'open', room: 'AB12' }, 'wrong')).code, 403)
assert.equal((await callQuiz({ action: 'open', room: 'BAD ROOM!' }, 'test-pin')).code, 400)

assert.equal((await callQuiz({ action: 'open', room: 'SPEC1' }, 'test-pin')).code, 200)
assert.equal((await callQuiz({ action: 'join', room: 'SPEC1', payload: { clientId: 'u1', name: 'Deniz' } })).code, 200)
assert.equal((await callQuiz({ action: 'answer', room: 'SPEC1', payload: { clientId: 'u1', questionIdx: 0, choice: 9 } })).code, 400)
assert.equal((await callQuiz({ action: 'answer', room: 'SPEC1', payload: { clientId: 'u1', questionIdx: 0, choice: 1, elapsedMs: 1200, name: 'Deniz' } })).code, 200)

const hostData = await callQuiz({ action: 'host_read', room: 'SPEC1' }, 'test-pin')
assert.equal(hostData.code, 200)
assert.ok(hostData.body.players.u1)
assert.equal(hostData.body.answers['0:u1'].choice, 1)

assert.equal((await callQuiz({ action: 'host_update', room: 'SPEC1', payload: { phase: 'question', questionIdx: 0 } }, 'test-pin')).code, 200)
const studentState = await callQuiz({ action: 'state', room: 'SPEC1' })
assert.equal(studentState.code, 200)
assert.equal(studentState.body.state.phase, 'question')
assert.equal(studentState.body.totalPlayers, 1)

delete process.env.SUPABASE_URL
assert.equal((await callQuiz({ action: 'state', room: 'SPEC1' })).code, 503)

process.env.SUPABASE_URL = 'https://example.invalid'
global.fetch = async () => Response.json({ code: 'PGRST202', message: 'Could not find public.quiz_room' }, { status: 404 })
const missingRpc = await callQuiz({ action: 'open', room: 'SPEC1' }, 'test-pin')
assert.equal(missingRpc.code, 502)
assert.equal(missingRpc.body.code, 'supabase_rpc_missing')

global.fetch = async () => Response.json({ message: 'Access denied' }, { status: 400 })
const badHash = await callQuiz({ action: 'open', room: 'SPEC1' }, 'test-pin')
assert.equal(badHash.code, 502)
assert.equal(badHash.body.code, 'supabase_secret_mismatch')

console.log('QUIZ API UNIT CHECK OK')
