<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import AlarmComparison from './AlarmComparison.vue'
import DiscursiveMap from './DiscursiveMap.vue'
import IstanbulFutures from './IstanbulFutures.vue'
import { COURSE_META, SLIDES_META, rooms } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()
const lesson = [
  { id: 'cover', title: 'Spekülatif Tasarım', time: '00:00–00:30', source: 0, note: 'Bu 25 dakikalık seminerde, gündelik bir nesnedeki tek bir kural değişiminin nasıl başka bir dünyayı görünür kıldığını birlikte tartışacağız. Sunum boyunca N tuşuyla konuşmacı notlarına, F ile tam ekrana geçebilirsiniz.' },
  { id: 'alarm', title: 'Spekülatif Tasarım', time: '00:30–01:45', source: 0, note: 'Hocam, “Rüyalarımızı okuyup izleyebilsek nasıl olurdu?” diye sorduğunda ben de çok merak ettim. İki saate bakalım. Solda ertelemeye basın. Sağda rüyayı oynatın. Bu, İstanbul görselleriyle hazırladığım kurgusal bir kayıt. Sizce bu kaydı kimler izleyebilmeli? Burada aynı nesneye iki farklı soruyla yaklaşıyoruz. Bir tasarım ikisini de sorabilir.' },
  { id: 'definition', title: 'Spekülatif tasarım nedir?', time: '01:45–02:45', source: 2, note: 'Az önce saatten rüyamızı izledik. Peki bu özellik yarın hayatımıza girseydi neler değişirdi? Üç başlığı sırayla açın. Varsayımımızı elle tutulur kılan şey, saatin üstündeki “Rüyayı izle” düğmesi. Düğmeye kimin basabildiğini sorduğumuz an bugünkü mahremiyet tercihlerimizi de konuşmaya başlıyoruz.' },
  { id: 'ab-shift', title: 'Sorun çözmekten soru sormaya', time: '02:45–03:45', source: 2, note: 'Dunne ve Raby’nin A/B listesi ticari tasarımı reddetmez; B, A’nın yerini almaz, yanında karşılaştırmalı bir mercek açar. A ve B düğmelerine basarak tüketici ile yurttaş, uygulama ile sonuç arasındaki farkı gösterin. Kaynak: Dunne ve Raby (2013), Speculative Everything, s. vi–vii, 44.' },
  { id: 'umbrella', title: 'Spekülatif tasarım nerede?', time: '03:45–04:45', source: 0, note: 'Bruce ve Stephanie Tharp, nesneler üzerinden tartışma başlatan 15 yaklaşımı “Söylemsel Tasarım” (Discursive Design) çatısı altında topluyor. Çalar saat örneğimiz üzerinden öne çıkan yaklaşımlara sırayla basın: eleştirel tasarım bugünkü alışkanlığı sorgular, tasarım kurgusu kurgusal dünyanın ayrıntısını gösterir, spekülatif tasarım “Ya … olsaydı?” diye sorar. Kaynak: Tharp ve Tharp (2019), Discursive Design, MIT Press, s. 84.' },
  { id: 'histories', title: 'Tek bir köken değil, beş damar', time: '04:45–05:30', source: 3, note: 'Spekülatif tasarım 1990’larda Londra’da sıfırdan doğmadı. Beş başlığa sırayla basın: 1960–70’lerin radikal tasarımı ve Luigi Colani, gelecek çalışmaları, bilimkurgu prototiplemesi, kamusal sanat ve Küresel Güney’in gündelik gelecek pratikleri bu haritada kesişir. Kaynak: Beyond Speculative Design (2021), s. 24–84.' },
  { id: 'receipt', title: 'Mahremiyet için ödeme yapar mıydınız?', time: '05:30–06:30', source: 1, note: 'Önce sınıftan el kaldırarak bir tercih yapmasını isteyin. Rota kaydını kapatın. Ayda 60 yolculuk için farkı gösterin. Ücret ve rota kaydı bu dersin varsayımları. Her gün bu yolu kullanan biri için seçim değişir mi?' },
  { id: 'lenses', title: 'Bir fiş, dört bakış açısı', time: '06:30–07:30', source: 2, note: 'Aynı fişi dört açıdan okuyalım. Fişle bir tartışma başlatmak söylemsel tasarımın amacı. “Ya mahremiyet her yolculukta 10 TL olsaydı?” sorusu spekülatif tasarımın çıkış noktası. Bu dünyadan elimize geçen fiş bir tasarım kurgusu örneği. Peki rota kaydının kendiliğinden açık olmasını neden normal karşılıyoruz? Bu da eleştirel tasarımın sorusu.' },
  { id: 'bridge', title: 'Ne fazla normal, ne fazla tuhaf', time: '07:30–08:15', source: 5, note: 'Dunne ve Raby’ye (2013, s. 43) göre bir önerme fazla tuhafsa “sanat” diye elenir, fazla normalse sisteme soğurulur. Sürgüyü Z0’dan Z3’e kaydırarak James Auger’ın (2012) “algısal köprü” kavramını ve ders için kurduğumuz anlamsal gradyan bandını (Z1–Z2) gösterin.' },
  { id: 'umk-intro', title: 'Aynı ada, dört farklı gelecek', time: '08:15–09:00', source: 6, note: 'Dunne ve Raby’nin 2013 tarihli United Micro Kingdoms sergisi, Birleşik Krallık’ı dört deneysel mikro krallığa böler. Her siyasal kural kendi ulaşım aracını üretir. Sonraki dört sayfada bu araçları tek tek inceleyeceğiz; isterseniz herhangi birine doğrudan tıklayabilirsiniz.' },
  { id: 'umk-digicars', title: 'Digitarians · Digicars', time: '09:00–09:45', source: 6, note: 'Digitarians toplumunda ulaşım anlık piyasa sözleşmeleriyle işler. P5 tarifesinde fiyat, hız, alan, öncelik ve mahremiyet ayrı ayrı fiyatlanır. Kural, gerilim ve soru sekmelerini açın. Kaynak: Dunne ve Raby (2013), s. 175–176.' },
  { id: 'umk-biocars', title: 'Bioliberals · Biocars', time: '09:45–10:30', source: 6, note: 'Bioliberals biyoyakıtlı ve yavaş araçlar yetiştirir. Hız önceliğini kaybettiğinde ortaya çıkan yeni soru bakım emeğidir: canlı bir aracı kim besler, kim onarır? Kaynak: Dunne ve Raby (2013), s. 180–182.' },
  { id: 'umk-bikes', title: 'Anarcho-Evolutionists · Very Large Bikes', time: '10:30–11:15', source: 6, note: 'Çok kişilik bisikletlerde herkes aracın bir bölümünden sorumludur. Kolektif hareketlilik özgürleştirici görünür; ancak bedensel güç normu kimi dışarıda bırakır? Kaynak: Dunne ve Raby (2013), s. 183–184.' },
  { id: 'umk-train', title: 'Communo-Nuclearists · Toryum Treni', time: '11:15–12:00', source: 6, note: 'Üç kilometrelik toryumla çalışan trende nüfus sabittir ve büyüme durdurulmuştur. Tüm ihtiyaçlar karşılansa bile içeri kimin alınacağına ve trenden kimin inebileceğine kim karar verir? Kaynak: Dunne ve Raby (2013), s. 185–187.' },
  { id: 'city', title: 'İstanbul 2050', time: '12:00–13:15', source: 7, note: 'Koninin geniş alanı mümkün, onun içindeki alan makul, dar alan muhtemel gelecekleri gösteriyor. Kesikli alan bir değer yargısı. Sınıftan bir kıyı seçmesini isteyin. Hangisini bekliyoruz, hangisinde yaşamak istiyoruz? Kıyı yeşillendiğinde orada yaşayanlar mahallede kalabilecek mi? Başlangıçtaki fotoğraf günümüz İstanbul’unu temsil ediyor. Dört gelecek senaryosunun görselleri Gemini ile üretildi. Dunne ve Raby, Speculative Everything, s. 5.' },
  { id: 'clock', title: 'Bir saatin çalışması için kaç sinek feda ederdin?', time: '13:15–14:15', source: 0, note: 'Önce fotoğrafı gösterin. Bu bir tuzak mı, saat mi? Sinekleri evden uzaklaştırmakla bir saati çalıştırmak için yakalamak arasındaki farkı sorun.' },
  { id: 'home', title: 'Bu evde ne değişmiş?', time: '14:15–15:00', source: 9, note: 'Önce gördükleri bir ayrıntıyı tarif etmelerini isteyin. Sonra gazete ve mutfak fotoğraflarını gösterin. Superflux’ın kurguladığı Londra dairesi 2050 civarında geçiyor. Yerleştirmedeki yetiştirme düzenekleri gerçekten çalışıyordu.' },
  { id: 'fan', title: 'Fan bozulursa ne olur?', time: '15:00–15:45', source: 13, note: 'Önce ilk sonucu alın, sonra onun sonucunu sorun. Bu olasılık zinciri bizim sınıf yorumumuz. Gerçekte neler olduğunu anlamak için hangi haneyle konuşmamız gerekir?' },
  { id: 'tooth', title: 'Kulaklığını dişine taktırır mıydın?', time: '15:45–16:45', source: 0, note: 'Bu fotoğraf cihazın çalıştığına inanmaya yeter mi? Maketi ve kurgusal şirketi açıklayın. Ardından inandırma ile kandırma arasındaki etik sınıra geçin.' },
  { id: 'hoax', title: 'İnandırmak mı, kandırmak mı?', time: '16:45–17:15', source: 0, note: 'Audio Tooth Implant basın tarafından gerçek sanıldığında etik bir sınır görünür oldu. Dunne ve Raby’ye (2013, s. 94) göre izleyiciyi bir şeyin gerçek olduğuna kandırmak hiledir; spekülatif tasarım gönüllü bir “mış gibi yapma” (make-believe) sözleşmesi kurar.' },
  { id: 'critique', title: 'Kimin bugünü, kimin gelecek şoku?', time: '17:15–18:15', source: 10, note: 'Burton ve Nitta’nın Republic of Salivation (2010–2011) işi ile Luiza Prado ve Pedro Oliveira’nın (2015) itirazını yan yana okuyun. Batı’da distopik gelecek uyarısı olarak sunulan bir koşul, başka bir coğrafyada bugünün gerçeği olabilir. Eleştiriyi gizli bir doğru yanıt değil, konumlanmış bir argüman olarak aktarın.' },
  { id: 'plural', title: 'Başka gelenekler, başka sorular', time: '18:15–19:00', source: 11, note: 'Bu üç çalışma Birleşik Krallık spekülatif tasarımının devamı değil, kendi kavramlarıyla duran bağımsız düşünce gelenekleridir: Indigenous Protocol and AI (Lewis vd., 2020), Remote Access (Critical Design Lab) ve Time Zone Protocols (Black Quantum Futurism). Şimdi kendi sınıf sorumuza dönelim.' },
  { id: 'access', title: 'Rüyamı kim izleyebilir?', time: '19:00–20:00', source: 0, note: 'Hocamın sorusuna döndüğümde ilk aklıma gelen şey unutmak istemediğim bir rüyayı saklamak oldu. Sonra, ya rüyamda siz de varsınız ve ben bunu sınıfta gösterirsem diye düşündüm. İki seçeneği de deneyin. İzleme iznini kim vermeli? Bu bir arayüz kurgusu, hiçbir şeyi kaydetmiyor.' },
  { id: 'workshop', title: 'Bu rüya kimin?', time: '20:00–24:00', source: 0, note: '20. dakikada başlayın. İlk dakika isteyenler gerçek veya hayalî bir kelime göndersin. Kelimeleri kontrol edip görseli hazırlayın; zaman daralırsa örneği açın. Ortak görüntüyü sınıf dışında kim paylaşabilir? Ardından ayrı sekmede hazır olan Blooket oyununa geçip son sayfayı açın.' },
  { id: 'closing', title: 'Saat yarın satışa çıksa…', time: '24:00–25:00', source: 0, note: '24. dakikada açın. Önce oylayın, sonra bir kişinin gerekçesini dinleyin. İlk sayfadaki saate bir düğme ekledik. O düğmenin kime ait olduğuna karar verirken nasıl bir dünyada yaşamak istediğimizi konuştuk. Benim için spekülatif tasarımın en ilginç yanı bu.' },
]
const index = computed(() => {
  const n = Number(props.step)
  return Number.isInteger(n) && n >= 1 && n <= lesson.length ? n-1 : 0
})
const slide = computed(() => lesson[index.value])
const concept = ref(0)
const concepts = [
  ['Varsayım', 'Ya rüyalarımızı kaydedebilseydik?'],
  ['Nesne', 'Çalar saatte yeni bir düğme var. “Rüyayı izle.”'],
  ['Sonuç', 'Aynı odada uyuyan biri de o düğmeye basabilir mi?'],
]
const abMode = ref<'a' | 'b'>('b')
const abPairs: Array<[string, string]> = [
  ['Sorun çözmek', 'Sorun bulmak'],
  ['Tüketici için', 'Yurttaş için'],
  ['Uygulamalar tasarlamak', 'Sonuçları tasarlamak'],
  ['Mevcut dünyayı onaylar', 'Başka dünyalar sorar'],
]
const historyIdx = ref(0)
const histories = [
  ['Radikal tasarım', '1960–70’ler · Superstudio, Archizoom, Luigi Colani', 'Endüstriyel normları kavramsal önermeler ve biyodinamik biçimlerle sarstı.'],
  ['Gelecek çalışmaları', 'Polak, Voros, Stuart Candy', 'Tek bir tahmin yerine olası ve tercih edilen gelecek senaryoları kurdu.'],
  ['Bilimkurgu prototipleri', 'David Kirby, Bruce Sterling, Julian Bleecker', 'Kurgusal dünyaları sıradan gündelik nesneler üzerinden okunur kıldı.'],
  ['Kamusal sanat', 'Krzysztof Wodiczko', 'İşlevsel sokak araçlarıyla dışlanan deneyimlere kamusal görünürlük açtı.'],
  ['Gündelik gelecek', 'Jugaad · Gambiarra · Kurumsal filmler', 'Şirket vizyonlarının karşısında kıt kaynaklı yerel yaratıcılık pratikleri durur.'],
]
const bridge = ref(1)
const bridgeStops = [
  ['Z0 · Olağan', 'Alışılmış bir çalar saat.', 'Hemen tanınır ve sorgulanmadan kabul edilir.'],
  ['Z1 · Algısal köprü', 'Tanıdık saate tek bir sapma: “Rüyayı izle.”', 'İzleyici önce tanır, ikinci bakışta yeni kuralı fark eder.'],
  ['Z2 · Para-işlevsel', 'İşlevin kendisi eleştiriye dönüşür.', '“Bu kaydın bedelini ve iznini kim üstleniyor?”'],
  ['Z3 · Sanat sınırı', 'Gündelik bağlamdan bütünüyle kopar.', 'İzleyici “bu sadece sanat” diyerek mesafe koyar.'],
]
const umkTab = ref(0)
const umkTabs = ['Kural', 'Gerilim', 'Soru']
const umkSlides = [
  {
    id: 'umk-digicars', step: 11, name: 'Digitarians', vehicle: 'Digicars', file: 'digicars', page: 186, pages: 's. 175–176',
    alt: 'Bir masa etrafında Digicar maketleri',
    texts: [
      'Hareketliliği bireysel sözleşmeler ve P5 tarifesi düzenler: fiyat, hız, alan, öncelik ve mahremiyet.',
      'Kolektif erişim hakkı doğrudan satın alma gücüne ve veri paylaşımına bağlanır.',
      'Ödeme yapmadan ya da veri paylaşmadan kim yolculuk edebilir?',
    ],
  },
  {
    id: 'umk-biocars', step: 12, name: 'Bioliberals', vehicle: 'Biocars', file: 'biocar', page: 191, pages: 's. 180–182',
    alt: 'Biocar için hazırlanan biyolojik malzemeler',
    texts: [
      'Tankta yetiştirilen biyoyakıtlı araçlar; hızın yerini yavaşlık ve kendi kendine yeterlilik alır.',
      'Canlı ulaşım sistemleri sürekli malzeme, zaman ve günlük bakım emeği gerektirir.',
      'Hızdan vazgeçtiğimizde canlı bir aracın bakımını kim üstlenir?',
    ],
  },
  {
    id: 'umk-bikes', step: 13, name: 'Anarcho-Evolutionists', vehicle: 'Very Large Bikes', file: 'bike', page: 194, pages: 's. 183–184',
    alt: 'Çok kişilik bisikletin pedal düzeneği',
    texts: [
      'Çok kişilik dev bisikletlerde herkes aracın bir bölümünden ve ortak ritimden sorumludur.',
      'Kendi kendine yeterlilik ve bedensel güç normu, yeni erişim engelleri üretebilir.',
      'Farklı bedenlere ve destek gereksinimlerine sahip kişiler bu yolculuğa nasıl katılır?',
    ],
  },
  {
    id: 'umk-train', step: 14, name: 'Communo-Nuclearists', vehicle: '3 km’lik toryum treni', file: 'train', page: 196, pages: 's. 185–187',
    alt: 'Tren maketinin yanında bir ziyaretçi',
    texts: [
      'Üç kilometrelik toryumla çalışan tren, sabit nüfuslu ve sıfır büyümeli bir toplumu taşır.',
      'Paylaşılan dev altyapı temel ihtiyaçları karşılarken bireysel ayrılma özgürlüğünü daraltır.',
      'Her ihtiyacınız karşılansa da içeri kimin alınacağına kim karar verir?',
    ],
  },
]
const activeUmk = computed(() => umkSlides.find(item => item.id === slide.value.id))
const hoaxMode = ref(1)
const hoaxModes = [
  ['Aldatmaca (Hoax)', 'İzleyiciyi gerçek bir ürüne inandırmak hiledir.', 'Gerçek olmadığı ortaya çıktığında güven kırılır ve tartışma kapanır.'],
  ['Gönüllü kurgu (Make-believe)', 'Nesne inandırıcı görünür ama kurgu olduğunu sezdirir.', 'İzleyici, “ya böyle olsaydı?” düşünce deneyine bilerek ve özgürce katılır.'],
]
const critiqueIdx = ref(0)
const critiqueTabs = [
  ['Önerme', 'Burton ve Nitta · Republic of Salivation (2010–2011)', 'Devletin gıdayı yapılan emeğe göre karneyle dağıttığı bir kıtlık düzeni kurgular.'],
  ['İtiraz', 'Luiza Prado ve Pedro Oliveira (2015)', 'Mevcut küresel eşitsizliklerin Batı için yeni bir distopya şoku gibi sunulmasını eleştirir.'],
  ['Soru', 'Konumlanmış okuma', 'Bir coğrafyanın bugünkü gerçeği, ne zaman bir başkasının gelecek uyarısına dönüşür?'],
]
const pluralIdx = ref(0)
const pluralTraditions = [
  ['İlişki', 'Indigenous Protocol and AI · Lewis ve katkı sunanlar (2020)', 'Akrabalık, toprak ve veri egemenliği, teknolojiyle kurulan ilişkiyi ticari kontrol listelerinin ötesine taşır.'],
  ['Erişim', 'Remote Access · Critical Design Lab', 'Erişim ortaklaşa üretilen bir bakım emeğidir; kimlerin hâlâ dışarıda kaldığını gizlemeden altyapıyı sorgular.'],
  ['Zaman', 'Time Zone Protocols · Black Quantum Futurism', 'Zaman standartları tarafsız ölçüler değil, siyasal altyapılardır. Kimin zamanı varsayılan kabul edilir?'],
]
const shared = ref(false)
const example = ref(false)
const choice = ref('')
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
  { id: 'clock', position: clock, labels: ['Tuzak','Saat','Tartışma'] },
  { id: 'home', position: scene, labels: gallery.map(item => item[0]) },
  { id: 'fan', position: chain, labels: ['Arıza','Bakım','Gelir'] },
  { id: 'tooth', position: tooth, labels: ['Ses','Maket','Kurgu'] },
]
const stages = computed(() => controls.find(item => item.id === slide.value.id))
const stage = computed({
  get: () => stages.value?.position.value ?? 0,
  set: (n: number) => { if (stages.value) stages.value.position.value = n },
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
  umkTab.value = 0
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
      :key="index" :data-step="index+1" :data-topic="slide.id" :class="{ split: ['receipt','clock','home','fan','tooth'].includes(slide.id) || !!activeUmk }">
      <IstanbulFutures v-if="slide.id === 'city'" />
      <AlarmComparison v-else-if="slide.id === 'alarm'" />
      <DiscursiveMap v-else-if="slide.id === 'umbrella'" />
      <div v-else class="copy">
        <h1 aria-live="polite">{{ slide.title }}</h1>
        <template v-if="slide.id === 'cover'">
          <p class="statement">Olası dünyaları gündelik nesnelerle düşünmek.</p>
          <small class="meta-line">{{ COURSE_META.institution }} · {{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.week }} · {{ COURSE_META.studentNo }}</small>
          <small>→ Başla · N Konuşmacı notları · F Tam ekran</small>
        </template>
        <template v-else-if="slide.id === 'definition'">
          <p class="statement">Spekülatif tasarım, olası bir dünyayı nesneler ve deneyimlerle somutlaştırır. O dünyada yaşamanın ne anlama geleceğini tartışmaya açar.</p>
          <div class="sequence concept">
            <button v-for="([name], i) in concepts" :key="name" :aria-pressed="concept === i"
              @click="concept = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite"><div :key="concept"><strong>{{ concepts[concept][1] }}</strong></div></div>
          <small>Dunne ve Raby · Speculative Everything (2013) · Bölüm 1</small>
        </template>
        <template v-else-if="slide.id === 'ab-shift'">
          <div class="sequence pair">
            <button :aria-pressed="abMode === 'a'" @click="abMode = 'a'">A · Olumlayıcı tasarım</button>
            <button :aria-pressed="abMode === 'b'" @click="abMode = 'b'">B · Eleştirel / spekülatif</button>
          </div>
          <dl class="ab-list" :data-mode="abMode">
            <div v-for="[a, b] in abPairs" :key="a">
              <dt :class="{ active: abMode === 'a' }">{{ a }}</dt>
              <dd :class="{ active: abMode === 'b' }">{{ b }}</dd>
            </div>
          </dl>
          <small>B, A’nın yerini almaz; yanında ikinci bir mercek açar. · Dunne ve Raby (2013), s. vi–vii, 44</small>
        </template>
        <template v-else-if="slide.id === 'histories'">
          <p>Spekülatif tasarım tek bir okulda başlamadı; beş ayrı pratik bu alanda kesişir.</p>
          <div class="sequence five">
            <button v-for="([name], i) in histories" :key="name" :aria-pressed="historyIdx === i"
              @click="historyIdx = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="historyIdx"><strong>{{ histories[historyIdx][1] }}</strong><p>{{ histories[historyIdx][2] }}</p></div>
          </div>
          <small>Mitrović vd. · Beyond Speculative Design (2021), s. 24–84</small>
        </template>
        <template v-else-if="slide.id === 'receipt'">
          <p>Eve dönüyorsunuz. Rota bilgilerinizin kaydedilmemesi için biletinize 10 TL ekleniyor.</p>
          <label class="switch">
            <input type="checkbox" v-model="privacy" /> Rotamı gizle (+10 TL)
          </label>
          <label>Yolculuk sayısı <strong>{{ trips }}</strong>
            <input type="range" min="1" max="60" v-model.number="trips" aria-label="Yolculuk sayısı" />
          </label>
        </template>
        <template v-else-if="slide.id === 'lenses'">
          <p>Mahremiyet için 10 TL isteyen bir vapur fişi bize ne anlatır?</p>
          <div class="sequence">
            <button v-for="([name],i) in lenses" :key="name" :aria-pressed="lens === i"
              @click="lens = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="lens"><strong>{{ lenses[lens][1] }}</strong><p>{{ lenses[lens][2] }}</p></div>
          </div>
          <small>Ders yorumu · Dunne ve Raby (2013), Tharp ve Tharp (2019), Bleecker (2024)</small>
        </template>
        <template v-else-if="slide.id === 'bridge'">
          <p>Fazla tuhafsa sanat diye elenir; fazla normalse sisteme soğurulur.</p>
          <div class="track">
            <input type="range" min="0" max="3" v-model.number="bridge"
              aria-label="Anlamsal gradyan konumu" :aria-valuetext="bridgeStops[bridge][0]" />
            <div class="stops">
              <button v-for="([name], i) in bridgeStops" :key="name" :aria-pressed="bridge === i" @click="bridge = i">{{ name }}</button>
            </div>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="bridge">
              <strong>{{ bridgeStops[bridge][1] }}</strong>
              <p>{{ bridgeStops[bridge][2] }}</p>
            </div>
          </div>
          <small>Üretken bant: Z1–Z2 · Dunne ve Raby (2013), s. 43 · Auger (2012), s. 138–145 · Ders sentezi</small>
        </template>
        <template v-else-if="slide.id === 'umk-intro'">
          <p>Siyasal kural değiştikçe gündelik ulaşım aracı da baştan biçimlenir.</p>
          <div class="umk-grid">
            <button v-for="item in umkSlides" :key="item.id" class="umk-tile" @click="to(item.step)">
              <img :src="'./images/projects/' + item.file + '.png'" :alt="item.alt" />
              <strong>{{ item.name }}</strong>
              <span>{{ item.vehicle }}</span>
            </button>
          </div>
          <small>Dunne ve Raby · United Micro Kingdoms: A Design Fiction (2013), s. 173–188</small>
        </template>
        <template v-else-if="activeUmk">
          <div class="sequence concept">
            <button v-for="(label, i) in umkTabs" :key="label" :aria-pressed="umkTab === i"
              @click="umkTab = i">{{ label }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="activeUmk.id + '-' + umkTab"><strong>{{ activeUmk.texts[umkTab] }}</strong></div>
          </div>
          <small>United Micro Kingdoms (2013) · {{ activeUmk.pages }}</small>
        </template>
        <template v-else-if="stages">
          <small v-if="slide.id === 'fan'">Yerleştirmeden yola çıkan sınıf senaryosu</small>
          <div class="track">
            <input type="range" min="0" :max="stages.labels.length-1" v-model.number="stage"
              :aria-label="slide.title" :aria-valuetext="stages.labels[stage]" />
            <div class="stops">
              <button v-for="(name,i) in stages.labels" :key="name" :aria-pressed="stage === i" @click="stage = i">{{ name }}</button>
            </div>
          </div>
          <div aria-live="polite" class="result">
            <div :key="stage">
              <p v-if="slide.id === 'clock'">{{ clockStory[clock] }}</p>
              <template v-else-if="slide.id === 'home'">
                <p>{{ gallery[scene][1] }}</p>
                <b v-if="scene === 2">Her gün bakımı kim yapıyor?</b>
              </template>
              <template v-else-if="slide.id === 'fan'"><b>{{ effects[chain][0] }}</b><p>{{ effects[chain][1] }}</p></template>
              <p v-else>{{ toothStory[tooth] }}</p>
            </div>
          </div>
        </template>
        <template v-else-if="slide.id === 'hoax'">
          <p>Audio Tooth Implant basın tarafından gerçek sanıldığında etik bir sınır açığa çıktı.</p>
          <div class="sequence pair">
            <button v-for="([name], i) in hoaxModes" :key="name" :aria-pressed="hoaxMode === i"
              @click="hoaxMode = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="hoaxMode"><strong>{{ hoaxModes[hoaxMode][1] }}</strong><p>{{ hoaxModes[hoaxMode][2] }}</p></div>
          </div>
          <small>Dunne ve Raby · Speculative Everything (2013), s. 90–96 · Kendall Walton (make-believe)</small>
        </template>
        <template v-else-if="slide.id === 'critique'">
          <p>Spekülatif tasarımın kendisine yöneltilen en keskin soru: Bu gelecek kime yeni?</p>
          <div class="sequence concept">
            <button v-for="([name], i) in critiqueTabs" :key="name" :aria-pressed="critiqueIdx === i"
              @click="critiqueIdx = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="critiqueIdx"><strong>{{ critiqueTabs[critiqueIdx][1] }}</strong><p>{{ critiqueTabs[critiqueIdx][2] }}</p></div>
          </div>
          <small>Eleştiri gizli bir doğru yanıt değil, konumlanmış bir argümandır. · Prado ve Oliveira (2015)</small>
        </template>
        <template v-else-if="slide.id === 'plural'">
          <p>Kendi koşullarıyla duran üç ayrı düşünce geleneği.</p>
          <div class="sequence concept">
            <button v-for="([name], i) in pluralTraditions" :key="name" :aria-pressed="pluralIdx === i"
              @click="pluralIdx = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="pluralIdx"><strong>{{ pluralTraditions[pluralIdx][1] }}</strong><p>{{ pluralTraditions[pluralIdx][2] }}</p></div>
          </div>
          <small>Birleşik Krallık spekülatif tasarımının devamı değil, ayrı düşünce gelenekleridir.</small>
        </template>
        <template v-else-if="slide.id === 'access'">
          <p>Rüyamda sen de varsın. Kaydı sınıfa göstermek istiyorum.</p>
          <div class="sequence pair">
            <button :aria-pressed="!shared" @click="shared = false">Yalnızca ben</button>
            <button :aria-pressed="shared" @click="shared = true">Tüm sınıf</button>
          </div>
          <div class="reading" aria-live="polite"><div :key="Number(shared)">
            <strong>{{ shared ? 'Senin de iznini almam gerekir mi?' : 'Ben silersem senin de görme hakkın kaybolur mu?' }}</strong>
          </div></div>
          <small>Rüya kaydı · Kurgusal paylaşım ayarları</small>
        </template>
        <template v-else-if="slide.id === 'workshop'">
          <p class="statement">Bir rüyandan tek bir kelime kalsaydı, hangisi olurdu?</p>
          <p>İstersen bir kelime uydur. Birlikte tek bir sahne hayal edelim.</p>
          <div class="activities">
            <a href="#/ruya" target="_blank" rel="noopener">Sınıfı aç ↗</a>
            <button :aria-expanded="example" @click="example = !example">{{ example ? 'Örneği kapat' : 'Örneği göster' }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div v-if="example"><strong>Vapur · Merdiven · Sis · Nar</strong>
              <p>Vapurdan denize bir merdiven iniyor. Basamaklarda nar taneleri var. Sis yüzünden son basamağı göremiyoruz.</p>
            </div>
          </div>
        </template>
        <template v-else-if="slide.id === 'closing'">
          <p class="statement">Rüya kaydı ilk açılışta nasıl ayarlansın?</p>
          <div class="sequence pair">
            <button v-for="option in ['Açık','Kapalı']" :key="option" :aria-pressed="choice === option" @click="choice = option">{{ option }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="choice"><strong>{{ choice === 'Açık' ? 'Hiç ayar değiştirmeyen biri kayıt için izin vermiş sayılır mı?' : choice === 'Kapalı' ? 'İlk rüyanı kaybetmemek için kaydı ne zaman açardın?' : 'İlk kararı kim vermeli?' }}</strong></div>
          </div>
        </template>
      </div>
      <figure v-if="activeUmk">
        <img :src="'./images/projects/' + activeUmk.file + '.png'" :alt="activeUmk.alt" />
        <figcaption><a :href="'./sources/speculative-everything.pdf#page=' + activeUmk.page" target="_blank" rel="noopener">Dunne &amp; Raby · United Micro Kingdoms, 2013 · {{ activeUmk.pages }}</a></figcaption>
      </figure>
      <figure v-else-if="slide.id === 'home'">
        <button class="object gallery" aria-label="Sonraki fotoğraf" @click="scene = (scene+1)%3">
          <img v-for="photo in rooms" :key="photo.file" :src="'./images/projects/' + photo.file + '.jpg'"
            :alt="photo.alt" :aria-hidden="room !== photo" :class="{ shown: photo === room }" />
        </button>
        <figcaption><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux · Mitigation of Shock (London), 2017–2019</a></figcaption>
      </figure>
      <figure v-else-if="slide.id === 'clock'">
        <button class="object flytrap" :data-phase="clock" aria-label="Saatin sonraki aşaması" @click="clock = (clock+1)%3">
          <img :src="'./images/projects/clock.png'" alt="Kırmızı gövdeli saat ve yapışkan şerit" />
        </button>
        <figcaption><a href="./sources/speculative-everything.pdf#page=61" target="_blank" rel="noopener">Auger–Loizeau · Flypaper Robotic Clock, 2009 · s. 50</a></figcaption>
      </figure>
      <figure v-else-if="slide.id === 'tooth'">
        <button class="object tooth" :data-phase="tooth" aria-label="İmplantın sonraki aşaması" @click="tooth = (tooth+1)%3">
          <img :src="'./images/projects/tooth.png'" alt="İçinde elektronik devre görünen saydam diş maketi" />
          <span class="wave" :class="{ silent: tooth !== 0 }" aria-hidden="true">
            <i v-for="n in 31" :key="n" :style="{ animationDelay: -n * .27 + 's', height: 20 + (n*37)%80 + '%' }" />
          </span>
          <span v-if="tooth === 2" class="stamp">MIBEC · KURGU</span>
        </button>
        <figcaption><a href="https://s3.amazonaws.com/arena-attachments/747814/f8d21aca3fe4c584e5bf9e75ae53c911.pdf#page=24" target="_blank" rel="noopener">Auger–Loizeau · Audio Tooth Implant, 2001 · Auger (2010), Şekil 6</a></figcaption>
      </figure>
      <div v-else-if="slide.id === 'receipt'" class="slip" aria-live="polite">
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
      <button v-else-if="slide.id === 'fan'" class="object" aria-label="Bir sonraki sonucu göster" @click="chain = (chain+1)%3">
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
    <span class="page-number" :class="{ overlay: slide.id === 'city' }">{{ index + 1 }} / {{ lesson.length }}</span>
    <dialog ref="notes" aria-label="Konuşmacı notları">
      <button @click="notes?.close()">Kapat</button>
      <h2>Konuşmacı notları</h2>
      <small>{{ slide.time }} · {{ slide.title }}</small>
      <p>{{ slide.note }}</p>
      <p v-if="slide.id === 'city'">Bugün · <a href="https://unsplash.com/photos/oX244DoPdb4" target="_blank" rel="noopener">Julien Goettelmann, Unsplash, 27 Aralık 2025</a></p>
      <p v-if="slide.id === 'workshop'">Blooket · 20–24 dk · Ardından kapanışa geçin.</p>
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
article[data-topic="city"] { padding: 0; align-items: stretch; }
.split { grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: 5vw; }
.copy { display: grid; gap: clamp(1rem,3vh,2.6rem); min-width: 0; }
h1 { font-size: clamp(2.5rem,min(5.2vw,8.8vh),6rem); line-height: 1.12; margin: 0; }
.split h1 { font-size: clamp(2rem,min(4.2vw,7.5vh),5rem); }
[data-topic="alarm"] { padding-inline: 2vw; }
p, dl { margin: 0; }
b + p, p + b { display: block; margin-top: .6em; }
.statement { font-size: 1.36em; max-width: 54ch; line-height: 1.42; text-wrap: pretty; }
small, figcaption, .sources { font-size: clamp(.8rem,1.05vw,1.1rem); line-height: 1.5; color: #333; }
figure img { max-height: 70vh; object-fit: contain; }
[data-topic="clock"] img { max-height: 65vh; }
figure { text-align: center; }
figcaption a { text-decoration: none; }
figcaption a:hover { text-decoration: underline; }
[data-topic="clock"] p { font-size: .94em; }
[data-topic="clock"] .copy { gap: 1em; }

button { font-size: max(.76em, 15px); border-radius: 0; padding: .6em .9em; min-height: 42px; width: fit-content; }
button:hover:not(:disabled) { background: #eee; color: black; }
.sequence { display: grid; grid-template-columns: repeat(4,1fr); }
.sequence button { font: inherit; text-align: left; padding: .65em .25em; width: 100%; border: 0; border-top: 1px solid #8290a3; }
.sequence button[aria-pressed=true], .sequence button:hover:not(:disabled) { color: white; background: #101826; }
.sequence.concept { grid-template-columns: repeat(3,1fr); }
.sequence.pair { grid-template-columns: 1fr 1fr; }
.sequence.five { grid-template-columns: repeat(5,1fr); }
.meta-line { font-family: var(--font-mono); color: #375580; }
.ab-list { display: grid; }
.ab-list div { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; padding: .55em 0; border-top: 1px solid #bfccda; }
.ab-list div:last-child { border-top: 1px solid #bfccda; border-bottom: 1px solid #bfccda; font-weight: 400; }
.ab-list dt, .ab-list dd { margin: 0; text-align: left; color: #526073; transition: color .2s ease; }
.ab-list .active { color: #101826; font-weight: 700; }
.umk-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 1.5vw; }
.umk-tile {
  display: grid; gap: .45em; align-content: start; width: 100%; text-align: left;
  padding: 0 0 .6em; border: 0; border-bottom: 1px solid #8290a3; background: transparent;
}
.umk-tile img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
.umk-tile strong { font-size: .95em; color: #101826; }
.umk-tile span { font-size: .78em; color: #375580; }
.umk-tile:hover:not(:disabled) { background: #f3f6fa; }
.activities { display: flex; align-items: center; gap: 1.5em; flex-wrap: wrap; }
.activities button { border-bottom: 1px solid; }
.reading { min-height: 5.2em; }
.reading strong { font-size: 1.4em; text-wrap: balance; }
.route { width: 100%; margin: .6em 0; }
.route path { stroke-dasharray: 1; }
.route .private { stroke-dashoffset: 1; }
.slip { margin: auto; width: min(100%,21em); border-top: 3px solid; padding: 1.3em; box-shadow: 0 16px 42px #14285020,0 2px 5px #14285012; }
.slip b { font-size: 1.5em; }
.slip small { display: block; margin-bottom: .3em; }
.slip dl div { display: flex; justify-content: space-between; gap: .5em; padding: .55em 0; border-top: 1px dashed; }
.slip dd { margin: 0; text-align: right; }
.slip dl div:last-child { border-top: 1px solid; font-weight: 700; }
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
[data-topic="tooth"] .track { margin: 2vh 2.5em; }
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
  article:not([data-topic="city"]), .reading > div, .result > div, .stamp { animation: reveal .72s ease-out both; }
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
  .sequence.five { grid-template-columns: 1fr 1fr; }
  .umk-grid { grid-template-columns: 1fr 1fr; gap: .8rem; }
  .ab-list div { gap: .8rem; font-size: .9em; }
  .split { grid-template-columns: 1fr; gap: 1.1rem; }
  h1, .split h1 { font-size: clamp(1.85rem,7.6vw,3rem); overflow-wrap: anywhere; }
  .statement { font-size: 1.08em; }
  .reading { min-height: 8em; }
  .reading strong { font-size: 1.18em; }
  .instrument { max-height: 34vh; }
  [data-topic="tooth"] .track { margin-inline: 1.6em; }
  .result { min-height: 0; }
  [data-topic="home"] .result { min-height: 6em; }
  [data-topic="clock"] img { max-height: 29vh; }
  [data-topic="clock"] .copy { gap: .7em; }
  figure img, .tooth img { max-height: 35vh; }
}
</style>
