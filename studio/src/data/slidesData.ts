import type { SpecimenKind } from './quizData'

export type Act = 'PROVOKASYON' | 'BİYO-EKSEN' | 'ELEŞTİRİ' | 'STÜDYO'

export interface SourceItem {
  label: string
  href?: string
  textAfter?: string
}

export interface SlideBlock {
  heading: string
  text: string
  meta?: string
}

export interface SlideMeta {
  num: number
  id: string
  title: string
  subtitle: string
  act: Act
  durationMin: number
  cumulativeTime: string
  specimen: SpecimenKind
  specimenCaption: string
  interactionHint: string
  presenterNote: string
  sourceItems: SourceItem[]
  lead?: string
  blocks?: SlideBlock[]
  prompt?: string
}

// Relative paths (./sources/) so the GitHub Pages subpath deploy resolves them.
const TR_REPORT = './sources/arastirma-raporu-tr.md'
const EN_REPORT = './sources/research-report.md'
const SE = (pdfPage: number) => `./sources/speculative-everything.pdf#page=${pdfPage}`
const BEYOND = 'https://speculativeedu.eu/wp-content/uploads/2021/06/Beyond-Speculative-Design.pdf'
const THING = 'https://situationlab.org/project/the-thing-from-the-future/'
const CANON_T90 = 'https://global.canon/en/c-museum/product/film118.html'
const GROWTH = 'https://archive.artic.edu/hyperlinks/pohflepp-ginsberg/'

export const COURSE_META = {
  institution: 'Yıldız Teknik Üniversitesi (YTÜ)',
  course: 'ILT_3811 Tasarım Teorisi',
  term: '2026 Güz',
  week: '12. Hafta',
  author: 'Lila Aydın',
  studentNo: '2308A025',
  instructor: 'Arş. Gör. Dr. Fatih KILAVUZ',
  deckTitle: 'Nasıl bir dünya? — Spekülatif Tasarım',
} as const

export const JOURNEY_RECEIPT = {
  heading: ['Digiland', 'Yolculuk makbuzu'],
  fictionLabel: 'United Micro Kingdoms işinden esinlenen, bu derse özgü kurgudur.',
  entries: [
    ['Mesafe', '8,4 km'],
    ['Yol önceliği', 'Standart'],
    ['Mahremiyet', 'Faturaya eklendi'],
    ['Rota verileri', 'Varsayılan olarak paylaşılır'],
  ] as Array<[string, string]>,
  question: 'Yolculuk sizin. Koşullar da mı?',
}

