import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
const root = process.env.DREAM_URL
const pin = process.env.DREAM_PRESENTER
assert(root && pin)
const participant = randomUUID()
let room
async function call(action, status, auth = false, word = 'rüya', user = participant) {
  const r = await fetch(new URL('/api/dream', root), {
    method:'POST', headers:{ 'Content-Type':'application/json', ...(auth && {Authorization:'Bearer '+pin}) },
    body:JSON.stringify({action, room, word, participant:user}),
  })
  console.log(action, r.status)
  assert.equal(r.status, status)
  return r.json()
}
await call('open',403)
await call('generate',403)
room = (await call('open',200,true)).room
assert(room)
try {
  await call('read',403)
  await call('close',403)
  await call('submit',400,false,'iki kelime')
  await call('submit',200)
  await call('submit',409)
  await call('submit',200,false,'rüya',randomUUID())
  assert.deepEqual((await call('read',200,true)).words,['rüya','rüya'])
} finally {
  await call('close',200,true)
}
await call('submit',409,false,'deneme',randomUUID())
