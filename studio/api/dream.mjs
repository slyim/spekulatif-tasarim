import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'

const hash = value => createHash('sha256').update(value).digest()
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default async function dream(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = status => res.status(status).json({ ok: false })
  if (req.method !== 'POST') return fail(405)
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415)
  const pin = process.env.DREAM_PRESENTER?.trim()
  const endpoint = process.env.SUPABASE_URL?.trim()
  const apikey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!pin || !endpoint || !apikey) return fail(503)
  const { action, participant, word } = req.body ?? {}
  if (!['open', 'submit', 'read', 'close'].includes(action)) return fail(400)
  const room = action === 'open' ? randomUUID() : req.body.room
  if (typeof room !== 'string' || !uuid.test(room)) return fail(400)
  if (action === 'submit') {
    if (typeof participant !== 'string' || !uuid.test(participant) ||
        typeof word !== 'string' || !/^\p{L}[\p{L}\p{M}]{0,31}$/u.test(word)) return fail(400)
  } else if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + pin))) {
    return fail(403)
  }
  try {
    const response = await fetch(endpoint + '/rest/v1/rpc/dream_room', {
      method: 'POST', headers: { apikey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: hash('room:' + pin).toString('hex'), action, room,
        participant: action === 'submit' ? participant : null,
        word: action === 'submit' ? word : null,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return fail(502)
    const result = await response.json()
    if (!result) return fail(409)
    return res.status(200).json(Array.isArray(result) ? { words: result } : { room })
  } catch {
    return fail(502)
  }
}