export const SLIDES_META: SlideMeta[] = [
  {
    num: 1,
    id: 'world',
    title: 'Bunu sıradan kılan nasıl bir dünya?',
    subtitle: 'Tanıdık bir belge, alışılmadık bir toplumsal kuralı görünür kılabilir.',
    act: 'PROVOKASYON',
    durationMin: 2,
    cumulativeTime: '2:00',
    specimen: 'receipt',
    specimenCaption: 'Özgün kurgusal ulaşım fişi; Dunne ve Raby’nin özgün nesnesi veya gerçek bir tarife değildir.',
    interactionHint: 'Fişi döndürün; varsaydığı kural hakkında iki gözlem paylaşın.',
    prompt: 'Bu toplum neye “kolaylık” derdi? Kim reddedebilirdi?',
    presenterNote: 'Fişi yorumlamadan önce üzerindeki kurgu açıklamasını okuyun. Bu fiş ve metni eğitim amacıyla yazıldı; Dunne ve Raby’nin özgün nesnesi veya gerçek bir tarife değildir. Belgenin varsaydığı kural hakkında iki gözlem isteyin. Kimin zamanını, parasını, verisini ya da bedensel kapasitesini olağan kabul ettiğini sorun. Sözlü bir gözlem yeterlidir; kimse konuşmak istemezse iki gözlemi de sunucu örnekleyebilir. “Doğru” toplumu seçmek yerine soruyu açık tutun. Kitapta PDF sayfası, basılı sayfa + 11’dir.',
    sourceItems: [
      { label: 'Dunne & Raby’nin United Micro Kingdoms: A Design Fiction (2013) eserinden esinlenen özgün eğitim kurgusu; ' },
      { label: 'basılı s. 173–188', href: SE(184), textAfter: '.' },
    ],
  },
  {
    num: 2,
    id: 'definition',
    title: 'Tasarım bir soruyu somutlaştırabilir',
    subtitle: 'Eleştirel ve spekülatif tasarım',
    act: 'PROVOKASYON',
    durationMin: 1,
    cumulativeTime: '3:00',
    specimen: 'ab-prism',
    specimenCaption: 'A/B prizması: aynı nesne, iki tasarım görevi.',
    interactionHint: 'Prizmayı çevirin; her yüzde A ve B karşılaştırmasını okuyun.',
    lead: 'Dunne ve Raby’ye göre bir nesne, “sanki varmış gibi” bir dünyayı somutlaştırarak bugünün varsayımlarını tartışmaya açar.',
    blocks: [
      { heading: 'Tasarım görevi', text: 'A: bir sorunu çözmek. B: neyin sorun sayıldığını sormak.' },
      { heading: 'Nesne', text: 'A: kullanılacak bir ürün. B: tartışmayı başlatan bir araç.' },
      { heading: 'Kural', text: 'A: kural içinde çalışmak. B: kuralı tartışılabilir kılmak.' },
      { heading: 'Eleştirel tasarım (Critical Design)', text: 'Gündelik tasarımın normalleştirdiği değerleri sorgular.' },
      { heading: 'Spekülatif tasarım (Speculative Design)', text: 'Olası bir dünyayı nesneyle kurar ve sonuçlarını tartışmaya açar.' },
    ],
    prompt: 'B, ticari tasarımın yanında durur. A’nın yerine geçmez.',
    presenterNote: 'Dunne ve Raby ilk bölümü Stephen Duncombe’dan bir alıntıyla açar: “Dreams are powerful. They are repositories of our desire.” (Duncombe, 2007, s. 182; akt. Dunne & Raby, 2013, basılı s. 1 / PDF 12 ve bölüm 1 not 1, basılı s. 190 / PDF 201). Bu fişte kimin arzusu kural hâline gelmiş? Bu önermeyi sunumdaki bütün pratiklerin evrensel tanımı olarak değil, Dunne ve Raby’nin yaklaşımı olarak aktarın. Üç bölüm onların A/B karşılaştırmasını özetler; kural bölümü bize ait bir eğitim yorumudur. Eleştirel ve spekülatif tasarım arasındaki iki kısa ayrım cümlesi ders için yapılan birer özettir; müfredattan doğrudan alıntı değildir. B, A’nın yerine geçmek üzere tasarlanmadı. İşleyen hizmetler ve güncel sorunlara müdahale eden altyapılar da eleştirel gelecek çalışmaları yapabilir. “Kent içi ulaşım verimliliğini artırın” görevi, kimin verimliliğinin önemsendiğini soran bir soruya dönüştüğünde neyin değiştiğini sorun. Sessiz düşünmeyi de kabul edin.',
    sourceItems: [
      { label: 'Dunne & Raby, Speculative Everything (2013), ' },
      { label: 'basılı s. 2–6, 44', href: SE(13), textAfter: '. Karşılaştırmalar eğitim için kısaltılmıştır. Ders bağlamı: ILT_3811, 12. hafta.' },
    ],
  },
  {
    num: 3,
    id: 'histories',
    title: 'Birden çok tarih, komşu pratikler',
    subtitle: 'Tek bir köken anlatısı değil, seçici bir harita',
    act: 'PROVOKASYON',
    durationMin: 1,
    cumulativeTime: '4:00',
    specimen: 'lineages',
    specimenCaption: 'Kesişen damarlar; RCA’da son bulan bir ilerleme çizgisi değil.',
    interactionHint: 'Bir damarın üzerine gelin; komşu yönelimlerle kesiştiği yerleri izleyin.',
    blocks: [
      { heading: 'Beş damar', text: 'Radikal mimarlık ve kavramsal ürünler · Gelecek çalışmaları · Bilimkurgu ve sinemada prototipleme · Sorgulayıcı kamusal sanat · Kurumsal ve gündelik gelecek kurma' },
      { heading: 'Eleştirel tasarım', text: 'Gündelik teknoloji normlarını sorgular.' },
      { heading: 'Tasarım kurgusu', text: 'Kurgusal bir dünyayı nesnelerle okunur kılar.' },
      { heading: 'Deneyimsel gelecekler', text: 'Bir senaryoyla karşılaşma sahneler.' },
    ],
    presenterNote: 'Beş damarı eksiksiz bir kronoloji veya RCA’da son bulan bir ilerleme çizgisi gibi sunmayın. Biyolojik morfoloji tarafında Ernst Haeckel (1899–1904, radyolarya ve doğa levhaları) ile D’Arcy Wentworth Thompson’ın (1917, On Growth and Form) büyüme fiziği yasaları da organik biçim düşüncesini beslemiştir. Gündelik üretim, az kaynakla ve yerel bilgiyle geliştirilmiş pratikleri de içerir; kurumsal gelecek vizyonlarının gücü ve yayılımı farklıdır. Eleştirel tasarım, tasarım kurgusu ve deneyimsel gelecekler kesişir, ancak eş anlamlı değildir. Dunne ve Raby bazı tasarım kurgusu pratiklerini eleştirse de United Micro Kingdoms eserinin A Design Fiction alt başlığı korunur. Sonraki slaytlarda yer alan diğer düşünce gelenekleri bu tarihin yanında, kendi koşullarıyla durur.',
    sourceItems: [
      { label: 'Tek bir köken anlatısı değil, seçici bir harita. ' },
      { label: 'Beyond Speculative Design (2021), s. 24–84', href: BEYOND, textAfter: '; Dunne (1997), Bleecker (2009), Candy (2010): ' },
      { label: 'araştırma raporu', href: EN_REPORT, textAfter: '.' },
    ],
  },
  {
    num: 4,
    id: 'colani',
    title: 'Luigi Colani ve biyo-tasarımın spekülatif kökleri',
    subtitle: 'Biçim · Öneri · Döngü',
    act: 'BİYO-EKSEN',
    durationMin: 1,
    cumulativeTime: '5:00',
    specimen: 'colani-morph',
    specimenCaption: 'Ortogonal Kutu → Colani Biyodinamik Eğri → Canlı/Eleştirel Biyo-Spekülasyon. Özgün karşılaştırma şeması.',
    interactionHint: 'Kaydırıcıyla kutudan eğriye, eğriden ev içi döngüye geçin.',
    blocks: [
      { heading: 'Biçim', text: 'Dunne ve Raby, Colani’yi spekülatif endüstriyel tasarımın öncüleri arasında gösterir. Canon T90’ın kıvrımlı gövdesi bu yaklaşımı elde tutulur kılar.', meta: 'Canon T90 · 1986' },
      { heading: 'Öneri', text: 'Colani’nin Passenger Aircraft (1977) tasarımı, bir yolcu uçağının nasıl görünebileceğini yeniden sorar.', meta: 'Passenger Aircraft · 1977' },
      { heading: 'Döngü', text: 'Philips’in Microbial Home (2011) önerisinde bir ev işinin çıktısı diğerinin girdisidir. Bu düzenin bakımını kim üstlenir?', meta: 'Microbial Home · 2011' },
    ],
    presenterNote: 'Kronoloji ve kaynak sınırlarını net ayırın: Passenger Aircraft tasarımı 1977’ye, Canon T90 kamera ürünü 1986’ya, Philips Microbial Home önerisi ise 2011’e aittir. Dunne ve Raby (basılı s. 28–29) Colani’yi Syd Mead ile birlikte spekülatif endüstriyel tasarım öncüsü olarak anar ve Canon için yaptığı kamera çalışmalarından genel olarak söz eder; T90 ayrıntısı Canon Camera Museum ve Deutsches Kameramuseum arşivlerinden ayrı olarak belgelendirilmiştir. Ross Lovegrove da CAD tabanlı “Organik Özselcilik” ile bu kıvrımlı mirası sürdürse de hem Colani hem Lovegrove cansız endüstriyel malzemede kalır; oysa Formafantasma Botanica (2011) petrol-öncesi doğal polimerlere dönerek malzemenin kendisini sorgular. Kıvrımlı gövde canlı malzeme gerektirmez. Aynı biçimde, Microbial Home gibi bir ev ekosistemi önerisi ne teknik performans kanıtlar ne de Colani’den Philips’e doğrudan bir etki zinciri kurar.',
    sourceItems: [
      { label: 'Dunne & Raby, ' },
      { label: 'basılı s. 28', href: SE(39), textAfter: '–' },
      { label: '29 (PDF 39–40)', href: SE(40), textAfter: ' · ' },
      { label: 'Canon Camera Museum, T90', href: CANON_T90, textAfter: ' · ' },
      { label: 'Deutsches Kameramuseum, Canon T-90', href: 'https://kameramuseum.de/objekte/canon-t-90/', textAfter: ' · Şema ve bakım sorusu ders yorumudur.' },
    ],
  },
  {
    num: 5,
    id: 'bio-gradient',
    title: 'Anlamsal gradyan: Spekülatif tasarım neden biyo-tasarıma yönelir?',
    subtitle: 'Kutu → Eğri → Döngü → Büyüme → Yetki · özgün ders sentezi',
    act: 'BİYO-EKSEN',
    durationMin: 1,
    cumulativeTime: '6:00',
    specimen: 'bio-gradient',
    specimenCaption: 'Beş duraklı ders okuması; tarihsel kaçınılmazlık, puan veya ölçülmüş biyolojik ölçek değildir.',
    interactionHint: 'Durakları sırayla seçin; 2. ve 3. durak arasındaki sıçramaya odaklanın.',
    presenterNote: '2. durak (Canon T90: kavrayan el) ile 3. durak (Microbial Home: bir döngüyü ayakta tutan hane) arasındaki sıçramayı vurgulayın. Bu beş duraklı düzen, seçilmiş örnekler arasından kurduğumuz bir ders okumasıdır; tarihsel kaçınılmazlık, puan veya ölçülmüş biyolojik ölçek iddia etmez. Krippendorff (1984/2006) kullanım içi anlamlandırmaya; Myers (2012/2018) canlı sistemlere; Elvin Karana vd. (2020, Living Artefacts) kullanım boyunca canlı kalan nesnelerde karşılıklı bakıma (mutualistic care) bağlam sunar. Ayrıca Carole Collet (Biolace), Natsai Audrey Chieza (Faber Futures), Orkan Telhan (İstanbul Tasarım Bienali 2016/2020) ve Andrew Adamatzky (mantar elektroniği, 2022–2025) bu spekülatif biyo-tasarım eksenini genişletir. Ancak bu beş durağın kendisi bu yazarlarca tanımlanmış bir kuram değildir. Dileyen katılımcılar için tüm durakların bir arada durduğu tablo görünümü her zaman açıktır.',
    sourceItems: [
      { label: 'Dunne & Raby, s. 28–29', href: SE(39), textAfter: ' · ' },
      { label: 'Ginsberg ve Pohflepp, Growth Assembly', href: GROWTH, textAfter: ' · ' },
      { label: 'Krippendorff, The Semantic Turn', href: 'https://doi.org/10.4324/9780203299951', textAfter: ' · ' },
      { label: 'Myers, Biodesign', href: 'https://www.biology-design.com/', textAfter: '.' },
    ],
  },
  {
    num: 6,
    id: 'worlds',
    title: 'Dört siyasal fabl',
    subtitle: 'United Micro Kingdoms: A Design Fiction (2013)',
    act: 'BİYO-EKSEN',
    durationMin: 3,
    cumulativeTime: '9:00',
    specimen: 'umk-digicar',
    specimenCaption: 'Dünya değiştikçe araç değişir: Digicars · Biocars · Very Large Bikes · 3 km’lik toryumla çalışan tren.',
    interactionHint: 'Dört dünya arasında geçiş yapın; kural, gerilim ve dışarıda kalanları karşılaştırın.',
    presenterNote: 'Bunlar geleceği öngören toplumsal simülasyonlar değil, tasarlanmış siyasal fabllardır. Karşıt iki dünyayı gösterin; ardından dört dünyanın kurallarını, ulaşımını, gerilimlerini ve dışarıda bıraktıklarını karşılaştırma tablosuyla birlikte görünür tutun. Doğru eşleştirmeler: Digitarians, P5 fiyatlandırmalı Digicars kullanır; Bioliberals, yavaş, organik olarak yetiştirilen/biyoyakıtlı Biocars kullanır; Anarcho-Evolutionists, Very Large Bikes kullanır; Communo-Nuclearists, büyümeme ve nüfus sınırlarıyla 3 km uzunluğundaki toryum-nükleer Train kullanır. Treni asla Bioliberals’a atamayın. Hangi yönetim kuralının her aracı sıradan kıldığını ve fablın neyi dışarıda bıraktığını sorun. Seçilecek bir “en iyi dünya” yoktur. Etkileşimsiz sunumda bütün tabloyu okuyun; yalnızca adlara ve araçlara indirgemeyin.',
    sourceItems: [
      { label: 'Dunne & Raby, United Micro Kingdoms: A Design Fiction (2013). ' },
      { label: 'Design Museum arşivi', href: 'https://designmuseum.org/exhibitions/2013/united-micro-kingdoms-umk', textAfter: '; ' },
      { label: 'Speculative Everything, basılı s. 173–188', href: SE(184), textAfter: '. Yeni fiş metinleri ve sorular eğitim yorumlarıdır.' },
    ],
  },
  {
    num: 7,
    id: 'futures',
    title: 'Beklenti ve tercih ayrı sorulardır',
    subtitle: 'PPPP · Backcasting · Algısal köprü',
    act: 'BİYO-EKSEN',
    durationMin: 1,
    cumulativeTime: '10:00',
    specimen: 'futures-cone',
    specimenCaption: 'Bir tercih farklı beklentilerle kesişebilir. Backcasting, seçilen gelecekten bugünün adımlarına döner. Algısal köprü, tanıdık fişten kurgusal kurala geçişi sağlar.',
    interactionHint: 'Koniyi döndürün; Tercih edilen elipsinin hangi sınırları kestiğine bakın.',
    blocks: [
      { heading: 'Muhtemel (Probable)', text: 'Mevcut koşullarda gerçekleşmesi beklenen.', meta: 'Beklenti' },
      { heading: 'Makul (Plausible)', text: 'İnandırıcı bir değişim açıklamasıyla gerekçelendirilebilen.', meta: 'Beklenti' },
      { heading: 'Mümkün (Possible)', text: 'Mevcut bilimsel bilgiyle gerçekleşmesi mümkün olan.', meta: 'Beklenti' },
      { heading: 'Tercih edilen (Preferable)', text: 'Kimin için, kim tarafından arzu edilir bulunan? Tercihler muhtemel, makul veya mümkün geleceklerle kesişebilir.', meta: 'Değer' },
    ],
    prompt: 'Bunlar nitel bakış açılarıdır; yüzdeler veya birbirini dışlayan dört yanıt değildir.',
    presenterNote: 'Dört terimi sayısal sınırlar çizmeden tanımlayın. Muhtemel, makul ve mümkün beklentiyle ilgilidir; tercih edilen ise normatif bir değer yargısıdır ve her biriyle kesişebilir. Alttaki şema üç ayrı kaynağı bir ders şemasında yan yana getirir: gelecek konisi Candy/Dunne & Raby uyarlamasıdır; geriye doğru düşünme (backcasting) Phil Balagtas’ın tasarım çerçevesindeki anlatımını referans alır; algısal köprü (perceptual bridge) ise James Auger’a (2013) aittir. Backcasting, algısal köprü, fantezi, Projected veya Preposterous kavramlarını PPPP’nin yeni birer koni kategorisi olarak sunmayın.',
    sourceItems: [
      { label: 'Dunne & Raby’nin PPPP’si, Stuart Candy’den uyarlanır ve Joseph Voros’a atıf yapar: ' },
      { label: '2013, basılı s. 3–6; s. 190, not 3', href: SE(14), textAfter: '. “Projected” ve “Preposterous”, Voros’un genişletilmiş terimleridir; burada ek PPPP kategorileri değildir. ' },
      { label: 'Auger (2013)', href: 'https://doi.org/10.1080/14626268.2013.767276', textAfter: ' · ' },
      { label: 'Balagtas, Making Futures Work', href: 'https://www.oreilly.com/library/view/making-futures-work/9781098148898/' },
    ],
  },
  {
    num: 8,
    id: 'standpoints',
    title: 'Aynı önerme, farklı konumlar',
    subtitle: 'Karayolunda her yolculuğun bir bedeli vardır',
    act: 'BİYO-EKSEN',
    durationMin: 2,
    cumulativeTime: '12:00',
    specimen: 'standpoints',
    specimenCaption: 'İki konum, tek önerme; amaç uzlaşma değil, gerekçelendirilebilir görüş ayrılığı.',
    interactionHint: 'Her konum için bir beklenti merceği seçin; tercihi ayrıca işaretleyin.',
    presenterNote: 'Karayolunda her yolculuğun bir bedeli vardır önermesini sabit tutarak bir ulaşım yatırımcısını gece vardiyasında çalışanların derneğiyle karşılaştırın. İki konumu da üçüncü kişi üzerinden okuyun; katılımcılara kimlik canlandırması yaptırmayın. Bir beklenti seçimini gösterin ve tercihi ayrıca tartışın. Fiyatlandırmanın, sefer saatleri üzerindeki denetimin ve yolculuğu erteleme imkânının iki konumu nasıl etkilediğini sorun. Amaç uzlaşma veya doğru bir olasılık değil, gerekçelendirilebilir bir görüş ayrılığıdır. Katılım olmazsa iki yapısal okumayı siz okuyun ve bütün alanları isteğe bağlı bırakın. Sabit ya da basılı sunumda bileşenin iki okumayı birlikte gösteren karşılığını kullanın.',
    sourceItems: [
      { label: 'Özgün analitik karşılaştırma. PPPP: Dunne & Raby, ' },
      { label: '2013, basılı s. 3–6', href: SE(14), textAfter: '. Konumlar açıklayıcı örneklerdir; görüşme bulguları ya da bütün yatırımcılar ve çalışanlar hakkında genellemeler değildir.' },
    ],
  },
  {
    num: 9,
    id: 'artifact',
    title: 'Önce nesneyi, sonra dünyayı okuyun',
    subtitle: 'Superflux, Mitigation of Shock (Londra, 2017–2019)',
    act: 'BİYO-EKSEN',
    durationMin: 2,
    cumulativeTime: '14:00',
    specimen: 'hydro-pod',
    specimenCaption: 'Özgün şema; yerleştirmenin planı değildir.',
    interactionHint: 'Üç aşamada ilerleyin: nesne ayrıntısı, bağlam, iki okuma.',
    presenterNote: 'Yazmayı zorunlu kılmadan isteğe bağlı bir ilk varsayım alın. Üç aşamada ilerleyin: nesne ayrıntısı, bağlam/ortam ve birbiriyle yarışan iki okuma. Superflux, kurgusal bir 2050 dairesi içinde işleyen gıda yetiştirme sistemleri belgelemiştir; bir sistemin çalışması o geleceği doğrulamaz. Belgelenmiş yaratıcı uyum yaklaşımı ile sistemik sorumluluğun haneye aktarılmasına ilişkin eğitim amaçlı karşı okumamızı ayırın. Doğru yorumu açığa çıkarmak yerine her iki okumayı da görünür tutun. Sunucu bir varsayım örnekleyebilir ya da bu adımı atlayabilir. Bir sonraki slayta (10) geçmeden önce içerik notunu kısaca duyurun; dileyen katılımcılarla doğrudan 11. slayta geçilebileceğini belirtin. Etkileşimsiz sunumda numaralı metin sırasını kullanın.',
    sourceItems: [
      { label: 'Superflux’ın Mitigation of Shock (Londra, 2017–2019) eserinden esinlenen özgün şema. ' },
      { label: 'Proje belgeleri', href: 'https://superflux.in/index.php/work/mitigation-of-shock/', textAfter: ' ve ' },
      { label: 'işleyen gıda yetiştirme sistemleri', href: 'https://www.instructables.com/Mitigation-of-Shock/', textAfter: '. Şema, yerleştirmenin planı değildir.' },
    ],
  },
  {
    num: 10,
    id: 'contested',
    title: 'Kimin bugünü, kimin gelecek şoku?',
    subtitle: 'İçerik notu: gıda tayınlaması, emek hiyerarşisi ve eşitsizlik',
    act: 'ELEŞTİRİ',
    durationMin: 2,
    cumulativeTime: '16:00',
    specimen: 'contested-split',
    specimenCaption: 'Önerme ve itiraz aynı görünümde; eleştiri gizli bir doğru yanıt değildir.',
    interactionHint: 'Önce içerik notunu okuyun; tam örnek, kısa özet veya geçme eşit derecede geçerlidir.',
    presenterNote: 'Tam örneğe geçmeden önce gıda güvencesizliği ve karneyle dağıtıma ilişkin içerik bilgisini okuyun. Özet ve atlama eşit derecede geçerli yollardır; hiç kimse seçimini açıklamak zorunda değildir. Projeyi Prado ve Oliveira’nın eleştirisiyle aynı görünümde tutun. Devlet eliyle karne dağıtımı önermesini Burton ve Nitta’ya, “felaket turizmi” eleştirisini Prado ve Oliveira’ya atfedin; sunucunun kaynağı belirsiz hükmü gibi aktarmayın. Kimin yaşanmış bugününün başkasının distopik geleceğine dönüştüğünü sorun. Şoku dikkat ödülü olarak kullanmayın; eleştiriyi gizli bir doğru yanıta çevirmeyin. Örnek atlanırsa yalnızca bir provokasyonun sorguladığı hiyerarşiyi yeniden üretebileceğini söyleyin ve devam edin.',
    sourceItems: [
      { label: 'Michael Burton & Michiko Nitta, Republic of Salivation (2010–2011): ' },
      { label: 'proje söyleşisi', href: 'https://we-make-money-not-art.com/after_agri/', textAfter: '. Luiza Prado & Pedro Oliveira, ' },
      { label: 'Futuristic Gizmos, Conservative Ideals (2015)', href: 'https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/', textAfter: '.' },
    ],
  },
  {
    num: 11,
    id: 'relations',
    title: 'İlişkiyi kim tanımlıyor?',
    subtitle: 'İki ayrı düşünce geleneği',
    act: 'ELEŞTİRİ',
    durationMin: 1,
    cumulativeTime: '17:00',
    specimen: 'relational-weave',
    specimenCaption: 'Ayrı iplikler, ayrı gelenekler; birbirinin sonraki aşaması değil.',
    interactionHint: 'Her ipliği ayrı seçin; adını ve geleneğini birlikte okuyun.',
    blocks: [
      { heading: 'Indigenous Protocol and AI', meta: 'Jason Edward Lewis ve katkı sunanlar, 2020 · Yerli halkların protokolleri ve ilişkisel hesaplama', text: 'Akrabalık, toprak, yetki ve veri yönetişimi, yapay zekâyla ilişkinin ne olabileceğini değiştirir. Topluluğa özgü protokoller ticari kontrol listeleri değildir.' },
      { heading: 'Remote Access', meta: 'Critical Design Lab ve işbirlikçileri · Engelli öncülüğünde crip teknobilim', text: 'Erişim ortak emektir: koordinasyon, betimleme, bakım ve kabul edilen sınırlar. Altyapıyı inceleyin. Engelliliği simüle etmeyin.' },
    ],
    presenterNote: 'Her pratiğin adını ve düşünce geleneğini ayrı belirtin. Indigenous Protocol and AI belgesinin editörü Jason Edward Lewis’tir; çok sayıda katkı sunanı vardır. Belirli bir ilkeyi anlatırken ilgili kişinin ve topluluğun bağlamını koruyun. Evrensel bir yanlılık giderme listesi çıkarmak yerine ilişkileri tanımlama yetkisinin kimde olduğunu sorun. Remote Access, engelli öncülüğünde crip teknobilim içindedir: erişim pratikleri ortaklaşa tasarlanır ve sınırları kabul edilir. Süregelen emeği kimin verdiğini ve kimlerin hâlâ katılamadığını sorun. Engellilik canlandırması yapmayın; kimsenin engel durumunu açıklamasını istemeyin. Bu kısa karşılaştırma, toplulukların egemenliğine dayalı protokolleri serbestçe uyarlama yetkisi vermez.',
    sourceItems: [
      { label: 'IP//AI görüş belgesi', href: 'https://www.indigenous-ai.net/position-paper/', textAfter: '; ' },
      { label: 'Remote Access', href: 'https://www.criticaldesignlab.com/project/remote-access-party', textAfter: ' ve ' },
      { label: 'erişim açıklaması', href: 'https://www.criticaldesignlab.com/project/remote-access-archive/access-statement', textAfter: '. Bunlar Birleşik Krallık spekülatif tasarımının sonraki aşamaları değil, ayrı düşünce gelenekleridir.' },
    ],
  },
  {
    num: 12,
    id: 'time-refusal',
    title: 'Zamanı kim belirler? Kim reddedebilir?',
    subtitle: 'Siyah kronopolitika · Siyah trans karşı arşivcilik',
    act: 'ELEŞTİRİ',
    durationMin: 1,
    cumulativeTime: '18:00',
    specimen: 'time-rings',
    specimenCaption: 'Zaman standartları siyasal altyapıdır; bir gelecek konisindeki başka bir konum değildir.',
    interactionHint: 'Halkaları döndürün; hangi zamanın varsayılan olduğunu sorun.',
    blocks: [
      { heading: 'Time Zone Protocols', meta: 'Black Quantum Futurism: Rasheedah Phillips ve Camae Ayewa · Siyah kronopolitika', text: 'Zaman standartları siyasal altyapıdır. Kimin zamanı varsayılan olur?' },
      { heading: 'Black Trans Archive', meta: 'Danielle Brathwaite-Shirley · Siyah trans karşı arşivcilik', text: 'Rıza ve ret, karşılaşmayı biçimlendirir. Kim, kime erişim borçludur?' },
    ],
    presenterNote: 'Time Zone Protocols, standart zamanın tarafsızlığını ve zamansal otoritenin sömürgeci tarihini sorgular. Bir gelecek konisindeki başka bir konum değildir. Black Quantum Futurism’in doğrusal olmayan diasporik pratiğinin kendine özgü yönelimleri vardır. Brathwaite-Shirley’nin Siyah trans karşı arşivi, reddetmeyi bir etkileşim tasarımı ilkesi olarak kurar; herkese açık genel bir arşiv değildir. Erişim kapısını sınıfça ziyaret etmeyin, yeniden kurmayın veya aşmayın; katılımcılardan kimliklerini açıklamalarını istemeyin. İki resmî kaynağı da isteğe bağlı dış bağlantı olarak bırakın. Bu işler tek bir aktarılabilir kapsayıcı tasarım yönteminin örneklerine indirgenmeden ayrı düşünce geleneklerinde durur.',
    sourceItems: [
      { label: 'Time Zone Protocols', href: 'https://timezoneprotocols.space/about/', textAfter: '; ' },
      { label: 'WE ARE HERE BECAUSE OF THOSE THAT ARE NOT / Black Trans Archive', href: 'https://blacktransarchive.com/', textAfter: '. Sanatçının rıza çerçevesini koruyun; sunum arşivin erişim kapısını yeniden kurmaz.' },
    ],
  },
  {
    num: 13,
    id: 'maintenance',
    title: 'Bakımın bedelini kim ödüyor?',
    subtitle: 'Dört sorgudan ikisini seçin',
    act: 'ELEŞTİRİ',
    durationMin: 2,
    cumulativeTime: '20:00',
    specimen: 'maintenance-loop',
    specimenCaption: 'Sonuçlar hesaplanmış çıktılar değil, araştırılacak varsayımlardır.',
    interactionHint: 'İki sorgu seçin: kural → yer değiştiren yük → etkilenen topluluk zincirini kurun.',
    presenterNote: '9. slayttaki gıda yetiştiren daireye dönün. Dört sorgudan herhangi ikisini seçmelerini isteyin: bakım, dışlanma, alternatif yol ve görünmezleşen mücadele. Somut bir zincir kurun: değişen kural veya düzenleme, yer değiştiren iş/yük, etkilenen topluluk. Örneğin evde gıda üretimi günlük onarım süresi gerektirebilir ve ücretsiz emeği programını en az kontrol edebilenlere kaydırabilir. Bunu öngörülmüş etki değil, araştırılacak varsayım olarak sunun. Katılım olmazsa iki sorguyu sunucu gösterebilir. Puan vermeyin ve kazanan bir tasarımı optimize etmeyin. Ward hesap verebilirlik sorgusunu; Glenn ikinci dereceden sonuçları düşünmeyi destekler, nedensel kesinlik sağlamaz.',
    sourceItems: [
      { label: 'Matt Ward, ' },
      { label: 'Beyond Speculative Design (2021), s. 172–198', href: BEYOND, textAfter: ' ve Jerome C. Glenn, ' },
      { label: 'Futures Research Methodology / Futures Wheel', href: 'https://millennium-project.org/publications-2/futures-research-methodology-version-3-0/', textAfter: ' temelinde eğitim sentezi. Sonuçlar hesaplanmış çıktılar değil, araştırılacak varsayımlardır.' },
    ],
  },
  {
    num: 14,
    id: 'worked-card',
    title: 'Tam bir Stüdyo Gerilim Kartı',
    subtitle: 'Eğitim kurgusudur; gerçek bir politika veya öneri değildir.',
    act: 'STÜDYO',
    durationMin: 1,
    cumulativeTime: '21:00',
    specimen: 'tension-cube',
    specimenCaption: 'Dört yüz, dört alan: kural · topluluk · nesne · açık soru.',
    interactionHint: 'Küpün yüzlerini sırayla okuyun; dört alanın birbirine nasıl bağlandığına bakın.',
    presenterNote: 'Katılımcılardan kart hazırlamalarını istemeden önce dört alanı da doldurulmuş bu örneği okuyun. Buradaki bütün ortamlar, kurumlar ve nesneler eğitim amacıyla kurgulandı. Küçük kurumsal değişikliği, evrensel olmayan belirli topluluğu, açık dışlanma ve bakım yükünü, sıradan belgeyi ve gerçekten yanıtsız soruyu işaret edin. Katılım ücretinin ödenmesi bakım programlarını veya kimlik temelli dışlanmayı ortadan kaldırmaz. Bu, önerilen bir yönetişim çözümü değil, işlenmiş bir gerilim örneğidir. Öğrenciler örneği değiştirebilir, başka bir önerme seçebilir ya da kartlarını boş bırakabilir. Örnek gösterilirken hiçbir öğrencinin taslağının üzerine yazılmamalıdır.',
    sourceItems: [
      { label: 'Özgün eğitim kurgusu; ayrıntılar: ' },
      { label: 'Türkçe rapor', href: TR_REPORT, textAfter: '.' },
    ],
  },
  {
    num: 15,
    id: 'studio',
    title: 'Çözülmemiş bir soruyla ayrılın',
    subtitle: 'Dört alanın tamamı isteğe bağlıdır',
    act: 'STÜDYO',
    durationMin: 3,
    cumulativeTime: '24:00',
    specimen: 'tension-cube',
    specimenCaption: 'Kart, açık bir kopyalama, indirme veya yazdırma işlemine kadar yerel bellekte kalır.',
    interactionHint: 'İstediğiniz alanı doldurun ya da boş bırakın; kişisel veya hassas bilgi yazmayın.',
    presenterNote: 'Dört alanın tamamı isteğe bağlıdır: yer ve zamana bağlı küçük bir kural değişikliği; dışlanmaları ve bakım yüküyle belirli bir topluluk; gündelik bir nesne; açık bir stüdyo sorusu. Katılımcılar işlenmiş örneği değiştirebilir, kâğıda yazabilir, yazmadan tartışabilir, gösterimi izleyebilir veya her alanı boş bırakabilir. Puan, ideolojik yargı ya da zorunlu kimlik bilgisi kullanmayın. Kart, açık bir kopyalama, indirme veya yazdırma işlemine kadar yerel bellekte kalır; ortak ekranı bütün sınıf gördüğü için kişisel veya hassas bilgi istemeyin. Dışa aktarmayı yalnızca kurgu örnekle gösterin. Bu sentezi kaynaklardaki yöntemlerin resmî veya geçerliği sınanmış sürümü olarak sunmayın. Ayrı bağlantısı verilen Situation Lab oyunu ayrı bir yöntemdir; özgün soru kartları burada çoğaltılmaz.',
    sourceItems: [
      { label: 'Özgün eğitim sentezi: ' },
      { label: 'Bendor & Lupetti, küçük yeniden yazım', href: 'https://link.springer.com/article/10.1007/s10798-024-09908-3', textAfter: '; ' },
      { label: 'Miller, Transforming the Future (2018)', href: 'https://unesdoc.unesco.org/ark:/48223/pf0000264644', textAfter: '; ' },
      { label: 'Ward (2021)', href: BEYOND, textAfter: '; ' },
      { label: 'Candy & Watson, The Thing From The Future', href: THING, textAfter: '. Geçerliği sınanmış bir değerlendirme aracı değildir.' },
    ],
  },
  {
    num: 16,
    id: 'close',
    title: 'Bugüne dönelim',
    subtitle: 'Bugünün hangi kuralı artık daha az kaçınılmaz görünüyor?',
    act: 'STÜDYO',
    durationMin: 1,
    cumulativeTime: '25:00',
    specimen: 'receipt',
    specimenCaption: 'Açılıştaki kurgusal fişe dönüş.',
    interactionHint: 'Bir varsayım, bir topluluk ve bir soru; sessiz yanıtlar da geçerlidir.',
    blocks: [
      { heading: 'Bir varsayım', text: 'İlk tasarım görevi neyi sorgulamadan kabul etti?' },
      { heading: 'Bir topluluk', text: 'Kimin zamanı, emeği veya yetkisi dikkate alınmalı?' },
      { heading: 'Bir soru', text: 'Sonraki stüdyo araştırmanız neyi açık tutmalı?' },
    ],
    presenterNote: 'Ana akışı burada bitirin. Özgün kurgusal ulaşım fişini ve verimlilik görevini hatırlatın. Bir varsayım, etkilenen bir topluluk ve çözülmemiş bir soru isteyin; sessiz yanıtları da kabul edin. Amaç öngörü ustalığı veya daha iyi bir geleceğin kanıtı değil, konumlanmış nesne okuması ve kullanılabilir bir stüdyo sorusudur. Kanıt sınırını incelenen kaynaklarla sınırlı tutun: belirli bağlamlarda müzakere desteklenir, ancak sergilerin tek başına uzun vadeli yapısal değişim yarattığı bu kaynaklarda gösterilmemiştir. Hiçbir yerde böyle bir kanıt olamayacağını iddia etmeyin. 17. ve 18. slaytlar 25 dakikalık ana akışın dışında, isteğe bağlı başvuru sayfalarıdır. Daha uzun üretim çalışmasını takip oturumuna bırakın.',
    sourceItems: [
      { label: 'İncelenen çalışmalar sınırlı bağlamlarda düşünme ve müzakereyi destekler; sergilerin tek başına politika veya piyasaları değiştirdiğini kanıtlamaz. ' },
      { label: 'Elsden vd. (2017)', href: 'https://doi.org/10.1145/3025453.3025503', textAfter: '; ' },
      { label: 'Harrington & Dillahunt (2021)', href: 'https://doi.org/10.1145/3411764.3445723', textAfter: '. Bu sunumun öğrenmeye etkisi ölçülmedi.' },
    ],
  },
  {
    num: 17,
    id: 'case-library',
    title: 'On iki örnek, farklı düşünce gelenekleri',
    subtitle: 'İsteğe bağlı başvuru',
    act: 'STÜDYO',
    durationMin: 0,
    cumulativeTime: 'Ek · isteğe bağlı (1–3 dk)',
    specimen: 'archive-grid',
    specimenCaption: 'Okuma dizini; on iki projeyi birden açıklama girişimi değil.',
    interactionHint: 'Bir hücre seçin; künyeyi ve düşünce geleneğini okuyun. Dış medya açılması gerekmez.',
    presenterNote: 'İsteğe bağlı ek; ana sürenin dışındadır. Yalnızca yararlıysa 1–3 dakika ekleyin. Bu sayfayı on iki projeyi birden açıklama girişimi değil, okuma dizini olarak kullanın. Raporun seçilmiş on iki örneğini ve ayrı düşünce geleneklerini korur. Ayrıntılı kredi verirken Growth Assembly için Alexandra Daisy Ginsberg ve Sascha Pohflepp’in yanı sıra illüstratör Sion Ap Tomos’u (2009); Superflux için Anab Jain ve Jon Ardern’i; Black Quantum Futurism için Rasheedah Phillips ve Camae Ayewa’yı adlandırın. IP//AI belgesini tek yazara indirmeyin; editör Jason Edward Lewis’i katkı sunanlarla birlikte belirtin. Black Trans Archive eserinin tam adı WE ARE HERE BECAUSE OF THOSE THAT ARE NOT’tır. Dış kaynakları açmadan önce içerik bilgisi verin: Tiger Penis Project anatomik heykeller; Ecologies of Care üreme emeği, fetüs ve domuz rahmi imgeleri içerir. Dış medya açılması gerekmez. The Thing From The Future, ilgili bir sınıf yöntemidir; on üçüncü arşiv eseri veya erişim kapısını yeniden kurma gerekçesi değildir. v1.0 kartları CC BY-NC-SA 2.0 koşullarını taşır; bu sunum o kartları çoğaltmaz.',
    sourceItems: [
      { label: 'İsteğe bağlı başvuru. Dış kaynaklarda Tiger Penis Project anatomi; Ecologies of Care üreme ve fetüs imgeleri içerir. İlgili yöntem: Candy & Watson’ın ' },
      { label: 'The Thing From The Future', href: THING, textAfter: ' oyunu, arşivden ayrı bir deneyimsel gelecek çalışmasıdır. Kaynaklar: ' },
      { label: 'Türkçe rapor', href: TR_REPORT, textAfter: ' · ' },
      { label: 'Growth Assembly', href: GROWTH, textAfter: '.' },
    ],
  },
  {
    num: 18,
    id: 'sources',
    title: 'Kaynaklara dönün, okumayı sürdürün',
    subtitle: 'Kısa okuma rotası; tam kaynakça raporlardadır',
    act: 'STÜDYO',
    durationMin: 0,
    cumulativeTime: 'Ek · isteğe bağlı (1–2 dk)',
    specimen: 'lineages',
    specimenCaption: 'Okuma rotaları; her iddianın bağlantısı kendi slaytında durur.',
    interactionHint: 'Bir rota seçin; yerel kaynaklar dış site açmadan kullanılabilir.',
    presenterNote: 'İsteğe bağlı ek; ana sürenin dışındadır. 1–2 dakika ayırın veya ders sonrası erişime açık bırakın. İlgili iddiaların bağlantıları kendi slaytlarında bulunur; bu sayfa tam kaynakça değil, kısa bir okuma rotasıdır. Yerel araştırma raporları kaynak doğrulaması, belirsizlik ve hak notlarını içerir. Sağlanan Speculative Everything PDF’inde basılı sayfaya 11 eklenir. Fiş, şemalar, konum okumaları ve doldurulmuş kart özgün eğitim malzemeleridir; proje belgelerinin kopyaları değildir. Bu sunum dış kaynaklardaki görsel, ses veya videoları kopyalama izni vermez. Herkese açık erişim ile açık lisans farklıdır; eserin rıza sınırlarını koruyun. Dış bağlantılar ve eğitim uygulaması daha sonra gerçek kullanımda doğrulanmalı, sınıf provası yapılmalıdır. Ana slaytlar ve yerel kaynaklar hiçbir dış site açılmadan kullanılabilmelidir.',
    sourceItems: [
      { label: 'Tam kaynakça ve belirsizlikler: ' },
      { label: 'Türkçe rapor', href: TR_REPORT, textAfter: ' ve ' },
      { label: 'English report', href: EN_REPORT, textAfter: '. Kurgu belgeleri ve şemalar özgün eğitim yorumlarıdır. Üçüncü taraf görsel hakları alınmamıştır; çevrimiçi erişim yeniden yayımlama izni değildir. Dış eserlerin hakları ve erişim koşulları korunur.' },
    ],
  },
]

