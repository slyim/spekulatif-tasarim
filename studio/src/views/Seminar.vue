<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import AlarmComparison from './AlarmComparison.vue'
import IstanbulFutures from './IstanbulFutures.vue'
import { SLIDES_META, rooms } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()
const lesson = [
  { title: 'Spekülatif Tasarım', time: 1.25, source: 0, note: 'Hocam, “Rüyalarımızı okuyup izleyebilsek nasıl olurdu?” diye sorduğunda ben de çok merak ettim. İki saate bakalım. Solda ertelemeye basın. Sağda rüyayı oynatın. Bu, İstanbul görselleriyle hazırladığım kurgusal bir kayıt. Sizce bu kaydı kimler izleyebilmeli? Burada aynı nesneye iki farklı soruyla yaklaşıyoruz. Bir tasarım ikisini de sorabilir.' },
  { title: 'Mahremiyet için ödeme yapar mıydınız?', time: 1.75, source: 1, note: 'Önce sınıftan el kaldırarak bir tercih yapmasını isteyin. Rota kaydını kapatın. Ayda 60 yolculuk için farkı gösterin. Ücret ve rota kaydı bu dersin varsayımları. Her gün bu yolu kullanan biri için seçim değişir mi?' },
  { title: 'Spekülatif tasarım nedir?', time: 3.25, source: 2, note: 'Aynı fişi dört açıdan okuyalım. Fişle bir tartışma başlatmak söylemsel tasarımın amacı. “Ya mahremiyet her yolculukta 10 TL olsaydı?” sorusu spekülatif tasarımın çıkış noktası. Bu dünyadan elimize geçen fiş bir tasarım kurgusu örneği. Peki rota kaydının kendiliğinden açık olmasını neden normal karşılıyoruz? Bu da eleştirel tasarımın sorusu.' },
  { title: 'İstanbul 2050', time: 1.5, source: 7, note: 'Koninin geniş alanı mümkün, onun içindeki alan makul, dar alan muhtemel gelecekleri gösteriyor. Kesikli alan bir değer yargısı. Sınıftan bir kıyı seçmesini isteyin. Hangisini bekliyoruz, hangisinde yaşamak istiyoruz? Kıyı yeşillendiğinde orada yaşayanlar mahallede kalabilecek mi? Başlangıçtaki fotoğraf günümüz İstanbul’unu temsil ediyor. Dört gelecek senaryosunun görselleri Gemini ile üretildi. Dunne ve Raby, Speculative Everything, s. 5.' },
  { title: 'Bir saatin çalışması için kaç sinek feda ederdin?', time: 1.75, source: 0, note: 'Önce fotoğrafı gösterin. Bu bir tuzak mı, saat mi? Sinekleri evden uzaklaştırmakla bir saati çalıştırmak için yakalamak arasındaki farkı sorun.' },
  { title: 'Bu evde ne değişmiş?', time: 0.75, source: 9, note: 'Önce gördükleri bir ayrıntıyı tarif etmelerini isteyin. Sonra gazete ve mutfak fotoğraflarını gösterin. Superflux’ın kurguladığı Londra dairesi 2050 civarında geçiyor. Yerleştirmedeki yetiştirme düzenekleri gerçekten çalışıyordu.' },
  { title: 'Fan bozulursa ne olur?', time: 0.75, source: 13, note: 'Önce ilk sonucu alın, sonra onun sonucunu sorun. Bu olasılık zinciri bizim sınıf yorumumuz. Gerçekte neler olduğunu anlamak için hangi haneyle konuşmamız gerekir?' },
  { title: 'Kulaklığını dişine taktırır mıydın?', time: 2, source: 0, note: 'Bu fotoğraf cihazın çalıştığına inanmaya yeter mi? Maketi ve kurgusal şirketi açıklayın. Ardından kendi projenize geçin. Burada dışarıdan gelen sesi yalnızca ben duyuyorum. Peki sadece benim gördüğüm bir şeyi başkaları da görebilseydi?' },
]
const index = computed(() => {
  const n = Number(props.step)
  return Number.isInteger(n) && n >= 1 && n <= lesson.length ? n-1 : 0
})
const slide = computed(() => lesson[index.value])
const notes = ref<HTMLDialogElement>()
let presentingFullscreen = false
const canExpand = document.fullscreenEnabled
const privacy = ref(false)

