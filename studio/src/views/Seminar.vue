<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AlarmComparison from './AlarmComparison.vue'
import DiscursiveMap from './DiscursiveMap.vue'
import IstanbulFutures from './IstanbulFutures.vue'
import UmkBranches from './UmkBranches.vue'
import Specimen3D from '../three/Specimen3D.vue'
import Helix3D from '../three/Helix3D.vue'
import { COURSE_META, rooms, type SourceItem } from '../data/slidesData'

const props = defineProps<{ step: string | null }>()
const emit = defineEmits<{ navigate: [path: string] }>()

const SE = (pdfPage: number) => `./sources/speculative-everything.pdf#page=${pdfPage}`
const BEYOND = 'https://speculativeedu.eu/wp-content/uploads/2021/06/Beyond-Speculative-Design.pdf'

interface LessonSlide {
  id: string
  title: string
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
    title: 'İki çalar saat',
    time: '00:30–01:30',
    bg: './images/slides/bg-alarm.webp',
    note: 'Kapaktaki 3B sarmaldan gündelik hayata geçelim: uyku ve rüya en mahrem biyolojik deneyimimiz. Hocam “Rüyalarımızı okuyup izleyebilsek nasıl olurdu?” diye sorduğunda ben de çok merak ettim. İki saate bakalım: solda ertelemeye basın, sağda rüyayı oynatın (görüntüler Gemini ile üretildi). Bu bir bilimkurgu fantezisi değil: Horikawa vd. (2013, Science) uyku görsellerini fMRI ile çözmeye başladı; Takagi ve Nishimoto (2023, CVPR) beyin aktivitesinden görüntü yeniden kurdu. Aynı nesneye iki farklı soruyla yaklaşıyoruz: biri sorunu çözüyor, diğeri “Ya başka türlü olsaydı?” diye soruyor.',
    sources: [
      { label: 'Horikawa vd. (2013), Neural Decoding of Visual Imagery During Sleep, Science', href: 'https://doi.org/10.1126/science.1234330', textAfter: ' · ' },
      { label: 'Takagi & Nishimoto (2023), CVPR', href: 'https://doi.org/10.1109/CVPR52729.2023.01389', textAfter: '. Saat arayüzü ders kurgusudur.' },
    ],
  },
  {
    id: 'definition',
    title: 'Spekülatif tasarım nedir?',
    time: '01:30–02:30',
    bg: './images/slides/bg-definition.webp',
    note: 'Az önce saatten rüyamızı izledik. Peki bu özellik yarın hayatımıza girseydi neler değişirdi? Üç adımı sırayla açın. Varsayımımızı elle tutulur kılan şey, saatin üstündeki “Rüyayı izle” düğmesi. Düğmeye kimin basabildiğini sorduğumuz an bugünkü mahremiyet tercihlerimizi konuşmaya başlıyoruz.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), “Ya … olsaydı?” sorusu ve bugünü tartışmak, s. 2–3', href: SE(13), textAfter: '.' },
    ],
  },
  {
    id: 'ab-shift',
    title: 'Sorun çözmekten soru sormaya',
    time: '02:30–03:30',
    bg: './images/slides/bg-ab.webp',
    note: '2. slayttaki geleneksel çalar saat A sütunudur. Ana odağımız spekülatif tasarım; Dunne ve Raby’nin A/B şeması ticari tasarımı reddetmez, B sütunu A’nın yerini almaz, yanında ikinci bir mercek açar. A ve B sütunlarını karşılaştırarak tüketici ile yurttaş, uygulama ile sonuç farkını gösterin.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), A/B listesi, s. vi–vii', href: SE(7), textAfter: ' · ' },
      { label: 's. 44', href: SE(55), textAfter: '.' },
    ],
  },
  {
    id: 'umbrella',
    title: 'Spekülatif tasarım nerede?',
    time: '03:30–04:30',
    bg: './images/slides/bg-umbrella.webp',
    note: 'Bruce ve Stephanie Tharp’ın söylemsel tasarım haritasından uyarladığımız bu 15 yaklaşımlık şemsiyede, her öğe çalar saat örneğimizle karşılaştırılabilir. Önce Eleştirel Tasarım, Tasarım Kurgusu ve Spekülatif Tasarım’a basın; sınıftan merak edilen diğer başlıklara da tıklayabilirsiniz.',
    sources: [
      { label: 'Tharp & Tharp (2019), Discursive Design: Critical, Speculative, and Alternative Things, MIT Press, s. 84', href: 'https://mitpress.mit.edu/9780262038980/discursive-design/', textAfter: '. Çalar saat örnekleri ders yorumudur.' },
    ],
  },
  {
    id: 'histories',
    title: 'Tek bir köken değil, beş damar',
    time: '04:30–05:15',
    bg: './images/slides/bg-histories.webp',
    note: 'Spekülatif tasarım 1990’larda Londra’da sıfırdan doğmadı. Soldaki beş damara tıklayarak 1960–80’lerin radikal tasarımı ile Colani’nin, gelecek çalışmalarının, bilimkurgu prototiplerinin, kamusal sanatın ve kıt kaynaklı gündelik yaratıcılığın nasıl kesiştiğini gösterin.',
    sources: [
      { label: 'Mitrović vd., Beyond Speculative Design (2021), s. 24–84', href: BEYOND, textAfter: ' · ' },
      { label: 'Dunne & Raby (2013), Colani & Mead, s. 28–29', href: SE(39), textAfter: '.' },
    ],
  },
  {
    id: 'bridge',
    title: 'Ne fazla normal, ne fazla tuhaf',
    time: '05:15–06:15',
    bg: './images/istanbul/makul.webp',
    note: 'Çalar saat örneğimizde denge kritik: Dunne ve Raby’ye (2013, s. 43) göre bir önerme fazla tuhafsa “sanat” diye elenir, fazla normalse sistem tarafından kolayca yutulur. James Auger’ın “algısal köprü” kavramı ile ders için kurduğumuz Z1–Z2 üretken bandını eğri üzerinde gösterin.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 43', href: SE(54), textAfter: ' · ' },
      { label: 'Auger (2012), Why Robot?, s. 138–145', href: 'https://researchonline.rca.ac.uk/1660/', textAfter: ' · Dunne (1997), para-işlevsellik, s. 37–39. Z0–Z3 bandı ders sentezidir.' },
    ],
  },
  {
    id: 'receipt',
    title: 'Mahremiyet için ödeme yapar mıydınız?',
    time: '06:15–07:15',
    bg: './images/istanbul/bugun.webp',
    note: 'Canlı sınıf sorusu: Önce el kaldırarak tercih alın. Rota kaydını kapatın ve 60 yolculuk için farkı gösterin. Fişteki “mahremiyet +10 TL” satırı, az sonra göreceğimiz Digicars’ın P5 tarifesindeki mahremiyet fiyatlandırmasından esinlenen bir ders kurgusudur.',
    sources: [
      { label: 'Dunne & Raby (2013), Digicar ve P5 tarifesi, s. 175–176', href: SE(186), textAfter: '. Rota verileri ve vapur fişi ders kurgusudur.' },
    ],
  },
  {
    id: 'lenses',
    title: 'Bir fiş, dört bakış açısı',
    time: '07:15–08:15',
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
    time: '08:15–09:45',
    note: 'Fişteki mahremiyet satırı buradaki Digicars’tan esinlenmişti. Sağ alttaki dallanma şemasından dört mikro krallığı sırayla açın (retorik sorular; uzun yanıt beklemeyin). Özellikle Bioliberals’ta biyolojik ve liberal dönüşümün ulaşıma nasıl yansıdığını vurgulayın.',
    sources: [
      { label: 'Dunne & Raby, Speculative Everything (2013), United Micro Kingdoms, s. 173–187', href: SE(184), textAfter: '. Eleştirel sorular ders yorumudur.' },
    ],
  },
  {
    id: 'futures-cone',
    title: 'Gelecekler Konisi nedir?',
    time: '09:45–10:30',
    bg: './images/istanbul/mumkun.webp',
    note: 'İstanbul 2050’ye geçmeden önce Gelecekler Konisi’nin ne olduğunu netleştirelim. Bugünden geleceğe bakarken zaman tek bir çizgi değil, genişleyen bir olasılık konisi gibi açılır. Muhtemel, makul ve mümkün alanlar mevcut bilgiye dayalı beklentiyi gösterir; bilimsel dayanağı olmayan fantezi koninin dışında kalır. Örneğin başlangıçtaki rüya çalar saati fantezi değil “Mümkün” alanındadır: Horikawa vd. (2013, Science) uykudaki görsel imgeleri fMRI ile sınıflandırdı; Takagi ve Nishimoto (2023, CVPR) beyin taramasından görüntü yeniden kurdu — henüz laboratuvar düzeyinde ve kaba çözünürlükte, tam da bu yüzden “Muhtemel” değil “Mümkün”. Kesikli elips olan “Tercih edilen” ise bir değer yargısıdır: “Kimin için arzu edilir ve buna kim karar verir?” (Dunne & Raby, s. 3–5).',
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
    time: '10:30–11:45',
    note: 'Canlı sınıf sorusu: Sınıftan bir kıyı seçmesini isteyin. Hangisini bekliyoruz, hangisinde yaşamak istiyoruz? Kıyı yeşillendiğinde bugün orada yaşayanlar mahallede kalabilecek mi? Başlangıç fotoğrafı günümüz İstanbul’u; dört gelecek görseli Gemini ile üretildi.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 4–5', href: SE(15), textAfter: ' · ' },
      { label: 'Bugün fotoğrafı: Julien Goettelmann, Unsplash', href: 'https://unsplash.com/photos/oX244DoPdb4', textAfter: '.' },
    ],
  },
  {
    id: 'colani',
    title: 'Spekülatif tasarım ve biyo-tasarım',
    time: '11:45–12:30',
    bg: './images/projects/colani-car.webp',
    note: 'Benim bu alanda en çok ilgimi çeken kesişim biyo-tasarım — ama burada gizli bir çelişki var. Dunne ve Raby (s. 28–29), Luigi Colani’yi spekülatif endüstriyel tasarımın öncüsü olarak anar; fakat Colani’nin Ferrari Testa d’Oro gibi heykelsi kıvrımları aslında arzu, hız ve satış üretir (“seksi biçim satar”). Anthony Dunne da 1997 doktora tezinde (Hertzian Tales, s. 30) yüzeysel organik kabukları “biyo-biçim klişesi” diye eleştirir. Canlı biyo-tasarımda ise (Philips Microbial Home, Biocars) mesele satan kıvrımlar değil; büyüyen, beslenen ve günlük bakım emeği isteyen canlı bir döngü kurmaktır.',
    sources: [
      { label: 'Dunne & Raby (2013), s. 28–29', href: SE(39), textAfter: ' · ' },
      { label: 'Dunne (1997), Hertzian Tales, s. 30 (bio-form eleştirisi)', href: 'https://researchonline.rca.ac.uk/5943/', textAfter: ' · ' },
      { label: 'Fotoğraf: Ian Leech, Colani Ferrari Testa d’Oro (Wikimedia Commons, CC BY-SA 2.0)', href: 'https://commons.wikimedia.org/wiki/File:Colani_Ferrari_Testa_D%27oro.jpg', textAfter: ' · Myers, Biodesign.' },
    ],
  },
  {
    id: 'auger-loizeau',
    title: 'James Auger ve Jimmy Loizeau',
    time: '12:30–13:15',
    bg: './images/slides/bg-definition.webp',
    note: 'Sırada ikisinin de tasarımcısı olan iki isim var: James Auger ve Jimmy Loizeau (Royal College of Art, Londra). 2001’de Audio Tooth Implant’ı, 2009’da biyo-enerjili Flypaper Robotic Clock’u tasarladılar. Kemik iletimi hissini göstermek için ziyaretçilere küçük bir çubuğu ısırtıyorlardı; Time dergisi işi 2002’nin en iyi icatları arasında andı.',
    sources: [
      { label: 'Auger (2012), Why Robot? (RCA PhD)', href: 'https://researchonline.rca.ac.uk/1660/', textAfter: ' · ' },
      { label: 'Auger (2013), Digital Creativity', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: '.' },
    ],
  },
  {
    id: 'clock',
    title: 'Bir saatin çalışması için kaç sinek feda ederdiniz?',
    time: '13:15–14:15',
    note: 'İlk saatimiz rüyayı kaydediyordu; bu biyo-mekanik saat sinekle besleniyor. Sağ alttan Tuzak, Saat ve Tartışma düğmelerine bastıkça 3B kamera nesnenin etrafında gezip şeridi, yakıt hücresini ve yeşil 05:45 ekranını gösterir; Fotoğraf ile özgün kareye geçebilirsiniz. Retorik soru: Sinekleri uzaklaştırmakla enerji için yakalamak arasındaki fark nedir?',
    sources: [
      { label: 'Auger–Loizeau, Flypaper Robotic Clock (2009), Dunne & Raby (2013), s. 50', href: SE(61), textAfter: '.' },
    ],
  },
  {
    id: 'home',
    title: 'Bu evde ne değişmiş?',
    time: '14:15–15:00',
    note: 'Önce salondaki bir ayrıntıyı tarif etmelerini isteyin. Sağ alttan Gazete ve Mutfak karelerine geçin. Superflux’ın kurguladığı Londra dairesi 2050 civarında geçiyor; yerleştirmedeki bitki yetiştirme düzenekleri gerçekten çalışıyordu — spekülatif tasarım ile biyo-tasarımın gündelik hayattaki somut kesişimi.',
    sources: [
      { label: 'Superflux, Mitigation of Shock (London), 2017–2019', href: 'https://superflux.in/work/mitigation-of-shock/', textAfter: '.' },
    ],
  },
  {
    id: 'fan',
    title: 'Fan bozulursa ne olur?',
    time: '15:00–15:45',
    bg: './images/projects/kitchen.jpg',
    note: 'Önce ilk sonucu alın, sonra onun sonucunu sorun. Canlı bir sistem evde bozulduğunda bakım emeği hemen geçim sorusuna bağlanır. Bu olasılık zinciri bizim sınıf yorumumuz.',
    sources: [
      { label: 'Superflux, Mitigation of Shock', href: 'https://superflux.in/work/mitigation-of-shock/', textAfter: ' · ' },
      { label: 'Jerome C. Glenn, The Futures Wheel', href: 'https://millennium-project.org/publications-2/futures-research-methodology-version-3-0/', textAfter: '. Vardiya senaryosu ders yorumudur.' },
    ],
  },
  {
    id: 'tooth',
    title: 'Kulaklığınızı dişinize taktırır mıydınız?',
    time: '15:45–16:45',
    note: 'Sağ alttan Ses, Maket ve Kurgu düğmelerine basarak 3B kameranın saydam dişin köklerinden çipine doğru yakınlaşmasını izleyin; Fotoğraf ile 2001 maketine geçebilirsiniz. Tanıtım materyali ve MIBEC şirketi de kurgunun parçasıydı.',
    sources: [
      { label: 'Auger–Loizeau, Audio Tooth Implant (2001–2002)', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: '. Türkçe araştırma raporu §5.1 etik kenar notu.' },
    ],
  },
  {
    id: 'hoax',
    title: 'İnandırmak mı, kandırmak mı?',
    time: '16:45–17:15',
    bg: './images/slides/bg-ab.webp',
    note: 'Audio Tooth Implant basında gerçek sanıldığında kurgu sinyalinin kaybolduğu görüldü. Dunne ve Raby (s. 94) izleyiciyi kandırmanın “hile” olduğunu savunur (bu eşleştirme ders yorumumuzdur; kitap Audio Tooth’u anmaz). Ama burada kendilerine şu karşı soruyu sorabiliriz: Üretim hattına hiç giremeyecek maketleri kusursuz ürün fotoğrafı gibi sunmak da kibarca bir kandırmaca değil mi? Blythe vd. (2016) tam da bu parlak maket estetiğinin gerçek kısıtları gizleyebildiğini eleştirir; Dunne ve Raby ise Kendall Walton’a yaslanarak nesnenin mühendislik prototipi değil, gönüllü bir düşünce deneyi (make-believe) olduğunu savunur.',
    sources: [
      { label: 'Dunne & Raby (2013), make-believe ve aldatmaca sınırı, s. 90–96', href: SE(101), textAfter: ' · ' },
      { label: 'Coulton vd. (2016)', href: 'https://doi.org/10.21606/drs.2016.148', textAfter: ' · ' },
      { label: 'Blythe vd. (2016), CHI', href: 'https://doi.org/10.1145/2858036.2858482', textAfter: '. Karşı soru ders yorumudur.' },
    ],
  },
  {
    id: 'growth',
    title: 'Ya ürünler bitkilerin içinde yetişseydi?',
    time: '17:15–18:00',
    bg: './images/projects/biocar.png',
    note: 'Spekülatif tasarım ile biyo-tasarımın en güçlü örneklerinden biri: Alexandra Daisy Ginsberg ve Sascha Pohflepp’in Growth Assembly (2009) işi (çizimler: Sion Ap Tomos). Sentetik biyolojiyle endüstriyel parçaların fabrikada değil bitkilerin içinde yetiştiği bir dünya kurgulanır. Üretim tarıma dönüştüğünde tohumun, patentin ve karar yetkisinin kime ait olacağını sorun.',
    sources: [
      { label: 'Ginsberg & Pohflepp, Growth Assembly (2009), Dunne & Raby (2013), s. 112–113', href: SE(123), textAfter: ' · ' },
      { label: 'Art Institute of Chicago arşivi', href: 'https://archive.artic.edu/hyperlinks/pohflepp-ginsberg/', textAfter: '.' },
    ],
  },
  {
    id: 'critique',
    title: 'Kimin bugünü, kimin gelecek şoku?',
    time: '18:00–18:45',
    bg: './images/projects/newspaper.jpg',
    note: 'Kısa içerik notu: Bu iş kıtlık ve gıda güvencesizliği üzerine; tartışmaya katılım isteğe bağlıdır. Burton ve Nitta’nın Republic of Salivation (2010–2011) işi ile Luiza Prado ve Pedro Oliveira’nın (2015) itirazını zaman ekseni üzerinde karşılaştırın. Eleştiriyi gizli bir doğru yanıt değil, konumlanmış bir argüman olarak sunun.',
    sources: [
      { label: 'Burton & Nitta, Republic of Salivation (2010–2011)', href: 'https://we-make-money-not-art.com/after_agri/', textAfter: ' · ' },
      { label: 'Prado & Oliveira (2015), Futuristic Gizmos, Conservative Ideals', href: 'https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/', textAfter: '.' },
    ],
  },
  {
    id: 'plural',
    title: 'Başka gelenekler, başka sorular',
    time: '18:45–19:30',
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
    title: 'Rüyamı kim izleyebilir?',
    time: '19:30–20:15',
    bg: './images/slides/bg-alarm.webp',
    note: 'Canlı sınıf sorusu: Hocamın sorusuna döndüğümde ilk aklıma gelen şey unutmak istemediğim bir rüyayı saklamak oldu. Nörobilimde fMRI tabanlı görsel çözümleme (Horikawa vd., 2013; Takagi & Nishimoto, 2023) bu soruyu artık yalnızca bilimkurgu olmaktan çıkarıyor. Peki rüyamda siz de varsınız ve ben bunu sınıfta gösterirsem? İki seçeneği de deneyip sağdaki paylaşım kartını gösterin. Bu bir arayüz kurgusu, hiçbir şeyi kaydetmiyor.',
    sources: [
      { label: 'Horikawa vd. (2013), Science', href: 'https://doi.org/10.1126/science.1234330', textAfter: ' · ' },
      { label: 'Takagi & Nishimoto (2023), CVPR', href: 'https://doi.org/10.1109/CVPR52729.2023.01389', textAfter: '. Paylaşım kartı ders kurgusudur.' },
    ],
  },
  {
    id: 'workshop',
    title: 'Bu rüya kimin?',
    time: '20:15–24:00',
    bg: './images/istanbul/tercih.webp',
    note: 'Önce ekrandaki rıza notunu okuyun: kelimeler sınıfta görünecek ve yapay zekâ görsel aracına gidecek, kimse kişisel bilgi yazmasın. Sınıfı aç düğmesi atölyeyi ayrı sayfada açar. Zaman daralırsa örneği açın. Quiz ve Blooket ayrı sayfalardadır; ders sonrası paylaşılabilir.',
  },
  {
    id: 'closing',
    title: 'Saat yarın satışa çıksa…',
    time: '24:00–25:00',
    bg: './images/slides/bg-cover.webp',
    note: '24. dakikada açın. Canlı oylama: Önce el kaldırarak oylayın, sonra bir kişinin gerekçesini dinleyin. Başlangıçtaki çalar saate tek bir “Ya … olsaydı?” düğmesi ekledik. Biyo-tasarımdan rüya kaydına kadar o küçük soruyu sorduğumuz her an, aslında nasıl bir dünyada yaşamak istediğimizi konuşuyoruz.',
  },
]