export interface BioGradientStage {
  id: 'kutu' | 'egri' | 'dongu' | 'buyume' | 'yetki'
  label: string
  example: string
  reading: string
  question: string
}

export const BIO_GRADIENT_STAGES: BioGradientStage[] = [
  { id: 'kutu', label: 'Kutu', example: 'Ortogonal kutu', reading: 'Düz yüzeyler nesneyi bir muhafaza olarak okumayı kolaylaştırır.', question: 'Bu kabın içinde ne bekleriz?' },
  { id: 'egri', label: 'Eğri', example: 'Canon T90', reading: 'Kıvrımlı gövde, elin nesneye nasıl yerleşeceğini düşündürür.', question: 'Bu biçim hangi eli varsayar?' },
  { id: 'dongu', label: 'Döngü', example: 'Microbial Home', reading: 'Ev işleri birbirine bağlanınca atık başka bir işin girdisi olur.', question: 'Döngüyü kim sürdürür?' },
  { id: 'buyume', label: 'Büyüme', example: 'Growth Assembly', reading: 'Bu kurguda parçaların yetişmesi, üretim ile tarımın anlamını değiştirir.', question: 'Üretim nerede başlar?' },
  { id: 'yetki', label: 'Yetki', example: 'Growth Assembly üzerine soru', reading: 'Yetiştirilen parçalar, üretim üzerindeki söz hakkını tartışmaya açar.', question: 'Kim karar verir, kim reddedebilir?' },
]