const lens = ref(0)
const lenses = [
  ['Spekülatif tasarım', 'Ya mahremiyet her yolculukta 10 TL olsaydı?', 'Bir varsayımla başka bir dünya kurarız.'],
  ['Tasarım kurgusu', '“Mahremiyet +10 TL”', 'O dünyanın nasıl işlediğini bir vapur fişinden okuruz.'],
  ['Söylemsel tasarım', 'Mahremiyetin bir fiyatı olmalı mı?', 'Fiş, sınıfta bir tartışma başlatır.'],
  ['Eleştirel tasarım', 'Rota kaydı neden baştan açık?', 'Varsayılan ayarın kimin çıkarına olduğunu sorgularız.'],
]
const clock = ref(0)
const scene = ref(0)
const chain = ref(0)
const tooth = ref(0)
const trips = ref(1)
const gallery = [
  ['Salon', 'Bu odada size tanıdık gelen ilk nesne hangisi?'],
  ['Gazete', 'Başlıktaki gıda krizinin bu evle nasıl bir ilişkisi olabilir?'],
  ['Mutfak', 'Londra, 2050 civarı. Bu rafta sebze yetişiyor.'],
]
const controls = [
  { position: clock, labels: ['Tuzak','Saat','Tartışma'] },
  { position: scene, labels: gallery.map(item => item[0]) },
  { position: chain, labels: ['Arıza','Bakım','Gelir'] },
  { position: tooth, labels: ['Ses','Maket','Kurgu'] },
]
const stages = computed(() => controls[index.value - 4])
const stage = computed({
  get: () => stages.value.position.value,
  set: (n: number) => { stages.value.position.value = n },
})
const room = computed(() => rooms[(scene.value+1)%3])
const effects = [
  ['Bir teknik arıza', 'Gıdayı evde yetiştiriyoruz. Bir sabah düzeneğin fanı durdu.'],
  ['Bir bakım işi', 'Evden biri tamirciyi beklemek için vardiyasını kaçırdı.'],
  ['Bir geçim sorusu', 'Kaybedilen bir günlük ücreti kim karşılayacak?'],
]
const clockStory = [
  'Bu bir saat mi, yoksa bir sinek tuzağı mı?',
  'Şeride yakalanan sineklerden elde edilen enerji motoru ve saati çalıştırıyor.',
  'Sinekleri evden uzaklaştırmakla enerji elde etmek için yakalamak arasında fark var mı?',
]
const toothStory = [
  'Bu tasarımda sesi çene kemiğindeki titreşimler yoluyla yalnızca sen duyuyorsun.',
  'Fotoğrafta bir maket görüyorsun. Bir ürünün çalıştığına inanmak için fotoğrafı yeterli mi?',
  'Tanıtımı yapan MIBEC şirketi de kurgu. Dişindeki sesi kim kapatabilir?',
]
const to = (n: number) => {
  if (n >= 1 && n <= lesson.length) emit('navigate', '/slides?step=' + n)
}
function toggleFull() {
  if (document.fullscreenElement) {
    presentingFullscreen = false
    document.exitFullscreen().catch(() => { presentingFullscreen = true })
  } else {
    presentingFullscreen = true
    document.documentElement.requestFullscreen().catch(() => { presentingFullscreen = false })
  }
}
// Browsers can consume Escape before the page receives keydown in fullscreen.
function syncFull() {
  if (!document.fullscreenElement && presentingFullscreen) emit('navigate', '/')
}
function move(direction: number) {
  const next = index.value + 1 + direction
  if (next < 1 || next > lesson.length) emit('navigate', '/')
  else to(next)
}
function edgeClick(event: MouseEvent) {
  if ((event.target as Element).closest('button,input,label,a,[role=button]')) return
  if (event.clientX < innerWidth * .12) move(-1)
  else if (event.clientX > innerWidth * .88) move(1)
}
let start: Touch | undefined
function startSwipe(event: TouchEvent) {
  start = event.touches.length === 1 && !(event.target as Element).closest('input,label') ? event.touches[0] : undefined
}
function endSwipe(event: TouchEvent) {
  if (!start) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  start = undefined
  if (Math.abs(dx) > Math.max(70, Math.abs(dy))) move(dx < 0 ? 1 : -1)
}
function keys(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('navigate', '/')
    return
  }
  if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || notes.value?.open || (e.target as Element)?.matches('textarea,select')) return
  if ((e.target as Element)?.matches('input') && !['pagedown','pageup','n','f'].includes(e.key.toLowerCase())) return
  if (['ArrowRight','PageDown'].includes(e.key)) to(index.value+2)
  else if (['ArrowLeft','PageUp'].includes(e.key)) to(index.value)
  else if (e.key === ' ' && !(e.target as Element)?.closest('button,a')) to(index.value+2)
  else if (e.key === 'Home') to(1)
  else if (e.key === 'End') to(lesson.length)
  else if (e.key.toLowerCase() === 'n') notes.value?.showModal()
  else if (e.key.toLowerCase() === 'f' && canExpand) toggleFull()
  else return
  e.preventDefault()
}
watch(index, () => {
  notes.value?.close()
  window.scrollTo({ top: 0, behavior: 'instant' })
})
onMounted(() => {
  document.addEventListener('fullscreenchange',syncFull)
  window.addEventListener('keydown',keys)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown',keys)
  document.removeEventListener('fullscreenchange',syncFull)
  if (document.fullscreenElement) document.exitFullscreen()
})
</script>