const index = computed(() => {
  const n = Number(props.step)
  return Number.isInteger(n) && n >= 1 && n <= lesson.length ? n - 1 : 0
})
const slide = computed(() => lesson[index.value])

function titleParts(text: string): string[] {
  return text.split(',')
}

const concept = ref(0)
const concepts = [
  ['01', 'Varsayım', 'Spekülatif tasarım önce bugünün olağan bir kuralını değiştirir ve “Ya … olsaydı?” diye sorar.', 'Ya rüyalarımızı kaydedebilseydik?'],
  ['02', 'Nesne', 'Bu soyut soruyu elle tutulur bir gündelik nesneye ve deneyime çevirir.', 'Çalar saatte yeni bir düğme var: “Rüyayı izle.”'],
  ['03', 'Sonuç', 'Nesneye dokunduğumuz an, o dünyada yaşamanın toplumsal ve etik sonuçlarını tartışmaya açar.', 'Aynı odada uyuyan biri de o düğmeye basabilir mi?'],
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
  ['Radikal tasarım', '1960–80’ler · Superstudio, Archizoom; Syd Mead ve Luigi Colani (1970–80’ler)', 'Endüstriyel normları kavramsal önermeler ve biyodinamik biçimlerle sarstı.'],
  ['Gelecek çalışmaları', 'Polak, Voros, Stuart Candy', 'Tek bir tahmin yerine olası ve tercih edilen gelecek senaryoları kurdu.'],
  ['Bilimkurgu prototipleri', 'David Kirby, Bruce Sterling, Julian Bleecker', 'Kurgusal dünyaları sıradan gündelik nesneler üzerinden okunur kıldı.'],
  ['Kamusal sanat', 'Krzysztof Wodiczko', 'İşlevsel sokak araçlarıyla dışlanan deneyimlere kamusal görünürlük açtı.'],
  ['Gündelik gelecek', 'Jugaad · Gambiarra · Kurumsal filmler', 'Şirket vizyonlarının karşısında kıt kaynaklı yerel yaratıcılık pratikleri durur.'],
]
const bridge = ref(1)
const bridgeStops = [
  { code: 'Z0 · Olağan', x: 110, y: 124, head: 'Alışılmış bir çalar saat.', body: 'Hemen tanınır; sistem tarafından kolayca yutulur.' },
  { code: 'Z1 · Algısal köprü', x: 356, y: 48, head: 'Tanıdık saate tek bir sapma: “Rüyayı izle.”', body: 'İzleyici önce tanır, ikinci bakışta yeni kuralı fark eder.' },
  { code: 'Z2 · Para-işlevsel', x: 604, y: 48, head: 'İşlevin kendisi eleştiriye dönüşür.', body: '“Bu kaydın bedelini ve iznini kim üstleniyor?”' },
  { code: 'Z3 · Sanat sınırı', x: 850, y: 124, head: 'Gündelik bağlamdan bütünüyle kopar.', body: 'İzleyici “bu sadece sanat” diyerek güvenli mesafe koyar.' },
]
const coneIdx = ref(3)
const coneLayers = [
  ['Mümkün', 'Beklenti · Mevcut bilimsel bilgiyle olanaklı olanlar. Örn: fMRI görsel çözümleme çalışmaları rüya saatini fanteziden “Mümkün” alanına taşır (Horikawa vd., 2013; Takagi & Nishimoto, 2023).'],
  ['Makul', 'Beklenti · İnandırıcı bir toplumsal ve teknik değişim zinciriyle açıklanabilenler.'],
  ['Muhtemel', 'Beklenti · Mevcut gidişat sürerse gerçekleşmesi beklenen dar alan.'],
  ['Tercih edilen', 'Değer yargısı · Kimin için arzu edilir, buna kim karar verir? (Dunne & Raby, s. 4)'],
]
const colaniIdx = ref(1)
const colaniStages = [
  ['Kutu', 'Ortogonal endüstriyel muhafaza', 'Düz yüzeyler ve dik açılar, nesneyi kapalı mekanik bir araç olarak kodlar.'],
  ['Colani eğrisi', 'Luigi Colani · Ferrari Testa d’Oro (1989) · Canon T90 (1986)', 'Arzu ve hız üreten biyomorfik kıvrımlar satışı hedefler; Dunne (1997, s. 30) bu yüzeyi “biyo-biçim klişesi” diye eleştirir.'],
  ['Canlı döngü', 'Canlı biyo-tasarım · Philips Microbial Home (2011)', 'Satan biçim yerine metabolik süreç: nesne artık büyüyen, beslenen ve günlük bakım emeği isteyen canlı bir sisteme dönüşür.'],
]
const augerIdx = ref(0)
const augerItems = [
  ['İkili', 'James Auger & Jimmy Loizeau · Royal College of Art, Londra', 'Audio Tooth Implant (2001) ve biyo-enerjili Flypaper Robotic Clock (2009) işlerinin ortak tasarımcıları.'],
  ['Deney', 'Kemik iletimi ve Time (2002)', 'Sergide ziyaretçilere bir çubuğu ısırtarak sesi çeneden duymalarını sağladılar; Time işi 2002’nin en iyi icatları arasında andı.'],
  ['Kavram', 'James Auger · Algısal köprü (2012/2013)', 'Uzak bilimkurgu yerine “alternatif şimdiler” kurarak izleyicinin bugünle kurgu arasında köprü kurmasını savundu.'],
]
const hoaxMode = ref(1)
const growthIdx = ref(0)
const growthStages = [
  ['Tohum', 'Alexandra Daisy Ginsberg & Sascha Pohflepp · Growth Assembly (2009)', 'Sentetik biyolojiyle gündelik ürün parçalarının fabrikada değil bitkilerin içinde yetiştiği bir üretim düzeni hayal edilir.'],
  ['Büyüme', 'Fabrika yerine botanik montaj', 'Her bitki bir parçayı büyütür; kullanıcı parçaları hasat edip birleştirir. Doğa ile endüstriyel üretim arasındaki sınır silinir.'],
  ['Yetki', 'Biyo-tasarımın politik sorusu', 'Ürünler tohumdan yetiştiğinde tohumun patentini, bakımını ve reddetme hakkını kim elinde tutar?'],
]
const critiqueIdx = ref(0)
const critiqueTabs = [
  ['Önerme', 'Burton ve Nitta · Republic of Salivation (2010–2011)', 'Devletin gıdayı yapılan emeğe göre karneyle dağıttığı bir kıtlık düzeni kurgular.'],
  ['İtiraz', 'Luiza Prado ve Pedro Oliveira (2015)', 'Mevcut küresel eşitsizliklerin Batı için yeni bir distopya şoku gibi sunulmasını eleştirir.'],
  ['Soru', 'Konumlanmış okuma', 'Bir coğrafyanın bugünkü gerçeği, ne zaman bir başkasının gelecek uyarısına dönüşür?'],
]
const pluralIdx = ref<number | null>(null)
const pluralTraditions = [
  {
    key: 'rel',
    label: 'İlişki',
    title: 'Indigenous Protocol and AI',
    meta: 'Lewis ve katkı sunanlar (2020)',
    linkText: 'Rüya kaydı kimin verisi? Akrabalık, toprak ve veri egemenliği ticari kontrol listelerini aşar.',
  },
  {
    key: 'acc',
    label: 'Erişim',
    title: 'Remote Access',
    meta: 'Critical Design Lab',
    linkText: 'Çok kişilik bisikletteki erişim sorusunu, ortaklaşa üretilen bir bakım emeği olarak kurar.',
  },
  {
    key: 'time',
    label: 'Zaman',
    title: 'Time Zone Protocols',
    meta: 'Black Quantum Futurism',
    linkText: 'Çalar saatimiz de bir zaman standardına göre çalıyor; kimin zamanı varsayılan kabul edilir?',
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
  ['Spekülatif tasarım', 'Ya mahremiyet her yolculukta 10 TL olsaydı?', 'Bir varsayımla başka bir dünya kurarız.', 'privacy'],
  ['Tasarım kurgusu', '“Mahremiyet +10 TL”', 'O dünyanın nasıl işlediğini bir vapur fişinden okuruz.', 'header'],
  ['Söylemsel tasarım', 'Mahremiyetin bir fiyatı olmalı mı?', 'Fiş, sınıfta bir tartışma başlatır.', 'total'],
  ['Eleştirel tasarım', 'Rota kaydı neden baştan açık?', 'Varsayılan ayarın kimin çıkarına olduğunu sorgularız.', 'route'],
]
const clock = ref(0)
const scene = ref(0)
const chain = ref(0)
const tooth = ref(0)
const trips = ref(1)
const gallery = [
  ['Salon', 'Bu odada size tanıdık gelen ilk nesne hangisi?'],
  ['Gazete', 'Başlıktaki gıda krizinin bu evle nasıl bir ilişkisi olabilir?'],
  ['Mutfak', 'Londra, 2050 civarı. Bu rafta sebze yetişiyor — her gün bakımı kim yapıyor?'],
]
const room = computed(() => rooms[(scene.value + 1) % 3])
const effects = [
  ['Bir teknik arıza', 'Gıdayı evde yetiştiriyoruz. Bir sabah düzeneğin fanı durdu.'],
  ['Bir bakım işi', 'Evden biri tamirciyi beklemek için vardiyasını kaçırdı.'],
  ['Bir geçim sorusu', 'Kaybedilen bir günlük ücreti kim karşılayacak?'],
]
const clockStory = [
  'Bu bir saat mi, yoksa bir sinek tuzağı mı?',
  'Şeride yakalanan sineklerden elde edilen biyo-enerji motoru ve saati çalıştırıyor.',
  'Sinekleri evden uzaklaştırmakla enerji elde etmek için yakalamak arasında fark var mı?',
]
const toothStory = [
  'Bu tasarımda sesi çene kemiğindeki titreşimler yoluyla yalnızca siz duyuyorsunuz.',
  'İçinde minik bir alıcı çip taşıyan saydam maket. Bir ürünün çalıştığına inanmak için bir fotoğraf yeterli mi?',
  'Tanıtım materyali ve MIBEC şirketi de kurgunun parçasıydı. Dişinizdeki sesi kim kapatabilir?',
]

const isCustomFullscreen = computed(() => ['city', 'umk', 'clock', 'tooth', 'home'].includes(slide.value.id))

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
  concept.value = 0; abMode.value = 'b'; historyIdx.value = 0; bridge.value = 1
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
  else return
  e.preventDefault()
}
watch(index, () => {
  notes.value?.close()
  window.scrollTo({ top: 0, behavior: 'instant' })
})
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFull)
  window.addEventListener('keydown', keys)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', keys)
  document.removeEventListener('fullscreenchange', syncFull)
  if (document.fullscreenElement) document.exitFullscreen()
})
</script>