export const BIO_GRADIENT_DISCLAIMER = 'Özgün ders sentezi: Krippendorff, Myers, Dunne & Raby ve Ginsberg & Pohflepp’ten beslenir; bu yazarların yayımlanmış bir terimi değildir.'

export interface UmkWorld {
  name: string
  vehicle: string
  specimen: SpecimenKind
  rule: string
  tension: string
  question: string
  document: string
  entries: Array<[string, string]>
}

export const UMK_WORLDS: UmkWorld[] = [
  { name: 'Digitarians', vehicle: 'Digicars', specimen: 'umk-digicar', rule: 'Bireysel seçim ve piyasa işlemleri hareketliliği düzenler.', tension: 'Kolektif haklar satın alma gücüne bağlı hâle gelir.', question: 'Kim ödeme yapmadan veya veri paylaşmadan yolculuk edebilir?', document: 'Yolculuk dökümü', entries: [['Erişim', 'Yolculuk başına ödeme'], ['Veri koşulları', 'Bireysel sözleşmeyle belirlenir'], ['Öncelik', 'Satın alınan bir hizmet']] },
  { name: 'Bioliberals', vehicle: 'Biocars', specimen: 'umk-biocar', rule: 'Biyolojik deneyler ve kendi kendine yeterlilik yolculuğu şekillendirir.', tension: 'Canlı ulaşım araçları sürekli maddi kaynak ve bakım gerektirir.', question: 'Bu sistemlerin bakımını kim yapar, erişimi kim denetler?', document: 'Biocar bakım kaydı', entries: [['Araç', 'Tankta yetiştirilmiş Biocar'], ['Yolculuk', 'Yavaş ve kaynaklara bağımlı'], ['Hizmet', 'Sürekli biyolojik bakım']] },
  { name: 'Anarcho-Evolutionists', vehicle: 'Very Large Bikes', specimen: 'umk-bike', rule: 'Bedensel ve ekolojik uyum, ulaşımı yeniden biçimlendirir.', tension: 'Kendi kendine yeterlilik normu yeni erişim engelleri yaratabilir.', question: 'Farklı bedenlere ve destek ihtiyaçlarına sahip insanlar nasıl katılabilir?', document: 'Yolculuk hazırlığı', entries: [['Araç', 'Very Large Bike'], ['Hazırlık', 'Uyum ve bakım'], ['Destek', 'Araştırılacak bir soru']] },
  { name: 'Communo-Nuclearists', vehicle: '3 km’lik toryumla çalışan tren', specimen: 'umk-train', rule: 'Ortak nükleer altyapı, sıfır büyümeyi benimseyen bir toplumu destekler.', tension: 'Ortak sistem, bireysel ayrılma ve seçim imkânlarını sınırlar.', question: 'Uzun vadeli sorumlulukları kim yönetir?', document: 'Ortak yolculuk bildirimi', entries: [['Araç', '3 km’lik nükleer tren'], ['Altyapı', 'Kolektif olarak paylaşılır'], ['Büyüme', 'Bilinçli olarak sınırlandırılır']] },
]

