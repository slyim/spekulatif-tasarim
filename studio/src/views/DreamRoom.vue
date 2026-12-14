<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import QRCode from 'qrcode'
import { readSession, saveSession } from '../lib/roomSession'
import { isClassroomApiHost } from '../lib/roomSync'
import { playCue } from '../lib/soundscape'

const props = defineProps<{ guest: boolean; query: URLSearchParams }>()

type Stage = 'setup' | 'collect' | 'review' | 'generating' | 'present'

interface WordToken {
  id: number
  text: string
  included: boolean
  fresh?: boolean
}

const apiAvailable = isClassroomApiHost()
const pin = ref(readSession('presenter'))
const room = ref(props.guest ? (props.query.get('room') || '') : readSession('room'))
const word = ref('')
const manualInput = ref('')
const sent = ref(false)
const busy = ref(false)
const error = ref('')
const canGenerate = ref(false)
const provider = ref<string>('none')
const tokens = ref<WordToken[]>([])
const stage = ref<Stage>(!props.guest && room.value ? 'collect' : 'setup')
const link = ref('')
const qr = ref('')
const generatedUrl = ref('')
const promptCopied = ref(false)
const linkCopied = ref(false)

let nextId = 1
let pollTimer = 0
let pollVersion = 0
let linkCopyTimer = 0
let promptCopyTimer = 0
let fallbackParticipantId = ''
let active = true

const activeWords = computed(() => tokens.value.filter(t => t.included).map(t => t.text))
const composedPrompt = computed(() =>
  `İstanbul’da bir üniversite kampüsünde gün doğarken geçen tek bir rüya sahnesi üret. Fotoğraf gerçekçiliğinde, sinematik doğal ışık, yazısız ve kolajsız. Her kelimeye görsel bir karşılık ver; tekrarları farklı ölçeklerde yorumla. Kelimeler: ${activeWords.value.join(', ')}.`
)

function revokeImage() {
  if (generatedUrl.value) {
    URL.revokeObjectURL(generatedUrl.value)
    generatedUrl.value = ''
  }
}

onUnmounted(() => {
  active = false
  stopPolling()
  clearTimeout(linkCopyTimer)
  clearTimeout(promptCopyTimer)
  revokeImage()
})

function makeUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function getParticipantId(): string {
  if (!fallbackParticipantId) {
    try {
      const existing = localStorage.getItem('participant')
      fallbackParticipantId = existing || makeUuidV4()
      if (props.guest && !existing) localStorage.setItem('participant', fallbackParticipantId)
    } catch {
      if (!fallbackParticipantId) fallbackParticipantId = makeUuidV4()
    }
  }
  return fallbackParticipantId
}

async function request(action: string, extra?: Record<string, unknown>) {
  const version = pollVersion
  const participant = getParticipantId()
  const response = await fetch('/api/dream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(!props.guest && { Authorization: 'Bearer ' + pin.value.trim() }),
    },
    body: JSON.stringify({
      action,
      room: room.value || undefined,
      participant,
      word: word.value.trim().normalize('NFC'),
      ...extra,
    }),
  })
  if (response.status === 409 && !props.guest && (action !== 'read' || version === pollVersion)) {
    room.value = ''
    saveSession('room', '')
    stage.value = 'setup'
  }
  if (!response.ok) {
    const errBody = await response.json().catch(() => null)
    const errCode = typeof errBody?.code === 'string' ? errBody.code : ''
    const codeMessages: Record<string, string> = {
      supabase_secret_mismatch: 'Supabase dream_room fonksiyonundaki hash ile Vercel DREAM_PRESENTER eşleşmiyor. SQL Editor’da fonksiyon hash’ini güncelle.',
      supabase_rpc_missing: 'Supabase’de public.dream_room fonksiyonu bulunamadı; migration SQL dosyasını çalıştır.',
      supabase_auth: 'Supabase URL veya PUBLISHABLE_KEY hatalı görünüyor.',
      cloudflare_auth: 'Cloudflare Workers AI token yetkisi reddedildi (Workers AI yetkisini kontrol et).',
      cloudflare_config: 'Cloudflare Account ID veya model adresi hatalı görünüyor.',
    }
    if (errCode && codeMessages[errCode]) throw new Error(codeMessages[errCode])
    const messages: Record<number, string> = {
      400: 'En fazla 32 harften oluşan tek kelime yaz.',
      403: 'Sunucu anahtarını kontrol et.',
      409: props.guest ? 'Bu cihazdan yanıt gönderilmiş veya oturum kapanmış.' : 'Oturum sona erdi. Yeni bir oturum açabilirsin.',
      429: 'Görsel servisi yoğun. Birkaç saniye sonra tekrar dene.',
      503: 'Sunucuda görsel üretim anahtarı tanımlı değil; istemi kopyalayıp elle görsel açabilirsin.',
    }
    throw new Error(messages[response.status] || 'Oturuma ulaşılamadı. Bağlantını kontrol et.')
  }
  return response
}

