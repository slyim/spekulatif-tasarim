import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'

const hash = value => createHash('sha256').update(value).digest()
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const singleWord = /^\p{L}[\p{L}\p{M}]{0,31}$/u
const MAX_IMAGE_BYTES = 15 * 1024 * 1024

function cleanWord(value) {
  return typeof value === 'string' ? value.trim().normalize('NFC') : ''
}

async function buildFluxPrompt(words, geminiKey) {
  let fluxPrompt = 'Photorealistic cinematic wide-angle dream scene at dawn over an Istanbul university campus by the Bosphorus, soft golden-blue atmospheric light, museum documentary photography, no text, no watermark, no collage, no purple or violet hues. Combine these dream motifs organically into one unified surreal scene: ' + words.join(', ')
  if (!geminiKey) return fluxPrompt

  try {
    const model = process.env.GEMINI_TEXT_MODEL?.trim() || 'gemini-2.5-flash'
    const text = 'Translate these Turkish dream motifs and weave them into a single photorealistic scene at dawn on an Istanbul university campus by the Bosphorus. Return only an English image prompt of at most 65 words. Specify no text, no watermark, no collage, and no purple or violet hues. Motifs: ' + words.join(', ')
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text }] }] }),
        signal: AbortSignal.timeout(6000),
      }
    )
    if (response.ok) {
      const data = await response.json()
      const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (typeof translated === 'string' && translated.trim()) fluxPrompt = translated.trim().slice(0, 1800)
    }
  } catch {
    // Translation is optional, even when Gemini is unavailable.
  }
  return fluxPrompt
}

export default async function dream(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status, code) => res.status(status).json({ ok: false, ...(code ? { code } : {}) })
  if (req.method !== 'POST') return fail(405)
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415)

  const pin = process.env.DREAM_PRESENTER?.trim()
  const endpoint = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '')
  const apikey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!pin || !endpoint || !apikey) return fail(503, 'config')

  const { action, participant } = req.body ?? {}
  if (!['open', 'submit', 'read', 'close', 'generate', 'status'].includes(action)) return fail(400)

  const normalizedWord = cleanWord(req.body?.word)
  if (action === 'submit') {
    if (typeof participant !== 'string' || !uuid.test(participant) || !singleWord.test(normalizedWord)) {
      return fail(400)
    }
  } else if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + pin))) {
    return fail(403)
  }

  const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID?.trim()
  const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim()
  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const preferred = (process.env.DREAM_IMAGE_PROVIDER || '').trim().toLowerCase()
  const provider = preferred === 'gemini' ? (geminiKey ? 'gemini' : 'none')
    : (cfAccount && cfToken) ? 'cloudflare-flux' : geminiKey ? 'gemini' : 'none'
  const canGenerate = provider !== 'none'

  if (action === 'status') {
    return res.status(200).json({ ok: true, canGenerate, provider })
  }

  if (action === 'generate') {
    if (!canGenerate) return fail(503, 'missing_provider_key')

    const rawWords = req.body?.words
    if (!Array.isArray(rawWords) || !rawWords.length || rawWords.length > 100) return fail(400)
    const words = rawWords.map(cleanWord)
    if (words.some(w => !singleWord.test(w))) return fail(400)

    if (provider === 'cloudflare-flux') {
      const fluxPrompt = await buildFluxPrompt(words, geminiKey)
      const cfModel = process.env.CLOUDFLARE_IMAGE_MODEL?.trim() || '@cf/black-forest-labs/flux-1-schnell'
      try {
        const result = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(cfAccount)}/ai/run/${cfModel}`,
          {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + cfToken, 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: fluxPrompt, steps: 4 }),
            signal: AbortSignal.timeout(45000),
          }
        )
        if (!result.ok) {
          console.error('[dream] cloudflare failed', result.status)
          if (result.status === 429) return fail(429)
          if (result.status === 401 || result.status === 403) return fail(502, 'cloudflare_auth')
          if (result.status === 400 || result.status === 404) return fail(502, 'cloudflare_config')
          return fail(502, 'cloudflare_error')
        }
        const data = await result.json()
        if (!data?.success || typeof data?.result?.image !== 'string' || !data.result.image) return fail(422)
        const buffer = Buffer.from(data.result.image, 'base64')
        if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) return fail(422)
        res.setHeader('Content-Type', 'image/jpeg')
        return res.status(200).end(buffer)
      } catch {
        return fail(502)
      }
    }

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
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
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

  const sbHeaders = {
    apikey,
    'Content-Type': 'application/json',
    ...(apikey.startsWith('eyJ') ? { Authorization: 'Bearer ' + apikey } : {}),
  }

  try {
    const response = await fetch(endpoint + '/rest/v1/rpc/dream_room', {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({
        secret: hash('room:' + pin).toString('hex'),
        action,
        room,
        participant: action === 'submit' ? participant : null,
        word: action === 'submit' ? normalizedWord : null,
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
      console.error('[dream] supabase rpc failed', response.status, sbCode, sbMessage)
      if (sbMessage.includes('Access denied')) return fail(502, 'supabase_secret_mismatch')
      if (response.status === 404 || sbCode === 'PGRST202') return fail(502, 'supabase_rpc_missing')
      if (response.status === 401 || response.status === 403) return fail(502, 'supabase_auth')
      return fail(502, 'supabase_error')
    }
    const result = await response.json()
    if (!result) return fail(409)
    if (Array.isArray(result)) return res.status(200).json({ words: result, canGenerate, provider })
    if (action === 'open') return res.status(200).json({ room, canGenerate, provider })
    return res.status(200).json({ ok: true })
  } catch {
    return fail(502)
  }
}
