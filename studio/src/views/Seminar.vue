<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { SLIDES_META, rooms } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()
const lesson = [
  { title: 'Spekülatif Tasarım', time: 1.25, source: 9, note: 'Bu mutfakta hangi ayrıntı size alışılmadık geliyor? Birkaç gözlem alın. Tasarımın bir gelecek tahmininden çok, farklı bir hayatı hayal edip tartışmaya yarayabileceğini söyleyin. Bu mutfağa birazdan döneceğiz.' },
  { title: 'Mahremiyet için ödeme yapar mıydınız?', time: 1.75, source: 1, note: 'Önce sınıftan el kaldırarak bir tercih yapmasını isteyin. Rota kaydını kapatın. Ayda 60 yolculuk için farkı gösterin. Ücret ve rota kaydı bu dersin varsayımları. Her gün bu yolu kullanan biri için seçim değişir mi?' },
  { title: 'Spekülatif tasarım nedir?', time: 3.25, source: 2, note: 'Aynı fişi dört açıdan okuyalım. Fişle bir tartışma başlatmak söylemsel tasarımın amacı. “Ya mahremiyet her yolculukta 10 TL olsaydı?” sorusu spekülatif tasarımın çıkış noktası. Bu dünyadan elimize geçen fiş bir tasarım kurgusu örneği. Peki rota kaydının kendiliğinden açık olmasını neden normal karşılıyoruz? Bu da eleştirel tasarımın sorusu.' },
  { title: 'Hangi gelecek?', time: 1.5, source: 7, note: 'Koni bugünden sağa doğru genişliyor. Aynı yolculuğu dört farklı soruyla okuyun. Tercih edilen bölgeyi kimin çizdiğini sorun. Bir kişinin beklediği gelecek, istediği gelecekten farklı olabilir.' },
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
const full = ref(false)
const canExpand = document.fullscreenEnabled
const privacy = ref(false)

const future = ref(0)
const clock = ref(0)
const scene = ref(0)
const chain = ref(0)
const tooth = ref(0)
const trips = ref(1)
const lenses = [
  ['Muhtemel', 'Bugünkü eğilimler sürerse ne bekleriz?', 'Her geçiş, telefonumuzdaki yolculuk geçmişine eklenebilir.'],
  ['Makul', 'Hangi değişim bunu inandırıcı kılar?', 'İşletmeler veri paylaşanlara indirim sunarsa iki ayrı tarife oluşabilir.'],
  ['Mümkün', 'Ya yolcular rotayı belirleseydi?', 'Vapur her sabah yolcuların seçtiği iskelelere göre yeni bir rota çizebilir.'],
  ['Tercih edilen', 'Kimin için hangi gelecek daha iyi?', 'Rotamı gizlediğimde de aynı ücreti ödemek isterdim. Peki ya sen?'],
]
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
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen()
}
function syncFull() { full.value = !!document.fullscreenElement }
function keys(e: KeyboardEvent) {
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
  syncFull()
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
    <article :key="index" :data-step="index+1" :class="{ split: [0,1,4,5,6,7].includes(index) }">
      <div class="copy">
        <h1 aria-live="polite">{{ slide.title }}</h1>
        <template v-if="index === 0">
          <p>Gündelik bir nesne, başka türlü yaşayabileceğimizi nasıl gösterir?</p>
          <small>YTÜ · Tasarım Teorisi · 2026</small>
        </template>
        <template v-else-if="index === 1">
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
            <p><b>Spekülatif tasarım</b>Ya mahremiyet her yolculukta 10 TL olsaydı?</p>
            <p><b>Tasarım kurgusu</b>Fişte “Mahremiyet +10 TL” yazıyor.</p>
            <p><b>Söylemsel tasarım</b>Mahremiyetin bir fiyatı olmalı mı?</p>
            <p><b>Eleştirel tasarım</b>Rota kaydı neden baştan açık?</p>
          </div>
          <small>Ders yorumu · Dunne ve Raby (2013), Tharp ve Tharp (2019), Bleecker (2024)</small>
        </template>
        <template v-else-if="index === 3">
          <small>Bir bölge seçin. Aynı yolculuğu dört farklı açıdan düşünün.</small>
          <div class="diagram">
            <svg viewBox="0 0 520 300" role="group" :aria-label="'Gelecekler konisi. Seçilen alan: ' + lenses[future][0]">
              <g stroke="currentColor" stroke-width="1.5">
                <path v-for="i in [2,1,0]" :key="i" role="button" tabindex="0" :aria-label="lenses[i][0]" :aria-pressed="future === i"
                  @click="future = i" @keydown.enter.prevent="future = i" @keydown.space.prevent="future = i" :d="`M56 146 L470 ${105-i*44} V${187+i*44} Z`" :fill="future === i ? '#111' : 'white'" />
                <ellipse role="button" tabindex="0" :aria-label="lenses[3][0]" :aria-pressed="future === 3"
                  @click="future = 3" @keydown.enter.prevent="future = 3" @keydown.space.prevent="future = 3" cx="382" cy="108" rx="79" ry="54" :fill="future === 3 ? '#111' : 'transparent'" stroke-dasharray="6 5" />
                <circle cx="56" cy="146" r="6"/>
              </g>
              <text x="250" y="151" text-anchor="middle" :fill="future === 0 ? 'white' : 'black'">Muhtemel</text>
              <text x="460" y="211" text-anchor="end" :fill="future === 1 ? 'white' : 'black'">Makul</text>
              <text x="460" y="246" text-anchor="end" :fill="future === 2 ? 'white' : 'black'">Mümkün</text>
              <text x="382" y="97" text-anchor="middle" :fill="future === 3 ? 'white' : 'black'" stroke="white" :stroke-width="future === 3 ? 0 : 4" paint-order="stroke">Tercih edilen</text>
              <text x="21" y="177">Bugün</text><text x="394" y="297">Gelecek</text>
            </svg>
            <div aria-live="polite"><b>{{ lenses[future][1] }}</b><p>{{ lenses[future][2] }}</p><p v-if="future === 3">Beklediğimiz gelecek ile istediğimiz gelecek aynı mı?</p></div>
          </div>
          <small>Dunne ve Raby, Speculative Everything, s. 5 · Stuart Candy’den uyarlama</small>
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
            <p v-if="index === 4">{{ clockStory[clock] }}</p>
            <template v-else-if="index === 5">
              <p>{{ gallery[scene][1] }}</p>
              <b v-if="scene === 2">Her gün bakımı kim yapıyor?</b>
            </template>
            <template v-else-if="index === 6"><b>{{ effects[chain][0] }}</b><p>{{ effects[chain][1] }}</p></template>
            <p v-else>{{ toothStory[tooth] }}</p>
          </div>
          <a v-if="index === 7" href="#/ruya">Bu rüya kimin? →</a>
        </template>
      </div>
      <figure v-if="index === 0 || index === 5">
        <img :key="scene" :src="'./images/projects/' + (index === 5 ? room.file : 'kitchen') + '.jpg'" :alt="index === 5 ? room.alt : rooms[0].alt" />
        <figcaption><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux · Mitigation of Shock (London), 2017–2019</a></figcaption>
      </figure>
      <figure v-else-if="index === 4">
        <img :src="'./images/projects/clock.png'" alt="Kırmızı gövdeli saat ve yapışkan şerit" />
        <figcaption><a href="./sources/speculative-everything.pdf#page=61" target="_blank" rel="noopener">Auger–Loizeau · Flypaper Robotic Clock, 2009 · s. 50</a></figcaption>
      </figure>
      <figure v-else-if="index === 7">
        <img :src="'./images/projects/tooth.png'" alt="İçinde elektronik devre görünen saydam diş maketi" />
        <figcaption><a href="https://s3.amazonaws.com/arena-attachments/747814/f8d21aca3fe4c584e5bf9e75ae53c911.pdf#page=24" target="_blank" rel="noopener">Auger–Loizeau · Audio Tooth Implant, 2001 · Auger (2010), Şekil 6</a></figcaption>
      </figure>
      <div v-else-if="index === 1" class="slip" aria-live="polite">
        <b>Yolculuk fişi</b><small>Kadıköy vapuru · Ders için kurgulandı</small>
        <dl>
          <div><dt>Yolculuk</dt><dd>{{ trips }} × 30 TL</dd></div>
          <div><dt>Bilet</dt><dd>{{ trips * 30 }} TL</dd></div>
          <div><dt>Mahremiyet</dt><dd>{{ privacy ? '+' + trips * 10 : 0 }} TL</dd></div>
          <div><dt>Rota kaydı</dt><dd>{{ privacy ? 'Kapalı' : 'Açık' }}</dd></div>
          <div><dt>Toplam</dt><dd :key="privacy ? 1 : 0">{{ trips * (privacy ? 40 : 30) }} TL</dd></div>
        </dl>
      </div>
      <svg v-else-if="index === 6" class="instrument" viewBox="-160 -160 320 320" aria-hidden="true">
        <g fill="none" stroke="black" stroke-width="2">
          <rect x="-148" y="-148" width="296" height="296" rx="18"/>
          <circle r="136"/><circle v-for="i in 4" :key="i" cx="130" cy="130" r="5" :transform="'rotate('+i*90+')'"/>
        </g>
        <g class="rotor" :class="{ stopped: chain > 0 }">
          <path v-for="i in 7" :key="i" :transform="'rotate('+i*360/7+')'" d="M-8 -16 Q-56 -95 1 -126 Q44 -128 72 -103 Q6 -101 12 -16Z"/>
          <circle r="25"/><circle r="7" fill="white"/>
        </g>
        <circle v-for="i in 4" :key="i" :r="i*24+24" fill="none" stroke="black" stroke-width=".8"/>
      </svg>
    </article>
    <nav aria-label="Sunum denetimleri">
      <button @click="emit('navigate','/')">Çıkış</button>
      <button @click="notes?.showModal()" aria-keyshortcuts="N">Notlar</button>
      <button v-if="canExpand" @click="toggleFull" aria-keyshortcuts="F">{{ full ? 'Küçült' : 'Tam ekran' }}</button>
      <button class="back" :disabled="!index" @click="to(index)">Geri</button>
      <select aria-label="Slayta git" :value="index+1" @change="to(Number(($event.target as HTMLSelectElement).value))">
        <option v-for="(item,i) in lesson" :key="item.title" :value="i+1">{{ i+1 }} / {{ lesson.length }} · {{ item.title }}</option>
      </select>
      <button class="forward" @click="to(index === lesson.length-1 ? 1 : index+2)">{{ index === lesson.length-1 ? 'Başa dön' : 'İleri' }}</button>
    </nav>
    <dialog ref="notes" aria-label="Konuşmacı notları">
      <button @click="notes?.close()">Kapat</button>
      <h2>Konuşmacı notları</h2>
      <small>{{ slide.time.toLocaleString('tr-TR') }} dk · {{ slide.title }}</small>
      <p>{{ slide.note }}</p>
      <p v-if="index === lesson.length - 1"><a href="#/ruya">İsteğe bağlı etkinliği aç · Bu rüya kimin?</a></p>
      <div v-if="slide.source" class="sources">
        <template v-for="(item,i) in SLIDES_META[slide.source-1].sourceItems" :key="i">
          <a v-if="item.href" :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
          <span v-else>{{ item.label }}</span>{{ item.textAfter }}
        </template>
      </div>
      <small>PgUp / PgDn Slayt değiştir · ← / → Sürgüyü ayarla · N Notlar · F Tam ekran · Esc Kapat</small>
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
.split { grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: 5vw; }
.copy { display: grid; gap: clamp(1rem,3vh,2.6rem); min-width: 0; }
h1 { font-size: clamp(2.5rem,min(5.2vw,8.8vh),6rem); line-height: 1.12; margin: 0; }
.split h1 { font-size: clamp(2rem,min(4.2vw,7.5vh),5rem); }
[data-step="1"] h1 { font-size: min(7vw,12vh,8rem); }
[data-step="1"] p { max-width: 30ch; }
[data-step="1"] small { margin-top: 4vh; }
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
.choices { display: flex; flex-wrap: wrap; align-items: center; gap: .45em; }
button, select { font-size: max(.76em, 15px); border-radius: 0; padding: .6em .9em; min-height: 42px; width: fit-content; }
button.forward { background: black; color: white; border-color: black; }
button:hover:not(:disabled) { background: #eee; color: black; }
.sequence { display: grid; grid-template-columns: repeat(4,1fr); gap: 1.3em; border-top: 1px solid; padding-top: 1em; }
.sequence b { display: block; margin-bottom: .4em; }
.diagram { display: grid; grid-template-columns: 1.1fr 1fr; gap: 5vw; align-items: center; }
.diagram svg { width: 100%; max-height: 42vh; font-size: 16px; }
.slip { margin: auto; width: min(100%,21em); border-block: 3px solid; padding: 1em 0; }
.slip b { font-size: 1.5em; }
.slip small { display: block; margin-bottom: 2em; }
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
.diagram [role=button] { cursor: pointer; }
.diagram text { pointer-events: none; }
.diagram [role=button]:focus-visible { outline: 2px dotted; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .switch input::before { transition: transform .18s ease-out; }
  .slip { animation: print-slip .65s ease-out; }
  dl div:last-child dd { animation: tally .25s ease-out; }
  .diagram svg, .sequence { animation: unfold .8s ease-out; }
  .diagram path, .diagram ellipse, .diagram text { transition: fill .2s; }
  .rotor:not(.stopped) { animation: halt 2.8s cubic-bezier(.15,.6,.32,1) both; }
  .arc { transition: stroke-dasharray .16s ease-out; }
  .hand { transition: transform .16s ease-out; }
  [data-step="5"] img, [data-step="6"] img { animation: unfold .28s ease-out; }
}
@keyframes halt { from { transform: rotate(-540deg); } to { transform: rotate(0); } }
@keyframes unfold { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes print-slip { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes tally { from { transform: translateY(-.4em); opacity: 0; } }
nav { display: flex; align-items: center; padding: .7em var(--edge); border-top: 1px solid #bbb; gap: .5em; }
nav button, nav select { font: 500 clamp(14px,1.05vw,18px) var(--font-mono); border: 0; }
nav .back { margin-left: auto; }
nav select { width: 12ch; cursor: pointer; }
dialog { width: min(94%,44rem); padding: 2rem; border: 1px solid; font-size: 1.1rem; }
dialog button { float: right; }
dialog p, .sources { margin: 1.5rem 0; }
dialog::backdrop { background: rgb(0 0 0 / 45%); }
@media (max-width: 800px) {
  .seminar { --edge: 1.1rem; }
  article { padding-block: 2vh; }
  .copy { gap: 1rem; }
  .split, .sequence, .diagram { grid-template-columns: 1fr; gap: 1.1rem; }
  h1, .split h1 { font-size: clamp(1.85rem,7.6vw,3rem); overflow-wrap: anywhere; }
  [data-step="1"] h1 { font-size: 13vw; }
  [data-step="1"] small { margin: 0; }
  .statement { font-size: 1.12em; }
  .instrument { max-height: 34vh; }
  [data-step="8"] .track { margin-inline: 1.6em; }
  .result { min-height: 0; }
  [data-step="6"] .result { min-height: 6em; }
  [data-step="5"] img { max-height: 29vh; }
  [data-step="5"] .copy { gap: .7em; }
  figure img { max-height: 40vh; }
  nav { position: sticky; bottom: 0; background: white; padding: .3em; flex-wrap: wrap; gap: 0; justify-content: space-around; }
  nav button, nav select { font-size: 12px; padding-inline: .48em; }
  nav .back { margin-left: 0; }
  nav select { width: 10ch; }
}
</style>
