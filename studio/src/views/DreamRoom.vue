<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import QRCode from 'qrcode'

const props = defineProps<{ guest: boolean; query: URLSearchParams }>()
const pin = ref(sessionStorage.getItem('presenter') || '')
const room = ref(props.guest ? props.query.get('room') : sessionStorage.getItem('room'))
const word = ref('')
const sent = ref(false)
const busy = ref(false)
const error = ref('')
const count = ref(0)
const link = ref('')
const qr = ref('')
let timer: number
let active = true
onUnmounted(() => { active = false; clearTimeout(timer) })

async function request(action: string) {
  const participant = localStorage.getItem('participant') || crypto.randomUUID()
  if (props.guest) localStorage.setItem('participant', participant)
  const response = await fetch('/api/dream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(!props.guest && { Authorization: 'Bearer ' + pin.value.trim() }) },
    body: JSON.stringify({ action, room: room.value, participant, word: word.value.trim().normalize() }),
  })
  if (response.status === 409 && !props.guest) {
    room.value = null
    sessionStorage.removeItem('room')
  }
  if (!response.ok) {
    const messages: Record<number,string> = {
      400: 'En fazla 32 harften oluşan tek kelime yaz.',
      403: 'Sunucu anahtarını kontrol et.',
      409: props.guest ? 'Bu tarayıcıdan yanıt gönderilmiş veya oturum kapanmış.' : 'Oturum sona erdi. Yeni bir oturum açabilirsin.',
    }
    throw new Error(messages[response.status] || 'Oturuma ulaşılamadı. Bağlantını kontrol et.')
  }
  return response.json()
}
async function poll() {
  if (!active || !room.value || busy.value) return
  try {
    const data = await request('read')
    if (busy.value) return
    count.value = data.words.length
    error.value = ''
  } catch (e) { error.value = (e as Error).message }
  if (active && room.value && !busy.value) timer = window.setTimeout(poll, 2500)
}
async function displayRoom() {
  link.value = location.origin + location.pathname + '#/katil?room=' + room.value
  qr.value = await QRCode.toDataURL(link.value, { width: 512, margin: 4 })
  poll()
}
if (!props.guest && room.value) displayRoom()

async function submit() {
  if (busy.value) return
  busy.value = true
  clearTimeout(timer)
  error.value = ''
  try {
    if (props.guest) {
      await request('submit')
      sent.value = true
    } else if (!room.value) {
      room.value = (await request('open')).room
      sessionStorage.setItem('presenter',pin.value.trim())
      sessionStorage.setItem('room',room.value!)
    } else {
      const data = await request('close')
      sessionStorage.removeItem('room')
      room.value = null
      sessionStorage.setItem('dreamWords',data.words.join(', '))
      sessionStorage.setItem('canGenerate', String(data.canGenerate))
      location.assign('./sources/ortak-ruya.html')
    }
  } catch (e) { error.value = (e as Error).message }
  finally {
    busy.value = false
    if (!props.guest && room.value) displayRoom()
  }
}
</script>

<template>
  <section class="dream">
    <a v-if="!guest" href="#/">← Spekülatif Tasarım</a>
    <h1>Bu rüya kimin?</h1>
    <p v-if="sent" role="status">Kelimen sınıfa ulaştı. Şimdi birlikte ekrana bakalım.</p>
    <form v-else @submit.prevent="submit">
      <div>
        <h2>Bir rüyandan tek bir kelime kalsaydı, hangisi olurdu?</h2>
        <p>İstersen uydurabilir ya da sadece izleyebilirsin. İsim veya özel bilgi yazma. Kelimeler sınıfta gösterilebilir ve görsel üretmek için bir yapay zekâ aracına aktarılabilir.</p>
        <template v-if="guest">
          <label>Tek kelime<input v-model="word" maxlength="32" required autocomplete="off" placeholder="Örneğin sis"></label>
          <button :disabled="busy || !room || !word.trim()">Gönder</button>
        </template>
        <template v-else-if="room">
          <p aria-live="polite">{{ count }} kelime geldi · QR kodu okut ve katıl.</p>
          <button :disabled="busy">Katılımı bitir ve kelimeleri incele</button>
        </template>
        <template v-else>
          <label>Sunucu anahtarı<input v-model="pin" type="password" required autocomplete="off"></label>
          <button :disabled="busy">Sınıfa bir saatlik oturum aç</button>
          <p><a href="./sources/ortak-ruya.html">Kelimeleri elle gir</a></p>
        </template>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
      <a v-if="!guest && room && qr" :href="link" target="_blank" rel="noopener"><img :src="qr" alt="Katılım bağlantısını aç"></a>
    </form>
  </section>
</template>

<style scoped>
.dream { max-width: 82rem; padding: 5vh 6vw; margin: auto; font: 1.1rem/1.5 'Chivo Mono',monospace; color: #141414; }
.dream h1 { font: 700 clamp(3rem,7vw,6rem)/1.1 'Chivo Mono',monospace; margin: .6em 0; }
.dream h2 { font: 600 clamp(1.5rem,2.5vw,2.4rem)/1.2 'Chivo Mono',monospace; }
.dream form { display: flex; align-items: center; gap: 4vw; }
.dream form div { max-width: 52ch; min-width: 0; }
.dream img { width: min(37vw,28rem); max-width: none; }
.dream p { margin: 1.4em 0; }
.dream input, .dream button { display: block; font: inherit; color: black; background: white; padding: .7em; border: 1px solid; margin: .5em 0; width: 100%; }
.dream button { background: #111; color: white; cursor: pointer; }
.dream button:disabled { opacity: .55; }
.dream a { color: inherit; text-decoration: underline; }
@media(max-width:760px) { .dream form { flex-direction: column; } .dream img { width: min(80vw,20rem); } }
</style>