export const AUDIT_QUESTIONS = [
  { title: 'Temizliği ve onarımı kim yapar?', first: 'Gündelik bakım; zaman, beceri ve yedek parça gerektirir.', second: 'Bu emeğin karşılığı ödenmezse kimin imkânları daralır?' },
  { title: 'Kim dışarıda kalır?', first: 'Yetiştirme ekipmanı için alan, su ve güvenceli barınma gerekir.', second: 'Hane içindeki uyum çabaları, ev sahipleri ile kiracılar arasındaki farkı büyütebilir mi?' },
  { title: 'Hangi geçici çözüm ortaya çıkar?', first: 'Sakinler ekipmanı paylaşabilir veya parçaları ödünç alabilir.', second: 'Paylaşımı kim düzenler, riski kim üstlenir, anlaşmazlıkları kim çözer?' },
  { title: 'Hangi mücadele görünmez olur?', first: 'Anlatı, gıda güvencesizliğini hane içinde çözülecek bir iş olarak sunabilir.', second: 'Hangi kamusal yükümlülükler veya mevcut topluluk pratikleri çerçevenin dışında kalır?' },
]

export const STANDPOINT_POSITIONS = [
  { key: 'investor', title: 'Bir ulaşım yatırımcısı', concern: 'Öngörülebilir gelirler, düzenlemeler ve meşruiyet.', preference: 'Gelir modelinden kim yararlanır, kim itiraz edebilir?' },
  { key: 'worker', title: 'Gece vardiyasında çalışanların derneği', concern: 'Güvenilir gece seferleri, karşılanabilir ücretler ve mahremiyet.', preference: 'Üyeler hangi güvenceleri ister? Kim yine dışarıda kalır?' },
] as const