function syncLiveWords(words: string[], announceNew: boolean) {
  const prevTotal = tokens.value.length
  const buckets = new Map<string, WordToken[]>()
  for (const tok of tokens.value) {
    const q = buckets.get(tok.text)
    if (q) q.push(tok)
    else buckets.set(tok.text, [tok])
  }
  let addedCount = 0
  // Reconcile by word frequency so PostgreSQL JSONB UUID key ordering preserves live exclusions.
  tokens.value = words.map(w => {
    const existing = buckets.get(w)?.shift()
    if (existing) return existing.fresh ? { ...existing, fresh: false } : existing
    addedCount++
    return { id: nextId++, text: w, included: true, fresh: announceNew }
  })
  if (announceNew && words.length > prevTotal && addedCount > 0) {
    playCue('select', { volume: 0.45 })
  }
}

function updateGeneration(data: { canGenerate?: boolean; provider?: string }) {
  if (typeof data.canGenerate === 'boolean') canGenerate.value = data.canGenerate
  if (typeof data.provider === 'string') provider.value = data.provider
}

function stopPolling() {
  clearTimeout(pollTimer)
  pollVersion++
}

async function poll() {
  if (!active || !room.value || stage.value !== 'collect') return
  if (busy.value) {
    pollTimer = window.setTimeout(poll, 1500)
    return
  }
  const version = pollVersion
  try {
    const res = await request('read')
    const data = await res.json()
    if (!active || busy.value || stage.value !== 'collect' || version !== pollVersion) return
    updateGeneration(data)
    syncLiveWords(Array.isArray(data.words) ? data.words : [], true)
    error.value = ''
  } catch (e) {
    if (!active || busy.value || version !== pollVersion) return
    error.value = (e as Error).message
  }
  if (active && room.value && stage.value === 'collect') {
    pollTimer = window.setTimeout(poll, 2000)
  }
}

async function displayRoom() {
  if (!room.value) return
  link.value = `${location.origin}${location.pathname}#/katil?room=${encodeURIComponent(room.value)}`
  qr.value = await QRCode.toDataURL(link.value, { width: 512, margin: 4 })
  stage.value = 'collect'
  // Let openPresenterSession clear its busy flag before the first read.
  pollTimer = window.setTimeout(poll, 0)
}

if (!props.guest && room.value && apiAvailable) {
  displayRoom()
}

