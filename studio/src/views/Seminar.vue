<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AlarmComparison from './AlarmComparison.vue'
import DiscursiveMap from './DiscursiveMap.vue'
import IstanbulFutures from './IstanbulFutures.vue'
import UmkBranches from './UmkBranches.vue'
import Specimen3D from '../three/Specimen3D.vue'
import Helix3D from '../three/Helix3D.vue'
import Fan3D from '../three/Fan3D.vue'
import Plantoid3D from '../three/Plantoid3D.vue'
import { soundEnabled, toggleSound, playCue } from '../lib/soundscape'
import { preloadBatch, warmSeminarQueue } from '../lib/preloadImages'
import { COURSE_META, photos, rooms, type SourceItem } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()

const SE = (pdfPage: number) => `./sources/speculative-everything.pdf#page=${pdfPage}`
const BEYOND = 'https://speculativeedu.eu/wp-content/uploads/2021/06/Beyond-Speculative-Design.pdf'

interface LessonSlide {
  id: string
  title: string
  lang?: 'en' | 'tr'
  time: string
  bg?: string
  note: string
  sources?: SourceItem[]
}

const lesson: LessonSlide[] = [
  {
    id: 'cover',
    title: 'Spekülatif Tasarım',
    time: '00:00–00:30',
    bg: './images/slides/bg-cover.webp',
    note: 'Benim için spekülatif tasarım, en basit haliyle “Ya … olsaydı?” sorusunu ciddiye almakla başlıyor; özellikle de canlı sistemlerle ve biyo-tasarımla kesiştiği yerde. Bu 25 dakikalık seminerde tek bir kural değişiminin gündelik nesneler üzerinden nasıl başka dünyalar açtığına bakacağız. [Sunucu kısayolları: N konuşmacı notları ve hızlı slayt geçişi · F tam ekran · Esc çıkış.]',
  },
  {
    id: 'alarm',
    title: 'İki Çalar Saat',
    time: '00:30–01:25',
    bg: './images/slides/bg-alarm.webp',
    note: 'Kapaktaki 3B sarmaldan gündelik hayata geçelim: uyku ve rüya en mahrem biyolojik deneyimimiz. Hocam “Rüyalarımızı okuyup izleyebilsek nasıl olurdu?” diye sorduğunda ben de çok merak ettim. [Solda ertelemeye basın, sağda rüyayı oynatın; görüntüler Gemini ile üretildi.] Bu bir bilimkurgu fantezisi değil: Horikawa vd. (2013, Science) uykuya dalarken görülen imgeleri fMRI ile kaba da olsa okumaya başladı; Takagi ve Nishimoto (2023, CVPR) beyin aktivitesinden görüntü yeniden kurdu. Aynı nesneye iki farklı soruyla yaklaşıyoruz: biri sorunu çözüyor, diğeri “Ya başka türlü olsaydı?” diye soruyor.',
    sources: [
      { label: 'Horikawa vd. (2013), Neural Decoding of Visual Imagery During Sleep, Science', href: 'https://doi.org/10.1126/science.1234330', textAfter: ' · ' },
      { label: 'Takagi & Nishimoto (2023), CVPR', href: 'https://doi.org/10.1109/CVPR52729.2023.01389', textAfter: '. Saat arayüzü ders kurgusudur.' },
    ],
  },
  {
    id: 'definition',
    title: 'Spekülatif Tasarım',
    time: '01:25–02:20',
    bg: './images/slides/bg-definition.webp',
    note: 'Bu saati satmak için tasarlamadık. Az önce saatten rüyamızı izledik. Peki bu özellik yarın hayatımıza girseydi neler değişirdi? Üç adımı sırayla açın. Varsayımımızı elle tutulur kılan şey, saatin üstündeki “Rüyayı izle” düğmesi. Düğmeye kimin basabildiğini sorduğumuz an bugünkü mahremiyet tercihlerimizi konuşmaya başlıyoruz.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), “Ya … olsaydı?” sorusu ve bugünü tartışmak, s. 2–3', href: SE(13), textAfter: '.' },
    ],
  },
  {
    id: 'ab-shift',
    title: 'Sorun Çözmekten Soru Sormaya',
    time: '02:20–03:15',
    bg: './images/slides/bg-ab.webp',
    note: '2. slayttaki geleneksel çalar saat A sütunudur. Ana odağımız spekülatif tasarım; Dunne ve Raby’nin A/B şeması ticari tasarımı reddetmez, B sütunu A’nın yerini almaz, yanında ikinci bir mercek açar. A ve B sütunlarını karşılaştırarak tüketici ile yurttaş, uygulama ile sonuç farkını gösterin.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), A/B listesi, s. vi–vii', href: SE(7), textAfter: ' · ' },
      { label: 's. 44', href: SE(55), textAfter: '.' },
    ],
  },
  {
    id: 'design-systems',
    title: 'Tasarım Sistemleri',
    time: '03:15–04:00',
    bg: './images/slides/bg-ab.webp',
    note: 'A/B farkını tek bir karşılaştırma tablosuyla özetleyelim. Reklam tasarımında ürün, hedef kitle ve pazar vardır; ürün tasarımında ürün yerini çözüme bırakır ama hedef kitle ve pazar hâlâ merkezdedir. Spekülatif tasarımda ise ürün ve hedef kitle eksilir; yerini toplum, amaç ve gelecek manzaraları alır.',
    sources: [
      { label: 'Ders sentezi · Reklam / Ürün / Spekülatif tasarım matrisi (Tharp & Tharp 2019; Dunne & Raby 2013)', href: SE(7), textAfter: '.' },
    ],
  },
  {
    id: 'umbrella',
    title: 'Söylemsel Tasarım Haritası',
    time: '04:00–05:00',
    bg: './images/slides/bg-umbrella.webp',
    note: 'Bruce ve Stephanie Tharp’ın haritasından uyarladım: nesneyle tartışma açan 15 yaklaşım, hepsi aynı çalar saat üzerinden. Spekülatif tasarım bunlardan sadece biri. [Önce Critical Design, Design Fiction, Speculative Design’a bas; sınıf merak ederse diğerlerine geç.]',
    sources: [
      { label: 'Tharp & Tharp (2019), Discursive Design: Critical, Speculative, and Alternative Things, MIT Press, s. 84', href: 'https://mitpress.mit.edu/9780262038980/discursive-design/', textAfter: '. Çalar saat örnekleri ders yorumudur.' },
    ],
  },
  {
    id: 'histories',
    title: 'Tek Bir Köken Değil, Beş Damar',
    time: '05:00–05:45',
    bg: './images/slides/bg-histories.webp',
    note: 'Spekülatif tasarım 1990’larda Londra’da sıfırdan doğmadı. Soldaki beş damara tıklayarak 1960–80’lerin radikal tasarımı ile Colani’nin, gelecek çalışmalarının, bilimkurgu prototiplerinin, kamusal sanatın ve kıt kaynaklı gündelik yaratıcılığın nasıl kesiştiğini gösterin.',
    sources: [
      { label: 'Mitrović vd., Beyond Speculative Design (2021), s. 24–84', href: BEYOND, textAfter: ' · ' },
      { label: 'Dunne & Raby (2013), Colani & Mead, s. 28–29', href: SE(39), textAfter: '.' },
    ],
  },
  {
    id: 'bridge',
    title: 'Algısal Köprü',
    time: '05:45–06:35',
    bg: './images/istanbul/makul.webp',
    note: 'Çalar saat örneğimizde denge kritik: Dunne ve Raby’ye (2013, s. 43) göre bir önerme fazla tuhafsa “sanat” diye elenir, fazla normalse sistem tarafından kolayca yutulur. James Auger’ın “algısal köprü” kavramı ile ders için kurduğumuz Z1–Z2 üretken bandını eğri üzerinde gösterin.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 43', href: SE(54), textAfter: ' · ' },
      { label: 'Auger (2012), Why Robot?, s. 138–145', href: 'https://researchonline.rca.ac.uk/1660/', textAfter: ' · ' },
      { label: 'Auger (2013), Speculative design: Crafting the speculation', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: ' · ' },
      { label: 'Dunne (1997), para-işlevsellik, s. 37–39', href: 'https://researchonline.rca.ac.uk/5943/', textAfter: '. Z0–Z3 bandı ders sentezidir.' },
    ],
  },
  {
    id: 'receipt',
    title: 'Kadıköy Vapur Fişi',
    time: '06:35–07:30',
    bg: './images/istanbul/bugun.webp',
    note: 'Canlı sınıf sorusu: Önce el kaldırarak tercih alın. Rota kaydını kapatın ve 60 yolculuk için farkı gösterin. Fişteki “mahremiyet +10 TL” satırı, az sonra göreceğimiz Digicars’ın P5 tarifesindeki mahremiyet fiyatlandırmasından esinlenen bir ders kurgusudur.',
    sources: [
      { label: 'Dunne & Raby (2013), Digicar ve P5 tarifesi, s. 175–176', href: SE(186), textAfter: '. Rota verileri ve vapur fişi ders kurgusudur.' },
    ],
  },
  {
    id: 'lenses',
    title: 'Bir Fiş, Dört Bakış Açısı',
    time: '07:30–08:25',
    bg: './images/istanbul/bugun.webp',
    note: 'Aynı fişi sırayla dört mercekten okuyun ve sağdaki fişte hangi satırın aydınlandığını gösterin: (1) Spekülatif tasarım “Ya mahremiyet +10 TL olsaydı?” diye sorar. (2) Tasarım kurgusu o dünyanın sıradan belgesini sunar. (3) Söylemsel tasarım toplam bedel üzerinden tartışma başlatır. (4) Eleştirel tasarım rota kaydının neden baştan açık olduğunu sorgular.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 33–35', href: SE(44), textAfter: ' · ' },
      { label: 'Tharp & Tharp (2019)', href: 'https://mitpress.mit.edu/9780262038980/discursive-design/', textAfter: ' · Bleecker (2024). Fiş okuması ders yorumudur.' },
    ],
  },
  {
    id: 'umk',
    title: 'United Micro Kingdoms',
    lang: 'en',
    time: '08:25–09:50',
    note: 'Fişteki mahremiyet satırı buradaki Digicars’tan esinlenmişti. Sağ alttaki dallanma şemasından dört mikro krallığı sırayla açın (retorik sorular; uzun yanıt beklemeyin). Özellikle Bioliberals’ta biyolojik ve liberal dönüşümün ulaşıma nasıl yansıdığını vurgulayın.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), United Micro Kingdoms, s. 173–187', href: SE(184), textAfter: '. Eleştirel sorular ders yorumudur.' },
    ],
  },
  {
    id: 'futures-cone',
    title: 'Gelecekler Konisi: Geçmiş ve Gelecek',
    time: '09:50–10:45',
    bg: './images/istanbul/mumkun.webp',
    note: 'İstanbul 2050’ye geçmeden koniyi netleştirelim. Zaman tek bir çizgi değil, bugünden iki yana açılan bir koni: sağda geleceğe doğru muhtemel, makul ve mümkün alanlar; solda bugünü kuran alternatif geçmişler var. Dayanağı olmayan her şey koninin dışında, fantezide. Rüya saati bence fantezi değil, burada el sallamaya gerek yok: Horikawa vd. (2013, Science) uykuya dalarkenki görsel imgeleri fMRI ile sınıflandırdı; Takagi ve Nishimoto (2023, CVPR) beyin aktivitesinden görüntü yeniden kurdu. Henüz laboratuvarda ve kaba çözünürlükte; o yüzden “Muhtemel” değil, “Mümkün”. Kesikli elips “Tercih edilen” ise bir değer yargısı: kimin için arzu edilir, buna kim karar verir? (Dunne & Raby, s. 3–5)',
    sources: [
      { label: 'Dunne & Raby (2013), PPPP şeması, s. 3–5', href: SE(14), textAfter: ' · ' },
      { label: 'Voros atfı, s. 190, not 3', href: SE(201), textAfter: ' · ' },
      { label: 'Horikawa vd. (2013), Science', href: 'https://doi.org/10.1126/science.1234330', textAfter: ' · ' },
      { label: 'Takagi & Nishimoto (2023), CVPR', href: 'https://doi.org/10.1109/CVPR52729.2023.01389', textAfter: '.' },
    ],
  },
  {
    id: 'city',
    title: 'İstanbul 2050',
    time: '10:45–12:00',
    note: 'Canlı sınıf sorusu: Önce sağdan 2050 olasılıklarını, sonra soldan alternatif geçmiş senaryolarını açın. Bugünkü İstanbul seçtiğimiz geçmişin bir sonucu olduğu gibi, 2050 de bugünkü kararlarımızın sonucu olacak. Başlangıç fotoğrafı günümüz İstanbul’u; geçmiş ve gelecek sahneleri Gemini ile üretildi.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 4–5', href: SE(15), textAfter: ' · ' },
      { label: 'Bugün fotoğrafı: Julien Goettelmann, Unsplash', href: 'https://unsplash.com/photos/oX244DoPdb4', textAfter: '.' },
    ],
  },
  {
    id: 'colani',
    title: 'Spekülatif Tasarım ve Biyo-tasarım',
    time: '12:00–12:45',
    bg: './images/projects/colani-car.webp',
    note: 'Bu alanda beni en çok ilgilendiren kesişim biyo-tasarım. Ama açık konuşmak lazım: Dunne ve Raby (s. 28–29) Luigi Colani’yi spekülatif endüstriyel tasarımın öncüleri arasında sayıyor ve bence bu sessiz bir çelişki. Colani’nin Ferrari Testa d’Oro gibi kıvrımları kadın bedenini andıran, arzu ve hız satan biçimler. Seksi olduğu için satıyor; soru sormuyor, satıyor. Anthony Dunne’ın kendisi de 1997 doktora tezinde (Hertzian Tales, s. 30) bu yüzeysel organik kabukları “biyo-biçim klişesi” diye eleştiriyor. Canlı biyo-tasarımda (Philips Microbial Home, Biocars) mesele kabuğun kıvrımı değil; büyüyen, beslenen, her gün birinin bakımını isteyen bir döngü.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 28–29', href: SE(39), textAfter: ' · ' },
      { label: 'Dunne (1997), Hertzian Tales, s. 30 (bio-form eleştirisi)', href: 'https://researchonline.rca.ac.uk/5943/', textAfter: ' · ' },
      { label: 'Fotoğraf: Ssu, Ferrari Testarossa (Wikimedia Commons, CC BY-SA 4.0)', href: 'https://commons.wikimedia.org/wiki/File:1986_Ferrari_Testarossa.jpg', textAfter: ' · ' },
      { label: 'Fotoğraf: Ian Leech, Colani Ferrari Testa d’Oro (Wikimedia Commons, CC BY-SA 2.0)', href: 'https://commons.wikimedia.org/wiki/File:Colani_Ferrari_Testa_D%27oro.jpg', textAfter: ' · ' },
      { label: 'Fotoğraf: Gerhard Kemme, BIQ Alg Evi (Wikimedia Commons, CC0)', href: 'https://commons.wikimedia.org/wiki/File:Algae_House.JPG', textAfter: ' · Myers, Biodesign.' },
    ],
  },
  {
    id: 'auger-loizeau',
    title: 'James Auger ve Jimmy Loizeau',
    lang: 'en',
    time: '12:45–13:30',
    bg: './images/slides/bg-definition.webp',
    note: 'James Auger ve Jimmy Loizeau, Audio Tooth Implant’ı 2001’de tasarladı. İkili, Carnivorous Domestic Entertainment Robots serisindeki Flypaper Robotic Clock’u (2009) robotik mühendisi Alex Zivanovic ile birlikte tasarladı. Kemik iletimi hissini göstermek için ziyaretçilere küçük bir çubuğu ısırtıyorlardı; Time dergisi işi 2002’nin en iyi icatları arasında andı.',
    sources: [
      { label: 'Auger, Loizeau & Zivanovic (2009), Carnivorous Domestic Entertainment Robots, RCA', href: 'https://research.rca.ac.uk/en/publications/carnivorous-domestic-entertainment-robots/', textAfter: ' · ' },
      { label: 'Auger (2012), Why Robot? (RCA PhD)', href: 'https://researchonline.rca.ac.uk/1660/', textAfter: ' · ' },
      { label: 'Auger (2013), Digital Creativity', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: '.' },
    ],
  },
  {
    id: 'clock',
    title: 'Flypaper Robotic Clock',
    lang: 'en',
    time: '13:30–14:30',
    note: 'James Auger, Jimmy Loizeau ve Alex Zivanovic’in saati sineklerden enerji elde etmeyi öneriyor. Sağ alttan Tuzak, Saat ve Tartışma düğmelerine bastıkça 3B kamera nesnenin etrafında gezip şeridi, yakıt hücresini ve yeşil 05:45 ekranını gösterir; Fotoğraf ile özgün kareye geçebilirsiniz. Retorik soru: Sinekleri uzaklaştırmakla enerji için yakalamak arasındaki fark nedir?',
    sources: [
      { label: 'Auger–Loizeau & Alex Zivanovic, Flypaper Robotic Clock (2009), Dunne & Raby (2013), s. 50', href: SE(61), textAfter: '.' },
    ],
  },
  {
    id: 'home',
    title: 'Mitigation of Shock',
    lang: 'en',
    time: '14:30–15:15',
    note: 'Önce salondaki bir ayrıntıyı tarif etmelerini isteyin. Sağ alttan Gazete ve Mutfak karelerine geçin. Superflux’ın kurguladığı Londra dairesi 2050 civarında geçiyor; yerleştirmedeki bitki yetiştirme düzenekleri gerçekten çalışıyordu — spekülatif tasarım ile biyo-tasarımın gündelik hayattaki somut kesişimi.',
    sources: [
      { label: 'Superflux, Mitigation of Shock (London), 2017–2019', href: 'https://superflux.in/work/mitigation-of-shock/', textAfter: '.' },
    ],
  },
  {
    id: 'fan',
    title: 'Soğutma Fanı · Arıza Zinciri',
    time: '15:15–16:00',
    bg: './images/projects/kitchen.jpg',
    note: 'Önce ilk sonucu alın, sonra onun sonucunu sorun. Canlı bir sistem evde bozulduğunda bakım emeği hemen geçim sorusuna bağlanır. Bu olasılık zinciri bizim sınıf yorumumuz.',
    sources: [
      { label: 'Superflux, Mitigation of Shock', href: 'https://superflux.in/work/mitigation-of-shock/', textAfter: ' · ' },
      { label: 'Jerome C. Glenn, The Futures Wheel', href: 'https://millennium-project.org/publications-2/futures-research-methodology-version-3-0/', textAfter: '. Vardiya senaryosu ders yorumudur.' },
    ],
  },
  {
    id: 'tooth',
    title: 'Audio Tooth Implant',
    lang: 'en',
    time: '16:00–17:00',
    note: 'Sağ alttan Ses, Maket ve Kurgu düğmelerine basarak 3B kameranın saydam dişin köklerinden çipine doğru yakınlaşmasını izleyin; Fotoğraf ile 2001 maketine geçebilirsiniz. Tanıtım materyali ve MIBEC şirketi de kurgunun parçasıydı.',
    sources: [
      { label: 'Auger–Loizeau, Audio Tooth Implant (2001–2002)', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: '. Türkçe araştırma raporu §5.1 etik kenar notu.' },
    ],
  },
  {
    id: 'hoax',
    title: 'Maket, Gerçeklik ve Aldatmaca',
    time: '17:00–17:35',
    bg: './images/slides/bg-ab.webp',
    note: 'Audio Tooth Implant basında gerçek sanıldığında kurgu olduğu anlaşılmaz hale geldi. Dunne ve Raby (s. 94) izleyiciyi kandırmayı “hile” sayıyor (bu eşleştirme benim yorumum; kitap Audio Tooth’u anmıyor). Bence burada fazla kibarlar. Üretim hattına hiç giremeyecek, fiziksel olarak çalışması mümkün olmayan bir maketi kusursuz ürün fotoğrafı gibi sunmak da bir hile. Blythe vd. (2016) bu parlak maket estetiğinin gerçek kısıtları gizleyebildiğini söylüyor; Dunne ve Raby ise Kendall Walton’a dayanarak bunun mühendislik prototipi değil, bilerek katıldığımız bir düşünce deneyi (make-believe) olduğunu savunuyor. [Sınıfa: Siz hangisine yakınsınız?]',
    sources: [
      { label: 'Dunne & Raby (2013), make-believe ve aldatmaca sınırı, s. 90–96', href: SE(101), textAfter: ' · ' },
      { label: 'Coulton vd. (2016)', href: 'https://doi.org/10.21606/drs.2016.148', textAfter: ' · ' },
      { label: 'Blythe vd. (2016), CHI', href: 'https://doi.org/10.1145/2858036.2858482', textAfter: '. Karşı soru ders yorumudur.' },
    ],
  },
  {
    id: 'growth',
    title: 'Growth Assembly',
    lang: 'en',
    time: '17:35–18:15',
    bg: './images/slides/bg-growth.webp',
    note: 'Spekülatif tasarım ile biyo-tasarımın en güçlü örneklerinden biri: Alexandra Daisy Ginsberg ve Sascha Pohflepp’in Growth Assembly (2009) işi (çizimler: Sion Ap Tomos). Sentetik biyolojiyle endüstriyel parçaların fabrikada değil bitkilerin içinde yetiştiği bir dünya kurgulanır. Üretim tarıma dönüştüğünde tohumun, patentin ve karar yetkisinin kime ait olacağını sorun.',
    sources: [
      { label: 'Ginsberg & Pohflepp, Growth Assembly (2009), Dunne & Raby (2013), s. 112–113', href: SE(123), textAfter: ' · ' },
      { label: 'Art Institute of Chicago arşivi', href: 'https://archive.artic.edu/hyperlinks/pohflepp-ginsberg/', textAfter: '.' },
    ],
  },
  {
    id: 'critique',
    title: 'Republic of Salivation',
    lang: 'en',
    time: '18:15–19:00',
    bg: './images/projects/newspaper.jpg',
    note: 'Kısa içerik notu: Bu iş kıtlık ve gıda güvencesizliği üzerine; tartışmaya katılım isteğe bağlı. Burton ve Nitta’nın Republic of Salivation (2010–2011) işi ile Luiza Prado ve Pedro Oliveira’nın (2015) itirazını zaman ekseni üzerinde karşılaştırın. [Bunu doğru cevap diye sunmuyorum.] Prado ve Oliveira belli bir yerden konuşuyor; bence gücü tam da burada.',
    sources: [
      { label: 'Burton & Nitta, Republic of Salivation (2010–2011)', href: 'https://we-make-money-not-art.com/after_agri/', textAfter: ' · ' },
      { label: 'Prado & Oliveira (2015), Futuristic Gizmos, Conservative Ideals', href: 'https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/', textAfter: '.' },
    ],
  },
  {
    id: 'plural',
    title: 'Başka Gelenekler, Başka Sorular',
    time: '19:00–19:45',
    bg: './images/slides/bg-umbrella.webp',
    note: 'Bu üç çalışma Birleşik Krallık spekülatif tasarımının devamı değil, kendi kavramlarından yola çıkan ayrı düşünce gelenekleridir. Her birini derste gördüğümüz bir nesneye bağlayın: rüya verisi (IP//AI), çok kişilik bisiklet (Remote Access) ve çalar saatin zaman standardı (Time Zone Protocols).',
    sources: [
      { label: 'Indigenous Protocol and AI (2020)', href: 'https://www.indigenous-ai.net/position-paper/', textAfter: ' · ' },
      { label: 'Remote Access (Critical Design Lab)', href: 'https://www.criticaldesignlab.com/project/remote-access-party', textAfter: ' · ' },
      { label: 'Time Zone Protocols (BQF)', href: 'https://timezoneprotocols.space/about/', textAfter: '.' },
    ],
  },
  {
    id: 'access',
    title: 'Rüya Paylaşım Kartı',
    time: '19:45–20:30',
    bg: './images/slides/bg-alarm.webp',
    note: 'Canlı sınıf sorusu: Hocamın sorusuna döndüğümde ilk aklıma gelen şey unutmak istemediğim bir rüyayı saklamak oldu. Bu artık sadece bilimkurgu değil: fMRI ile görsel imgeler kaba da olsa okunabiliyor (Horikawa vd., 2013; Takagi & Nishimoto, 2023). Peki rüyamda siz de varsınız ve ben bunu sınıfta gösterirsem? [İki seçeneği de deneyip sağdaki paylaşım kartını göster; hiçbir veri kaydedilmez.]',
    sources: [
      { label: 'Horikawa vd. (2013), Science', href: 'https://doi.org/10.1126/science.1234330', textAfter: ' · ' },
      { label: 'Takagi & Nishimoto (2023), CVPR', href: 'https://doi.org/10.1109/CVPR52729.2023.01389', textAfter: '. Paylaşım kartı ders kurgusudur.' },
    ],
  },
  {
    id: 'workshop',
    title: 'Ortak Rüya Atölyesi',
    time: '20:30–23:30',
    bg: './images/istanbul/tercih.webp',
    note: 'Önce ekrandaki rıza notunu okuyun: kelimeler sınıfta görünecek ve yapay zekâ görsel aracına gidecek, kimse kişisel bilgi yazmasın. Sınıfı aç düğmesi atölyeyi ayrı sayfada açar. Zaman daralırsa örneği açın. Quiz ve Blooket ayrı sayfalardadır; ders sonrası paylaşılabilir.',
  },
  {
    id: 'closing',
    title: 'Son Kritik Soru',
    time: '23:30–24:25',
    bg: './images/slides/bg-cover.webp',
    note: 'Önce sınıftan el kaldırarak oy vermesini isteyin. Ardından her seçenekten bir kişinin gerekçesini dinleyin. Başta saate eklediğimiz tek düğme bizi rıza konusunda ortak bir karara getirdi.',
  },
  {
    id: 'references',
    title: 'Kaynakça',
    time: '24:25–25:00',
    note: 'Bu seçkideki eser adları kaynaklara bağlantı verir. Görsel künyeleri ve ders için hazırlanan kurgular Belgeler ve İstemler sayfasında, ayrıntılı kaynakça araştırma raporunda.',
  },
]