export const STANDPOINT_LENSES = {
  Muhtemel: 'Bu beklentiyi hangi kanıtlar destekler? Onu ne kesintiye uğratabilir?',
  Makul: 'Hangi varsayımlar bunu inandırıcı kılar? Hangileri henüz sınanmadı?',
  Mümkün: 'Bunun gerçekleşmesi için nelerin değişmesi gerekir?',
} as const

export const ARTIFACT_STAGES = [
  { title: 'Nesnenin ayrıntısı', text: 'Evde gıda yetiştirme döngüsü; su, ışık, alan, zaman ve bakım gerektirir. Bu bağımlılıkları hangi düzen sürdürebilir?' },
  { title: 'Bağlamı', text: 'Superflux’ın Mitigation of Shock (Londra, 2017–2019) işi, çalışan yetiştirme sistemlerini 2050 yılındaki kurgusal bir Londra dairesine yerleştirir.' },
  { title: 'İki okuma', text: 'Bir okuma, ev içinde uyum sağlama becerisi ve umut görür. Diğeri, bunu mümkün kılacak güvenceli barınmaya, enerjiye, alana ve zamana kimin sahip olduğunu sorar.' },
]

export const CONTESTED_DATA = {
  advisoryHeading: 'İçerik notu',
  advisoryWarning: 'Gıda tayınlaması, emek hiyerarşisi ve eşitsizlik hakkında metin içerir. Rahatsız edici görsel içermez.',
  exportSkipNote: 'Bu sayfayı geçebilirsiniz. Sonraki sayfa: İlişkiyi kim tanımlıyor?',
  actions: { full: 'Örneği ve eleştiriyi oku', summary: 'Kısa özeti oku', skip: 'Bu örneği geç', back: 'İçerik notuna dön', readAll: 'Tartışmanın tamamını oku' },
  skip: { statement: 'Bu tartışmayı yanıtsız bırakabilirsiniz.', hint: 'Devam etmek için sonraki slayt düğmesini kullanın.' },
  summary: {
    title: 'Kurgusal bir tayınlama sistemi, çerçeveleme eleştirisini tetikledi.',
    text: 'Burton & Nitta’nın projesi ile Prado & Oliveira’nın eleştirisi, kimin bugün yaşadığı güçlüklerin yeni bir gelecek şoku olarak sunulduğunu sorgulamaya açar.',
  },
  premise: { heading: 'Önerme', text: 'Michael Burton & Michiko Nitta’nın Republic of Salivation (2010–2011) işi, devletin gıdayı yapılan işe göre dağıttığı bir düzen hayal eder.' },
  critique: { heading: 'İtiraz', text: 'Luiza Prado & Pedro Oliveira (2015), mevcut eşitsizliklerin Batı için yeni bir distopya olarak çerçevelenmesini eleştirir.' },
  prompt: 'Kimin bugünü, başkasının gelecek uyarısına dönüşür?',
  literal: 'Kurgu olduğunu açıkça belirtmek, uydurulan bir şeyi gerçekmiş gibi sunmaktan farklıdır. Eleştiri, belirli bir konumdan kurulan bir argümandır; gizli bir doğru cevap değildir.',
}

