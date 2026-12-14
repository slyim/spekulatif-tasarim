<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { SLIDES_META, UMK_WORLDS, photos, rooms } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()
const lesson = [
  { title: 'Spekülatif Tasarım', time: 1, source: 9, note: 'Bu mutfakta hangi ayrıntı size alışılmadık geliyor? Birkaç gözlem alın. Tasarımın bir gelecek tahmininden çok, farklı bir hayatı hayal edip tartışmaya yarayabileceğini söyleyin. Bu mutfağa birazdan döneceğiz.' },
  { title: 'Mahremiyet için ödeme yapar mıydınız?', time: 2, source: 1, note: 'Önce sınıftan el kaldırarak bir tercih yapmasını isteyin. Rota kaydını kapatın. Ayda 60 yolculuk için farkı gösterin. Ücret ve rota kaydı bu dersin varsayımları. Her gün bu yolu kullanan biri için seçim değişir mi?' },
  { title: 'Spekülatif tasarım nedir?', time: 2, source: 2, note: 'Aynı fişi dört açıdan okuyalım. Fişle bir tartışma başlatmak söylemsel tasarımın amacı. “Ya mahremiyet her yolculukta 10 TL olsaydı?” sorusu spekülatif tasarımın çıkış noktası. Bu dünyadan elimize geçen fiş bir tasarım kurgusu örneği. Peki rota kaydının kendiliğinden açık olmasını neden normal karşılıyoruz? Bu da eleştirel tasarımın sorusu.' },
  { title: 'Hangi gelecek?', time: 3, source: 7, note: 'Koni bugünden sağa doğru genişliyor. Aynı yolculuğu dört farklı soruyla okuyun. Tercih edilen bölgeyi kimin çizdiğini sorun. Bir kişinin beklediği gelecek, istediği gelecekten farklı olabilir.' },
  { title: 'Dört toplum, dört araç', time: 3, source: 6, note: 'Dunne ve Raby’nin 2013 tarihli United Micro Kingdoms projesinde ulaşım, dört farklı toplumsal düzeni görünür kılar. İki aracı karşılaştırın. Hangi araçta kiminle yolculuk edeceğinize siz karar verebiliyorsunuz?' },
  { title: 'Bu evde ne değişmiş?', time: 3, source: 9, note: 'Önce gördükleri bir ayrıntıyı tarif etmelerini isteyin. Sonra gazete ve mutfak fotoğraflarını gösterin. Superflux’ın kurguladığı Londra dairesi 2050 civarında geçiyor. Yerleştirmedeki yetiştirme düzenekleri gerçekten çalışıyordu.' },
  { title: 'Fan bozulursa ne olur?', time: 2, source: 13, note: 'Önce ilk sonucu alın, sonra onun sonucunu sorun. Bu olasılık zinciri bizim sınıf yorumumuz. Gerçekte neler olduğunu anlamak için hangi haneyle konuşmamız gerekir?' },
  { title: 'Bir dünya nasıl kurulur?', time: 2, source: 2, note: 'Sınıftan gündelik bir alışkanlık seçmesini isteyin. Örnekte gece otobüsünü kullanıyoruz. Her adımda yalnızca bir ayrıntı ekleyin. Nesnenin hangi kurala işaret ettiğini birlikte bulun.' },
  { title: 'Son otobüsü kim belirler?', time: 2, source: 14, note: 'Kurgusal bir mahallede son sefer saatini oyluyoruz. Selin iş başındayken oy kullanamıyor. Süreyi önce beş, sonra altı saate çıkarın. Telefonu olmayan komşuları düşünün. Başka kimlerin hâlâ dışarıda kaldığını sorun.' },
  { title: 'Daha fazla sorun yaratmak için tasarım yapar mıydınız?', time: 4, source: 2, note: 'Soruyu okuyup bir süre sessiz kalın. Farklı görüşlere yer verin. Gerekirse fişteki mahremiyet ücretini hatırlatın. Bir sorunu ortaya çıkarmakla yeni bir sorun yaratmak arasındaki farkı sınıfın tartışmasına bırakın.' },
  { title: 'Bugüne dönelim', time: 1, source: 16, note: 'Açılıştaki fişi hatırlatın. Sınıftan bugünkü bir ulaşım uygulamasında değiştireceği tek bir varsayımı ve bunu nasıl görünür kılacağını söylemesini isteyin.' },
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
const chosePrivacy = ref(false)
const future = ref(0)
const world = ref(0)
const scene = ref(0)
const chain = ref(0)
const method = ref(0)
const trips = ref(1)
const hours = ref(1)
const deadline = computed(() => String((19 + hours.value) % 24).padStart(2,'0') + '.00')
const lenses = [
  ['Muhtemel', 'Bugünkü eğilimler sürerse ne bekleriz?', 'Uygulamalar daha fazla yolculuk verisi toplayabilir.'],
  ['Makul', 'Hangi değişim bunu inandırıcı kılar?', 'İşletmeler veri paylaşanlara indirim sunarsa iki ayrı tarife oluşabilir.'],
  ['Mümkün', 'Bildiğimiz kadarıyla ne yapılabilir?', 'Bir bilet sistemi kişisel rota geçmişi tutmadan da çalışabilir.'],
  ['Tercih edilen', 'Kimin için hangi gelecek daha iyi?', 'Bir yolcu anonim kalmak, bir işletme ise talebi izlemek isteyebilir.'],
]
const gallery = [
  ['Salon', 'Bu odada size tanıdık gelen ilk nesne hangisi?'],
  ['Gazete', 'Başlıktaki gıda krizinin bu evle nasıl bir ilişkisi olabilir?'],
  ['Mutfak', 'Londra, 2050 civarı. Bu rafta sebze yetişiyor.'],
]
const controls = [
  { position: world, labels: ['Digicar','Biocar','Bisiklet','Tren'] },
  { position: scene, labels: gallery.map(item => item[0]) },
  { position: chain, labels: ['Arıza','Bakım','Gelir'] },
  { position: method, labels: ['Varsayım','Nesne','Sonuç'] },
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
const steps = [
  ['Bir varsayımı değiştirin.', 'Ya son otobüsün saatine mahalle sakinleri karar verseydi?'],
  ['Bir nesne tasarlayın.', 'Duraktaki tarifeye bir oylama saati ve itiraz tarihi ekleyin.'],
  ['Sonucu tartışın.', 'Oylama sırasında çalışan birinin eve dönüş saatini kim belirliyor?'],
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
    <article :key="index" :data-step="index+1" :class="{ split: [0,1,4,5,6,8].includes(index) }">
      <div class="copy">
        <h1 aria-live="polite">{{ slide.title }}</h1>
        <template v-if="index === 0">
          <p>Gündelik bir nesne, başka türlü yaşayabileceğimizi nasıl gösterir?</p>
          <small>YTÜ · Tasarım Teorisi · 2026</small>
        </template>
        <template v-else-if="index === 1">
          <p>Eve dönüyorsunuz. Rota bilgilerinizin kaydedilmemesi için biletinize 10 TL ekleniyor.</p>
          <label class="switch">
            <input type="checkbox" v-model="privacy" @change="chosePrivacy = true" /> Rotamı gizle (+10 TL)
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
          <p v-if="index === 4">Dunne ve Raby’nin hayal ettiği dört toplumda yolculuğun kuralları nasıl değişiyor?</p>
          <small v-if="index === 6">Yerleştirmeden yola çıkan sınıf senaryosu</small>
          <div class="track">
            <div v-if="index === 7" class="route">
              <svg viewBox="0 0 110 52" :style="{ left: stage * 50 + '%' }" aria-hidden="true">
                <path d="M2 39V8Q2 2 9 2H94Q102 2 103 10L108 30V39Z"/>
                <path fill="white" d="M7 8h20v15H7zm24 0h20v15H31zm24 0h20v15H55zm24 0h19l4 15H79z"/>
                <g stroke="white" stroke-width="3"><circle cx="22" cy="40" r="10"/><circle cx="87" cy="40" r="10"/></g>
              </svg>
            </div>
            <input type="range" min="0" :max="stages.labels.length-1" v-model.number="stage"
              :aria-label="slide.title" :aria-valuetext="stages.labels[stage]" />
            <div class="stops">
              <button v-for="(name,i) in stages.labels" :key="name" :aria-pressed="stage === i" @click="stage = i">{{ name }}</button>
            </div>
          </div>
          <div aria-live="polite" class="result">
            <template v-if="index === 4">
              <p><strong>{{ UMK_WORLDS[world].name }}</strong> · {{ UMK_WORLDS[world].rule }}</p>
              <b>{{ UMK_WORLDS[world].question }}</b>
            </template>
            <template v-else-if="index === 5">
              <p>{{ gallery[scene][1] }}</p>
              <b v-if="scene === 2">Her gün bakımı kim yapıyor?</b>
            </template>
            <template v-else-if="index === 6"><b>{{ effects[chain][0] }}</b><p>{{ effects[chain][1] }}</p></template>
            <template v-else><b>{{ steps[method][0] }}</b><p class="statement">{{ steps[method][1] }}</p></template>
          </div>
        </template>
        <template v-else-if="index === 8">
          <p>Son sefer 00.30’a alınsın mı? Çevrim içi oylama 19.00’da açılıyor. Selin ancak gece yarısı vardiyası bitince oy verebilir.</p>
          <label>Oylama süresi <strong>{{ hours }} saat</strong>
            <input type="range" min="1" max="24" v-model.number="hours" aria-label="Oylama süresi" :aria-valuetext="hours + ' saat'" />
          </label>
          <b aria-live="polite">{{ hours > 5 ? 'Selin oy verebilir. Telefonu olmayan komşular nasıl katılacak?' : 'Selin işten çıktığında oylama bitmiş olacak.' }}</b>
        </template>
        <template v-else-if="index === 10">
          <p class="statement">{{ !chosePrivacy ? 'Bir biletin fiyatına mahremiyeti eklediğimizde, sıradan bir yolculuk bir tercihe dönüştü.' : privacy ? 'Rotanızı gizlemek için ' + (10 * trips) + ' TL ödediniz. Peki bu seçimin bir bedeli olmasına kim karar verdi?' : 'Rotanızın kaydedilmesini kabul ettiniz. Gizlilik ücretsiz olsaydı tercihiniz değişir miydi?' }}</p>
          <b>Bugün kullandığınız bir uygulamada hangi kuralı değiştirirdiniz?</b>
          <div class="choices"><button @click="emit('navigate','/quiz')">Sınıf quizi</button><button @click="emit('navigate','/slides?research=1')">Araştırma arşivi</button></div>
        </template>
      </div>
      <figure v-if="index === 0 || index === 5">
        <img :key="scene" :src="'./images/projects/' + (index === 5 ? room.file : 'kitchen') + '.jpg'" :alt="index === 5 ? room.alt : rooms[0].alt" />
        <figcaption><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux · Mitigation of Shock (London), 2017–2019</a></figcaption>
      </figure>
      <figure v-else-if="index === 4">
        <img :key="world" :src="'./images/projects/' + photos[world].file + '.png'" :alt="photos[world].alt" />
        <figcaption><a :href="'./sources/speculative-everything.pdf#page=' + photos[world].page" target="_blank" rel="noopener">Dunne &amp; Raby · United Micro Kingdoms, 2013 · Jason Evans</a></figcaption>
      </figure>
      <div v-else-if="index === 1" class="slip" aria-live="polite">
        <b>Yolculuk fişi</b><small>Digiland · Ders için kurgulandı</small>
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
      <figure v-else-if="index === 8">
        <svg class="instrument" viewBox="-160 -160 320 320" aria-hidden="true">
          <circle r="120" fill="none" stroke="#eee" stroke-width="15"/>
          <circle class="arc" r="120" transform="rotate(195)" fill="none" stroke="black" stroke-width="15"
            pathLength="24" :stroke-dasharray="hours + ' 24'"/>
          <path v-for="i in 24" :key="i" :transform="'rotate('+i*15+')'" stroke="black" d="M0 -104V-97"/>
          <g text-anchor="middle" font-size="13">
            <text y="-136">00</text><text x="143" y="5">06</text><text y="150">12</text><text x="-143" y="5">18</text>
            <text y="-36">Son oy</text><text y="13" font-size="43">{{ deadline }}</text>
            <text y="44">{{ hours >= 5 ? 'Yarın' : 'Bugün' }}</text>
          </g>
          <g class="hand" :style="{ transform: 'rotate(' + (19 + hours) * 15 + 'deg)' }">
            <circle cy="-120" r="10" fill="white" stroke="black" stroke-width="4"/>
          </g>
        </svg>
        <figcaption>19.00 → {{ deadline }} · {{ hours }} saat</figcaption>
      </figure>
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
      <small>{{ slide.time }} dk · {{ slide.title }}</small>
      <p>{{ slide.note }}</p>
      <p v-if="index === lesson.length - 1"><a href="./sources/ortak-ruya.html" target="_blank" rel="noopener">İsteğe bağlı etkinliği aç · Bu rüya kimin?</a></p>
      <div class="sources">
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
[data-step="10"] h1 {
  max-width: 22ch;
  margin-inline: auto;
  text-align: center;
  font-size: clamp(1.8rem, 6.5vw, 7rem);
  line-height: 1.2;
  text-wrap: balance;
}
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
.route { position: relative; margin: 0 11px; height: 2.5em; }
.route svg { width: 5em; position: absolute; bottom: 0; transform: translateX(-50%); }
[data-step="8"] .track { margin: 2vh 2.5em; }
.result { min-height: 6em; }
[data-step="9"] b { min-height: 3em; }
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
  .route svg { transition: left .55s cubic-bezier(.25,.7,.3,1); }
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
  .route svg { width: 3.6em; }
  .result { min-height: 0; }
  [data-step="6"] .result { min-height: 6em; }
  [data-step="9"] b { min-height: 4.35em; }
  [data-step="5"] img { max-height: 29vh; }
  [data-step="5"] .copy { gap: .7em; }
  figure img { max-height: 40vh; }
  nav { position: sticky; bottom: 0; background: white; padding: .3em; flex-wrap: wrap; gap: 0; justify-content: space-around; }
  nav button, nav select { font-size: 12px; padding-inline: .48em; }
  nav .back { margin-left: 0; }
  nav select { width: 10ch; }
}
</style>