<template>
  <section class="seminar" aria-label="Spekülatif tasarım sunumu">
    <article @click="edgeClick" @touchstart.passive="startSwipe" @touchend.passive="endSwipe"
      :key="index" :data-step="index+1" :class="{ split: [1,4,5,6,7].includes(index) }">
      <IstanbulFutures v-if="index === 3" />
      <AlarmComparison v-else-if="index === 0" />
      <div v-else class="copy">
        <h1 aria-live="polite">{{ slide.title }}</h1>
        <template v-if="index === 1">
          <p>Eve dönüyorsunuz. Rota bilgilerinizin kaydedilmemesi için biletinize 10 TL ekleniyor.</p>
          <label class="switch">
            <input type="checkbox" v-model="privacy" /> Rotamı gizle (+10 TL)
          </label>
          <label>Yolculuk sayısı <strong>{{ trips }}</strong>
            <input type="range" min="1" max="60" v-model.number="trips" aria-label="Yolculuk sayısı" />
          </label>
        </template>
        <template v-else-if="index === 2">
          <p class="statement">Spekülatif tasarım, olası bir dünyayı nesneler ve deneyimler aracılığıyla somutlaştırır. Bu dünyada yaşamanın sonuçlarını tartışmaya açar.</p>
          <b>Aynı fişe dört açıdan bakalım.</b>
          <div class="sequence">
            <button v-for="([name],i) in lenses" :key="name" :aria-pressed="lens === i"
              @click="lens = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="lens"><strong>{{ lenses[lens][1] }}</strong><p>{{ lenses[lens][2] }}</p></div>
          </div>
          <small>Ders yorumu · Dunne ve Raby (2013), Tharp ve Tharp (2019), Bleecker (2024)</small>
        </template>
        <template v-else-if="stages">
          <small v-if="index === 6">Yerleştirmeden yola çıkan sınıf senaryosu</small>
          <div class="track">
            <input type="range" min="0" :max="stages.labels.length-1" v-model.number="stage"
              :aria-label="slide.title" :aria-valuetext="stages.labels[stage]" />
            <div class="stops">
              <button v-for="(name,i) in stages.labels" :key="name" :aria-pressed="stage === i" @click="stage = i">{{ name }}</button>
            </div>
          </div>
          <div aria-live="polite" class="result">
            <div :key="stage">
              <p v-if="index === 4">{{ clockStory[clock] }}</p>
              <template v-else-if="index === 5">
                <p>{{ gallery[scene][1] }}</p>
                <b v-if="scene === 2">Her gün bakımı kim yapıyor?</b>
              </template>
              <template v-else-if="index === 6"><b>{{ effects[chain][0] }}</b><p>{{ effects[chain][1] }}</p></template>
              <p v-else>{{ toothStory[tooth] }}</p>
            </div>
          </div>
          <a v-if="index === 7" href="#/ruya">Bu rüya kimin? →</a>
        </template>
      </div>
      <figure v-if="index === 5">
        <button class="object gallery" aria-label="Sonraki fotoğraf" @click="scene = (scene+1)%3">
          <img v-for="photo in rooms" :key="photo.file" :src="'./images/projects/' + photo.file + '.jpg'"
            :alt="photo.alt" :aria-hidden="room !== photo" :class="{ shown: photo === room }" />
        </button>
        <figcaption><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux · Mitigation of Shock (London), 2017–2019</a></figcaption>
      </figure>
      <figure v-else-if="index === 4">
        <button class="object flytrap" :data-phase="clock" aria-label="Saatin sonraki aşaması" @click="clock = (clock+1)%3">
          <img :src="'./images/projects/clock.png'" alt="Kırmızı gövdeli saat ve yapışkan şerit" />
        </button>
        <figcaption><a href="./sources/speculative-everything.pdf#page=61" target="_blank" rel="noopener">Auger–Loizeau · Flypaper Robotic Clock, 2009 · s. 50</a></figcaption>
      </figure>
      <figure v-else-if="index === 7">
        <button class="object tooth" :data-phase="tooth" aria-label="İmplantın sonraki aşaması" @click="tooth = (tooth+1)%3">
          <img :src="'./images/projects/tooth.png'" alt="İçinde elektronik devre görünen saydam diş maketi" />
          <span class="wave" :class="{ silent: tooth !== 0 }" aria-hidden="true">
            <i v-for="n in 31" :key="n" :style="{ animationDelay: -n * .27 + 's', height: 20 + (n*37)%80 + '%' }" />
          </span>
          <span v-if="tooth === 2" class="stamp">MIBEC · KURGU</span>
        </button>
        <figcaption><a href="https://s3.amazonaws.com/arena-attachments/747814/f8d21aca3fe4c584e5bf9e75ae53c911.pdf#page=24" target="_blank" rel="noopener">Auger–Loizeau · Audio Tooth Implant, 2001 · Auger (2010), Şekil 6</a></figcaption>
      </figure>
      <div v-else-if="index === 1" class="slip" aria-live="polite">
        <b>Yolculuk fişi</b><small>Kadıköy vapuru · Ders için kurgulandı</small>
        <svg class="route" viewBox="0 0 320 38" aria-hidden="true">
          <path :class="{ private: privacy }" d="M8 26 C72 26 62 8 110 8 S184 30 218 30 S268 9 312 9" pathLength="1" fill="none" stroke="currentColor" stroke-width="2" />
          <circle cx="8" cy="26" r="5"/><circle cx="312" cy="9" r="5"/>
        </svg>
        <dl>
          <div><dt>Yolculuk</dt><dd>{{ trips }} × 30 TL</dd></div>
          <div><dt>Bilet</dt><dd>{{ trips * 30 }} TL</dd></div>
          <div><dt>Mahremiyet</dt><dd>{{ privacy ? '+' + trips * 10 : 0 }} TL</dd></div>
          <div><dt>Rota kaydı</dt><dd>{{ privacy ? 'Kapalı' : 'Açık' }}</dd></div>
          <div><dt>Toplam</dt><dd :key="privacy ? 1 : 0">{{ trips * (privacy ? 40 : 30) }} TL</dd></div>
        </dl>
      </div>
      <button v-else-if="index === 6" class="object" aria-label="Bir sonraki sonucu göster" @click="chain = (chain+1)%3">
        <svg :data-phase="chain" class="instrument" viewBox="-160 -160 320 320" aria-hidden="true">
          <g fill="none" stroke="black" stroke-width="2">
            <rect x="-148" y="-148" width="296" height="296" rx="18"/>
            <circle r="136"/><circle v-for="i in 4" :key="i" cx="130" cy="130" r="5" :transform="'rotate('+i*90+')'"/>
          </g>
          <g class="rotor" :key="chain" :class="{ stopped: chain > 0 }">
            <path v-for="i in 7" :key="i" :transform="'rotate('+i*360/7+')'" d="M-8 -16 Q-56 -95 1 -126 Q44 -128 72 -103 Q6 -101 12 -16Z"/>
            <circle r="25"/><circle r="7" fill="white"/>
          </g>
          <circle v-for="i in 4" :key="i" :r="i*24+24" fill="none" stroke="black" stroke-width=".8"/>
          <g v-if="chain === 2" stroke="currentColor" stroke-width="4" class="hands">
            <path d="M0 -89V0L56 35" fill="none"/><circle r="6"/>
          </g>
        </svg>
      </button>
    </article>
    <span class="page-number" :class="{ overlay: index === 3 }">{{ index + 1 }} / {{ lesson.length }}</span>
    <dialog ref="notes" aria-label="Konuşmacı notları">
      <button @click="notes?.close()">Kapat</button>
      <h2>Konuşmacı notları</h2>
      <small>{{ slide.time.toLocaleString('tr-TR') }} dk · {{ slide.title }}</small>
      <p>{{ slide.note }}</p>
      <p v-if="index === 3">Bugün · <a href="https://unsplash.com/photos/oX244DoPdb4" target="_blank" rel="noopener">Julien Goettelmann, Unsplash, 27 Aralık 2025</a></p>
      <p v-if="index === lesson.length - 1"><a href="#/ruya">İsteğe bağlı etkinliği aç · Bu rüya kimin?</a></p>
      <div v-if="slide.source" class="sources">
        <template v-for="(item,i) in SLIDES_META[slide.source-1].sourceItems" :key="i">
          <a v-if="item.href" :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
          <span v-else>{{ item.label }}</span>{{ item.textAfter }}
        </template>
      </div>
      <small>PgUp / PgDn Slayt değiştir · ← / → Sürgüyü ayarla · N Notlar · F Tam ekran · Esc Sunumdan çık</small>
    </dialog>
  </section>