export const WORKED_CARD = {
  disclaimer: 'Eğitim kurgusudur; gerçek bir politika veya öneri değildir.',
  sections: [
    { heading: 'Kural, yer ve zaman', text: '2040’ta kurgusal bir liman bölgesinde gece seferi değişiklikleri, katılımcılarına ücret ödenen yolcu–işletmeci meclisinin onayını gerektirir.' },
    { heading: 'Topluluk ve bakım', text: 'Gece çalışanları ve işletmeciler. Bakım verenler toplantıyı kaçırabilir; kabul edilen kimliği olmayanlar dışlanır. Tutanakları ve tarifeleri depo personeli günceller.' },
    { heading: 'Gündelik nesne', text: 'Güzergâh değişikliğini ve itiraz zamanını gösteren bir “meclise katılamama” yolculuk fişi.' },
    { heading: 'Açık stüdyo sorusu', text: 'En çok etkilenenler katılamadığında ortak denetim meşruiyetini koruyabilir mi?' },
  ],
}

export type CardFieldKey = 'rule' | 'public' | 'artifact' | 'question'

export const CARD_FIELDS: Array<{ key: CardFieldKey; label: string; placeholder: string }> = [
  { key: 'rule', label: 'Kuraldaki en küçük değişiklik', placeholder: '2040 yılında, bu semtte…' },
  { key: 'public', label: 'Belirli bir topluluk ve dışarıda kalanlar', placeholder: 'Hangi topluluk? Bedeli kim öder, bakımı kim yapar, kim dışarıda kalır?' },
  { key: 'artifact', label: 'Gündelik bir nesne veya belge', placeholder: 'Bir makbuz, onarım çizelgesi, kira maddesi, hizmet duyurusu…' },
  { key: 'question', label: 'Yanıtı açık bırakılan stüdyo sorusu', placeholder: 'Kurala kim itiraz edebilir, ardından ne olur?' },
]

