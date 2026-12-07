import { reactive } from 'vue'

export const deckSettings = reactive({
  textMode: false,
  literalMode: true,
  pausedMotion: false,
  materialMode: 'solid' as 'solid' | 'wireframe' | 'xray',
})

export const tensionDraft = reactive({
  rule: '',
  public: '',
  artifact: '',
  question: '',
})

export const TENSION_FIELDS: ReadonlyArray<[keyof typeof tensionDraft, string, string]> = [
  ['rule', 'Kuraldaki en küçük değişiklik', '2040 yılında, bu semtte…'],
  ['public', 'Belirli bir topluluk ve dışarıda kalanlar', 'Hangi topluluk? Bedeli kim öder, bakımı kim yapar, kim dışarıda kalır?'],
  ['artifact', 'Gündelik bir nesne veya belge', 'Bir makbuz, onarım çizelgesi, kira maddesi, hizmet duyurusu…'],
  ['question', 'Yanıtı açık bırakılan stüdyo sorusu', 'Kurala kim itiraz edebilir, ardından ne olur?'],
]

export function formatCardText(): string {
  return (
    'Stüdyo Gerilim Kartı\n\n' +
    TENSION_FIELDS.map(([key, label]) => `${label}\n${tensionDraft[key].trim() || '[boş bırakıldı]'}`).join('\n\n') +
    '\n\nBu ders için hazırlanmış özgün bir etkinliktir. Tüm alanlar isteğe bağlıdır.\n'
  )
}

export function downloadCardText(): void {
  const url = URL.createObjectURL(new Blob([formatCardText()], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'Studyo-Gerilim-Karti.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function printTensionCard(blank = false): void {
  const frame = document.createElement('iframe')
  frame.title = 'Yazdırılabilir Stüdyo Gerilim Kartı'
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:1000px;border:0'
  document.body.append(frame)
  const doc = frame.contentDocument
  if (!doc) {
    frame.remove()
    return
  }
  doc.open()
  doc.write(
    '<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Stüdyo Gerilim Kartı</title><style>@page{size:A4;margin:18mm}body{font:14px/1.5 Arial,sans-serif;color:#000000}h1{font-size:28px;border-bottom:2px solid #000;padding-bottom:8px}dt{font-weight:bold;margin-top:24px}dd{margin:8px 0 0;min-height:68px;border:1px solid #000;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere}p{font-size:12px;color:#262626}</style></head><body><h1>Stüdyo Gerilim Kartı</h1><p>Bu ders için hazırlanmış özgün bir çalışma kâğıdıdır. Tüm alanlar isteğe bağlıdır.</p><dl></dl><p>Bedeli kim öder, düzenin bakımını kim üstlenir, kim reddedebilir ve bu önerme kimin bugününü gözden kaçırır?</p></body></html>'
  )
  doc.close()
  const dl = doc.querySelector('dl')
  if (dl) {
    TENSION_FIELDS.forEach(([key, label]) => {
      const dt = doc.createElement('dt')
      const dd = doc.createElement('dd')
      dt.textContent = label
      dd.textContent = blank ? '' : tensionDraft[key].trim()
      dl.append(dt, dd)
    })
  }
  frame.contentWindow?.addEventListener('afterprint', () => frame.remove(), { once: true })
  setTimeout(() => {
    frame.contentWindow?.focus()
    frame.contentWindow?.print()
  }, 150)
  setTimeout(() => frame.remove(), 60000)
}