<template>
  <section class="seminar dark-stage" aria-label="Spekülatif tasarım sunumu">
    <p class="sr-only" aria-live="polite">Slayt {{ index + 1 }} / {{ lesson.length }}: {{ slide.title }}</p>

    <div v-if="slide.bg && !isCustomFullscreen" class="slide-backdrop" aria-hidden="true">
      <img :key="slide.bg" :src="slide.bg" alt="" />
    </div>

    <article @click="edgeClick" @touchstart.passive="startSwipe" @touchend.passive="endSwipe"
      :key="index" :data-step="index+1" :data-topic="slide.id"
      :class="{
        split: ['cover','receipt','lenses','colani','fan','access','closing'].includes(slide.id),
        fullbleed: isCustomFullscreen
      }">
      <IstanbulFutures v-if="slide.id === 'city'" />
      <UmkBranches v-else-if="slide.id === 'umk'" />
      <Specimen3D v-else-if="slide.id === 'clock'"
        kind="clock" :title="slide.title" v-model:phase="clock"
        :labels="['Tuzak','Saat','Tartışma']" :stories="clockStory"
        photo-src="./images/projects/clock.png"
        photo-alt="Kırmızı gövdeli saat ve yapışkan şerit"
        credit-href="./sources/speculative-everything.pdf#page=61"
        credit-label="Auger–Loizeau · Flypaper Robotic Clock, 2009 · s. 50" />
      <Specimen3D v-else-if="slide.id === 'tooth'"
        kind="tooth" :title="slide.title" v-model:phase="tooth"
        :labels="['Ses','Maket','Kurgu']" :stories="toothStory"
        photo-src="./images/projects/tooth.png"
        photo-alt="İçinde elektronik devre görünen saydam diş maketi"
        credit-href="https://doi.org/10.1080/14626268.2013.767276"
        credit-label="James Auger & Jimmy Loizeau · Audio Tooth Implant, 2001" />

      <!-- Slide 16: Fullscreen cross-dissolving real Superflux rooms -->
      <div v-else-if="slide.id === 'home'" class="room-stage">
        <div class="room-photos">
          <img v-for="photo in rooms" :key="photo.file" :src="'./images/projects/' + photo.file + '.jpg'"
            :alt="photo.alt" :aria-hidden="room !== photo" :class="{ visible: photo === room }" />
        </div>
        <header class="room-copy">
          <h1>{{ slide.title }}</h1>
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
        <h1>
          <template v-for="(part, i) in titleParts(slide.title)" :key="i">
            <span v-if="i" class="comma">,</span>{{ part }}
          </template>
        </h1>

        <template v-if="slide.id === 'cover'">
          <p class="statement">Her şey tek bir soruyla başlar: <strong>Ya … olsaydı?</strong></p>
          <p class="poetic-sub">Gündelik nesnelerin, olası geleceklerin ve biyo-tasarımın kesişiminde olası dünyaları düşünmek.</p>
          <hr class="cover-rule" />
          <small class="meta-line">{{ COURSE_META.institution }} · {{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.week }} · {{ COURSE_META.studentNo }}</small>
          <small>→ Başla · N Konuşmacı notları · F Tam ekran</small>
        </template>

        <template v-else-if="slide.id === 'definition'">
          <p class="statement" :key="'st-' + concept" aria-live="polite">{{ concepts[concept][2] }}</p>
          <div class="flow-steps">
            <template v-for="([num, name], i) in concepts" :key="name">
              <button type="button" :aria-pressed="concept === i" @click="concept = i">
                <span class="step-num">{{ num }}</span> {{ name }}
              </button>
              <span v-if="i < concepts.length - 1" class="flow-arrow" aria-hidden="true">→</span>
            </template>
          </div>
          <div class="reading quote-bar" aria-live="polite"><div :key="concept"><strong>{{ concepts[concept][3] }}</strong></div></div>
          <small>Dunne ve Raby · <span lang="en">Speculative Everything</span> (2013) · Bölüm 1</small>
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
          <small>B, A’nın yerini almaz; yanında ikinci bir mercek açar. · Dunne ve Raby (2013), s. vi–vii’deki A/B şemasından uyarlandı</small>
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
          <p>Fazla tuhafsa sanat diye elenir; fazla normalse sistem tarafından kolayca yutulur.</p>
          <svg class="bridge-svg" viewBox="0 0 960 156" role="group" aria-label="Anlamsal gradyan eğrisi">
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
              aria-label="Anlamsal gradyan konumu" :aria-valuetext="bridgeStops[bridge].code" />
            <div class="stops">
              <button v-for="(s, i) in bridgeStops" :key="s.code" type="button"
                :style="{ '--i': i, '--n': bridgeStops.length - 1 }"
                :aria-pressed="bridge === i" @click="bridge = i">{{ s.code }}</button>
            </div>
          </div>
          <div class="reading" aria-live="polite">
            <div :key="bridge"><strong>{{ bridgeStops[bridge].head }}</strong><p>{{ bridgeStops[bridge].body }}</p></div>
          </div>
          <small>Dunne ve Raby (2013), s. 43 · Auger (2012), s. 138–145 · Dunne (1997), s. 37–39 · Ders sentezi</small>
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
          <p>Mahremiyet için 10 TL isteyen bir vapur fişi bize ne anlatır?</p>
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
          <p>Bugünden ileriye bakarken zaman tek bir çizgi değil, genişleyen bir olasılık konisidir. İç içe alanlar beklentiyi, kesikli elips ise değer yargısını gösterir; koninin dışı fantezidir.</p>
          <svg class="cone-svg" viewBox="0 0 760 228" role="group" aria-label="Gelecekler Konisi şeması">
            <text x="645" y="16" text-anchor="middle" class="fantasy-lbl">Fantezi (koni dışı)</text>
            <g role="button" tabindex="0" aria-label="Mümkün" :aria-pressed="coneIdx === 0" :class="{ active: coneIdx === 0 }" @click="coneIdx = 0" @keydown.enter.prevent="coneIdx = 0">
              <path d="M 30 118 L 720 26 V 210 Z" />
              <text x="645" y="54" text-anchor="middle">Mümkün</text>
            </g>
            <g role="button" tabindex="0" aria-label="Makul" :aria-pressed="coneIdx === 1" :class="{ active: coneIdx === 1 }" @click="coneIdx = 1" @keydown.enter.prevent="coneIdx = 1">
              <path d="M 30 118 L 720 60 V 176 Z" />
              <text x="645" y="84" text-anchor="middle">Makul</text>
            </g>
            <g role="button" tabindex="0" aria-label="Muhtemel" :aria-pressed="coneIdx === 2" :class="{ active: coneIdx === 2 }" @click="coneIdx = 2" @keydown.enter.prevent="coneIdx = 2">
              <path d="M 30 118 L 720 92 V 144 Z" />
              <text x="645" y="124" text-anchor="middle">Muhtemel</text>
            </g>
            <g role="button" tabindex="0" aria-label="Tercih edilen" :aria-pressed="coneIdx === 3" :class="{ active: coneIdx === 3 }" @click="coneIdx = 3" @keydown.enter.prevent="coneIdx = 3">
              <ellipse cx="315" cy="100" rx="118" ry="38" stroke-dasharray="6 4" />
              <text x="315" y="106" text-anchor="middle">Tercih edilen</text>
            </g>
            <circle cx="30" cy="118" r="6" fill="#80efbe" />
            <text x="30" y="146" text-anchor="middle" class="origin-lbl">Bugün</text>
          </svg>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="coneIdx"><strong>{{ coneLayers[coneIdx][0] }}</strong><p>{{ coneLayers[coneIdx][1] }}</p></div>
          </div>
          <small>Joseph Voros (2001/2017) &amp; Stuart Candy’den uyarlayan Dunne ve Raby · <span lang="en">Speculative Everything</span> (2013), s. 3–5</small>
        </template>

        <template v-else-if="slide.id === 'colani'">
          <p>“Ya … olsaydı?” sorusu canlı malzemeyle buluştuğunda tasarım biçimden metabolik döngüye geçer.</p>
          <div class="morph-row">
            <button v-for="([name], i) in colaniStages" :key="name" type="button" class="morph-btn"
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
              <span>{{ name }}</span>
            </button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="colaniIdx"><strong>{{ colaniStages[colaniIdx][1] }}</strong><p>{{ colaniStages[colaniIdx][2] }}</p></div>
          </div>
          <small>Dunne ve Raby (2013), s. 28–29 · Dunne (1997), s. 30 · Philips Microbial Home (2011)</small>
        </template>

        <template v-else-if="slide.id === 'auger-loizeau'">
          <p>Sırada inceleyeceğimiz iki nesnenin tasarımcıları: <strong>James Auger</strong> ve <strong>Jimmy Loizeau</strong>.</p>
          <div class="flow-steps">
            <button v-for="([name], i) in augerItems" :key="name" type="button"
              :aria-pressed="augerIdx === i" @click="augerIdx = i">{{ name }}</button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="augerIdx"><strong>{{ augerItems[augerIdx][1] }}</strong><p>{{ augerItems[augerIdx][2] }}</p></div>
          </div>
          <small>Royal College of Art, Londra · <span lang="en">Audio Tooth Implant</span> (2001) · <span lang="en">Flypaper Robotic Clock</span> (2009) · Auger (2012/2013)</small>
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
              <p>Nesne inandırıcı görünür ama kurgu olduğunu sezdirir. İzleyici düşünce deneyine bilerek ve özgürce katılır.</p>
            </button>
          </div>
          <p class="counter-q"><strong>Karşı soru:</strong> Üretim hattına giremeyecek maketleri kusursuz ürün fotoğrafı gibi sunmak da kibarca bir kandırmaca değil mi?</p>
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
          <small>Eleştiri gizli bir doğru yanıt değil, konumlanmış bir argümandır. · Prado ve Oliveira (2015)</small>
        </template>

        <template v-else-if="slide.id === 'plural'">
          <p>Kendi kavramlarından yola çıkan üç ayrı düşünce geleneği — derste gördüğümüz nesnelere doğrudan bağlanır.</p>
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
            <strong>{{ shared ? 'Sizin de izninizi almam gerekir mi?' : 'Ben silersem sizin de görme hakkınız kaybolur mu?' }}</strong>
          </div></div>
          <small>Rüya kaydı · Kurgusal paylaşım ayarları (hiçbir veri kaydedilmez)</small>
        </template>

        <template v-else-if="slide.id === 'workshop'">
          <p class="statement">Bir rüyanızdan tek bir kelime kalsaydı, hangisi olurdu?</p>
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
          <p class="statement">Rüya kaydı fabrika ayarında nasıl gelsin?</p>
          <div class="sequence pair">
            <button v-for="option in ['Açık','Kapalı']" :key="option" type="button"
              :aria-pressed="choice === option" @click="choice = option">{{ option }}</button>
          </div>
          <div class="reading quote-bar" aria-live="polite">
            <div :key="choice"><strong>{{ choice === 'Açık' ? 'Hiç ayar değiştirmeyen biri kayıt için izin vermiş sayılır mı?' : choice === 'Kapalı' ? 'İlk rüyanızı kaybetmemek için kaydı ne zaman açardınız?' : 'Tek bir “Ya … olsaydı?” sorusuyla ilk kararı kim vermeli?' }}</strong></div>
          </div>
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
        <img :src="'./images/projects/colani-car.webp'" alt="Luigi Colani tasarımı kırmızı Ferrari Testa d’Oro konsept otomobili" />
        <figcaption>
          Luigi Colani · <span lang="en">Ferrari Testa d’Oro</span> (1989) · Fotoğraf:
          <a href="https://commons.wikimedia.org/wiki/File:Colani_Ferrari_Testa_D%27oro.jpg" target="_blank" rel="noopener">Ian Leech (CC BY-SA 2.0)</a>
        </figcaption>
      </figure>

      <button v-else-if="slide.id === 'fan'" type="button" class="object" aria-label="Bir sonraki sonucu göster" @click="chain = (chain+1)%3">
        <svg :data-phase="chain" class="instrument" viewBox="-160 -160 320 320" aria-hidden="true">
          <g fill="none" stroke="#e6f1ff" stroke-width="2">
            <rect x="-148" y="-148" width="296" height="296" rx="18"/>
            <circle r="136"/><circle v-for="i in 4" :key="i" cx="130" cy="130" r="5" :transform="'rotate('+i*90+')'"/>
          </g>
          <g class="rotor" :key="chain" :class="{ stopped: chain > 0 }">
            <path v-for="i in 7" :key="i" :transform="'rotate('+i*360/7+')'" d="M-8 -16 Q-56 -95 1 -126 Q44 -128 72 -103 Q6 -101 12 -16Z"/>
            <circle r="25"/><circle r="7" fill="#0d1218"/>
          </g>
          <circle v-for="i in 4" :key="i" :r="i*24+24" fill="none" stroke="rgb(255 255 255 / 35%)" stroke-width=".9"/>
          <g v-if="chain === 2" stroke="#ffc177" stroke-width="4" class="hands">
            <path d="M0 -89V0L56 35" fill="none"/><circle r="6" fill="#ffc177"/>
          </g>
        </svg>
      </button>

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
          <div><dt>Kayıttaki kişiler</dt><dd>Sen + 1 kişi</dd></div>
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
      <small>← / → veya PgUp / PgDn Slayt · N Notlar · F Tam ekran · Esc Kapat / Çık</small>
    </dialog>
  </section>