const index = computed(() => {
  const n = Number(props.step)
  return Number.isInteger(n) && n >= 1 && n <= lesson.length ? n - 1 : 0
})
const slide = computed(() => lesson[index.value])

const concept = ref(0)
const concepts = [
  ['01', 'Varsayım', 'Ya rüyalarımızı kaydedebilseydik?'],
  ['02', 'Nesne', 'Çalar saate bir düğme ekliyoruz. Üzerinde “Rüyayı izle” yazıyor.'],
  ['03', 'Sonuç', 'Aynı odada uyuyan biri de o düğmeye basabilir.'],
]
const abMode = ref<'a' | 'b'>('b')
const abPairs: Array<[string, string]> = [
  ['Sorun çözmek', 'Sorun bulmak'],
  ['Cevaplar üretir', 'Sorular sorar'],
  ['Tüketici için', 'Yurttaş için'],
  ['Satın almaya yöneltir', 'Düşünmeye çağırır'],
  ['Uygulamalar tasarlamak', 'Sonuçları tasarlamak'],
  ['Dünyayı olduğu gibi ele alır', 'Başka dünyalar hayal eder'],
]
const systemIdx = ref(2)
const designSystems = [
  {
    name: 'Reklam tasarımı',
    cols: ['Ürün', 'Hedef kitle', 'Pazar', 'Hedef'],
    out: 'İletişim stratejileri',
    note: 'Var olan ürünü belirli hedef kitleye ve pazara satacak ikna stratejileri kurar.',
  },
  {
    name: 'Ürün tasarımı',
    cols: ['×', 'Hedef kitle', 'Pazar', 'Hedef'],
    out: 'Tasarım odaklı düşünme',
    note: 'Ürünün kendisi sorgulanabilir ama kullanıcı ve pazar hâlâ çözüm odaklı merkezdedir.',
  },
  {
    name: 'Spekülatif tasarım',
    cols: ['×', '×', 'Toplum', 'Amaç'],
    out: 'Gelecek manzaraları / senaryolar',
    note: 'Ürün ve hedef kitle yerine toplumu ve amacı merkeze alır; tartışılacak gelecek senaryoları üretir.',
  },
]
const historyIdx = ref(0)
const histories = [
  ['Radikal tasarım', '1960–80’ler · Superstudio, Archizoom; Syd Mead ve Luigi Colani (1970–80’ler)', 'Endüstriyel normları kavramsal önermeler ve biyodinamik biçimlerle sarstı.'],
  ['Gelecek çalışmaları', 'Polak, Voros, Stuart Candy', 'Tek bir tahmin yerine olası ve tercih edilen gelecek senaryoları kurdu.'],
  ['Bilimkurgu prototipleri', 'David Kirby, Bruce Sterling, Julian Bleecker', 'Kurgusal dünyaları sıradan gündelik nesneler üzerinden okunur kıldı.'],
  ['Kamusal sanat', 'Krzysztof Wodiczko', 'İşlevsel sokak araçlarıyla dışlanan deneyimlere kamusal görünürlük açtı.'],
  ['Gündelik gelecek', 'Jugaad · Gambiarra · Kurumsal filmler', 'Şirket vizyonlarının karşısında kıt kaynaklı yerel yaratıcılık pratikleri durur.'],
]
const bridge = ref(1)
const bridgeStops = [
  { code: 'Z0 · Olağan', x: 110, y: 124, head: 'Alışılmış bir çalar saat.', body: 'Erteleme düğmesi beklediğimiz gibi çalışır. Alışkanlığımızı sorgulamayız.' },
  { code: 'Z1 · Algısal köprü', x: 356, y: 56, head: 'Erteleme düğmesinin yanında “Rüyayı izle” yazıyor.', body: 'Saati tanırız. Yeni düğme, rüya kaydını sıradan bir alışkanlık gibi gösterir.' },
  { code: 'Z2 · Para-işlevsel', x: 604, y: 56, head: 'İşlevin kendisi eleştiriye dönüşür.', body: 'Dunne buna para-işlevsellik der. Tek tuşla açılan kayıt, kimin izin verdiğini sorgulatır.' },
  { code: 'Z3 · Sanat sınırı', x: 850, y: 124, head: 'Saat gündelik hayattan kopar.', body: 'İzleyici “bu sadece sanat” diyerek güvenli mesafe koyar.' },
]
const coneIdx = ref(3)
const coneLayers = [
  ['Mümkün', 'Horikawa vd. (2013) uykuya dalarken görülen nesne türlerini, Takagi ve Nishimoto (2023) uyanıkken görülen imgeleri inceledi. Rüya saati bizim kurgumuz.'],
  ['Makul', 'Beklenti · İnandırıcı bir toplumsal ve teknik değişim zinciriyle açıklanabilenler.'],
  ['Muhtemel', 'Beklenti · Mevcut gidişat sürerse gerçekleşmesi beklenen dar alan.'],
  ['Tercih edilen', 'Bir geleceği arzu edilir bulmak, kimin değerlerini esas aldığımıza bağlıdır.'],
  ['Alternatif geçmiş', 'Karşı-olgusal tarih · Geçmişte farklı bir kararın bugünü nasıl değiştirebileceğini düşünürüz.'],
]
const colaniIdx = ref(1)
const colaniStages = [
  {
    name: 'Kutu',
    img: './images/projects/box-testarossa.webp',
    alt: 'Kırmızı 1986 Ferrari Testarossa köşeli spor otomobil',
    heading: 'Ortogonal endüstriyel muhafaza',
    body: 'Pininfarina’nın Testarossa’sı: düz bir kama, dik açılar, kutu geometrisi. Colani bu kabuğu yeniden biçimlendirmeden önce nesne kapalı, mekanik bir araçtı.',
    caption: 'Pininfarina · Ferrari Testarossa (1986)',
    credit: 'Ssu (CC BY-SA 4.0)',
    creditHref: 'https://commons.wikimedia.org/wiki/File:1986_Ferrari_Testarossa.jpg',
  },
  {
    name: 'Colani eğrisi',
    img: './images/projects/colani-car.webp',
    alt: 'Luigi Colani tasarımı kırmızı Ferrari Testa d’Oro konsept otomobili',
    heading: 'Luigi Colani · Ferrari Testa d’Oro (1989) · Canon T90 (1986)',
    body: 'Spekülatif eğriler üretim arabalarına ve Canon T90’a taştı; ama soru sormuyor, satıyor. Dunne (1997, s. 30): “biyo-biçim klişesi”.',
    caption: 'Luigi Colani · Ferrari Testa d’Oro (1989)',
    credit: 'Ian Leech (CC BY-SA 2.0)',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Colani_Ferrari_Testa_D%27oro.jpg',
  },
  {
    name: 'Canlı döngü',
    img: './images/projects/living-biq.webp',
    alt: 'Hamburg BIQ Alg Evi yeşil biyo-reaktör cephesi',
    heading: 'Canlı biyo-tasarım · Philips Microbial Home (2011)',
    body: 'Hamburg’daki BIQ Alg Evi’nin cephesinde algler ışıkla büyür. Bina enerji üretir, cephe düzenli bakım ister.',
    caption: 'SPLITTERWERK · BIQ Alg Evi, Hamburg (2013)',
    credit: 'Gerhard Kemme (CC0)',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Algae_House.JPG',
  },
]
const portraits = [
  { img: './images/projects/james-auger.webp', name: 'James Auger', role: 'SpeculativeEdu / RCA Londra', href: 'https://speculativeedu.eu/wp-content/uploads/2019/12/auger.jpg' },
  { img: './images/projects/jimmy-loizeau.webp', name: 'Jimmy Loizeau', role: 'Goldsmiths, Londra', href: '' },
]
const augerIdx = ref(0)
const augerItems = [
  ['Ekip', 'Flypaper Robotic Clock (2009)', 'James Auger ve Jimmy Loizeau, Carnivorous Domestic Entertainment Robots serisindeki bu saati robotik mühendisi Alex Zivanovic ile birlikte tasarladı.'],
  ['Deney', 'Kemik iletimi ve Time (2002)', 'Sergide ziyaretçilere bir çubuğu ısırtarak sesi çeneden duymalarını sağladılar; Time işi 2002’nin en iyi icatları arasında andı.'],
  ['Kavram', 'James Auger · Algısal köprü (2012/2013)', 'Uzak bilimkurgu yerine “alternatif şimdiler” kurarak izleyicinin bugünle kurgu arasında köprü kurmasını savundu.'],
]
const hoaxMode = ref(1)
const growthIdx = ref(0)
const growthStages = [
  ['Tohum', 'Alexandra Daisy Ginsberg & Sascha Pohflepp · Growth Assembly (2009)', 'Sentetik biyolojiyle gündelik ürün parçalarının fabrikada değil bitkilerin içinde yetiştiği bir üretim düzeni hayal edilir.'],
  ['Büyüme', 'Fabrika yerine botanik montaj', 'Her bitki bir parçayı büyütür; kullanıcı parçaları hasat edip birleştirir. Doğa ile endüstriyel üretim arasındaki sınır silinir.'],
  ['Yetki', 'Üretim yetkisi', 'Bu senaryoda tohumun patentini elinde tutan şirket, parçayı kimin yetiştirebileceğini de belirleyebilir.'],
]
const critiqueIdx = ref(0)
const critiqueTabs = [
  ['Önerme', 'Burton ve Nitta · Republic of Salivation (2010–2011)', 'Devletin gıdayı yapılan emeğe göre karneyle dağıttığı bir kıtlık düzeni kurgular.'],
  ['İtiraz', 'Luiza Prado ve Pedro Oliveira (2015)', 'Dünyanın bir kısmında bugün yaşanan kıtlığın Batı için “yeni bir distopya” gibi sahnelenmesine itiraz eder.'],
  ['Bakış açısı', 'Aynı kıtlık, farklı zamanlar', 'Bir coğrafyada bugün yaşanan kıtlık, bir başkasında gelecek uyarısı olarak sergileniyor.'],
]
const pluralIdx = ref<number | null>(null)
const pluralTraditions = [
  {
    key: 'rel',
    label: 'İlişki',
    title: 'Indigenous Protocol and AI',
    meta: 'Lewis ve katkı sunanlar (2020)',
    linkText: 'Rüya kaydının kime ait olduğunu akrabalık, toprak ve veri egemenliği üzerinden düşünürüz.',
  },
  {
    key: 'acc',
    label: 'Erişim',
    title: 'Remote Access',
    meta: 'Critical Design Lab',
    linkText: 'Çok kişilik bisikleti, pedal çeviremeyen birinin de yolculuğa katılabileceği biçimde düşünürüz.',
  },
  {
    key: 'time',
    label: 'Zaman',
    title: 'Time Zone Protocols',
    meta: 'Black Quantum Futurism',
    linkText: 'Çalar saatin hangi zaman standardına göre çaldığı, kimin gününü esas aldığımızı gösterir.',
  },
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
  ['Spekülatif tasarım', 'Mahremiyetin yolculuk başına 10 TL tuttuğu bir dünya.', 'Bir varsayımla başka bir dünya kurarız.', 'privacy'],
  ['Tasarım kurgusu', '“Mahremiyet +10 TL”', 'O dünyanın nasıl işlediğini bir vapur fişinden okuruz.', 'header'],
  ['Söylemsel tasarım', 'Mahremiyete fiyat biçmenin sonuçları', 'Fiş, sınıfta bir tartışma başlatır.', 'total'],
  ['Eleştirel tasarım', 'Rota kaydı baştan açık.', 'Varsayılan ayarın kimin çıkarına olduğunu sorgularız.', 'route'],
]
const clock = ref(0)
const scene = ref(0)
const chain = ref(0)
const tooth = ref(0)
const trips = ref(1)
const gallery = [
  ['Salon', 'Tanıdık bir Londra dairesinde, oturma alanını bitki yetiştirme raflarıyla paylaşıyoruz.'],
  ['Gazete', 'Gazetenin manşeti, evdeki yetiştirme düzeneklerini gıda krizine bağlıyor.'],
  ['Mutfak', 'Londra, 2050 civarı. Mutfak rafında sebze yetiştirmek günlük ev işlerinden biri.'],
]
const room = computed(() => rooms[(scene.value + 1) % 3])
const effects = [
  ['Bir teknik arıza', 'Gıdayı evde yetiştiriyoruz. Bir sabah düzeneğin fanı durdu.'],
  ['Bir bakım işi', 'Evden biri tamirciyi beklemek için vardiyasını kaçırdı.'],
  ['Gelir kaybı', 'Vardiyayı kaçıran kişinin bir günlük ücreti kesildi.'],
]
const clockStory = [
  'Dönen yapışkan şerit, yakaladığı sinekleri yakıt hücresine taşır.',
  'Tasarımda mikroorganizmalar sinekleri parçalayarak saat için elektrik üretir.',
  'Saatin çalışması, evdeki sineklerin birer enerji kaynağına dönüşmesine bağlıdır.',
]
const toothStory = [
  'Tasarıma göre ses, çene kemiğindeki titreşimlerle yalnızca kullanıcıya ulaşır.',
  'Saydam diş maketinin içinde küçük bir alıcı çip görünür.',
  'MIBEC şirketi ve tanıtım malzemeleri, maketi gerçek bir ürün gibi gösteren kurgunun parçalarıdır.',
]

