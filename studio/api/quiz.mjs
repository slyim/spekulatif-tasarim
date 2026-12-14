import { createHash, timingSafeEqual } from 'node:crypto'

const hash = value => createHash('sha256').update(value).digest()
const roomRe = /^[A-Z0-9]{4,8}$/
const HOST_ACTIONS = new Set(['open', 'host_read', 'host_update', 'close'])
const GUEST_ACTIONS = new Set(['join', 'answer', 'state'])

function sanitizeRoom(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : ''
}

export default async function quiz(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status, code) => res.status(status).json({ ok: false, ...(code ? { code } : {}) })
  if (req.method !== 'POST') return fail(405)
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415)

  const pin = process.env.DREAM_PRESENTER?.trim()
  const endpoint = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '')
  const apikey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!pin || !endpoint || !apikey) return fail(503)

  const { action, room, payload } = req.body ?? {}
  if (!HOST_ACTIONS.has(action) && !GUEST_ACTIONS.has(action)) return fail(400)

  if (HOST_ACTIONS.has(action)) {
    if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + pin))) {
      return fail(403)
    }
  }

  const roomCode = sanitizeRoom(room)
  if (!roomRe.test(roomCode)) return fail(400)

  let safePayload = {}
  if (action === 'join') {
    if (typeof payload?.clientId !== 'string' || !payload.clientId.trim()) return fail(400)
    safePayload = {
      clientId: payload.clientId.trim().slice(0, 48),
      name: String(payload.name || '').trim().normalize('NFC').slice(0, 24) || 'Katılımcı',
      avatarDna: String(payload.avatarDna || '').trim().slice(0, 48),
      ts: Number(payload.ts) || Date.now(),
    }
  } else if (action === 'answer') {
    const qIdx = Number(payload?.questionIdx)
    const choice = Number(payload?.choice)
    if (
      typeof payload?.clientId !== 'string' ||
      !payload.clientId.trim() ||
      !Number.isInteger(qIdx) || qIdx < 0 || qIdx > 30 ||
      !Number.isInteger(choice) || choice < 0 || choice > 3
    ) {
      return fail(400)
    }
    safePayload = {
      clientId: payload.clientId.trim().slice(0, 48),
      questionIdx: qIdx,
      choice,
      elapsedMs: Math.max(0, Math.min(300000, Math.round(Number(payload.elapsedMs) || 0))),
      name: String(payload.name || '').trim().normalize('NFC').slice(0, 24) || 'Katılımcı',
      avatarDna: String(payload.avatarDna || '').trim().slice(0, 48),
    }
  } else if (action === 'host_update') {
    if (!payload || typeof payload !== 'object') return fail(400)
    safePayload = payload
  }

  const sbHeaders = {
    apikey,
    'Content-Type': 'application/json',
    ...(apikey.startsWith('eyJ') ? { Authorization: 'Bearer ' + apikey } : {}),
  }

  try {
    const response = await fetch(endpoint + '/rest/v1/rpc/quiz_room', {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({
        secret: hash('room:' + pin).toString('hex'),
        action,
        room_code: roomCode,
        payload: safePayload,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      const rawText = await response.text().catch(() => '')
      let parsed = null
      try {
        parsed = rawText ? JSON.parse(rawText) : null
      } catch {
        parsed = null
      }
      const sbCode = typeof parsed?.code === 'string' ? parsed.code : ''
      const sbMessage = typeof parsed?.message === 'string' ? parsed.message : rawText.slice(0, 200)
      console.error('[quiz] supabase rpc failed', response.status, sbCode, sbMessage)
      if (sbMessage.includes('Access denied')) return fail(502, 'supabase_secret_mismatch')
      if (response.status === 404 || sbCode === 'PGRST202') return fail(502, 'supabase_rpc_missing')
      if (response.status === 401 || response.status === 403) return fail(502, 'supabase_auth')
      return fail(502, 'supabase_error')
    }
    const result = await response.json()
    if (!result) return fail(409)
    return res.status(200).json(result)
  } catch {
    return fail(502)
  }
}