</template>

<style scoped>
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* Unified atmospheric fullscreen world across all 25 slides */
.seminar.dark-stage {
  --edge: clamp(24px, 5vw, 108px);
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
  filter: brightness(.46) contrast(1.06);
}
.slide-backdrop::after {
  content: ''; position: absolute; inset: 0;
  background:
    linear-gradient(105deg, rgb(7 10 15 / 93%) 0%, rgb(7 10 15 / 80%) 52%, rgb(7 10 15 / 52%) 100%),
    linear-gradient(180deg, rgb(7 10 15 / 55%) 0%, transparent 22%, transparent 72%, rgb(7 10 15 / 84%) 100%);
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
.copy { display: grid; gap: clamp(.85rem, 2.3vh, 2.1rem); min-width: 0; }
h1 { font-size: clamp(2.15rem, min(4.6vw, 7.8vh), 5.2rem); line-height: 1.08; margin: 0; color: #fff; }
.split h1 { font-size: clamp(1.9rem, min(3.9vw, 6.8vh), 4.4rem); }
.comma { margin-left: -.28em; }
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

/* Slide 16: Fullscreen Superflux apartment showcase */
.room-stage { position: fixed; inset: 0; z-index: 1; background: #0d1218; color: #fff; }
.room-photos, .room-stage::after { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.room-photos { z-index: 0; overflow: hidden; }
.room-photos img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
.room-photos img.visible { opacity: 1; }
.room-stage::after {
  content: ''; z-index: 1;
  background: linear-gradient(180deg, rgb(8 12 18 / 84%) 0%, rgb(8 12 18 / 48%) 28%, transparent 56%, rgb(8 12 18 / 76%) 100%);
}
.room-copy {
  position: relative; z-index: 2; max-width: min(56ch, 90vw);
  padding: clamp(22px, 5vh, 52px) clamp(22px, 4.5vw, 72px) 0;
  display: grid; gap: .75rem;
}
.room-copy p { font-size: clamp(1.05rem, min(1.8vw, 2.9vh), 1.65rem); color: #fff; font-weight: 600; }
.room-dock {
  position: absolute; right: clamp(16px, 2.4vw, 36px); bottom: clamp(16px, 2.6vh, 32px);
  z-index: 3; display: flex; border: 1px solid rgb(255 255 255 / 32%);
  background: rgb(10 15 22 / 82%); backdrop-filter: blur(8px);
}
.room-dock button {
  font: 600 clamp(12px, .95vw, 15px)/1 var(--font-mono);
  color: #dbe6f2; background: transparent; border: 0; border-radius: 0;
  padding: .65rem 1rem; min-height: 42px; transition: none;
}
.room-dock button + button { border-left: 1px solid rgb(255 255 255 / 18%); }
.room-dock button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.room-dock button[aria-pressed="true"] { background: #80efbe; color: #081117; }

/* Dark-surface interactive controls */
button { font-size: max(.76em, 15px); border-radius: 0; padding: .55em .85em; min-height: 44px; width: fit-content; }
.sequence { display: grid; grid-template-columns: repeat(4, 1fr); }
.sequence button {
  font: inherit; text-align: left; padding: .6em .55em; width: 100%;
  border: 0; border-top: 1px solid rgb(255 255 255 / 28%);
  background: rgb(10 15 22 / 55%); color: #d8e4f0;
}
.sequence.no-top button { border-top: 0; }
.sequence button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.sequence button[aria-pressed="true"] { color: #081117; background: #81e1fa; font-weight: 700; }
.sequence button:focus-visible { outline: 2px solid #80efbe; outline-offset: -3px; }
.sequence.concept { grid-template-columns: repeat(3, 1fr); }
.sequence.pair { grid-template-columns: 1fr 1fr; }
.sequence.two-by-two { grid-template-columns: 1fr 1fr; gap: .4em; }

.flow-steps { display: flex; align-items: center; gap: .6em; flex-wrap: wrap; }
.flow-steps button {
  border: 1px solid rgb(255 255 255 / 32%); background: rgb(10 15 22 / 64%); color: #e2edf8;
  padding: .55em 1em; font: 600 .9em var(--font-mono);
}
.flow-steps button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.flow-steps button[aria-pressed="true"] { background: #80efbe; color: #081117; border-color: #80efbe; }
.step-num { opacity: .68; margin-right: .25em; }
.flow-arrow { color: #81e1fa; font-family: var(--font-mono); }

.quote-bar { border-left: 3px solid #80efbe; padding-left: 1em; }
.meta-line { font-family: var(--font-mono); color: #81e1fa; }
.advisory, .consent-note { font-family: var(--font-mono); color: #ffc177; border-left: 2px solid #ffc177; padding-left: .75em; }
.counter-q {
  font-size: .88em; line-height: 1.45; color: #f6e7d2;
  border-left: 3px solid #ffc177; padding: .45em .85em; background: rgb(10 15 22 / 64%);
}
.counter-q strong { color: #ffc177; }
.colani-plate { margin: 0; align-self: center; }
.colani-plate img {
  width: 100%; aspect-ratio: 3 / 2; object-fit: cover; display: block;
  border: 1px solid rgb(255 255 255 / 22%); box-shadow: 0 24px 60px rgb(0 0 0 / 55%);
}
.colani-plate figcaption { margin-top: .55rem; color: #c8d6e6; font-family: var(--font-mono); }

/* Slide 4 A/B table */
.ab-list { display: grid; background: rgb(10 15 22 / 48%); }
.ab-list div { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; padding: .52em .7em; border-top: 1px solid rgb(255 255 255 / 18%); }
.ab-list div:last-child { border-bottom: 1px solid rgb(255 255 255 / 18%); }
.ab-list dt, .ab-list dd { margin: 0; text-align: left; color: #8fa3b8; }
.ab-list .active { color: #fff; font-weight: 700; }

/* Slide 6 Five tributaries SVG */
.tributaries { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 1.5vw; }
.trib-buttons { display: grid; gap: .32em; }
.trib-buttons button {
  width: 100%; text-align: left; padding: .35em .78em; min-height: 40px;
  border: 1px solid rgb(255 255 255 / 26%); background: rgb(10 15 22 / 64%); color: #d8e4f0; font-size: .82em;
}
.trib-buttons button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 14%); color: #fff; }
.trib-buttons button[aria-pressed="true"] { background: #80efbe; color: #081117; border-color: #80efbe; font-weight: 700; }
.trib-svg { width: 100%; max-height: 28vh; display: block; }
.trib-svg path { stroke: rgb(255 255 255 / 32%); stroke-width: 1.6; }
.trib-svg path.active { stroke: #80efbe; stroke-width: 3.2; }
.trib-svg text { font: 700 17px var(--font-mono); fill: #fff; }

/* Slide 7 Perceptual bridge SVG */
.bridge-svg { width: 100%; max-height: 22vh; display: block; }
.band-label { font: 700 13px var(--font-mono); fill: #81e1fa; letter-spacing: .08em; }
.edge-note { font: 500 13px var(--font-mono); fill: #b8c9dc; }
.bridge-node { cursor: pointer; outline: none; }
.bridge-node circle { fill: #0d1218; stroke: #fff; stroke-width: 2.5; }
.bridge-node circle.active { fill: #80efbe; stroke: #80efbe; }
.bridge-node:focus-visible circle { stroke: #81e1fa; stroke-width: 4; }

/* Slide 11 Futures cone SVG */
.cone-svg { width: 100%; max-height: 27vh; display: block; }
.cone-svg g { cursor: pointer; outline: none; }
.cone-svg path, .cone-svg ellipse { fill: rgb(12 18 26 / 74%); stroke: rgb(255 255 255 / 72%); stroke-width: 1.4; }
.cone-svg g:hover path, .cone-svg g:hover ellipse { fill: rgb(255 255 255 / 16%); }
.cone-svg g.active path, .cone-svg g.active ellipse { fill: #80efbe; stroke: #fff; }
.cone-svg text { font: 600 16px var(--font-mono); fill: #fff; }
.cone-svg g.active text { fill: #081117; }
.origin-lbl { font: 600 14px var(--font-mono); fill: #80efbe; }
.fantasy-lbl { font: 500 13px var(--font-mono); fill: #ffc177; letter-spacing: .04em; }

/* Slide 13 Colani / Biodesign morph */
.morph-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.4vw; }
.morph-btn {
  display: grid; justify-items: center; gap: .45em; width: 100%;
  padding: .7em .5em; border: 1px solid rgb(255 255 255 / 28%);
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

/* Slides 19 & 20 side-by-side cards */
.dual-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; }
.col-card {
  display: grid; align-content: start; gap: .55em; width: 100%; text-align: left;
  padding: 1em 1.1em; border: 1px solid rgb(255 255 255 / 22%); border-top: 3px solid rgb(255 255 255 / 35%);
  background: rgb(10 15 22 / 68%); color: #c8d6e6;
}
.col-card svg { width: 100%; max-width: 240px; height: 48px; color: #81e1fa; }
.col-card strong { font-size: 1.08em; color: #fff; }
.col-card p { font-size: .86em; line-height: 1.42; color: #d5e2f0; }
.col-card:hover:not([aria-pressed="true"]) { background: rgb(18 26 38 / 82%); }
.col-card[aria-pressed="true"] { border-color: #80efbe; border-top-color: #80efbe; background: rgb(16 26 36 / 90%); color: #fff; }

/* Slide 21 critique dual-track SVG */
.critique-svg { width: 100%; max-height: 20vh; display: block; }
.critique-svg circle { fill: #0d1218; stroke: #fff; stroke-width: 2.5; }
.critique-svg text { font: 600 15px var(--font-mono); fill: #cbd8e6; }
.critique-svg .hi circle { fill: #ffc177; stroke: #ffc177; }
.critique-svg .hi text { fill: #fff; font-weight: 700; }

/* Slide 22 plural triptych */
.triptych { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.8vw; }
.trip-col {
  display: grid; align-content: start; gap: .4em; width: 100%; text-align: left;
  padding: .95em; border: 0; border-top: 2px solid rgb(255 255 255 / 32%);
  background: rgb(10 15 22 / 64%); color: #fff;
}
.trip-col svg { width: 34px; height: 34px; color: #81e1fa; }
.trip-k { font: 700 .78em var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: #80efbe; }
.trip-col strong { font-size: .96em; color: #fff; }
.trip-col p { font-size: .82em; color: #d5e2f0; line-height: 1.42; }
.trip-col.dim { opacity: .45; }
.trip-col:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 12%); }
.trip-col[aria-pressed="true"] { border-top-color: #80efbe; background: rgb(16 26 36 / 90%); }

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
  background: rgb(12 18 26 / 88%); border: 1px solid rgb(255 255 255 / 26%); color: #fff;
  display: grid; gap: .9em; justify-items: center; text-align: center;
  box-shadow: 0 24px 54px rgb(0 0 0 / 55%);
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
.activities button { border: 1px solid rgb(255 255 255 / 40%); background: rgb(10 15 22 / 64%); color: #fff; padding: .55em 1em; }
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
.instrument { width: 100%; max-height: 56vh; display: block; }
button.object, button.object:hover:not(:disabled) {
  display: grid; place-items: center; width: 100%; padding: 0; border: none;
  position: relative; background: transparent; overflow: hidden; cursor: pointer; transform: none;
}
.instrument .rotor { fill: #e6f1ff; }
.instrument[data-phase="1"] .rotor { fill: #81e1fa; }
.instrument[data-phase="2"] .rotor { fill: rgb(255 255 255 / 38%); }

@keyframes reveal { from { opacity: 0; transform: translateY(10px); } }
@keyframes drift-bg { from { transform: scale(1.0); } to { transform: scale(1.065); } }
@keyframes elapsed { from { transform: rotate(-270deg); } }
@media (prefers-reduced-motion: no-preference) {
  .slide-backdrop img { animation: drift-bg 22s ease-in-out alternate infinite; }
  .switch input::before { transition: transform .18s ease-out; }
  .ab-list dt, .ab-list dd { transition: color .2s ease; }
  .slip { animation: print-slip .65s ease-out; }
  .slip dl div:last-child dd { animation: tally .25s ease-out; }
  .rotor:not(.stopped) { animation: halt 2.8s cubic-bezier(.15,.6,.32,1) both; }
  article:not(.fullbleed) h1 { animation: reveal .5s ease-out both; }
  article:not(.fullbleed) .copy > *:nth-child(2) { animation: reveal .55s ease-out .07s both; }
  article:not(.fullbleed) .copy > *:nth-child(3) { animation: reveal .55s ease-out .14s both; }
  article:not(.fullbleed) .copy > *:nth-child(4) { animation: reveal .55s ease-out .21s both; }
  article:not(.fullbleed) .copy > *:nth-child(5) { animation: reveal .55s ease-out .28s both; }
  .reading > div, .result > div { animation: reveal .4s ease-out both; }
  .route path { transition: stroke-dashoffset 1s ease; }
  .room-photos img { transition: opacity 1s ease, transform 6s ease-out; }
  .room-photos img.visible { transform: scale(1.04); }
  .hands { animation: elapsed 1.7s ease-out; }
  .rotor.stopped { animation: reveal .65s ease-out; }
}
@keyframes halt { from { transform: rotate(-540deg); } to { transform: rotate(0); } }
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

dialog { width: min(94%, 46rem); padding: 1.8rem; border: 1px solid #101826; font-size: 1.02rem; background: #fff; color: #101826; }
dialog p, dialog small, dialog .sources { color: #243244; }
dialog a { color: #162d50; }
.dialog-top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: .5rem; }
.dialog-top h2 { margin: 0; font-size: 1.35rem; color: #101826; }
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
  article { padding-block: 2.2vh 7vh; }
  .copy { gap: .9rem; }
  [data-topic="cover"] .copy { max-width: 100%; }
  .sequence { grid-template-columns: 1fr 1fr; font-size: .87em; }
  .split, .dual-cols, .triptych, .tributaries { grid-template-columns: 1fr; gap: 1rem; }
  .trib-svg { display: none; }
  h1, .split h1, [data-topic="cover"] h1 { font-size: clamp(1.75rem, 7.2vw, 2.75rem); overflow-wrap: anywhere; }
  .statement { font-size: 1.05em; }
  .reading { min-height: 4.8em; }
  .reading strong { font-size: 1.12em; }
  .stops { position: static; display: flex; flex-wrap: wrap; justify-content: space-between; gap: .35rem; }
  .stops button, .stops button:first-child, .stops button:last-child {
    position: static; transform: none; white-space: normal; font-size: 13px;
  }
  .instrument { max-height: 34vh; }
  .result { min-height: 0; }
  .ab-list div { gap: .8rem; font-size: .9em; }
  .morph-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
  .morph-btn { padding: .45em .25em; font-size: .78em; }
  .morph-btn svg { height: 42px; }
  .colani-plate { display: none; }
  .room-dock { left: 16px; right: 16px; bottom: 52px; justify-content: stretch; }
  .room-dock button { flex: 1; }
}
</style>