const isCustomFullscreen = computed(() => ['city', 'umk', 'clock', 'tooth', 'home'].includes(slide.value.id))
const activeBg = computed(() => slide.value.id === 'colani' ? colaniStages[colaniIdx.value].img : slide.value.bg)

// Every image a slide can show, so the next slides never pop in.
const slideImages: Record<string, string[]> = {
  colani: colaniStages.map(s => s.img),
  'auger-loizeau': portraits.map(p => p.img),
  umk: photos.map(p => `./images/projects/${p.file}.png`),
  city: ['gecmis-mumkun', 'gecmis-makul', 'gecmis-muhtemel', 'bugun', 'mumkun', 'makul', 'muhtemel', 'tercih'].map(f => `./images/istanbul/${f}.webp`),
  clock: ['./images/projects/clock.png'],
  home: rooms.map(r => `./images/projects/${r.file}.jpg`),
  tooth: ['./images/projects/tooth.png'],
}
const imagesFor = (s?: LessonSlide) => s ? [...(s.bg ? [s.bg] : []), ...(slideImages[s.id] ?? [])] : []
const allSeminarImageUrls = lesson.flatMap(s => imagesFor(s))
let stopWarmup: (() => void) | undefined

function onToggleSound() {
  if (toggleSound()) playCue('toggle')
}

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
function syncFull() {
  if (!document.fullscreenElement) presentingFullscreen = false
}
function move(direction: number) {
  const next = Math.max(1, Math.min(lesson.length, index.value + 1 + direction))
  if (next !== index.value + 1) to(next)
}
function edgeClick(event: MouseEvent) {
  if ((event as PointerEvent).pointerType === 'touch') return
  if ((event.target as Element).closest('button,input,label,a,[role=button],canvas')) return
  if (event.clientX < innerWidth * .1) move(-1)
  else if (event.clientX > innerWidth * .9) move(1)
}
let start: Touch | undefined
function startSwipe(event: TouchEvent) {
  start = event.touches.length === 1 && !(event.target as Element).closest('input,label,canvas') ? event.touches[0] : undefined
}
function endSwipe(event: TouchEvent) {
  if (!start) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  start = undefined
  if (Math.abs(dx) > Math.max(70, Math.abs(dy))) move(dx < 0 ? 1 : -1)
}
function resetStates() {
  concept.value = 0; abMode.value = 'b'; systemIdx.value = 2; historyIdx.value = 0; bridge.value = 1
  coneIdx.value = 3; colaniIdx.value = 1; augerIdx.value = 0; hoaxMode.value = 1
  growthIdx.value = 0; critiqueIdx.value = 0; pluralIdx.value = null
  shared.value = false; example.value = false; choice.value = ''
  privacy.value = false; trips.value = 1; lens.value = 0
  clock.value = 0; scene.value = 0; chain.value = 0; tooth.value = 0
}
function keys(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    if (notes.value?.open) notes.value.close()
    else emit('navigate', '/')
    return
  }
  if (e.key.toLowerCase() === 'n' && notes.value?.open) {
    e.preventDefault()
    notes.value.close()
    return
  }
  if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || notes.value?.open || (e.target as Element)?.matches('textarea,select')) return
  const isRange = (e.target as Element)?.matches('input[type="range"]')
  if (isRange && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  if (['ArrowRight', 'PageDown'].includes(e.key)) to(index.value + 2)
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) to(index.value)
  else if (e.key === ' ' && !(e.target as Element)?.closest('button,a,[role=button],input[type="checkbox"]')) to(index.value + 2)
  else if (e.key === 'Home') to(1)
  else if (e.key === 'End') to(lesson.length)
  else if (e.key.toLowerCase() === 'n') notes.value?.showModal()
  else if (e.key.toLowerCase() === 'f' && canExpand) toggleFull()
  else if (e.key.toLowerCase() === 's') onToggleSound()
  else return
  e.preventDefault()
}
watch(index, (i, oldVal) => {
  preloadBatch([i, i + 1, i + 2].flatMap(n => imagesFor(lesson[n])), 'high')
  if (oldVal === undefined) return
  notes.value?.close()
  window.scrollTo({ top: 0, behavior: 'instant' })
  switch (lesson[i]?.id) {
    case 'alarm': playCue('dream', { volume: 0.48 }); break
    case 'city': playCue('chime-bright', { volume: 0.48 }); break
    case 'clock': playCue('clock-mech'); break
    case 'fan': playCue('fan-fault'); break
    case 'tooth': playCue('tooth', { rate: 0.98 }); break
    case 'growth': playCue('growth', { variant: 0 }); break
    case 'closing': playCue('chime-bright', { rate: 0.92, volume: 0.48 }); break
    default: playCue('step')
  }
}, { immediate: true })
watch([privacy, trips], () => playCue('receipt'))
watch(lens, v => playCue('receipt', { rate: 0.94 + v * 0.05, volume: 0.42 }))
watch(coneIdx, v => playCue('chime-bright', { rate: v === 4 ? 0.84 : 0.96 + v * 0.05 }))
watch(chain, v => playCue(v === 0 ? 'fan-fault' : 'fan-stop'))
watch(growthIdx, v => playCue('growth', { variant: v, rate: 0.95 + v * 0.05 }))
watch(scene, () => playCue('select'))
watch(example, on => playCue(on ? 'dream' : 'select'))
watch(shared, () => playCue('dream'))
watch(choice, v => {
  if (v === 'Açık') playCue('chime-bright', { rate: 1.05 })
  else if (v === 'Kapalı') playCue('fan-stop')
})
watch([concept, abMode, systemIdx, historyIdx, bridge, colaniIdx, augerIdx, hoaxMode, critiqueIdx, pluralIdx], () => playCue('select'))
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFull)
  window.addEventListener('keydown', keys)
  stopWarmup = warmSeminarQueue(allSeminarImageUrls)
})
onBeforeUnmount(() => {
  stopWarmup?.()
  window.removeEventListener('keydown', keys)
  document.removeEventListener('fullscreenchange', syncFull)
  if (document.fullscreenElement) document.exitFullscreen()
})
</script>