</template>


<style scoped>
.seminar {
  --edge: clamp(24px,5vw,110px);
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  max-width: 1920px;
  margin: auto;
  font-size: clamp(18px,min(1.72vw,3.12vh),34px);
  line-height: 1.45;
}
article {
  flex: 1;
  display: grid;
  align-items: center;
  padding: 4vh var(--edge);
}
article[data-step="4"] { padding: 0; align-items: stretch; }
.split { grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: 5vw; }
.copy { display: grid; gap: clamp(1rem,3vh,2.6rem); min-width: 0; }
h1 { font-size: clamp(2.5rem,min(5.2vw,8.8vh),6rem); line-height: 1.12; margin: 0; }
.split h1 { font-size: clamp(2rem,min(4.2vw,7.5vh),5rem); }
[data-step="1"] { padding-inline: 2vw; }
p, dl { margin: 0; }
b + p, p + b { display: block; margin-top: .6em; }
.statement { font-size: 1.36em; max-width: 54ch; line-height: 1.42; text-wrap: pretty; }
small, figcaption, .sources { font-size: clamp(.8rem,1.05vw,1.1rem); line-height: 1.5; color: #333; }
figure img { max-height: 70vh; object-fit: contain; }
[data-step="5"] img { max-height: 65vh; }
figure { text-align: center; }
figcaption a { text-decoration: none; }
figcaption a:hover { text-decoration: underline; }
[data-step="5"] p { font-size: .94em; }
[data-step="5"] .copy { gap: 1em; }

button { font-size: max(.76em, 15px); border-radius: 0; padding: .6em .9em; min-height: 42px; width: fit-content; }
button:hover:not(:disabled) { background: #eee; color: black; }
.sequence { display: grid; grid-template-columns: repeat(4,1fr); }
.sequence button { font: inherit; text-align: left; padding: .65em .25em; width: 100%; border: 0; border-top: 1px solid #8290a3; }
.sequence button[aria-pressed=true], .sequence button:hover:not(:disabled) { color: white; background: #101826; }
.reading { min-height: 5.2em; }
.reading strong { font-size: 1.4em; text-wrap: balance; }
.route { width: 100%; margin: .6em 0; }
.route path { stroke-dasharray: 1; }
.route .private { stroke-dashoffset: 1; }
.slip { margin: auto; width: min(100%,21em); border-top: 3px solid; padding: 1.3em; box-shadow: 0 16px 42px #14285020,0 2px 5px #14285012; }
.slip b { font-size: 1.5em; }
.slip small { display: block; margin-bottom: .3em; }
dl div { display: flex; justify-content: space-between; gap: .5em; padding: .55em 0; border-top: 1px dashed; }
dd { margin: 0; text-align: right; }
dl div:last-child { border-top: 1px solid; font-weight: 700; }
input[type="range"] {
  display: block; width: 100%; height: 44px; margin: 0; padding: 0; border: none;
  appearance: none; background: linear-gradient(black,black) center / 100% 2px no-repeat; cursor: ew-resize;
}
input[type="range"]::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; border-radius: 50%; background: black; }
input[type="range"]::-moz-range-thumb { width: 22px; height: 22px; border: none; border-radius: 50%; background: black; }
label strong { float: right; }
.switch { display: flex; align-items: center; gap: .6em; cursor: pointer; min-height: 44px; }
.switch input { appearance: none; width: 2.3em; height: 1.25em; border-radius: 1em; border: 2px solid black; padding: 0; margin: 0; cursor: pointer; }
.switch input::before { content: ""; display: block; width: .85em; height: .85em; background: black; border-radius: 50%; margin: calc(.2em - 2px); }
.switch input:checked { background: black; }
.switch input:checked::before { transform: translateX(1.05em); background: white; }
.stops { display: flex; justify-content: space-between; }
.stops button { padding: 0; border: none; font-size: clamp(14px,1.36vw,24px); }
.stops button[aria-pressed=true] { background: white; font-weight: bold; text-decoration: underline; text-underline-offset: .3em; }
[data-step="8"] .track { margin: 2vh 2.5em; }
.result { min-height: 6em; }
.instrument { width: 100%; max-height: 60vh; display: block; }
button.object, button.object:hover:not(:disabled) {
  display: grid; place-items: center; width: 100%; padding: 0; border: none;
  position: relative; background: white; overflow: hidden; cursor: pointer;
}
.gallery img { grid-area: 1/1; opacity: 0; }
.gallery img.shown { opacity: 1; }
.flytrap[data-phase="1"] img { transform: scale(1.65); }
.flytrap[data-phase="2"] img { filter: grayscale(1); }
.tooth img { max-height: 58vh; }
.tooth[data-phase="1"] img { transform: scale(1.45); }
.wave { display: flex; align-items: center; gap: .23em; height: 1.65em; margin-block: .4em; }
.wave.silent { visibility: hidden; }
.wave i { background: #375580; width: .13em; }
.stamp { position: absolute; transform: rotate(-10deg); padding: .3em .6em; border: 3px solid; background: #fffE; font-weight: bold; }
.instrument[data-phase="1"] .rotor { fill: #687d99; }
.instrument[data-phase="2"] .rotor { fill: #e1e7ef; }

@keyframes reveal { from { opacity: 0; } }
@keyframes sound { to { transform: scaleY(.16); } }
@keyframes elapsed { from { transform: rotate(-270deg); } }
@media (prefers-reduced-motion: no-preference) {
  .switch input::before { transition: transform .18s ease-out; }
  .slip { animation: print-slip .65s ease-out; }
  dl div:last-child dd { animation: tally .25s ease-out; }
  .sequence { animation: unfold 1s ease-out; }
  .rotor:not(.stopped) { animation: halt 2.8s cubic-bezier(.15,.6,.32,1) both; }
  article:not([data-step="4"]), .reading > div, .result > div, .stamp { animation: reveal .72s ease-out both; }
  .route path { transition: stroke-dashoffset 1s ease; }
  .object img { transition: opacity 1.1s ease, transform 1.35s ease, filter .9s ease; }
  .wave:not(.silent) i { animation: sound .9s ease-in-out infinite alternate; }
  .hands { animation: elapsed 1.7s ease-out; }
  .rotor.stopped { animation: reveal .65s ease-out; }
}
@keyframes halt { from { transform: rotate(-540deg); } to { transform: rotate(0); } }
@keyframes unfold { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes print-slip { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes tally { from { transform: translateY(-.4em); opacity: 0; } }
.page-number {
  align-self: flex-end;
  margin: 0 var(--edge) 1rem;
  font: 500 clamp(14px,1.1vw,19px) var(--font-mono);
  color: #444;
  pointer-events: none;
}
.page-number.overlay {
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 2;
  color: white;
  text-shadow: 0 1px 3px black;
}
dialog { width: min(94%,44rem); padding: 2rem; border: 1px solid; font-size: 1.1rem; }
dialog button { float: right; }
dialog p, .sources { margin: 1.5rem 0; }
dialog::backdrop { background: rgb(0 0 0 / 45%); }
@media (max-width: 800px) {
  .seminar { --edge: 1.1rem; }
  article { padding-block: 2vh; }
  .copy { gap: 1rem; }
  .sequence { grid-template-columns: 1fr 1fr; font-size: .87em; }
  .split { grid-template-columns: 1fr; gap: 1.1rem; }
  h1, .split h1 { font-size: clamp(1.85rem,7.6vw,3rem); overflow-wrap: anywhere; }
  .statement { font-size: 1.08em; }
  .reading { min-height: 8em; }
  .reading strong { font-size: 1.18em; }
  .instrument { max-height: 34vh; }
  [data-step="8"] .track { margin-inline: 1.6em; }
  .result { min-height: 0; }
  [data-step="6"] .result { min-height: 6em; }
  [data-step="5"] img { max-height: 29vh; }
  [data-step="5"] .copy { gap: .7em; }
  figure img, .tooth img { max-height: 35vh; }
}
</style>