async function submitGuest() {
  if (busy.value || !room.value || !word.value.trim()) return
  busy.value = true
  error.value = ''
  try {
    await request('submit')
    sent.value = true
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

async function openPresenterSession() {
  if (busy.value) return
  busy.value = true
  stopPolling()
  revokeImage()
  tokens.value = []
  error.value = ''
  try {
    const res = await request('open')
    const data = await res.json()
    room.value = data.room
    updateGeneration(data)
    saveSession('presenter', pin.value.trim())
    saveSession('room', room.value)
    await displayRoom()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

async function finishCollection() {
  if (busy.value) return
  busy.value = true
  stopPolling()
  error.value = ''
  try {
    const res = await request('close')
    const data = await res.json()
    saveSession('room', '')
    room.value = ''
    updateGeneration(data)
    syncLiveWords(Array.isArray(data.words) ? data.words : [], false)
    stage.value = 'review'
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
    if (active && stage.value === 'collect' && room.value) pollTimer = window.setTimeout(poll, 2000)
  }
}

async function finishAndGenerate() {
  if (busy.value || !activeWords.value.length || !canGenerate.value) return
  stopPolling()
  busy.value = true
  error.value = ''
  stage.value = 'generating'
  revokeImage()
  try {
    if (room.value) {
      try {
        const closeRes = await request('close')
        const closeData = await closeRes.json()
        updateGeneration(closeData)
        syncLiveWords(Array.isArray(closeData.words) ? closeData.words : [], false)
        saveSession('room', '')
        room.value = ''
      } catch (e) {
        // Only an expired room can safely fall back to the last snapshot.
        if (room.value) {
          error.value = (e as Error).message
          stage.value = 'collect'
          if (active) pollTimer = window.setTimeout(poll, 2000)
          return
        }
      }
    }
    if (!activeWords.value.length) {
      stage.value = 'review'
      return
    }
    const res = await request('generate', { words: activeWords.value })
    const blob = await res.blob()
    generatedUrl.value = URL.createObjectURL(blob)
    stage.value = 'present'
    playCue('dream')
  } catch (e) {
    error.value = (e as Error).message
    stage.value = 'review'
  } finally {
    busy.value = false
  }
}

async function activateGeneration() {
  if (!apiAvailable || !pin.value.trim() || busy.value) return
  busy.value = true
  error.value = ''
  try {
    const res = await request('status')
    const data = await res.json()
    saveSession('presenter', pin.value.trim())
    updateGeneration(data)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

function enterManualMode() {
  stopPolling()
  error.value = ''
  stage.value = 'review'
  if (apiAvailable && pin.value.trim()) {
    void request('status')
      .then(r => r.json())
      .then(data => {
        saveSession('presenter', pin.value.trim())
        updateGeneration(data)
      })
      .catch(() => {})
  }
}

function addManualWords() {
  const parts = manualInput.value
    .split(/[\s,;]+/)
    .map(w => w.trim().normalize('NFC'))
    .filter(w => /^\p{L}[\p{L}\p{M}]{0,31}$/u.test(w))
  for (const w of parts) {
    if (tokens.value.length < 100) {
      tokens.value.push({ id: nextId++, text: w, included: true })
    }
  }
  manualInput.value = ''
}

function toggleToken(id: number) {
  const item = tokens.value.find(t => t.id === id)
  if (item) item.included = !item.included
}

async function generateScene() {
  if (busy.value || !activeWords.value.length) return
  busy.value = true
  error.value = ''
  stage.value = 'generating'
  revokeImage()
  try {
    const res = await request('generate', { words: activeWords.value })
    const blob = await res.blob()
    generatedUrl.value = URL.createObjectURL(blob)
    stage.value = 'present'
    playCue('dream')
  } catch (e) {
    error.value = (e as Error).message
    stage.value = 'review'
  } finally {
    busy.value = false
  }
}

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(composedPrompt.value)
    promptCopied.value = true
    clearTimeout(promptCopyTimer)
    promptCopyTimer = window.setTimeout(() => { promptCopied.value = false }, 2000)
  } catch {
    promptCopied.value = false
  }
}

async function copyJoinLink() {
  if (!link.value) return
  try {
    await navigator.clipboard.writeText(link.value)
    linkCopied.value = true
    clearTimeout(linkCopyTimer)
    linkCopyTimer = window.setTimeout(() => { linkCopied.value = false }, 2000)
  } catch {
    linkCopied.value = false
  }
}

function onLocalFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  revokeImage()
  generatedUrl.value = URL.createObjectURL(file)
  stage.value = 'present'
  playCue('dream')
}

function resetAll() {
  stopPolling()
  revokeImage()
  tokens.value = []
  link.value = ''
  qr.value = ''
  error.value = ''
  saveSession('room', '')
  room.value = ''
  stage.value = 'setup'
}
</script>

<template>
  <section class="dream" :class="{ 'dream--guest': guest }">
    <div class="dream-wrap">
      <a v-if="!guest" href="#/" class="dream-back">← Spekülatif Tasarım</a>
      <h1>Bu rüya kimin?</h1>

      <!-- GUEST PHONE VIEW (#/katil?room=...) -->
      <template v-if="guest">
        <p class="dream-sub">Bir rüyandan tek bir kelime kalsaydı, hangisi olurdu?</p>
        <p class="dream-consent">
          İsim ya da kişisel bilgi yazma. Kelimeler sınıfta gösterilecek ve görsel üretmek için bir yapay zekâ aracına gönderilecek.
        </p>

        <div v-if="sent" class="dream-card dream-sent" role="status">
          <strong>Kelimen sınıfa ulaştı: “{{ word.trim() }}”</strong>
          <p>Şimdi birlikte sınıf ekranına bakalım.</p>
        </div>

        <form v-else class="dream-card dream-guest-form" @submit.prevent="submitGuest">
          <p v-if="!room" role="alert" class="dream-alert">Geçerli bir oda bağlantısı bulunamadı. Ekrandaki karekodu yeniden okut.</p>
          <label class="dream-label">
            Tek kelime
            <input
              v-model="word"
              maxlength="32"
              required
              autocomplete="off"
              autocapitalize="none"
              enterkeyhint="send"
              placeholder="Örn. vapur"
              :disabled="!room || busy"
            />
            <small class="dream-hint">Boşluksuz tek kelime (en fazla 32 harf)</small>
          </label>
          <button type="submit" class="obs-btn-primary" :disabled="busy || !room || !word.trim()">
            {{ busy ? 'Gönderiliyor…' : 'Gönder' }}
          </button>
          <p v-if="error" role="alert" class="dream-alert">{{ error }}</p>
        </form>
      </template>

      <!-- PRESENTER WORKFLOW (#/ruya) -->
      <template v-else>
        <!-- STAGE 1: SETUP -->
        <div v-if="stage === 'setup'" class="dream-split">
          <form class="dream-card" @submit.prevent="openPresenterSession">
            <h2>Canlı sınıf oturumu</h2>
            <p class="dream-consent">
              Bir rüyadan tek kelime toplanır; isimler ayrılır ve sınıfın ortak sahnesi üretilir. Kelimeler sınıfta gösterilecek ve bir yapay zekâ görsel aracına gönderilecek.
            </p>
            <template v-if="apiAvailable">
              <label class="dream-label">
                Sunucu anahtarı
                <input v-model="pin" type="password" required autocomplete="off" placeholder="Sunucu anahtarın" />
              </label>
              <button type="submit" class="obs-btn-primary" :disabled="busy || !pin.trim()">
                {{ busy ? 'Oda açılıyor…' : 'Sınıfa 1 saatlik oturum aç' }}
              </button>
            </template>
            <p v-else class="dream-note">
              Yerel önizleme veya statik barındırmada canlı API kapalı. Elle girişle hemen devam edebilirsin.
            </p>
            <div class="dream-actions-row">
              <button type="button" class="obs-btn-ghost" @click="enterManualMode">Kelimeleri burada elle gir</button>
              <a class="dream-link" href="./sources/ortak-ruya.html">Çevrimdışı HTML aracı →</a>
            </div>
            <p v-if="error" role="alert" class="dream-alert">{{ error }}</p>
          </form>
        </div>

        <!-- STAGE 2: COLLECT -->
        <div v-else-if="stage === 'collect'" class="dream-split">
          <div class="dream-card">
            <h2>Karekodu okut ve tek kelime gönder</h2>
            <div class="dream-live-row">
              <p class="dream-count" aria-live="polite">
                {{ tokens.length }} kelime geldi<span v-if="tokens.length && activeWords.length !== tokens.length" class="dream-subcount"> ({{ activeWords.length }} seçili)</span>
              </p>
              <span class="dream-live"><span class="live-dot" aria-hidden="true"></span>CANLI · 2 sn</span>
            </div>
            <p class="dream-consent">
              İsim ya da kişisel bilgi yazmayın. Kelimeler sınıfta gösterilecek ve görsel üretmek için bir yapay zekâ aracına gönderilecek.
            </p>
            <p v-if="!tokens.length" class="dream-note">
              Katılımcılar karekodu okutup kelime gönderdikçe burada canlı görünecek.
            </p>
            <template v-else>
              <div class="dream-chips" aria-label="Gelen kelimeler">
                <button
                  v-for="t in tokens"
                  :key="t.id"
                  type="button"
                  class="dream-chip-btn"
                  :class="{ 'is-fresh': t.fresh }"
                  :aria-pressed="t.included"
                  @click="toggleToken(t.id)"
                >
                  {{ t.text }} {{ t.included ? '✓' : '✕' }}
                </button>
              </div>
              <p class="dream-note">İsim veya istenmeyen kelime gelirse üstüne dokunup anında çıkarabilirsin.</p>
            </template>
            <div class="dream-actions-row">
              <button
                v-if="apiAvailable && canGenerate"
                :data-provider="provider"
                type="button"
                class="obs-btn-primary"
                :disabled="busy || !activeWords.length"
                @click="finishAndGenerate"
              >
                Ortak rüya sahnesi üret
              </button>
              <button
                type="button"
                :class="apiAvailable && canGenerate ? 'obs-btn-ghost' : 'obs-btn-primary'"
                :disabled="busy"
                @click="finishCollection"
              >
                Katılımı bitir ve kelimeleri incele
              </button>
              <button type="button" class="obs-btn-ghost" @click="enterManualMode">Elle devam et</button>
            </div>
            <p v-if="error" role="alert" class="dream-alert">{{ error }}</p>
          </div>
          <div v-if="qr" class="dream-qr-col">
            <a :href="link" target="_blank" rel="noopener" class="qr-frame dream-qr" title="Katılım sayfasını aç">
              <img :src="qr" alt="Katılım bağlantısı karekodu" />
              <span class="qr-caption">TELEFONLA OKUT · TEK KELİME GÖNDER</span>
            </a>
            <button type="button" class="obs-btn-ghost dream-copy-link" @click="copyJoinLink">
              {{ linkCopied ? 'Bağlantı kopyalandı ✓' : 'Katılım bağlantısını kopyala' }}
            </button>
          </div>
        </div>

        <!-- STAGE 3: REVIEW & MODERATION -->
        <div v-else-if="stage === 'review' || stage === 'generating'" class="dream-card">
          <h2>Kelimeleri gözden geçir ({{ activeWords.length }} seçili)</h2>
          <p class="dream-note">İsim veya kişisel bilgi varsa üstüne dokunup çıkar. İstersen sınıftan söylenen kelimeleri aşağıya ekle.</p>

          <div class="dream-manual-add">
            <input
              v-model="manualInput"
              autocomplete="off"
              placeholder="Kelime ekle (Örn. vapur, merdiven, sis, nar)"
              @keydown.enter.prevent="addManualWords"
            />
            <button type="button" class="obs-btn-ghost" @click="addManualWords">Ekle</button>
          </div>

          <div v-if="tokens.length" class="dream-chips">
            <button
              v-for="t in tokens"
              :key="t.id"
              type="button"
              class="dream-chip-btn"
              :aria-pressed="t.included"
              @click="toggleToken(t.id)"
            >
              {{ t.text }} {{ t.included ? '✓' : '✕' }}
            </button>
          </div>

          <div class="dream-prompt-preview" v-if="activeWords.length">
            <span class="mono-index-tag">İSTEM ÖNİZLEME</span>
            <p>{{ composedPrompt }}</p>
          </div>

          <div class="dream-actions-row">
            <button
              v-if="apiAvailable && canGenerate"
              :data-provider="provider"
              type="button"
              class="obs-btn-primary"
              :disabled="busy || !activeWords.length || stage === 'generating'"
              @click="generateScene"
            >
              {{ stage === 'generating' ? 'Ortak rüya sahnesi üretiliyor…' : 'Ortak rüya sahnesi üret' }}
            </button>
            <button type="button" :class="apiAvailable && canGenerate ? 'obs-btn-ghost' : 'obs-btn-primary'" :disabled="!activeWords.length" @click="copyPrompt">
              {{ promptCopied ? 'İstem kopyalandı ✓' : 'Görsel istemini kopyala' }}
            </button>
            <label class="obs-btn-ghost dream-upload-lbl">
              Görsel yükle
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden @change="onLocalFile" />
            </label>
            <a class="dream-link" href="./sources/ortak-ruya.html">HTML yedek sayfa →</a>
          </div>
          <div v-if="apiAvailable && !canGenerate" class="dream-manual-add">
            <input
              v-model="pin"
              type="password"
              autocomplete="off"
              placeholder="Sunucu anahtarıyla Cloudflare FLUX üretimini aç"
              @keydown.enter.prevent="activateGeneration"
            />
            <button type="button" class="obs-btn-ghost" :disabled="busy || !pin.trim()" @click="activateGeneration">
              {{ busy ? 'Kontrol ediliyor…' : 'AI üretimini etkinleştir' }}
            </button>
          </div>
          <p v-if="apiAvailable && !canGenerate" class="dream-note">
            İstemi kopyalayıp başka bir araçta ürettiğin görseli buraya yükleyebilirsin.
            Sunucuda <code>CLOUDFLARE_ACCOUNT_ID</code> ve <code>CLOUDFLARE_API_TOKEN</code>
            (veya <code>GEMINI_API_KEY</code>) tanımlıysa yukarıya <code>DREAM_PRESENTER</code> anahtarını gir.
          </p>
          <p v-if="error" role="alert" class="dream-alert">{{ error }}</p>
        </div>

        <!-- STAGE 4/5: PRESENT -->
        <div v-else class="dream-present">
          <figure class="dream-figure">
            <img :src="generatedUrl" alt="Sınıfın kelimelerinden üretilen ortak rüya sahnesi" />
            <figcaption>Katkıdaki kelimeler: {{ activeWords.join(' · ') }}</figcaption>
          </figure>
          <div class="dream-card dream-reflect">
            <h2>Kendi kelimeni sahnede bulabildin mi?</h2>
            <p>Hangi kelime bütün sahneyi değiştirmiş? Kimsenin yazmadığı ama görselde ortaya çıkan ayrıntı ne?</p>
            <div class="dream-actions-row">
              <a class="obs-btn-primary" :href="generatedUrl" download="ortak-ruya.jpg">Görseli indir</a>
              <button type="button" class="obs-btn-ghost" @click="stage = 'review'">Kelimelere dön</button>
              <button type="button" class="obs-btn-ghost" @click="resetAll">Yeni oturum</button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.dream {
  min-height: 100svh;
  background: #0b0f16;
  color: #e6f0fa;
  padding: clamp(1.5rem, 4vw, 3.5rem) var(--wrap-gutter);
}
.dream-wrap {
  width: min(100%, 76rem);
  margin: auto;
  display: grid;
  gap: 1.5rem;
}
.dream--guest .dream-wrap {
  max-width: 34rem;
}
.dream-back, .dream-link {
  color: #81e1fa;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  text-underline-offset: 0.25em;
}
h1 {
  font-size: clamp(2.4rem, 5.5vw, 4.6rem);
  margin: 0;
  color: #fff;
}
h2 {
  font-size: clamp(1.35rem, 2.2vw, 1.9rem);
  margin: 0;
  color: #fff;
}
.dream-sub {
  font-size: 1.2rem;
  color: #fff;
  margin: 0;
}
.dream-consent {
  color: #ffc177;
  font-size: 0.92rem;
  margin: 0;
}
.dream-note {
  overflow-wrap: anywhere;
  color: #9ab0c7;
  font-size: 0.9rem;
  margin: 0;
}
.dream-split {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) auto;
  gap: 2.5vw;
  align-items: start;
}
.dream-card {
  background: #111824;
  border: 1px solid rgb(255 255 255 / 16%);
  padding: clamp(1.25rem, 2.5vw, 2rem);
  display: grid;
  gap: 1rem;
}
.dream-label {
  display: grid;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: #9ab0c7;
}
input {
  width: 100%;
  min-height: 48px;
  padding: 0.65rem 0.85rem;
  background: #0b0f16;
  color: #e6f0fa;
  border: 1px solid rgb(255 255 255 / 26%);
  font-size: 1rem;
}
.dream-manual-add {
  display: flex;
  gap: 0.6rem;
}
.dream-manual-add input {
  flex: 1;
}
.dream-actions-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.1rem;
}
.dream-upload-lbl {
  cursor: pointer;
}
.dream-count {
  font: 700 1.45rem/1.2 var(--font-mono);
  color: #80efbe;
  margin: 0;
}
.dream-live-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}
.dream-subcount {
  font-size: 0.92rem;
  font-weight: 500;
  color: #9ab0c7;
}
.dream-live {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font: 700 0.78rem/1 var(--font-mono);
  letter-spacing: 0.06em;
  color: #80efbe;
  background: rgb(128 239 190 / 10%);
  border: 1px solid rgb(128 239 190 / 32%);
  padding: 0.35rem 0.65rem;
}
.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #80efbe;
  animation: dream-pulse 1.8s ease-in-out infinite;
}
@keyframes dream-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.8); }
}
.dream-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.dream-chip, .dream-chip-btn {
  font: 500 0.88rem/1.2 var(--font-mono);
  padding: 0.4rem 0.75rem;
  border: 1px solid rgb(255 255 255 / 24%);
  background: #162030;
  color: #e6f0fa;
  border-radius: 0;
}
.dream-chip-btn.is-fresh {
  animation: dream-chip-in 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes dream-chip-in {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
.dream-chip-btn[aria-pressed="true"] {
  background: #80efbe;
  color: #081117;
  border-color: #80efbe;
  font-weight: 700;
}
.dream-chip-btn[aria-pressed="false"] {
  opacity: 0.45;
  text-decoration: line-through;
}
.dream-prompt-preview {
  background: #0b0f16;
  border: 1px solid rgb(255 255 255 / 14%);
  padding: 0.85rem 1rem;
}
.dream-prompt-preview p {
  margin: 0.35rem 0 0;
  font-size: 0.86rem;
  color: #b8c9dc;
}
.dream-qr-col {
  display: grid;
  gap: 0.75rem;
  justify-items: center;
  align-content: start;
}
.dream-copy-link {
  width: 100%;
}
.dream-hint {
  font-family: var(--font-sans, inherit);
  font-size: 0.8rem;
  color: #9ab0c7;
}
.dream-qr {
  background: #ffffff;
  color: #07070A;
  padding: 1rem;
  border-radius: 8px;
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  text-decoration: none;
}
.dream-qr img {
  width: min(32vw, 22rem);
  display: block;
}
.qr-caption {
  font: 700 0.76rem/1 var(--font-mono);
  letter-spacing: 0.08em;
  color: #07070A;
}
.dream-present {
  display: grid;
  gap: 1.5rem;
}
.dream-figure {
  margin: 0;
}
.dream-figure img {
  width: 100%;
  max-height: 62vh;
  object-fit: contain;
  border: 1px solid rgb(255 255 255 / 20%);
  background: #070a0f;
}
.dream-sent {
  border-color: #80efbe;
}
.dream-sent strong {
  color: #80efbe;
  font-size: 1.25rem;
}
.dream-alert {
  color: #ffc177;
  margin: 0;
  font-size: 0.92rem;
}
@media (prefers-reduced-motion: reduce) {
  .live-dot, .dream-chip-btn.is-fresh {
    animation: none;
  }
}
@media (max-width: 800px) {
  .dream-split {
    grid-template-columns: 1fr;
  }
  .dream-qr-col {
    justify-self: center;
  }
  .dream-qr {
    justify-self: center;
  }
  .dream-qr img {
    width: min(76vw, 18rem);
  }
}
</style>