<template>
  <section class="seminar dark-stage" aria-label="Spekülatif tasarım sunumu">
    <p class="sr-only" aria-live="polite">Slayt {{ index + 1 }} / {{ lesson.length }}: {{ slide.title }}</p>

    <div v-if="activeBg && !isCustomFullscreen" class="slide-backdrop" aria-hidden="true">
      <img :key="activeBg" :src="activeBg" decoding="sync" alt="" />
    </div>

    <article @click="edgeClick" @touchstart.passive="startSwipe" @touchend.passive="endSwipe"
      :key="index" :data-step="index+1" :data-topic="slide.id"
      :class="{
        split: ['cover','receipt','lenses','colani','auger-loizeau','fan','growth','access','closing'].includes(slide.id),
        fullbleed: isCustomFullscreen
      }">
      <IstanbulFutures v-if="slide.id === 'city'" />
      <UmkBranches v-else-if="slide.id === 'umk'" />
      <Specimen3D v-else-if="slide.id === 'clock'"
        kind="clock" :title="slide.title" :title-lang="slide.lang" v-model:phase="clock"
        :labels="['Tuzak','Saat','Tartışma']" :stories="clockStory"
        photo-src="./images/projects/clock.png"
        photo-alt="Kırmızı gövdeli saat ve yapışkan şerit"
        credit-href="./sources/speculative-everything.pdf#page=61"
        credit-label="Auger–Loizeau & Alex Zivanovic · Flypaper Robotic Clock, 2009 · s. 50" />
      <Specimen3D v-else-if="slide.id === 'tooth'"
        kind="tooth" :title="slide.title" :title-lang="slide.lang" v-model:phase="tooth"
        :labels="['Ses','Maket','Kurgu']" :stories="toothStory"
        photo-src="./images/projects/tooth.png"
        photo-alt="İçinde elektronik devre görünen saydam diş maketi"
        credit-href="https://doi.org/10.1080/14626268.2013.767276"
        credit-label="James Auger & Jimmy Loizeau · Audio Tooth Implant, 2001" />

      <!-- Slide 17: Fullscreen cross-dissolving real Superflux rooms -->
      <div v-else-if="slide.id === 'home'" class="room-stage">
        <div class="room-photos">
          <img v-for="photo in rooms" :key="photo.file" :src="'./images/projects/' + photo.file + '.jpg'" decoding="sync"
            :alt="photo.alt" :aria-hidden="room !== photo" :class="{ visible: photo === room }" />
        </div>
        <header class="room-copy">
          <h1 :lang="slide.lang">{{ slide.title }}</h1>
          <p :key="scene" aria-live="polite">{{ gallery[scene][1] }}</p>
          <small><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux · <span lang="en">Mitigation of Shock (London)</span>, 2017–2019</a></small>
        </header>
        <div class="room-dock" role="group" aria-label="Daire bölümleri" @click.stop>
          <button v-for="([name], i) in gallery" :key="name" type="button"
            :aria-pressed="scene === i" @click="scene = i">{{ name }}</button>
        </div>
      </div>

      <AlarmComparison v-else-if="slide.id === 'alarm'" />
      <DiscursiveMap v-else-if="slide.id === 'umbrella'" />

      <div v-else class="copy">
        <h1 :lang="slide.lang">{{ slide.title }}</h1>

        <template v-if="slide.id === 'cover'">
          <p class="statement">Her şey tek bir soruyla başlar: <strong>Ya … olsaydı?</strong></p>
          <p class="poetic-sub">Bir çalar saatten, bir sinek kapanından, bitkide yetişen parçalardan başka dünyalar düşünmek.</p>
          <hr class="cover-rule" />
          <small class="meta-line">{{ COURSE_META.institution }} · {{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.week }} · {{ COURSE_META.studentNo }}</small>
          <small>→ Başla · N Konuşmacı notları · F Tam ekran · S Ses</small>
        </template>

        <template v-else-if="slide.id === 'definition'">
          <p class="statement">Spekülatif tasarım, gündelik nesneler ve senaryolarla olası gelecekleri somutlaştırıp bugünün toplumsal ve etik kabullerini kamusal tartışmaya açar.</p>
          <div class="flow-steps">
            <template v-for="([num, name], i) in concepts" :key="name">
              <button type="button" :aria-pressed="concept === i" @click="concept = i">
                <span class="step-num">{{ num }}</span> {{ name }}
              </button>
              <span v-if="i < concepts.length - 1" class="flow-arrow" aria-hidden="true">→</span>
            </template>
          </div>
          <div class="reading quote-bar" aria-live="polite"><div :key="concept"><strong>{{ concepts[concept][2] }}</strong></div></div>
          <p>Saat satışa çıkmaz. Asıl ürün, mahremiyet üzerine başlattığı tartışmadır.</p>
          <small>Dunne ve Raby · <span lang="en">Speculative Everything</span> (2013), s. 2–3 · Saat örneği ders kurgusudur.</small>
        </template>

        <template v-else-if="slide.id === 'ab-shift'">
          <div class="sequence pair no-top">
            <button type="button" :aria-pressed="abMode === 'a'" @click="abMode = 'a'">A · Olumlayıcı tasarım</button>
            <button type="button" :aria-pressed="abMode === 'b'" @click="abMode = 'b'">B · Spekülatif tasarım</button>
          </div>
          <dl class="ab-list" :data-mode="abMode">
            <div v-for="[a, b] in abPairs" :key="a">
              <dt :class="{ active: abMode === 'a' }">{{ a }}</dt>
              <dd :class="{ active: abMode === 'b' }">{{ b }}</dd>
            </div>
          </dl>
          <small>Dunne ve Raby (2013), s. vi–vii · Özgün şemadaki B sütunu eleştirel tasarımı anlatır. Burada spekülatif tasarıma uyarladık.</small>
        </template>

        <template v-else-if="slide.id === 'design-systems'">
          <p>Üründen ve hedef kitleden çıkıp toplumu ve amacı merkeze aldığımızda tasarımın çıktısı da değişir.</p>
          <div class="sys-table" role="group" aria-label="Tasarım sistemleri karşılaştırması">
            <div class="sys-head" aria-hidden="true">
              <span>Yaklaşım</span><span>Nesne</span><span>Kitle</span><span>Bağlam</span><span>Odak</span><span>Çıktı</span>
            </div>
            <button v-for="(row, i) in designSystems" :key="row.name" type="button" class="sys-row"
              :aria-pressed="systemIdx === i" @click="systemIdx = i">
              <strong>{{ row.name }}</strong>
              <span v-for="(c, ci) in row.cols" :key="ci" :class="{ muted: c === '×' }">{{ c }}</span>
              <span class="sys-out">→ {{ row.out }}</span>
            </button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="systemIdx"><strong>{{ designSystems[systemIdx].name }} → {{ designSystems[systemIdx].out }}</strong><p>{{ designSystems[systemIdx].note }}</p></div>
          </div>
          <small>Tasarım sistemleri çerçevesi · Reklam / Ürün / Spekülatif tasarım karşılaştırması · Ders sentezi</small>
        </template>

        <template v-else-if="slide.id === 'histories'">
          <div class="tributaries">
            <div class="trib-buttons">
              <button v-for="([name], i) in histories" :key="name" type="button"
                :aria-pressed="historyIdx === i" @click="historyIdx = i">{{ name }}</button>
            </div>
            <svg class="trib-svg" viewBox="0 0 560 220" aria-hidden="true">
              <path v-for="(_, i) in histories" :key="i"
                :d="`M 4 ${22 + i * 44} C 200 ${22 + i * 44}, 250 110, 415 110`"
                fill="none" :class="{ active: historyIdx === i }" />
              <circle cx="415" cy="110" r="6" fill="#80efbe" />
              <text x="430" y="105">Spekülatif</text>
              <text x="430" y="125">Tasarım</text>
            </svg>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="historyIdx"><strong>{{ histories[historyIdx][1] }}</strong><p>{{ histories[historyIdx][2] }}</p></div>
          </div>
          <small>Mitrović vd. · <span lang="en">Beyond Speculative Design</span> (2021), s. 24–84</small>
        </template>

        <template v-else-if="slide.id === 'bridge'">
          <p>Auger’ın algısal köprüsü, bugünü kurguya bağlar. Nesne bizi içine çekecek kadar tanıdık, durup düşündürecek kadar tuhaftır.</p>
          <svg class="bridge-svg" viewBox="0 0 960 156" role="group" aria-label="Normalden tuhafa eğri">
            <rect x="295" y="14" width="370" height="122" fill="rgb(129 225 250 / 14%)" />
            <line x1="295" y1="14" x2="295" y2="136" stroke="#81e1fa" stroke-dasharray="4 4" stroke-width="1.5" />
            <line x1="665" y1="14" x2="665" y2="136" stroke="#81e1fa" stroke-dasharray="4 4" stroke-width="1.5" />
            <text x="480" y="31" text-anchor="middle" class="band-label">ÜRETKEN BANT · Z1–Z2</text>
            <path d="M 60 124 C 220 124, 270 46, 480 46 C 690 46, 740 124, 900 124" fill="none" stroke="#fff" stroke-width="2.2" />
            <text x="68" y="146" class="edge-note">← Kolayca yutulur</text>
            <text x="892" y="146" text-anchor="end" class="edge-note">Sanat diye elenir →</text>
            <g v-for="(s, i) in bridgeStops" :key="s.code" role="button" tabindex="0"
              :aria-label="s.code" :aria-pressed="bridge === i" class="bridge-node"
              @click="bridge = i" @keydown.enter.prevent="bridge = i" @keydown.space.prevent="bridge = i">
              <circle :cx="s.x" :cy="s.y" :r="bridge === i ? 11 : 7" :class="{ active: bridge === i }" />
            </g>
          </svg>
          <div class="track">
            <input type="range" min="0" max="3" v-model.number="bridge"
              aria-label="Eğri üzerindeki konum" :aria-valuetext="bridgeStops[bridge].code" />
            <div class="stops">
              <button v-for="(s, i) in bridgeStops" :key="s.code" type="button"
                :style="{ '--i': i, '--n': bridgeStops.length - 1 }"
                :aria-pressed="bridge === i" @click="bridge = i">{{ s.code }}</button>
            </div>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="bridge"><strong>{{ bridgeStops[bridge].head }}</strong><p>{{ bridgeStops[bridge].body }}</p></div>
          </div>
          <small>Auger (2012, s. 138–145) · Auger (2013) · Dunne (1997, s. 37–39) · Dunne ve Raby (2013, s. 43) · Z0–Z3 ders sentezidir.</small>
        </template>

        <template v-else-if="slide.id === 'receipt'">
          <p>Eve dönüyorsunuz. Rota bilgilerinizin kaydedilmemesi için biletinize 10 TL ekleniyor.</p>
          <label class="switch">
            <input type="checkbox" v-model="privacy" /> Rotamı gizle (+10 TL)
          </label>
          <label>Yolculuk sayısı <strong>{{ trips }}</strong>
            <input type="range" min="1" max="60" v-model.number="trips" aria-label="Yolculuk sayısı" :aria-valuetext="trips + ' yolculuk'" />
          </label>
        </template>

        <template v-else-if="slide.id === 'lenses'">
          <p>Her yaklaşım aynı fişin başka bir satırını öne çıkarır.</p>
          <div class="sequence two-by-two">
            <button v-for="([name], i) in lenses" :key="name" type="button" :aria-pressed="lens === i"
              @click="lens = i">{{ name }}</button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="lens"><strong>{{ lenses[lens][1] }}</strong><p>{{ lenses[lens][2] }}</p></div>
          </div>
          <small>Ders yorumu · Dunne ve Raby (2013), Tharp ve Tharp (2019), Bleecker (2024)</small>
        </template>

        <template v-else-if="slide.id === 'futures-cone'">
          <p>Solda başka türlü yaşanabilecek geçmişler, sağda bugünden açılan gelecekler var.</p>
          <svg class="cone-svg" viewBox="0 0 880 232" role="group" aria-label="Çift yönlü Geçmiş ve Gelecekler Konisi şeması">
            <line x1="76" y1="22" x2="804" y2="22" stroke="rgb(255 255 255 / 35%)" stroke-width="1.2" />
            <text x="150" y="15" text-anchor="middle" class="axis-lbl">← Alternatif geçmiş</text>
            <text x="440" y="15" text-anchor="middle" class="origin-lbl">Şimdi</text>
            <text x="730" y="15" text-anchor="middle" class="axis-lbl">Gelecekler →</text>
            <text x="844" y="31" text-anchor="end" class="fantasy-lbl">Fantezi (koni dışı)</text>
            <g role="button" tabindex="0" aria-label="Alternatif geçmiş" :aria-pressed="coneIdx === 4" :class="{ active: coneIdx === 4 }" @click="coneIdx = 4" @keydown.enter.prevent="coneIdx = 4">
              <path d="M 440 124 L 34 36 V 212 Z" />
              <path d="M 440 124 L 34 68 V 180 Z" stroke-dasharray="4 4" />
              <path d="M 440 124 L 34 98 V 150 Z" stroke-dasharray="4 4" />
              <text x="116" y="116" text-anchor="middle">Alternatif</text>
              <text x="116" y="138" text-anchor="middle">geçmiş</text>
            </g>
            <g role="button" tabindex="0" aria-label="Mümkün" :aria-pressed="coneIdx === 0" :class="{ active: coneIdx === 0 }" @click="coneIdx = 0" @keydown.enter.prevent="coneIdx = 0">
              <path d="M 440 124 L 846 36 V 212 Z" />
              <text x="794" y="66" text-anchor="middle" class="cone-lbl-sm">Mümkün</text>
            </g>
            <g role="button" tabindex="0" aria-label="Makul" :aria-pressed="coneIdx === 1" :class="{ active: coneIdx === 1 }" @click="coneIdx = 1" @keydown.enter.prevent="coneIdx = 1">
              <path d="M 440 124 L 846 68 V 180 Z" />
              <text x="794" y="92" text-anchor="middle" class="cone-lbl-sm">Makul</text>
            </g>
            <g role="button" tabindex="0" aria-label="Muhtemel" :aria-pressed="coneIdx === 2" :class="{ active: coneIdx === 2 }" @click="coneIdx = 2" @keydown.enter.prevent="coneIdx = 2">
              <path d="M 440 124 L 846 98 V 150 Z" />
              <text x="794" y="129" text-anchor="middle" class="cone-lbl-sm">Muhtemel</text>
            </g>
            <g role="button" tabindex="0" aria-label="Tercih edilen" :aria-pressed="coneIdx === 3" :class="{ active: coneIdx === 3 }" @click="coneIdx = 3" @keydown.enter.prevent="coneIdx = 3">
              <ellipse cx="628" cy="105" rx="90" ry="33" stroke-dasharray="6 4" />
              <text x="628" y="111" text-anchor="middle">Tercih edilen</text>
            </g>
            <circle cx="440" cy="124" r="7" fill="#80efbe" />
            <text x="440" y="154" text-anchor="middle" class="origin-lbl">Bugün</text>
          </svg>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="coneIdx"><strong>{{ coneLayers[coneIdx][0] }}</strong><p>{{ coneLayers[coneIdx][1] }}</p></div>
          </div>
          <small>Joseph Voros (2001/2017) &amp; Stuart Candy’den uyarlayan Dunne ve Raby · <span lang="en">Speculative Everything</span> (2013), s. 3–5</small>
        </template>

        <template v-else-if="slide.id === 'colani'">
          <p>Organik bir biçim çizmekle canlı bir sisteme bakmak farklı sorumluluklar getirir.</p>
          <div class="morph-row">
            <button v-for="(stage, i) in colaniStages" :key="stage.name" type="button" class="morph-btn"
              :aria-pressed="colaniIdx === i" @click="colaniIdx = i">
              <svg viewBox="0 0 120 72" aria-hidden="true">
                <rect v-if="i === 0" x="24" y="12" width="72" height="48" fill="none" stroke="currentColor" stroke-width="2.5" />
                <path v-else-if="i === 1" d="M 16 54 C 24 14, 72 10, 104 42 C 92 60, 38 62, 16 54 Z" fill="none" stroke="currentColor" stroke-width="2.5" />
                <g v-else fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="44" cy="36" r="20" />
                  <circle cx="76" cy="36" r="20" stroke-dasharray="5 3" />
                  <circle cx="60" cy="36" r="5" fill="currentColor" />
                </g>
              </svg>
              <span>{{ stage.name }}</span>
            </button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="colaniIdx"><strong>{{ colaniStages[colaniIdx].heading }}</strong><p>{{ colaniStages[colaniIdx].body }}</p></div>
          </div>
          <small>Dunne ve Raby (2013), s. 28–29 · Dunne (1997), s. 30 · Philips Microbial Home (2011)</small>
        </template>

        <template v-else-if="slide.id === 'auger-loizeau'">
          <p>İkili, <span lang="en">Audio Tooth Implant</span> (2001) ile sesi doğrudan dişe taşımayı önerdi.</p>
          <div class="flow-steps">
            <button v-for="([name], i) in augerItems" :key="name" type="button"
              :aria-pressed="augerIdx === i" @click="augerIdx = i">{{ name }}</button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="augerIdx"><strong>{{ augerItems[augerIdx][1] }}</strong><p>{{ augerItems[augerIdx][2] }}</p></div>
          </div>
          <small>Royal College of Art, Londra · Auger, Loizeau ve Zivanovic (2009) · Auger (2012, 2013)</small>
        </template>

        <template v-else-if="slide.id === 'fan'">
          <small>Yerleştirmeden yola çıkan sınıf senaryosu</small>
          <div class="track">
            <input type="range" min="0" max="2" v-model.number="chain"
              :aria-label="slide.title" :aria-valuetext="['Arıza','Bakım','Gelir'][chain]" />
            <div class="stops">
              <button v-for="(name, i) in ['Arıza','Bakım','Gelir']" :key="name" type="button"
                :style="{ '--i': i, '--n': 2 }"
                :aria-pressed="chain === i" @click="chain = i">{{ name }}</button>
            </div>
          </div>
          <div aria-live="polite" class="result">
            <div :key="chain"><b>{{ effects[chain][0] }}</b><p>{{ effects[chain][1] }}</p></div>
          </div>
        </template>

        <template v-else-if="slide.id === 'hoax'">
          <p><span lang="en">Audio Tooth Implant</span> basında gerçek bir ürün sanıldığında kurgu sinyalinin kaybolduğu görüldü.</p>
          <div class="dual-cols">
            <button type="button" class="col-card" :aria-pressed="hoaxMode === 0" @click="hoaxMode = 0">
              <svg viewBox="0 0 260 56" aria-hidden="true">
                <circle cx="28" cy="28" r="10" fill="currentColor" />
                <line x1="42" y1="28" x2="118" y2="28" stroke="currentColor" stroke-width="2" />
                <rect x="122" y="8" width="16" height="40" fill="currentColor" />
                <line x1="142" y1="28" x2="218" y2="28" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" />
                <circle cx="232" cy="28" r="10" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
              <strong>Aldatmaca (<span lang="en">Hoax</span>)</strong>
              <p>İzleyiciyi gerçek bir ürüne inandırmak hiledir. Gerçek olmadığı ortaya çıktığında güven kırılır ve tartışma kapanır.</p>
            </button>
            <button type="button" class="col-card" :aria-pressed="hoaxMode === 1" @click="hoaxMode = 1">
              <svg viewBox="0 0 260 56" aria-hidden="true">
                <circle cx="28" cy="28" r="10" fill="currentColor" />
                <line x1="42" y1="28" x2="108" y2="28" stroke="currentColor" stroke-width="2" />
                <rect x="112" y="10" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3" />
                <line x1="152" y1="28" x2="218" y2="28" stroke="currentColor" stroke-width="2" />
                <circle cx="232" cy="28" r="10" fill="currentColor" />
              </svg>
              <strong>Gönüllü kurgu (<span lang="en">Make-believe</span>)</strong>
              <p>Nesne inandırıcı görünür ama kurgu olduğunu sezdirir. İzleyici oyuna bilerek katılır.</p>
            </button>
          </div>
          <p class="counter-q"><strong>Karşı soru:</strong> Üretim hattına giremeyecek bir maketi kusursuz ürün fotoğrafıyla sunmak, kibarca yapılmış bir hile değil mi?</p>
          <small>Dunne ve Raby (2013), s. 90–96 · Kendall Walton · Blythe vd. (2016) · Ders yorumu</small>
        </template>

        <template v-else-if="slide.id === 'growth'">
          <p>Sentetik biyoloji ve spekülatif tasarım kesiştiğinde üretim hattı bir seraya dönüşür.</p>
          <div class="flow-steps">
            <template v-for="([name], i) in growthStages" :key="name">
              <button type="button" :aria-pressed="growthIdx === i" @click="growthIdx = i">
                <span class="step-num">0{{ i + 1 }}</span> {{ name }}
              </button>
              <span v-if="i < growthStages.length - 1" class="flow-arrow" aria-hidden="true">→</span>
            </template>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="growthIdx"><strong>{{ growthStages[growthIdx][1] }}</strong><p>{{ growthStages[growthIdx][2] }}</p></div>
          </div>
          <small>Alexandra Daisy Ginsberg &amp; Sascha Pohflepp (çizim: Sion Ap Tomos) · <span lang="en">Growth Assembly</span> (2009) · s. 112–113</small>
        </template>

        <template v-else-if="slide.id === 'critique'">
          <small class="advisory">İçerik notu: Kıtlık ve gıda güvencesizliği tartışması · Katılım isteğe bağlıdır.</small>
          <svg class="critique-svg" viewBox="0 0 920 142" aria-hidden="true">
            <line x1="60" y1="72" x2="860" y2="72" stroke="rgb(255 255 255 / 42%)" stroke-width="1.5" />
            <text x="60" y="96" class="edge-note">BUGÜN</text>
            <text x="860" y="96" text-anchor="end" class="edge-note">GELECEK ŞOKU</text>
            <line x1="150" y1="116" x2="770" y2="32" stroke="#81e1fa" stroke-dasharray="5 4" :stroke-width="critiqueIdx === 2 ? 3 : 1.5" />
            <g :class="{ hi: critiqueIdx === 0 }">
              <circle cx="770" cy="32" r="9" />
              <text x="752" y="27" text-anchor="end">Burton &amp; Nitta (2010–2011) · Kıtlık karnesi</text>
            </g>
            <g :class="{ hi: critiqueIdx === 1 }">
              <circle cx="150" cy="116" r="9" />
              <text x="168" y="121">Prado &amp; Oliveira (2015) · Başka coğrafyalarda bugünün gerçeği</text>
            </g>
          </svg>
          <div class="sequence concept">
            <button v-for="([name], i) in critiqueTabs" :key="name" type="button" :aria-pressed="critiqueIdx === i"
              @click="critiqueIdx = i">{{ name }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="critiqueIdx"><strong>{{ critiqueTabs[critiqueIdx][1] }}</strong><p>{{ critiqueTabs[critiqueIdx][2] }}</p></div>
          </div>
          <small>Eleştiri gizli doğru cevap değil; belli bir yerden, belli bir hayattan konuşan bir itiraz. · Prado ve Oliveira (2015)</small>
        </template>

        <template v-else-if="slide.id === 'plural'">
          <p>Üç farklı gelenekle rüya kaydına, bisiklete ve çalar saate yeniden bakalım.</p>
          <div class="triptych">
            <button v-for="(t, i) in pluralTraditions" :key="t.key" type="button" class="trip-col"
              :class="{ dim: pluralIdx !== null && pluralIdx !== i }"
              :aria-pressed="pluralIdx === i" @click="pluralIdx = pluralIdx === i ? null : i">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <g v-if="t.key === 'rel'" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="16" cy="20" r="9" /><circle cx="24" cy="20" r="9" />
                </g>
                <g v-else-if="t.key === 'acc'" stroke="currentColor" stroke-width="2.5">
                  <line x1="6" y1="12" x2="34" y2="12" /><line x1="12" y1="20" x2="34" y2="20" /><line x1="6" y1="28" x2="28" y2="28" />
                </g>
                <g v-else fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="20" cy="20" r="13" /><path d="M 20 7 A 7 13 0 0 1 20 33" /><line x1="7" y1="20" x2="33" y2="20" />
                </g>
              </svg>
              <span class="trip-k">{{ t.label }}</span>
              <strong lang="en">{{ t.title }}</strong>
              <small>{{ t.meta }}</small>
              <p>{{ t.linkText }}</p>
            </button>
          </div>
          <small>Birleşik Krallık spekülatif tasarımının devamı değil, kendi bağımsız gelenekleridir.</small>
        </template>

        <template v-else-if="slide.id === 'access'">
          <p>Rüyamda siz de varsınız. Kaydı sınıfa göstermek istiyorum.</p>
          <div class="sequence pair">
            <button type="button" :aria-pressed="!shared" @click="shared = false">Yalnızca ben</button>
            <button type="button" :aria-pressed="shared" @click="shared = true">Tüm sınıf</button>
          </div>
          <div class="reading quote-bar" aria-live="polite"><div :key="Number(shared)">
            <strong>{{ shared ? 'Sınıfla paylaşmak için sizin de izninizi almalıyım.' : 'Yalnızca ben izleyebiliyorum. Kaydı silme kararı da bende.' }}</strong>
          </div></div>
          <small>Rüya kaydı · Kurgusal paylaşım ayarları (hiçbir veri kaydedilmez)</small>
        </template>

        <template v-else-if="slide.id === 'workshop'">
          <p class="statement">Rüyanızdan aklınızda kalan tek bir kelime seçin.</p>
          <p>İsterseniz bir kelime uydurun. Birlikte tek bir sahne hayal edelim.</p>
          <small class="consent-note">Rıza notu: Kelimeler sınıfta gösterilecek ve bir yapay zekâ görsel aracına gönderilecek. İsim ya da kişisel bilgi yazmayın.</small>
          <div class="activities">
            <a class="launch-link" href="#/ruya" target="_blank" rel="noopener">Sınıfı aç ↗</a>
            <button type="button" :aria-expanded="example" @click="example = !example">{{ example ? 'Örneği kapat' : 'Örneği göster' }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <div v-if="example"><strong>Vapur · Merdiven · Sis · Nar</strong>
              <p>Vapurdan denize bir merdiven iniyor. Basamaklarda nar taneleri var. Sis yüzünden son basamağı göremiyoruz.</p>
            </div>
          </div>
        </template>

        <template v-else-if="slide.id === 'closing'">
          <p class="statement">Bu saat yarın satışa çıksa rüya kaydı fabrika ayarında <strong>açık mı gelmeli, kapalı mı?</strong></p>
          <div class="sequence pair">
            <button v-for="option in ['Açık','Kapalı']" :key="option" type="button"
              :aria-pressed="choice === option" @click="choice = option">{{ option }}</button>
          </div>
          <div class="reading" aria-live="polite">
            <p v-if="choice" :key="choice" class="quote-bar">{{ choice === 'Açık' ? 'Saat, siz izin vermeden ilk rüyanızı kaydetmeye başlar.' : 'Kaydı siz başlatırsınız. O zamana kadar gördüğünüz rüyalar saklanmaz.' }}</p>
          </div>
        </template>

        <template v-else-if="slide.id === 'references'">
          <ul class="bib-grid" aria-label="APA 7 kaynak seçkisi" lang="en">
            <li><a href="https://researchonline.rca.ac.uk/1660/" target="_blank" rel="noopener">Auger, J. (2012). <em>Why robot? Speculative design, the domestication of technology and the considered future</em> [Doktora tezi, Royal College of Art]. RCA Research Online.</a></li>
            <li><a href="https://doi.org/10.1080/14626268.2013.767276" target="_blank" rel="noopener">Auger, J. (2013). Speculative design: Crafting the speculation. <em>Digital Creativity, 24</em>(1), 11–35.</a></li>
            <li><a href="https://research.rca.ac.uk/en/publications/carnivorous-domestic-entertainment-robots/" target="_blank" rel="noopener">Auger, J., Loizeau, J., &amp; Zivanovic, A. (2009). <em>Carnivorous domestic entertainment robots</em> [Tasarım serisi]. Royal College of Art.</a></li>
            <li><a href="https://www.nearfuturelaboratory.com/talks/2022/04/iftf-future-mundane-talk/" target="_blank" rel="noopener">Bleecker, J. (2024, 6 Ekim). <em>IFTF foresight talk: Design fiction, imagine the future mundane</em>. Near Future Laboratory.</a></li>
            <li><a href="https://doi.org/10.1145/2858036.2858482" target="_blank" rel="noopener">Blythe, M., Andersen, K., Clarke, R., &amp; Wright, P. (2016). Anti-solutionist strategies: Seriously silly design fiction. <em>Proceedings of the 2016 CHI Conference on Human Factors in Computing Systems</em> (s. 4968–4978). ACM.</a></li>
            <li><a href="https://we-make-money-not-art.com/after_agri/" target="_blank" rel="noopener">Burton, M., &amp; Nitta, M. (2010–2011). <em>Republic of salivation</em> [Tasarım projesi]. After Agri.</a></li>
            <li><a href="https://researchonline.rca.ac.uk/5943/" target="_blank" rel="noopener">Dunne, A. (1997). <em>Hertzian tales: An investigation into the critical and aesthetic potential of the electronic product as a post-optimal object</em> [Doktora tezi, Royal College of Art]. RCA Research Online.</a></li>
            <li><a :href="SE(1)" target="_blank" rel="noopener">Dunne, A., &amp; Raby, F. (2013). <em>Speculative everything: Design, fiction, and social dreaming</em>. MIT Press.</a></li>
            <li><a href="https://www.daisyginsberg.com/work/growth-assembly" target="_blank" rel="noopener">Ginsberg, A. D., &amp; Pohflepp, S. (2009). <em>Growth assembly</em> [Tasarım projesi].</a></li>
            <li><a href="https://doi.org/10.1126/science.1234330" target="_blank" rel="noopener">Horikawa, T., Tamaki, M., Miyawaki, Y., &amp; Kamitani, Y. (2013). Neural decoding of visual imagery during sleep. <em>Science, 340</em>(6132), 639–642.</a></li>
            <li><a href="https://www.indigenous-ai.net/position-paper/" target="_blank" rel="noopener">Lewis, J. E. (Ed.). (2020). <em>Indigenous Protocol and Artificial Intelligence position paper</em>. Concordia University.</a></li>
            <li><a :href="BEYOND" target="_blank" rel="noopener">Mitrović, I., Auger, J., Hanna, J., &amp; Helgason, I. (Eds.). (2021). <em>Beyond speculative design: Past – present – future</em>. Arts Academy, University of Split.</a></li>
            <li><a href="https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/" target="_blank" rel="noopener">Prado de O. Martins, L., &amp; Oliveira, P. J. S. V. de. (2015). Futuristic gizmos, conservative ideals: On (speculative) anachronistic design. <em>Modes of Criticism</em>, (1).</a></li>
            <li><a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Superflux. (2017–2019). <em>Mitigation of shock (London)</em> [Yerleştirme].</a></li>
            <li><a href="https://doi.org/10.1109/CVPR52729.2023.01389" target="_blank" rel="noopener">Takagi, Y., &amp; Nishimoto, S. (2023). High-resolution image reconstruction with latent diffusion models from human brain activity. <em>Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition</em> (s. 14453–14463). IEEE.</a></li>
            <li><a href="https://doi.org/10.7551/mitpress/11192.001.0001" target="_blank" rel="noopener">Tharp, B. M., &amp; Tharp, S. M. (2019). <em>Discursive design: Critical, speculative, and alternative things</em>. MIT Press.</a></li>
          </ul>
          <footer class="bib-links">
            <a href="#/belgeler">Belgeler ve İstemler</a>
            <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf" target="_blank" rel="noopener">APA 7 Raporu (PDF)</a>
          </footer>
        </template>
      </div>

      <!-- Right-hand luminous artifacts for split slides -->
      <Helix3D v-if="slide.id === 'cover'" />
      <div v-else-if="slide.id === 'receipt'" class="slip">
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
          <div><dt>Toplam</dt><dd :key="privacy ? 1 : 0" aria-live="polite">{{ trips * (privacy ? 40 : 30) }} TL</dd></div>
        </dl>
      </div>

      <div v-else-if="slide.id === 'lenses'" class="slip mini-slip" :data-focus="lenses[lens][3]" aria-hidden="true">
        <div class="slip-head" :class="{ lit: lenses[lens][3] === 'header' }">
          <b>Yolculuk fişi</b><small>Kadıköy vapuru · Kurgusal belge</small>
        </div>
        <dl>
          <div><dt>Bilet</dt><dd>30 TL</dd></div>
          <div :class="{ lit: lenses[lens][3] === 'privacy' }"><dt>Mahremiyet</dt><dd>+10 TL</dd></div>
          <div :class="{ lit: lenses[lens][3] === 'route' }"><dt>Rota kaydı</dt><dd>Açık</dd></div>
          <div :class="{ lit: lenses[lens][3] === 'total' }"><dt>Toplam</dt><dd>40 TL</dd></div>
        </dl>
      </div>

      <figure v-else-if="slide.id === 'colani'" class="colani-plate">
        <img :src="colaniStages[colaniIdx].img" :alt="colaniStages[colaniIdx].alt" decoding="sync" />
        <figcaption>
          {{ colaniStages[colaniIdx].caption }} · Fotoğraf:
          <a :href="colaniStages[colaniIdx].creditHref" target="_blank" rel="noopener">{{ colaniStages[colaniIdx].credit }}</a>
        </figcaption>
      </figure>

      <div v-else-if="slide.id === 'auger-loizeau'" class="duo-portraits">
        <figure v-for="p in portraits" :key="p.name">
          <img :src="p.img" :alt="p.name + ' portresi'" decoding="sync" />
          <figcaption>
            <strong>{{ p.name }}</strong>
            <span>{{ p.role }}<template v-if="p.href"> · <a :href="p.href" target="_blank" rel="noopener">Fotoğraf</a></template></span>
          </figcaption>
        </figure>
      </div>

      <Fan3D v-else-if="slide.id === 'fan'" :phase="chain" @advance="chain = (chain + 1) % 3" />
      <Plantoid3D v-else-if="slide.id === 'growth'" :stage="growthIdx" @advance="growthIdx = (growthIdx + 1) % 3" />

      <div v-else-if="slide.id === 'access'" class="slip share-card" aria-hidden="true">
        <b>RÜYA_01.REC</b>
        <small>07:00 · Başucu saati paylaşım kartı</small>
        <svg class="share-svg" viewBox="0 0 280 96">
          <circle cx="48" cy="48" r="14" fill="#101826" />
          <template v-if="shared">
            <g v-for="i in 6" :key="i">
              <line x1="64" y1="48" :x2="210" :y2="14 + (i - 1) * 13.6" stroke="#375580" stroke-width="1.5" />
              <circle :cx="224" :cy="14 + (i - 1) * 13.6" r="4.5" fill="#101826" />
            </g>
          </template>
          <template v-else>
            <rect x="198" y="34" width="32" height="26" rx="4" fill="none" stroke="#101826" stroke-width="2" />
            <path d="M 206 34 V 26 A 8 8 0 0 1 222 26 V 34" fill="none" stroke="#101826" stroke-width="2" />
            <line x1="66" y1="48" x2="188" y2="48" stroke="#8290a3" stroke-dasharray="4 4" stroke-width="1.5" />
          </template>
        </svg>
        <dl>
          <div><dt>Görünürlük</dt><dd>{{ shared ? 'Tüm sınıf' : 'Yalnızca ben' }}</dd></div>
          <div><dt>Kayıttaki kişiler</dt><dd>Ben + siz</dd></div>
          <div><dt>Onay</dt><dd>{{ shared ? 'Tek taraflı' : 'Yerel kilit' }}</dd></div>
        </dl>
      </div>

      <div v-else-if="slide.id === 'closing'" class="clock-switch" :data-state="choice || 'unset'" aria-hidden="true">
        <div class="bezel">
          <span class="bezel-label">RÜYA KAYDI · FABRİKA AYARI</span>
          <strong class="bezel-state">{{ choice === 'Açık' ? '● REC · AÇIK' : choice === 'Kapalı' ? '○ KAPALI' : '— KARAR BEKLENİYOR' }}</strong>
          <span class="toggle-track"><i /></span>
        </div>
      </div>
    </article>

    <span class="page-number overlay">{{ index + 1 }} / {{ lesson.length }}</span>
    <button type="button" class="sound-toggle" :aria-pressed="soundEnabled"
      title="Ses efektlerini aç/kapat (S)" @click="onToggleSound">{{ soundEnabled ? 'Ses: Açık' : 'Ses: Kapalı' }}</button>

    <dialog ref="notes" aria-labelledby="notes-heading">
      <div class="dialog-top">
        <h2 id="notes-heading">Konuşmacı notları</h2>
        <div class="dialog-actions">
          <button type="button" @click="resetStates">Sıfırla</button>
          <button type="button" @click="notes?.close()">Kapat</button>
        </div>
      </div>
      <small>{{ slide.time }} · {{ slide.title }}</small>
      <p>{{ slide.note }}</p>
      <p v-if="slide.id === 'workshop'">Quiz (#/quiz) ve Blooket ayrı sayfalardadır; ders sonrası paylaşılabilir.</p>
      <div v-if="slide.sources?.length" class="sources">
        <template v-for="(item, i) in slide.sources" :key="i">
          <a v-if="item.href" :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
          <span v-else>{{ item.label }}</span>{{ item.textAfter }}
        </template>
      </div>
      <div class="jump-grid" role="group" aria-label="Hızlı slayt geçişi">
        <button v-for="(s, i) in lesson" :key="s.id" type="button"
          :aria-current="i === index ? 'step' : undefined"
          :title="`${i + 1}. ${s.title} (${s.time})`"
          @click="to(i + 1)">{{ i + 1 }}</button>
      </div>
      <small>← / → veya PgUp / PgDn Slayt · N Notlar · F Tam ekran · S Ses · Esc Kapat / Çık</small>
    </dialog>
  </section>
</template>

<style scoped>
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* Seminar stage */
.seminar.dark-stage {
  --edge: clamp(24px, 5vw, 108px);
  --hairline: rgb(255 255 255 / 12%);
  position: relative;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: #0b0f16;
  color: #fff;
  font-size: clamp(18px, min(1.68vw, 3vh), 32px);
  line-height: 1.44;
  isolation: isolate;
}
.slide-backdrop {
  position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  background: #0b0f16;
}
.slide-backdrop img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  filter: brightness(.54);
}
.slide-backdrop::after {
  content: ''; position: absolute; inset: 0;
  background:
    linear-gradient(100deg, rgb(11 15 22 / 91%), rgb(11 15 22 / 76%) 52%, rgb(11 15 22 / 49%)),
    linear-gradient(transparent 72%, rgb(11 15 22 / 80%));
}
article {
  position: relative; z-index: 2;
  flex: 1;
  display: grid;
  align-items: center;
  width: min(100%, 1680px);
  margin-inline: auto;
  padding: 3.6vh var(--edge) 6vh;
}
article.fullbleed { padding: 0; width: 100%; max-width: none; align-items: stretch; }
.split { grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: 4.5vw; }
.copy { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(.85rem, 2.3vh, 2.1rem); min-width: 0; }
h1 { font-size: clamp(2.15rem, min(4.6vw, 7.8vh), 5.2rem); line-height: 1.08; margin: 0; color: #fff; }
.split h1 { font-size: clamp(1.9rem, min(3.9vw, 6.8vh), 4.4rem); }
[data-topic="definition"] .statement { max-width: 68ch; font-size: 1.12em; }
[data-topic="definition"] .reading { min-height: 3em; }
[data-topic="definition"] .copy > p { max-width: 72ch; }
[data-topic="references"] h1 { font-size: clamp(2rem, 6vh, 4rem); }
.bib-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(8, auto);
  grid-auto-flow: column; gap: 1.25vh 3.5vw; padding: 0; margin: 0; list-style: none;
  font: 400 clamp(15px, min(1.25vw, 2.25vh), 23px)/1.28 "Segoe UI", Arial, sans-serif;
  color: #b8c9dc; overflow-wrap: anywhere;
}
.bib-grid li { padding-left: 1.2em; text-indent: -1.2em; }
.bib-grid a { text-decoration: none; }
.bib-grid em { color: #fff; }
.bib-grid a:is(:hover, :focus-visible) { color: #80efbe; text-decoration: underline; }
.bib-links {
  display: flex; flex-wrap: wrap; gap: .5em 2em; border-top: 1px solid var(--hairline);
  padding-top: 1.5vh; font-size: max(.72em, 14px); color: #80efbe;
}
[data-topic="cover"] .copy { max-width: min(48ch, 62vw); }
[data-topic="cover"] h1 { font-size: clamp(2.9rem, min(7vw, 12vh), 6.8rem); line-height: 1.02; max-width: 11ch; }
.poetic-sub { font-size: 1.05em; color: #d5e3f2; max-width: 48ch; }
.cover-rule { width: 4.5rem; border: 0; border-top: 2px solid #80efbe; margin: 0; }
[data-topic="alarm"] { padding-inline: 2vw; max-width: 1920px; }
p, dl { margin: 0; color: #e6f0fa; }
b + p, p + b { display: block; margin-top: .55em; }
.statement { font-size: 1.3em; max-width: 52ch; line-height: 1.4; text-wrap: pretty; color: #fff; }
.statement strong { color: #80efbe; }
small, figcaption, .sources { font-size: clamp(.78rem, .98vw, 1.02rem); line-height: 1.45; color: #b8c9dc; }
small a, figcaption a { color: #fff; }

/* Slide 17: Fullscreen Superflux apartment showcase */
.room-stage { position: fixed; inset: 0; z-index: 1; background: #0d1218; color: #fff; }
.room-photos, .room-stage::after { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.room-photos { z-index: 0; overflow: hidden; }
.room-photos img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
.room-photos img.visible { opacity: 1; }
.room-stage::after {
  content: ''; z-index: 1;
  background: linear-gradient(150deg, rgb(11 15 22 / 94%), transparent 65%), linear-gradient(transparent 75%, rgb(11 15 22 / 75%));
}
.room-copy {
  position: relative; z-index: 2; max-width: min(56ch, 90vw);
  padding: clamp(22px, 5vh, 52px) clamp(22px, 4.5vw, 72px) 0;
  display: grid; gap: .75rem;
}
.room-copy p { font-size: clamp(1.05rem, min(1.8vw, 2.9vh), 1.65rem); color: #fff; font-weight: 600; }
.room-dock {
  position: absolute; right: clamp(16px, 2.4vw, 36px); bottom: clamp(16px, 2.6vh, 32px);
  z-index: 3; display: flex; border: 1px solid var(--hairline);
  background: rgb(10 15 22 / 82%); backdrop-filter: blur(8px);
}
.room-dock button {
  font: 600 clamp(12px, .95vw, 15px)/1 var(--font-mono);
  color: #dbe6f2; background: transparent; border: 0; border-radius: 0;
  padding: .65rem 1rem; min-height: 42px; transition: none;
}
.room-dock button + button { border-left: 1px solid var(--hairline); }
.room-dock button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.room-dock button[aria-pressed="true"] { background: #80efbe; color: #081117; }

/* Dark-surface interactive controls */
button { font-size: max(.76em, 15px); border-radius: 0; padding: .55em .85em; min-height: 44px; width: fit-content; }
.sequence { display: grid; grid-template-columns: repeat(4, 1fr); }
.sequence button {
  font: inherit; text-align: left; padding: .6em .55em; width: 100%;
  border: 0; border-top: 1px solid var(--hairline);
  background: transparent; color: #b8c9dc;
}
.sequence.no-top button { border-top: 0; }
.sequence button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.sequence button[aria-pressed="true"] { color: #81e1fa; background: rgb(129 225 250 / 8%); box-shadow: inset 0 -2px #81e1fa; font-weight: 700; }
.sequence button:focus-visible { outline: 2px solid #80efbe; outline-offset: -3px; }
.sequence.concept { grid-template-columns: repeat(3, 1fr); }
.sequence.pair { grid-template-columns: 1fr 1fr; }
.sequence.two-by-two { grid-template-columns: 1fr 1fr; gap: .4em; }

.flow-steps { display: flex; align-items: center; gap: .6em; flex-wrap: wrap; }
.flow-steps button {
  border: 0; border-bottom: 2px solid var(--hairline); background: transparent; color: #b8c9dc;
  padding: .55em 1em; font: 600 .9em var(--font-mono);
}
.flow-steps button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.flow-steps button[aria-pressed="true"] { color: #80efbe; border-color: #80efbe; }
.step-num { opacity: .68; margin-right: .25em; }
.flow-arrow { color: #81e1fa; font-family: var(--font-mono); }

.quote-bar { border-left: 3px solid #80efbe; padding-left: 1em; }
.meta-line { font-family: var(--font-mono); color: #81e1fa; }
.advisory, .consent-note { font-family: var(--font-mono); color: #ffc177; border-left: 2px solid #ffc177; padding-left: .75em; }
.counter-q {
  font-size: .88em; line-height: 1.45; color: #f6e7d2;
  border-left: 2px solid #ffc177; padding-left: .85em;
}
.counter-q strong { color: #ffc177; }
.colani-plate { margin: 0; align-self: center; }
.colani-plate img {
  width: 100%; aspect-ratio: 4 / 3; max-height: 54vh; object-fit: cover; display: block; filter: none;
  border: 1px solid var(--hairline);
}
.colani-plate figcaption { margin-top: .55rem; color: #c8d6e6; font-family: var(--font-mono); }

/* Slide 15 designer portraits */
.duo-portraits { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; align-self: center; }
.duo-portraits figure { margin: 0; min-width: 0; }
.duo-portraits img {
  width: 100%; aspect-ratio: 4 / 5; max-height: 44vh; object-fit: cover; object-position: top center;
  filter: none; display: block; border: 1px solid var(--hairline);
}
.duo-portraits figcaption { display: grid; gap: .15rem; margin-top: .5rem; font-family: var(--font-mono); overflow-wrap: anywhere; }
.duo-portraits figcaption strong { color: #fff; font-size: 1.1em; }

/* Slide 21 biological conservatory */
[data-topic="growth"]::before {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(ellipse 48% 62% at 76% 52%, rgb(76 224 154 / 13%), transparent 72%),
    linear-gradient(105deg, rgb(5 18 12 / 58%) 0%, rgb(5 18 12 / 22%) 58%, transparent 100%);
}
[data-topic="growth"] h1 { font-size: clamp(1.7rem, min(3.4vw, 6vh), 3.8rem); }
[data-topic="growth"] .copy { gap: clamp(.7rem, 1.9vh, 1.6rem); }
[data-topic="growth"] .flow-arrow, [data-topic="growth"] .reading strong { color: #80efbe; }

/* Slide 4 A/B table */
.ab-list { display: grid; }
.ab-list div { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; padding: .4em .55em; border-top: 1px solid var(--hairline); }
.ab-list div:last-child { border-bottom: 1px solid var(--hairline); }
.ab-list dt, .ab-list dd { margin: 0; text-align: left; color: #b8c9dc; }
.ab-list .active { color: #fff; font-weight: 700; }

/* Slide 5 Design Systems comparison */
.sys-table { display: grid; gap: .38rem; width: 100%; }
.sys-head, .sys-row {
  display: grid; grid-template-columns: 12.2rem 4.6rem 7.6rem 5.4rem 5rem 1fr; gap: .7rem; align-items: center; text-align: left; width: 100%;
}
.sys-head {
  font: 600 .72rem/1.2 var(--font-mono); color: #8fa3b8; text-transform: uppercase; letter-spacing: .06em; padding: 0 .85rem .25rem;
}
.sys-row {
  padding: .65em .85em; border: 0; border-top: 1px solid var(--hairline); background: transparent;
  color: #e2edf8; font: 400 .88rem/1.25 var(--font-mono); border-radius: 0;
}
.sys-row strong { color: #fff; font-weight: 700; }
.sys-row .muted { color: #6e8399; }
.sys-row .sys-out { color: #81e1fa; font-weight: 600; }
.sys-row:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 12%); color: #fff; }
.sys-row[aria-pressed="true"] { background: #80efbe; border-color: #80efbe; color: #081117; }
.sys-row[aria-pressed="true"] strong,
.sys-row[aria-pressed="true"] .sys-out { color: #081117; }
.sys-row[aria-pressed="true"] .muted { color: #214e41; }

/* Slide 7 Five tributaries SVG */
.tributaries { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 1.5vw; }
.trib-buttons { display: grid; gap: .32em; }
.trib-buttons button {
  width: 100%; text-align: left; padding: .35em .78em; min-height: 40px;
  border: 0; border-bottom: 1px solid var(--hairline); background: transparent; color: #b8c9dc; font-size: .82em;
}
.trib-buttons button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.trib-buttons button[aria-pressed="true"] { background: #80efbe; color: #081117; border-color: #80efbe; font-weight: 700; }
.trib-svg { width: 100%; max-height: 28vh; display: block; }
.trib-svg path { stroke: rgb(255 255 255 / 32%); stroke-width: 1.6; }
.trib-svg path.active { stroke: #80efbe; stroke-width: 3.2; }
.trib-svg text { font: 700 17px var(--font-mono); fill: #fff; }

/* Slide 8 Perceptual bridge SVG */
.bridge-svg { width: 100%; max-height: 22vh; display: block; }
.band-label { font: 700 13px var(--font-mono); fill: #81e1fa; letter-spacing: .08em; }
.edge-note { font: 500 13px var(--font-mono); fill: #b8c9dc; }
.bridge-node { cursor: pointer; outline: none; }
.bridge-node circle { fill: #0d1218; stroke: #fff; stroke-width: 2.5; }
.bridge-node circle.active { fill: #80efbe; stroke: #80efbe; }
.bridge-node:focus-visible circle { stroke: #81e1fa; stroke-width: 4; }

/* Slide 12 Mirrored Past/Futures cone SVG */
.cone-svg { width: 100%; max-height: 28vh; display: block; }
.cone-svg g { cursor: pointer; outline: none; }
.cone-svg path, .cone-svg ellipse { fill: rgb(12 18 26 / 74%); stroke: rgb(255 255 255 / 72%); stroke-width: 1.4; }
.cone-svg g:hover path, .cone-svg g:hover ellipse { fill: rgb(255 255 255 / 16%); }
.cone-svg g.active path, .cone-svg g.active ellipse { fill: #80efbe; stroke: #fff; }
.cone-svg text { font: 600 15px var(--font-mono); fill: #fff; }
.cone-svg text.cone-lbl-sm { font-size: 13.5px; }
.cone-svg g.active text { fill: #081117; }
.axis-lbl { font: 500 12px var(--font-mono); fill: #9ab0c7; letter-spacing: .04em; }
.origin-lbl { font: 600 13px var(--font-mono); fill: #80efbe; }
.fantasy-lbl { font: 500 12px var(--font-mono); fill: #ffc177; letter-spacing: .04em; }

/* Slide 14 Colani / Biodesign morph */
.morph-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.4vw; }
.morph-btn {
  display: grid; justify-items: center; gap: .45em; width: 100%;
  padding: .7em .5em; border: 1px solid var(--hairline);
  background: rgb(10 15 22 / 64%); color: #e2edf8; transition: none;
}
.morph-btn span, .morph-btn svg { color: #e2edf8; }
.morph-btn svg { width: 100%; max-width: 130px; height: 64px; }
.morph-btn:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.morph-btn:hover:not([aria-pressed="true"]) span,
.morph-btn:hover:not([aria-pressed="true"]) svg { color: #fff; }
.morph-btn[aria-pressed="true"] { background: #80efbe; color: #081117; border-color: #80efbe; font-weight: 700; }
.morph-btn[aria-pressed="true"] span,
.morph-btn[aria-pressed="true"] svg { color: #081117; }

/* Slide 20 side-by-side cards */
.dual-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; }
.col-card {
  display: grid; align-content: start; gap: .55em; width: 100%; text-align: left;
  padding: .85em; border: 0; border-top: 2px solid var(--hairline);
  background: transparent; color: #b8c9dc;
}
.col-card svg { width: 100%; max-width: 240px; height: 48px; color: #81e1fa; }
.col-card strong { font-size: 1.08em; color: #fff; }
.col-card p { font-size: .86em; line-height: 1.42; color: #d5e2f0; }
.col-card:hover:not([aria-pressed="true"]) { background: rgb(18 26 38 / 82%); }
.col-card[aria-pressed="true"] { border-top-color: #80efbe; background: rgb(128 239 190 / 5%); color: #fff; }

/* Slide 22 critique dual-track SVG */
.critique-svg { width: 100%; max-height: 20vh; display: block; }
.critique-svg circle { fill: #0d1218; stroke: #fff; stroke-width: 2.5; }
.critique-svg text { font: 600 15px var(--font-mono); fill: #cbd8e6; }
.critique-svg .hi circle { fill: #ffc177; stroke: #ffc177; }
.critique-svg .hi text { fill: #fff; font-weight: 700; }

/* Slide 23 plural triptych */
.triptych { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.8vw; }
.trip-col {
  display: grid; align-content: start; gap: .4em; width: 100%; text-align: left;
  padding: .95em; border: 0; border-top: 2px solid var(--hairline);
  background: transparent; color: #fff;
}
.trip-col svg { width: 34px; height: 34px; color: #81e1fa; }
.trip-k { font: 700 .78em var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: #80efbe; }
.trip-col strong { font-size: .96em; color: #fff; }
.trip-col p { font-size: .82em; color: #d5e2f0; line-height: 1.42; }
.trip-col.dim { opacity: .45; }
.trip-col:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 12%); }
.trip-col[aria-pressed="true"] { border-top-color: #80efbe; background: rgb(128 239 190 / 5%); }

/* Floating diegetic paper slips pop dramatically over dark backgrounds */
.slip {
  margin: auto; width: min(100%, 21em);
  background: #f5f7fa; color: #0b0f16;
  border-top: 4px solid #81e1fa; padding: 1.2em;
  box-shadow: 0 24px 60px rgb(0 0 0 / 55%);
}
.slip b { font-size: 1.4em; color: #0b0f16; }
.slip small { display: block; margin-bottom: .3em; color: #39475b; }
.slip dl, .slip dt, .slip dd { color: #0b0f16; }
.slip dl div { display: flex; justify-content: space-between; gap: .5em; padding: .52em 0; border-top: 1px dashed #687a8f; }
.slip dd { margin: 0; text-align: right; }
.slip dl div:last-child { border-top: 1px solid #0b0f16; font-weight: 700; }

.mini-slip { width: min(100%, 19em); }
.mini-slip .slip-head, .mini-slip dl div { opacity: .42; padding-inline: .45em; }
.mini-slip .lit { opacity: 1; background: #dcebfa; border-left: 3px solid #101826; }

.share-card { width: min(100%, 21em); }
.share-svg { width: 100%; height: 84px; margin: .4em 0; display: block; }

.clock-switch { display: grid; place-items: center; width: 100%; }
.bezel {
  width: min(100%, 22em); padding: 1.6em;
  background: rgb(12 18 26 / 88%); border: 1px solid var(--hairline); color: #fff;
  display: grid; gap: .9em; justify-items: center; text-align: center;
}
.bezel-label { font: 500 .72em var(--font-mono); letter-spacing: .12em; color: #9ab0c7; }
.bezel-state { font: 700 1.25em var(--font-mono); letter-spacing: .04em; color: #fff; }
.toggle-track {
  width: 4.8em; height: 2.3em; border-radius: 999px; border: 2px solid #fff;
  display: flex; align-items: center; padding: .22em;
}
.toggle-track i { width: 1.65em; height: 1.65em; border-radius: 50%; background: #fff; display: block; }
.clock-switch[data-state="Açık"] .toggle-track { background: #80efbe; border-color: #80efbe; justify-content: flex-end; }
.clock-switch[data-state="Açık"] .toggle-track i { background: #081117; }
.clock-switch[data-state="Kapalı"] .toggle-track { justify-content: flex-start; opacity: .75; }
.clock-switch[data-state="unset"] .toggle-track { justify-content: center; opacity: .5; }

.activities { display: flex; align-items: center; gap: 1.2em; flex-wrap: wrap; }
.launch-link {
  display: inline-flex; align-items: center; min-height: 44px; padding: .55em 1.15em;
  background: #80efbe; color: #081117; font-weight: 700; text-decoration: none;
}
.launch-link:hover { background: #a8f7d3; }
.activities button { border: 1px solid var(--hairline); background: rgb(10 15 22 / 64%); color: #fff; padding: .55em 1em; }
.activities button:hover { background: rgb(255 255 255 / 16%); }
.reading { min-height: 4.4em; }
.reading strong { font-size: 1.28em; text-wrap: balance; color: #fff; }
.route { width: 100%; margin: .55em 0; color: #101826; }
.route path { stroke-dasharray: 1; }
.route .private { stroke-dashoffset: 1; }

input[type="range"] {
  display: block; width: 100%; height: 44px; margin: 0; padding: 0; border: none;
  appearance: none; background: linear-gradient(rgb(255 255 255 / 65%), rgb(255 255 255 / 65%)) center / 100% 2px no-repeat; cursor: ew-resize;
}
input[type="range"]:focus-visible { outline: none; }
input[type="range"]::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #80efbe; }
input[type="range"]::-moz-range-thumb { width: 22px; height: 22px; border: none; border-radius: 50%; background: #80efbe; }
input[type="range"]:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px #0b0f16, 0 0 0 6px #80efbe; }
input[type="range"]:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px #0b0f16, 0 0 0 6px #80efbe; }
label { color: #e6f0fa; }
label strong { float: right; color: #80efbe; }
.switch { display: flex; align-items: center; gap: .6em; cursor: pointer; min-height: 44px; color: #fff; }
.switch input { appearance: none; width: 2.3em; height: 1.25em; border-radius: 1em; border: 2px solid #fff; padding: 0; margin: 0; cursor: pointer; background: transparent; }
.switch input::before { content: ""; display: block; width: .85em; height: .85em; background: #fff; border-radius: 50%; margin: calc(.2em - 2px); }
.switch input:checked { background: #80efbe; border-color: #80efbe; }
.switch input:checked::before { transform: translateX(1.05em); background: #081117; }

.stops { position: relative; min-height: 2.1em; }
.stops button {
  position: absolute; top: 0;
  left: calc(11px + (100% - 22px) * var(--i) / var(--n));
  transform: translateX(-50%);
  padding: .2em .35em; border: none; background: transparent; min-height: 44px; min-width: 44px;
  font-size: clamp(14px, 1.18vw, 20px); white-space: nowrap; color: #b8c9dc;
}
.stops button:first-child { left: 0; transform: none; }
.stops button:last-child { left: auto; right: 0; transform: none; }
.stops button[aria-pressed="true"] { background: transparent; font-weight: 700; text-decoration: underline; text-underline-offset: .3em; color: #80efbe; }
.result { min-height: 5.2em; }
.result b { color: #81e1fa; }
button.object, button.object:hover:not(:disabled) {
  display: grid; place-items: center; width: 100%; padding: 0; border: none;
  position: relative; background: transparent; overflow: hidden; cursor: pointer; transform: none;
}

@keyframes reveal { from { opacity: 0; transform: translateY(10px); } }
@media (prefers-reduced-motion: no-preference) {
  .switch input::before { transition: transform .18s ease-out; }
  .ab-list dt, .ab-list dd { transition: color .2s ease; }
  .slip { animation: print-slip .65s ease-out; }
  .slip dl div:last-child dd { animation: tally .25s ease-out; }
  .reading > div, .result > div { animation: reveal .4s ease-out both; }
  .route path { transition: stroke-dashoffset 1s ease; }
  .room-photos img { transition: opacity 1s ease, transform 6s ease-out; }
  .room-photos img.visible { transform: scale(1.04); }
}
@keyframes print-slip { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes tally { from { transform: translateY(-.4em); opacity: 0; } }

.page-number.overlay {
  position: fixed;
  bottom: .7rem;
  left: .9rem;
  margin: 0;
  z-index: 4;
  font: 500 clamp(13px, 1.05vw, 17px) var(--font-mono);
  color: #fff;
  background: rgb(8 12 18 / 74%);
  padding: .18em .55em;
  pointer-events: none;
}
.sound-toggle {
  position: fixed; bottom: .7rem; left: 6.4rem; z-index: 4;
  min-height: 32px; padding: .18em .65em;
  font: 500 clamp(12px, .95vw, 15px) var(--font-mono);
  border: 1px solid var(--hairline); background: rgb(8 12 18 / 82%); color: #b8c9dc;
}
.sound-toggle:hover { color: #fff; border-color: rgb(255 255 255 / 48%); }
.sound-toggle[aria-pressed="true"] { border-color: #80efbe; color: #80efbe; }
.sound-toggle:focus-visible { outline: 2px solid #80efbe; outline-offset: 2px; }

dialog { width: min(94%, 46rem); padding: 1.8rem; border: 1px solid var(--hairline); font-size: 1.02rem; background: #111824; color: #e6f0fa; box-shadow: 0 24px 64px rgb(0 0 0 / 72%); }
dialog::backdrop { background: rgb(5 8 13 / 78%); backdrop-filter: blur(4px); }
dialog p, dialog small, dialog .sources { color: #b8c9dc; }
dialog a { color: #81e1fa; }
.dialog-top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: .5rem; }
.dialog-top h2 { margin: 0; font-size: 1.35rem; color: #fff; font-family: var(--font-display); text-transform: uppercase; font-weight: 300; }
.dialog-actions { display: flex; gap: .5rem; }
dialog p, .sources { margin: 1.1rem 0; }
dialog::backdrop { background: rgb(0 0 0 / 62%); }
.jump-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: .35rem; margin: 1.1rem 0;
}
.jump-grid button {
  width: 100%; min-height: 38px; padding: .25rem; border: 1px solid #bfccda;
  background: #fff; color: #101826; font: 600 .85rem var(--font-mono);
}
.jump-grid button[aria-current="step"] { background: #101826; color: #fff; border-color: #101826; }

@media (max-width: 800px) {
  .seminar.dark-stage { --edge: 1.1rem; }
  article { padding-block: 1.8vh 4.8rem; }
  .copy { gap: .9rem; }
  .bib-grid { grid-template: auto / minmax(0, 1fr); grid-auto-flow: row; gap: 1rem; font-size: 1rem; line-height: 1.42; }
  .bib-links a { display: flex; align-items: center; min-height: 44px; }
  [data-topic="growth"] .copy { gap: .6rem; }
  [data-topic="growth"] .flow-steps { gap: .32rem; }
  [data-topic="growth"] .flow-steps button { padding: .36em .62em; min-height: 36px; font-size: .78em; }
  [data-topic="cover"] .copy { max-width: 100%; }
  .sequence { grid-template-columns: 1fr 1fr; font-size: .87em; }
  .split, .dual-cols, .triptych, .tributaries { grid-template-columns: 1fr; gap: 1rem; }
  .trib-svg { display: none; }
  h1, .split h1, [data-topic="cover"] h1 { font-size: clamp(1.75rem, 7.2vw, 2.75rem); overflow-wrap: anywhere; }
  .statement { font-size: 1.05em; }
  [data-topic="definition"] .flow-steps { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr); gap: .3em; }
  [data-topic="definition"] .flow-steps button { width: 100%; padding-inline: 0; font-size: .85em; }
  [data-topic="definition"] .step-num { display: block; }
  .reading { min-height: 4.8em; }
  .reading strong { font-size: 1.12em; }
  .stops { position: static; display: flex; flex-wrap: wrap; justify-content: space-between; gap: .35rem; }
  .stops button, .stops button:first-child, .stops button:last-child {
    position: static; transform: none; white-space: normal; font-size: 13px;
  }
  .result { min-height: 0; }
  .ab-list div { gap: .8rem; font-size: .9em; overflow-wrap: anywhere; }
  .morph-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
  .morph-btn { padding: .45em .25em; font-size: .78em; }
  .morph-btn svg { height: 42px; }
  .colani-plate { display: none; }
  .sys-head { display: none; }
  .sys-row { grid-template-columns: 1fr; gap: .25rem; font-size: .82rem; }
  .room-dock { left: 16px; right: 16px; bottom: 52px; justify-content: stretch; }
  .room-dock button { flex: 1; }
}
</style>