export const CARD_FOOTER = 'Bu ders için hazırlanmış özgün bir etkinliktir. Tüm alanlar isteğe bağlıdır.'
export const CARD_PRINT_QUESTION = 'Bedeli kim öder, düzenin bakımını kim üstlenir, kim reddedebilir ve bu önerme kimin bugününü gözden kaçırır?'

export interface CaseEntry {
  title: string
  maker: string
  tradition: string
  href?: string
  advisory?: string
}

export const CASE_LIBRARY: CaseEntry[] = [
  { title: 'United Micro Kingdoms: A Design Fiction', maker: 'Dunne & Raby', tradition: 'Birleşik Krallık spekülatif tasarımı', href: 'https://designmuseum.org/exhibitions/2013/united-micro-kingdoms-umk' },
  { title: 'Republic of Salivation', maker: 'Burton & Nitta', tradition: 'spekülatif / eleştirel tasarım', href: 'https://we-make-money-not-art.com/after_agri/' },
  { title: 'TBD Catalog', maker: 'Near Future Laboratory, ed. Bleecker', tradition: 'tasarım kurgusu' },
  { title: 'Mitigation of Shock', maker: 'Superflux', tradition: 'deneyimsel iklim gelecekleri', href: 'https://superflux.in/index.php/work/mitigation-of-shock/' },
  { title: 'Tiger Penis Project', maker: 'Kuang-Yi Ku', tradition: 'sosyal tasarım / biyo-sanat', advisory: 'Dış kaynaklarda anatomik heykeller içerir.' },
  { title: 'Passenger Aircraft', maker: 'Luigi Colani', tradition: 'spekülatif endüstriyel tasarım', href: SE(40) },
  { title: 'Ecologies of Care', maker: 'Ani Liu', tradition: 'feminist araştırma sanatı', advisory: 'Dış kaynaklarda üreme emeği, fetüs ve domuz rahmi imgeleri içerir.' },
  { title: 'Indigenous Protocol and AI', maker: 'Lewis ve katkı sunanlar', tradition: 'Yerli ilişkisel hesaplama', href: 'https://www.indigenous-ai.net/position-paper/' },
  { title: 'Remote Access', maker: 'Critical Design Lab', tradition: 'engelli öncülüğünde crip teknobilim', href: 'https://www.criticaldesignlab.com/project/remote-access-party' },
  { title: 'Time Zone Protocols', maker: 'Black Quantum Futurism', tradition: 'Siyah kronopolitika', href: 'https://timezoneprotocols.space/about/' },
  { title: 'Black Trans Archive', maker: 'Danielle Brathwaite-Shirley', tradition: 'Siyah trans karşı arşivcilik', href: 'https://blacktransarchive.com/' },
  { title: 'Growth Assembly', maker: 'Alexandra Daisy Ginsberg ve Sascha Pohflepp', tradition: 'kurgusal üretim', href: GROWTH },
]

export interface ReadingRoute {
  heading: string
  links: SourceItem[]
}

export const READING_ROUTES: ReadingRoute[] = [
  { heading: 'Yerel okumalar', links: [{ label: 'Türkçe rapor', href: TR_REPORT }, { label: 'English report', href: EN_REPORT }, { label: 'Kitap PDF', href: SE(14) }] },
  { heading: 'Dunne & Raby · Speculative Everything', links: [{ label: 'basılı s. 2–6, 44', href: SE(13) }, { label: '28–29', href: SE(39) }, { label: '90–94', href: SE(101) }, { label: '173–188', href: SE(184), textAfter: ' (PDF = s. + 11)' }] },
  { heading: 'Colani · Lovegrove · T90', links: [{ label: 'Kitap s. 29 (PDF 40)', href: SE(40) }, { label: 'Colani Arşivi', href: 'https://colani.ch/' }, { label: 'Canon T90', href: CANON_T90 }, { label: 'Lovegrove', href: 'https://www.rosslovegrove.com/' }] },
  { heading: 'Anlam ve yaşayan biyo-tasarım', links: [{ label: 'Semantic Turn', href: 'https://doi.org/10.4324/9780203299951' }, { label: 'Myers', href: 'https://www.biology-design.com/' }, { label: 'Karana vd. (2020)', href: 'https://www.ijdesign.org/index.php/IJDesign/article/view/3957' }, { label: 'Botanica', href: 'https://formafantasma.com/work/botanica' }] },
  { heading: 'Biyo-tekstil ve İstanbul / ıslak yazılım', links: [{ label: 'Collet (2017)', href: 'https://doi.org/10.21606/eksig2017.101' }, { label: 'Faber Futures', href: 'https://faberfutures.com/' }, { label: 'Telhan (2017)', href: 'https://doi.org/10.1017/9781316481165.012' }, { label: 'Adamatzky (2022)', href: 'https://doi.org/10.1016/j.biosystems.2021.104588' }] },
  { heading: 'Gelecek yöntemleri', links: [{ label: 'Balagtas, Making Futures Work', href: 'https://www.oreilly.com/library/view/making-futures-work/9781098148898/' }, { label: 'Auger (2013)', href: 'https://doi.org/10.1080/14626268.2013.767276' }] },
  { heading: 'Düşünce gelenekleri ve hesap verebilirlik', links: [{ label: 'Beyond Speculative Design (2021)', href: 'https://speculativeedu.eu/beyond-speculative-design/' }, { label: 'Ginsberg & Pohflepp', href: GROWTH }] },
  { heading: 'Superflux ve Prado/Oliveira', links: [{ label: 'Mitigation of Shock', href: 'https://superflux.in/index.php/work/mitigation-of-shock/' }, { label: 'Prado & Oliveira (2015)', href: 'https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/' }] },
  { heading: 'Lewis vd. · Indigenous Protocol and AI', links: [{ label: 'IP//AI görüş belgesi', href: 'https://www.indigenous-ai.net/position-paper/' }] },
  { heading: 'Critical Design Lab · Remote Access', links: [{ label: 'Remote Access', href: 'https://www.criticaldesignlab.com/project/remote-access-party' }, { label: 'Crip Technoscience Manifesto', href: 'https://doi.org/10.28968/cftt.v5i1.29607' }] },
  { heading: 'Zaman standartları ve ret', links: [{ label: 'Time Zone Protocols', href: 'https://timezoneprotocols.space/about/' }, { label: 'Black Trans Archive', href: 'https://blacktransarchive.com/' }] },
  { heading: 'Stüdyo yöntemleri', links: [{ label: 'Bendor & Lupetti (2024)', href: 'https://doi.org/10.1007/s10798-024-09908-3' }, { label: 'The Thing From The Future', href: THING }] },
]
