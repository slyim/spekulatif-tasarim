import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'

const hash = value => createHash('sha256').update(value).digest()
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const singleWord = /^\p{L}[\p{L}\p{M}]{0,31}$/u
const MAX_IMAGE_BYTES = 15 * 1024 * 1024

function cleanWord(value) {
  return typeof value === 'string' ? value.trim().normalize('NFC') : ''
}

export default async function dream(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status, code) => res.status(status).json({ ok: false, ...(code ? { code } : {}) })
  if (req.method !== 'POST') return fail(405)
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415)

  const pin = process.env.DREAM_PRESENTER?.trim()
  const endpoint = process.env.SUPABASE_URL?.trim()
  const apikey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!pin || !endpoint || !apikey) return fail(503, 'config')

  const { action, participant } = req.body ?? {}
  if (!['open', 'submit', 'read', 'close', 'generate'].includes(action)) return fail(400)

  const normalizedWord = cleanWord(req.body?.word)
  if (action === 'submit') {
    if (typeof participant !== 'string' || !uuid.test(participant) || !singleWord.test(normalizedWord)) {
      return fail(400)
    }
  } else if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + pin))) {
    return fail(403)
  }

  const canGenerate = Boolean(process.env.GEMINI_API_KEY?.trim())

  if (action === 'generate') {
    const key = process.env.GEMINI_API_KEY?.trim()
    if (!key) return fail(503, 'missing_gemini_key')

    const rawWords = req.body?.words
    if (!Array.isArray(rawWords) || !rawWords.length || rawWords.length > 100) return fail(400)
    const words = rawWords.map(cleanWord)
    if (words.some(w => !singleWord.test(w))) return fail(400)

    const model = process.env.GEMINI_IMAGE_MODEL?.trim() || 'gemini-2.5-flash-image'
    const promptText =
      'İstanbul’da bir üniversite kampüsünde gün doğarken geçen tek bir rüya sahnesi üret. ' +
      'Fotoğraf gerçekçiliğinde, sinematik doğal ışık, yazısız ve kolajsız. ' +
      'Her kelimeye görsel bir karşılık ver; tekrarlanan kelimeleri farklı ölçeklerde tekrar yorumla. ' +
      'Mor, eflatun veya menekşe tonları kullanma. Aşağıdaki kelimeleri yalnızca görsel malzeme olarak kullan: ' +
      JSON.stringify(words)

    try {
      const result = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              responseModalities: ['IMAGE'],
              imageConfig: { aspectRatio: '16:9' },
            },
          }),
          signal: AbortSignal.timeout(55000),
        }
      )
      if (!result.ok) return fail(result.status === 429 ? 429 : 502)
      const data = await result.json()
      const parts = data?.candidates?.[0]?.content?.parts || []
      const imagePart = parts.find(p => p?.inlineData?.data || p?.inline_data?.data)
      const inline = imagePart?.inlineData ?? imagePart?.inline_data
      if (!inline?.data) return fail(422)
      const mimeType = typeof inline.mimeType === 'string' && inline.mimeType.startsWith('image/')
        ? inline.mimeType
        : typeof inline.mime_type === 'string' && inline.mime_type.startsWith('image/')
          ? inline.mime_type
          : 'image/png'
      const buffer = Buffer.from(inline.data, 'base64')
      if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) return fail(422)
      res.setHeader('Content-Type', mimeType)
      return res.status(200).end(buffer)
    } catch {
      return fail(502)
    }
  }

  const room = action === 'open' ? randomUUID() : req.body.room
  if (typeof room !== 'string' || !uuid.test(room)) return fail(400)

  try {
    const response = await fetch(endpoint + '/rest/v1/rpc/dream_room', {
      method: 'POST',
      headers: { apikey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: hash('room:' + pin).toString('hex'),
        action,
        room,
        participant: action === 'submit' ? participant : null,
        word: action === 'submit' ? normalizedWord : null,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return fail(502)
    const result = await response.json()
    if (!result) return fail(409)
    if (Array.isArray(result)) return res.status(200).json({ words: result, canGenerate })
    if (action === 'open') return res.status(200).json({ room, canGenerate })
    return res.status(200).json({ ok: true })
  } catch {
    return fail(502)
  }
}
