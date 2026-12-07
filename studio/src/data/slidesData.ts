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
    title: 'Bu fişi sıradan kılan nasıl bir dünya?',
    subtitle: 'Tanıdık bir belge, görünmez bir toplumsal kuralı ele verebilir.',
    act: 'PROVOKASYON',
    durationMin: 2,
    cumulativeTime: '2:00',
    specimen: 'receipt',
    specimenCaption: 'Bu ders için yazılmış özgün kurgusal ulaşım fişi; Dunne ve Raby’nin özgün nesnesi veya gerçek bir tarife değildir.',
    interactionHint: 'Fişi çevirin; satırların varsaydığı kural üzerine iki gözlem paylaşın.',
    prompt: 'Bu toplum neye “kolaylık” derdi? Bu kuralı kim reddedebilirdi?',
    presenterNote: 'Fişi yorumlamaya geçmeden önce üzerindeki kurgu uyarısını sesli okuyun: Bu belge eğitim amacıyla yazılmış özgün bir kurgudur; Dunne ve Raby’nin kendi nesnesi ya da gerçek bir tarife değildir. Dinleyicilerden fişin varsaydığı görünmez kural üzerine iki kısa gözlem isteyin. Kimin zamanının, parasının, verisinin ya da bedensel kapasitesinin olağan sayıldığını sorun. Kısa bir sözlü gözlem yeterlidir; sınıf sessiz kalırsa iki gözlemi de sunucu örnekleyebilir. “Doğru” bir toplum tanımına varmak yerine soruyu açık bırakın. Not: Kitap PDF’inde sayfa numarası, basılı sayfa + 11’dir.',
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
    specimenCaption: 'A/B prizması: aynı nesne, iki farklı tasarım görevi.',
    interactionHint: 'Prizmayı çevirin; her yüzde A ve B yaklaşımlarını karşılaştırın.',
    lead: 'Dunne ve Raby’ye göre bir nesne, “sanki varmış gibi” bir dünyayı maddi kılarak bugünün verili varsayımlarını tartışmaya açar.',
    blocks: [
      { heading: 'Tasarım görevi', text: 'A: Verili bir sorunu çözmek. B: Neyin sorun sayıldığını sorgulamak.' },
      { heading: 'Nesne', text: 'A: Tüketilecek bir ürün. B: Kamusal tartışmayı tetikleyen bir araç.' },
      { heading: 'Kural', text: 'A: Mevcut kurallar içinde üretmek. B: Kuralın kendisini tartışılabilir kılmak.' },
      { heading: 'Eleştirel tasarım (Critical Design)', text: 'Gündelik ürünlerin doğal ve kaçınılmaz gösterdiği değerleri sorgular.' },
      { heading: 'Spekülatif tasarım (Speculative Design)', text: 'Olası bir dünyayı somut bir nesneyle kurar ve toplumsal sonuçlarını tartışmaya açar.' },
    ],
    prompt: 'B, ticari tasarımın karşısında değil yanında durur; A’nın yerini almaz.',
    presenterNote: 'Dunne ve Raby ilk bölümü Stephen Duncombe’ın şu sözüyle açar: “Dreams are powerful. They are repositories of our desire.” (Duncombe, 2007, s. 182; akt. Dunne & Raby, 2013, basılı s. 1 / PDF 12 ve bölüm 1 not 1, basılı s. 190 / PDF 201). Az önceki fişte kimin arzusu kurala dönüşmüştü? Bu çerçeveyi sunumdaki tüm geleneklerin tek evrensel tanımı gibi değil, Dunne ve Raby’nin konumu olarak aktarın. İlk iki başlık (Tasarım görevi ve Nesne) onların A/B karşılaştırmasını özetler; “Kural” başlığı ve eleştirel–spekülatif tasarım ayrımı bu derse özgü kısa özetlerdir. B’nin A’nın yerini almak için tasarlanmadığını vurgulayın: İşleyen kamu hizmetleri ve güncel altyapılar da eleştirel gelecek pratiği üretebilir. Kapanışta “Kent içi ulaşım verimliliğini artırın” görevini “Kimin verimliliği önemseniyor?” sorusuna çevirince tasarım brief’inin nasıl değiştiğini sorun; sessiz düşünmeye de alan tanıyın.',
    sourceItems: [
      { label: 'Dunne & Raby, Speculative Everything (2013), ' },
      { label: 'basılı s. 2–6, 44', href: SE(13), textAfter: '. Karşılaştırmalar eğitim için kısaltılmıştır. Ders bağlamı: ILT_3811, 12. hafta.' },
    ],
  },
  {
    num: 3,
    id: 'histories',
    title: 'Tek bir köken değil, kesişen tarihler',
    subtitle: 'RCA’da son bulan bir çizgi değil, seçici bir harita',
    act: 'PROVOKASYON',
    durationMin: 1,
    cumulativeTime: '4:00',
    specimen: 'lineages',
    specimenCaption: 'Kesişen beş damar; tek bir merkezde son bulan doğrusal bir ilerleme çizgisi değil.',
    interactionHint: 'Bir damarın üzerine gelin; komşu pratiklerle kesişim noktalarını izleyin.',
    blocks: [
      { heading: 'Beş damar', text: 'Radikal mimarlık ve kavramsal ürünler · Gelecek çalışmaları · Bilimkurgu ve sinemada prototipleme · Sorgulayıcı kamusal sanat · Kurumsal ve gündelik gelecek kurma' },
      { heading: 'Eleştirel tasarım', text: 'Gündelik teknoloji normlarını maddi nesnelerle sorgular.' },
      { heading: 'Tasarım kurgusu', text: 'Kurgusal bir dünyayı sıradan nesneler üzerinden okunur kılar.' },
      { heading: 'Deneyimsel gelecekler', text: 'Soyut bir senaryoyu doğrudan yaşanabilir bir karşılaşmaya çevirir.' },
    ],
    presenterNote: 'Bu beş damarı eksiksiz bir tarihçe ya da kaçınılmaz biçimde RCA’da noktalanan bir ilerleme çizgisi gibi anlatmayın. Organik biçim düşüncesi tarafında Ernst Haeckel’in (1899–1904) radyolarya ve doğa levhaları ile D’Arcy Wentworth Thompson’ın (1917, On Growth and Form) büyüme fiziği yasalarının da kuramsal besleyiciler arasında olduğunu anın. Gündelik gelecek kurma, kıt kaynakla ve yerel bilgiyle geliştirilen pratikleri de kapsar; kurumsal vizyon filmlerinin erişim gücü ve amacı ise bambaşkadır. Eleştirel tasarım, tasarım kurgusu ve deneyimsel gelecekler birbirine temas eder ama eş anlamlı değildir; Dunne ve Raby bazı tasarım kurgusu örneklerini eleştirse de United Micro Kingdoms projesinin A Design Fiction alt başlığını korumuştur. İlerleyen slaytlardaki Yerli, crip ve Siyah düşünce gelenekleri bu haritanın devamı değil, kendi koşullarıyla yanında duran bağımsız hatlardır.',
    sourceItems: [
      { label: 'Tek bir köken anlatısı değil, seçici bir harita. ' },
      { label: 'Beyond Speculative Design (2021), s. 24–84', href: BEYOND, textAfter: '; Dunne (1997), Bleecker (2009), Candy (2010): ' },
      { label: 'Türkçe araştırma raporu', href: TR_REPORT, textAfter: '.' },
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
    specimenCaption: 'Ortogonal Kutu → Colani Biyodinamik Eğrisi → Canlı ve Eleştirel Biyo-Spekülasyon (özgün karşılaştırma şeması).',
    interactionHint: 'Kaydırıcıyla kutudan eğriye, eğriden ev içi metabolik döngüye geçin.',
    blocks: [
      { heading: 'Biçim', text: 'Dunne ve Raby, Colani’yi spekülatif endüstriyel tasarımın öncüleri arasında anar. Canon T90’ın kıvrımlı gövdesi bu biyodinamik dili elde tutulur kılar.', meta: 'Canon T90 · 1986' },
      { heading: 'Öneri', text: 'Colani’nin Passenger Aircraft (1977) konsepti, bir yolcu uçağının dik açılı kabuk dışında nasıl biçimlenebileceğini yeniden sorar.', meta: 'Passenger Aircraft · 1977' },
      { heading: 'Döngü', text: 'Philips’in Microbial Home (2011) önerisinde bir ev işinin çıktısı diğerinin girdisidir. Peki bu canlı döngünün bakımını kim üstlenir?', meta: 'Microbial Home · 2011' },
    ],
    presenterNote: 'Tarihleri ve kaynak sınırlarını net biçimde ayırın: Passenger Aircraft konsepti 1977’ye, seri üretim Canon T90 gövdesi 1986’ya, Philips Microbial Home önerisi ise 2011’e aittir. Dunne ve Raby (basılı s. 28–29) Colani’yi Syd Mead ile birlikte spekülatif endüstriyel tasarımın öncüsü olarak anar ve Canon için yürüttüğü kamera çalışmalarından genel olarak söz eder; T90 ayrıntısı ise Canon Camera Museum ve Deutsches Kameramuseum arşivlerinden ayrıca belgelenmiştir. Ross Lovegrove da CAD tabanlı “Organik Özselcilik” anlayışıyla bu kıvrımlı mirası sürdürür; ancak hem Colani hem Lovegrove cansız endüstriyel malzemede kalır. Oysa Formafantasma’nın Botanica (2011) projesi petrol öncesi doğal polimerlere dönerek doğrudan malzemenin kendisini sorgular. Kıvrımlı bir kabuk canlı malzeme gerektirmez; Microbial Home önerisi de ne teknik verimlilik kanıtlar ne de Colani’den Philips’e doğrudan bir etki zinciri kurar.',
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
    title: 'Anlamsal gradyan: Spekülatif tasarım neden biyolojiye yönelir?',
    subtitle: 'Kutu → Eğri → Döngü → Büyüme → Yetki · özgün ders sentezi',
    act: 'BİYO-EKSEN',
    durationMin: 1,
    cumulativeTime: '6:00',
    specimen: 'bio-gradient',
    specimenCaption: 'Beş duraklı özgün ders sentezi; tarihsel kaçınılmazlık, puanlama ya da ölçülmüş bir biyolojik ölçek değildir.',
    interactionHint: 'Durakları sırayla seçin; özellikle 2. ve 3. durak arasındaki eşiğe odaklanın.',
    presenterNote: 'Buradaki en kritik kırılma 2. durak (Canon T90: biçimi kavrayan el) ile 3. durak (Microbial Home: canlı bir döngüyü ayakta tutan hane) arasındadır. Bu beş duraklı akışın seçilmiş örnekler üzerinden kurduğumuz özgün bir ders okuması olduğunu açıkça belirtin; tarihsel bir zorunluluk, puanlama sistemi ya da ölçülmüş bir biyolojik skala değildir. Krippendorff (1984/2006) kullanım içi anlamlandırmaya, Myers (2012/2018) canlı malzeme sistemlerine, Elvin Karana vd. (2020, Living Artefacts) ise kullanım süresince canlı kalan nesnelerdeki karşılıklı bakıma (mutualistic care) kuramsal zemin sunar. Carole Collet (Biolace), Natsai Audrey Chieza (Faber Futures), Orkan Telhan (İstanbul Tasarım Bienali 2016/2020) ve Andrew Adamatzky (mantar elektroniği, 2022–2025) bu hattı daha da genişletir; ancak beş durağın kendisi bu yazarların yayımladığı bir model değildir. Tüm durakları bir arada görmek isteyenler için tablo görünümü her an açıktır.',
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
    specimenCaption: 'Siyasal kural değiştikçe araç da değişir: Digicars · Biocars · Very Large Bikes · 3 km’lik toryumla çalışan tren.',
    interactionHint: 'Dört dünya arasında geçiş yapın; kuralı, gerilimi ve dışarıda kalanları karşılaştırın.',
    presenterNote: 'Bunlar geleceği tahmin eden toplumsal simülasyonlar değil, tasarlanmış dört siyasal fabldır. Önce iki karşıt dünyayı ekranda gösterin, ardından dört dünyanın kuralını, ulaşım aracını, gerilimini ve dışarıda bıraktıklarını karşılaştırma tablosuyla birlikte görünür tutun. Eşleştirmeleri hatasız aktarın: Digitarians, P5 fiyatlandırmalı Digicars kullanır; Bioliberals, yavaş, tankta yetiştirilen/biyoyakıtlı Biocars kullanır; Anarcho-Evolutionists, Very Large Bikes kullanır; Communo-Nuclearists ise sıfır büyüme ve nüfus sınırlarıyla 3 km’lik toryumla çalışan tren kullanır. Treni asla Bioliberals’a atamayın. Her yönetim kuralının kendi aracını nasıl sıradanlaştırdığını ve hangi insanları dışarıda bıraktığını sorun; seçilecek bir “en iyi dünya” yoktur. Statik sunumda tüm tabloyu okuyun, yalnızca isimlere ve araçlara indirgemeyin.',
    sourceItems: [
      { label: 'Dunne & Raby, United Micro Kingdoms: A Design Fiction (2013). ' },
      { label: 'Design Museum arşivi', href: 'https://designmuseum.org/exhibitions/2013/united-micro-kingdoms-umk', textAfter: '; ' },
      { label: 'Speculative Everything, basılı s. 173–188', href: SE(184), textAfter: '. Yeni fiş metinleri ve sorular eğitim yorumlarıdır.' },
    ],
  },
  {
    num: 7,
    id: 'futures',
    title: 'Beklenti ile tercih ayrı sorulardır',
    subtitle: 'PPPP · Backcasting · Algısal köprü',
    act: 'BİYO-EKSEN',
    durationMin: 1,
    cumulativeTime: '10:00',
    specimen: 'futures-cone',
    specimenCaption: 'Tercih edilen alan farklı beklenti katmanlarıyla kesişebilir. Backcasting seçilen gelecekten bugüne adımlar çıkarır; algısal köprü ise tanıdık nesneden kurgusal kurala geçiş kurar.',
    interactionHint: 'Koniyi döndürün; Tercih edilen elipsinin hangi sınırları kestiğini inceleyin.',
    blocks: [
      { heading: 'Muhtemel (Probable)', text: 'Mevcut gidişat sürerse gerçekleşmesi beklenen.', meta: 'Beklenti' },
      { heading: 'Makul (Plausible)', text: 'İnandırıcı bir değişim zinciriyle gerekçelendirilebilen.', meta: 'Beklenti' },
      { heading: 'Mümkün (Possible)', text: 'Mevcut bilimsel bilgiyle gerçekleşmesi olanaklı olan.', meta: 'Beklenti' },
      { heading: 'Tercih edilen (Preferable)', text: 'Kimin için ve hangi değerlere göre arzu edilir? Muhtemel, makul ya da mümkün alanlarla kesişebilir.', meta: 'Değer' },
    ],
    prompt: 'Bunlar yüzdelik tahminler değil, nitel bakış açılarıdır; birbirini dışlayan dört kutu oluşturmazlar.',
    presenterNote: 'Dört terimi sayısal olasılık yüzdelerine indirgemeden tanımlayın. Muhtemel, makul ve mümkün beklentiyle ilgilidir; tercih edilen ise normatif bir değer yargısıdır ve bu üç katmanın herhangi biriyle kesişebilir. Alttaki şema üç ayrı kaynağı tek ders görselinde yan yana getirir: Gelecekler konisi Candy ile Dunne & Raby uyarlamasıdır; geriye dönük planlama (backcasting) Phil Balagtas’ın tasarım çerçevesini referans alır; algısal köprü (perceptual bridge) ise James Auger’a (2013) aittir. Backcasting, algısal köprü, fantezi ya da Joseph Voros’un sonradan eklediği Projected ve Preposterous terimlerini Dunne & Raby’nin PPPP kategorileriymiş gibi sunmayın.',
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
    subtitle: '“Karayolunda her yolculuğun bir bedeli vardır”',
    act: 'BİYO-EKSEN',
    durationMin: 2,
    cumulativeTime: '12:00',
    specimen: 'standpoints',
    specimenCaption: 'Tek önerme, iki ayrı konum; amaç uzlaşma değil, gerekçelendirilebilir görüş ayrılığını görünür kılmak.',
    interactionHint: 'Her konum için bir beklenti merceği seçin; tercihi ayrıca işaretleyin.',
    presenterNote: '“Karayolunda her yolculuğun bir bedeli vardır” önermesini sabit tutarak bir ulaşım yatırımcısını gece vardiyasında çalışanların derneğiyle karşılaştırın. İki konumu da üçüncü kişi diliyle okuyun; öğrencilerden kimlik canlandırması yapmalarını kesinlikle istemeyin. Önce bir beklenti merceği seçin, ardından tercihi ayrı bir soru olarak tartışın. Fiyatlandırmanın, sefer saatleri üzerindeki denetimin ve yolculuğu erteleme esnekliğinin bu iki konumu nasıl farklı etkilediğini sorun. Hedef ortak bir karara varmak ya da “doğru” olasılığı bulmak değil, gerekçeli görüş ayrılığını ortaya koymaktır. Katılım olmazsa iki yapısal okumayı siz aktarın ve tüm seçimleri isteğe bağlı bırakın. Statik ya da basılı sunumda iki okumayı birlikte gösteren tablo karşılığını kullanın.',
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
    specimenCaption: 'Ders için çizilmiş özgün şema; yerleştirmenin birebir planı değildir.',
    interactionHint: 'Üç adımda ilerleyin: nesne ayrıntısı, bağlam ve birbirine rakip iki okuma.',
    presenterNote: 'Yazmayı zorunlu kılmadan sınıftan kısa bir ilk gözlem alın ve üç adımda ilerleyin: nesne ayrıntısı, kurgusal bağlam ve birbiriyle yarışan iki okuma. Superflux, 2050 yılına ait kurgusal bir Londra dairesinde fiilen çalışan gıda yetiştirme sistemleri belgelemiştir; ancak bir düzeneğin teknik olarak çalışması o geleceği meşrulaştırmaz. Projede belgelenen yaratıcı uyum yaklaşımı ile sistemik sorumluluğun haneye devredilmesine dair ders içi karşı okumamızı açıkça ayırın. Tek bir “doğru” yorumu seçmek yerine her iki okumayı yan yana tutun. Sunucu bir varsayım örnekleyebilir ya da bu adımı atlayabilir. 10. slayta geçmeden önce içerik notunu kısaca duyurun ve dileyenlerin doğrudan 11. slayta geçebileceğini belirtin. Statik sunumda numaralı metin sırasını izleyin.',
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
    specimenCaption: 'Önerme ile itiraz aynı görünümde; eleştiri gizli bir doğru yanıt değil, konumlanmış bir argümandır.',
    interactionHint: 'Önce içerik notunu okuyun; tam örnek, kısa özet veya bu örneği geçmek eşit derecede geçerlidir.',
    presenterNote: 'Tam örneği açmadan önce gıda güvencesizliği ve tayınlamaya ilişkin içerik notunu okuyun. Kısa özet ya da bu örneği geçmek tam metinle eşit derecede geçerlidir; kimsenin tercihini açıklaması gerekmez. Projeyi Prado ve Oliveira’nın eleştirisiyle aynı ekranda yan yana tutun. Devlet eliyle karne dağıtımı kurgusunu Burton ve Nitta’ya, “felaket turizmi” itirazını ise Prado ve Oliveira’ya açıkça atfedin; sunucunun anonim hükmü gibi aktarmayın. Kimin bugün yaşadığı gerçekliğin bir başkası için distopik gelecek uyarısına dönüştüğünü sorun. Şok etkisini dikkat çekme aracı yapmayın ve eleştiriyi gizli bir doğru cevaba indirgemeyin. Örnek geçilirse, yalnızca bir provokasyonun sorguladığı hiyerarşiyi yeniden üretebileceğini belirtip 11. slayta devam edin.',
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
    specimenCaption: 'Ayrı iplikler, ayrı gelenekler; Birleşik Krallık spekülatif tasarımının sonraki aşamaları değil.',
    interactionHint: 'Her ipliği ayrı seçin; çalışmanın adını ve ait olduğu geleneği birlikte okuyun.',
    blocks: [
      { heading: 'Indigenous Protocol and AI', meta: 'Jason Edward Lewis ve katkı sunanlar, 2020 · Yerli halkların protokolleri ve ilişkisel hesaplama', text: 'Akrabalık, toprak, yetki ve veri egemenliği, yapay zekâyla kurulan ilişkinin çerçevesini kökten değiştirir. Topluluğa özgü protokoller ticari kontrol listelerine indirgenemez.' },
      { heading: 'Remote Access', meta: 'Critical Design Lab ve işbirlikçileri · Engelli öncülüğünde crip teknobilim', text: 'Erişim ortaklaşa üretilen bir emektir: koordinasyon, betimleme, bakım ve açıkça kabul edilen sınırlar. Altyapıyı inceleyin; engelliliği asla simüle etmeyin.' },
    ],
    presenterNote: 'Her iki çalışmanın adını ve kendi düşünce geleneğini ayrı ayrı vurgulayın. Indigenous Protocol and AI belgesinin editörü Jason Edward Lewis’tir ve metin çok sayıda katkı sunanın ortak emeğidir; belirli bir ilkeyi anarken ilgili kişi ve topluluk bağlamını koruyun. Evrensel bir “yanlılık giderme listesi” aramak yerine, ilişkiyi tanımlama yetkisinin kimde olduğunu sorun. Remote Access ise engelli öncülüğünde crip teknobilim geleneğinde durur: Erişim pratikleri kolektif olarak tasarlanır ve sınırları gizlenmez. Süregelen bakım emeğini kimin taşıdığını ve kimlerin hâlâ erişemediğini sorun. Sınıfta engellilik simülasyonu yapmayın, kimseden kişisel durumunu açıklamasını istemeyin; bu kısa okuma, topluluk egemenliğine dayalı protokolleri serbestçe devralma yetkisi vermez.',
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
    subtitle: 'Siyah kronopolitika · Siyah trans karşı-arşivcilik',
    act: 'ELEŞTİRİ',
    durationMin: 1,
    cumulativeTime: '18:00',
    specimen: 'time-rings',
    specimenCaption: 'Zaman standartları siyasal altyapıdır; gelecek konisine eklenen yeni bir köşe değil.',
    interactionHint: 'Halkaları döndürün; kimin zamanının varsayılan kabul edildiğini sorgulayın.',
    blocks: [
      { heading: 'Time Zone Protocols', meta: 'Black Quantum Futurism: Rasheedah Phillips ve Camae Ayewa · Siyah kronopolitika', text: 'Zaman standartları tarafsız ölçümler değil, siyasal altyapılardır. Kimin zamanı varsayılan sayılır?' },
      { heading: 'WE ARE HERE BECAUSE OF THOSE THAT ARE NOT (Black Trans Archive)', meta: 'Danielle Brathwaite-Shirley · Siyah trans karşı-arşivcilik', text: 'Rıza ve ret, karşılaşmanın bizzat kendisini biçimlendirir. Kim, kime erişim borçludur?' },
    ],
    presenterNote: 'Time Zone Protocols, standart zamanın tarafsızlık iddiasını ve zamansal otoritenin sömürgeci tarihini açığa çıkarır; bu nedenle mevcut gelecek konisine eklenecek bir başka dilim değildir. Black Quantum Futurism’in doğrusal olmayan diasporik pratiği kendi kavramlarıyla okunmalıdır. Danielle Brathwaite-Shirley’nin Siyah trans karşı-arşivi ise reddetmeyi bir etkileşim ilkesi olarak kurar; herkese koşulsuz açık bir vitrin değildir. Sınıfça arşivin erişim kapısını açmayın, yeniden kurmayın veya aşmaya çalışmayın; katılımcılardan kimlik beyanı istemeyin. İki resmî bağlantıyı isteğe bağlı dış kaynak olarak bırakın ve bu çalışmaları tek bir genel “kapsayıcı tasarım tekniği” örneğine indirgemeden kendi gelenekleri içinde konumlandırın.',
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
    specimenCaption: 'Çıkarımlar kesin tahminler değil, araştırılacak stüdyo varsayımlarıdır.',
    interactionHint: 'İki sorgu seçin; kural → yer değiştiren yük → etkilenen topluluk zincirini kurun.',
    presenterNote: '9. slayttaki gıda yetiştiren daireye kısa bir dönüş yapın. Sınıftan dört sorgudan herhangi ikisini seçmesini isteyin: bakım, dışlanma, geçici çözüm ya da görünmezleşen mücadele. Somut bir akış izleyin: değişen kural, yer değiştiren iş yükü ve bundan etkilenen topluluk. Örneğin evde gıda yetiştirmek günlük bakım süresi gerektirir ve ücretsiz emeği kendi programını en az yönetebilenlere kaydırabilir. Bu zinciri kesin bir etki tahmini gibi değil, araştırılacak bir varsayım olarak çerçeveleyin. Katılım olmazsa iki sorguyu sunucu örnekleyebilir. Puanlama yapmayın ya da “kazanan” bir tasarım optimize etmeyin: Ward hesap verebilirlik sorgusunu, Glenn ise ikinci dereceden sonuçları düşünmeyi destekler; hiçbiri nedensel kesinlik vaat etmez.',
    sourceItems: [
      { label: 'Matt Ward, ' },
      { label: 'Beyond Speculative Design (2021), s. 172–198', href: BEYOND, textAfter: ' ve Jerome C. Glenn, ' },
      { label: 'Futures Research Methodology / Futures Wheel', href: 'https://millennium-project.org/publications-2/futures-research-methodology-version-3-0/', textAfter: ' temelinde eğitim sentezi. Sonuçlar hesaplanmış çıktılar değil, araştırılacak varsayımlardır.' },
    ],
  },
  {
    num: 14,
    id: 'worked-card',
    title: 'Örnek bir Stüdyo Gerilim Kartı',
    subtitle: 'Eğitim kurgusudur; gerçek bir politika veya öneri değildir.',
    act: 'STÜDYO',
    durationMin: 1,
    cumulativeTime: '21:00',
    specimen: 'tension-cube',
    specimenCaption: 'Dört yüz, dört alan: kural · topluluk · nesne · açık soru.',
    interactionHint: 'Küpün yüzlerini sırayla okuyun; dört alanın birbirini nasıl gerdiğini izleyin.',
    presenterNote: 'Katılımcıları kendi kartlarına geçirmeden önce dört alanı da işlenmiş bu kurgusal örneği birlikte okuyun. Buradaki yer, kurum ve belge bütünüyle eğitim amacıyla kurgulanmıştır. Dört unsura tek tek dikkat çekin: küçük ve somut kural değişikliği, evrensel olmayan belirli bir topluluk ve onun bakım/dışlanma yükü, sıradan bir belge ve gerçekten açık bırakılmış bir soru. Katılımcılara ücret ödenmesi bakım nöbetlerini veya kimlik kaynaklı dışlanmayı kendiliğinden çözmez. Bu örnek bir yönetişim çözümü değil, görünür kılınmış bir gerilimdir. Öğrenciler örneği dönüştürebilir, bambaşka bir önerme seçebilir ya da kartı boş bırakabilir; örnek gösterilirken hiçbir öğrencinin taslağının üzerine yazılmaz.',
    sourceItems: [
      { label: 'Özgün eğitim kurgusu; ayrıntılar: ' },
      { label: 'Türkçe rapor', href: TR_REPORT, textAfter: '.' },
    ],
  },
  {
    num: 15,
    id: 'studio',
    title: 'Çözülmemiş bir soruyla ayrılın',
    subtitle: 'Eğitim kurgusu stüdyosu · dört alanın tamamı isteğe bağlıdır',
    act: 'STÜDYO',
    durationMin: 3,
    cumulativeTime: '24:00',
    specimen: 'tension-cube',
    specimenCaption: 'Özgün eğitim kurgusu kartı yalnızca yerel tarayıcı belleğinde kalır; açık bir dışa aktarma yapılmadıkça paylaşılmaz.',
    interactionHint: 'Dilediğiniz alanı doldurun ya da boş bırakın; ortak ekranda kişisel veya hassas bilgi yazmayın.',
    presenterNote: 'Bu etkinliğin özgün bir eğitim kurgusu olduğunu ve dört alanın tamamının isteğe bağlı bırakıldığını duyurun: yer ve zamana bağlı küçük bir kural değişikliği; dışlanma ve bakım yüküyle belirli bir topluluk; gündelik bir nesne ya da belge; yanıtı açık bir stüdyo sorusu. Katılımcılar örnek kartı uyarlayabilir, defterlerine not alabilir, yalnızca sözlü tartışabilir ya da tüm alanları boş bırakabilir. Puanlama, ideolojik yargı ya da zorunlu kimlik bilgisi yoktur. Kart yalnızca tarayıcının yerel belleğinde tutulur; ortak projeksiyon ekranını tüm sınıf gördüğü için kişisel ya da hassas bilgi yazılmamalı, dışa aktarma yalnızca kurgu örnekle gösterilmelidir. Bu sentezi kaynaklardaki yöntemlerin resmî veya geçerliği sınanmış bir aracı gibi sunmayın; bağlantısı verilen Situation Lab oyunu ayrı bir yöntemdir ve özgün kartları burada çoğaltılmaz.',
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
    specimenCaption: 'Açılıştaki kurgusal ulaşım fişine dönüş.',
    interactionHint: 'Bir varsayım, bir topluluk ve bir açık soru; sessiz yanıtlar da eşit derecede geçerlidir.',
    blocks: [
      { heading: 'Bir varsayım', text: 'İlk tasarım görevi neyi sorgulamadan olağan kabul etti?' },
      { heading: 'Bir topluluk', text: 'Kimin zamanı, emeği veya söz hakkı görünmez bırakıldı?' },
      { heading: 'Bir soru', text: 'Sonraki stüdyo araştırmanız hangi gerilimi açık tutmalı?' },
    ],
    presenterNote: '25 dakikalık ana akışı bu slaytta kapatın. Açılıştaki kurgusal ulaşım fişini ve verimlilik brief’ini kısaca hatırlatın; sınıftan bir varsayım, etkilenen bir topluluk ve yanıtı açık bir stüdyo sorusu düşünmesini isteyin, sessiz yanıtları da açıkça kabul edin. Amaç gelecek tahmini ustalığı ya da “daha iyi” bir geleceği kanıtlamak değil, konumlanmış nesne okuması ve üretken bir stüdyo sorusu kurabilmektir. Kanıt sınırını incelenen kaynaklarla sınırlı tutun: Araştırmalar belirli atölye bağlamlarında müzakereyi desteklediğini gösterse de sergilerin tek başına uzun vadeli politika ya da piyasa dönüşümü yarattığını bu kaynaklar kanıtlamaz; elbette hiçbir yerde böyle bir kanıt olamayacağı da iddia edilmez. 17. ve 18. slaytların ana sürenin dışında kalan isteğe bağlı başvuru sayfaları olduğunu belirtin ve uzun soluklu üretim çalışmasını sonraki stüdyo oturumuna bırakın.',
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
    subtitle: 'İsteğe bağlı başvuru dizini',
    act: 'STÜDYO',
    durationMin: 0,
    cumulativeTime: 'Ek · isteğe bağlı (1–3 dk)',
    specimen: 'archive-grid',
    specimenCaption: 'Karşılaştırmalı okuma dizini; on iki projeyi birden özetleme girişimi değil.',
    interactionHint: 'Bir kart seçin; künyeyi ve düşünce geleneğini inceleyin. Dış medya açılması gerekmez.',
    presenterNote: 'Bu sayfa 25 dakikalık ana akışın dışındadır; yalnızca sınıf için yararlıysa 1–3 dakika ekleyin. On iki projeyi hızla anlatmak yerine tematik bir okuma dizini olarak kullanın ve her örneğin kendi düşünce geleneğini koruyun. Ayrıntılı künyelerde Growth Assembly için Alexandra Daisy Ginsberg ve Sascha Pohflepp’in yanında illüstratör Sion Ap Tomos’u (2009); Superflux için Anab Jain ve Jon Ardern’i; Black Quantum Futurism için Rasheedah Phillips ve Camae Ayewa’yı anın. IP//AI belgesini tek bir isme indirmeden editör Jason Edward Lewis ve katkı sunanlar biçiminde belirtin; Black Trans Archive işinin tam adının WE ARE HERE BECAUSE OF THOSE THAT ARE NOT olduğunu koruyun. Dış bağlantıları açmadan önce içerik notu verin: Tiger Penis Project anatomik heykeller; Ecologies of Care ise üreme emeği, fetüs ve domuz rahmi imgeleri içerir. Dış medya açmak zorunlu değildir. The Thing From The Future ilgili bir sınıf yöntemidir; on üçüncü eser ya da erişim kapısını yeniden kurma gerekçesi değildir ve CC BY-NC-SA 2.0 lisanslı v1.0 kartları burada çoğaltılmaz.',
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
    subtitle: 'Kısa okuma rotası · tam kaynakça raporlardadır',
    act: 'STÜDYO',
    durationMin: 0,
    cumulativeTime: 'Ek · isteğe bağlı (1–2 dk)',
    specimen: 'lineages',
    specimenCaption: 'Tematik okuma rotaları; her iddianın birincil bağlantısı kendi slaytında yer alır.',
    interactionHint: 'Bir rota seçin; yerel raporlar ve PDF dış siteye çıkmadan açılabilir.',
    presenterNote: 'Ana sürenin dışında kalan isteğe bağlı bir başvuru sayfasıdır; 1–2 dakikada yönlendirme yapabilir ya da ders sonrası erişime açık bırakabilirsiniz. Her iddianın birincil kaynağı kendi slaytında yer alır; burası tam kaynakça değil, hızlı bir okuma rotasıdır. Yerel araştırma raporları kaynak doğrulamalarını, kanıt sınırlarını ve telif notlarını eksiksiz taşır. Speculative Everything yerel PDF kopyasında basılı sayfa numarasına 11 eklenir. Ulaşım fişi, analitik şemalar, konum okumaları ve doldurulmuş stüdyo kartı özgün eğitim malzemeleridir; üçüncü taraf proje belgelerinin kopyası değildir. Bu sunum dış kaynaklardaki görsel, ses veya videoları yeniden yayımlama izni vermez; herkese açık çevrimiçi erişim ile açık lisans aynı şey değildir ve eserlerin rıza sınırları korunur. Ana slaytlar ve yerel kaynaklar hiçbir dış site açılmadan çevrimdışı da yürütülebilir.',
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
  { id: 'kutu', label: 'Kutu', example: 'Ortogonal kutu', reading: 'Düz yüzeyler ve dik açılar, nesneyi kapalı bir mekanik muhafaza olarak okumayı kolaylaştırır.', question: 'Bu kabın içinde ne bekleriz?' },
  { id: 'egri', label: 'Eğri', example: 'Canon T90', reading: 'Biyodinamik kıvrımlı gövde, insan elinin nesneye nasıl oturacağını biçim üzerinden tarif eder.', question: 'Bu biçim hangi eli varsayar?' },
  { id: 'dongu', label: 'Döngü', example: 'Microbial Home', reading: 'Ev işleri metabolik bir döngüyle bağlandığında bir sürecin atığı diğerinin girdisine dönüşür.', question: 'Bu döngüyü kim sürdürür?' },
  { id: 'buyume', label: 'Büyüme', example: 'Growth Assembly', reading: 'Parçaların fabrikada değil bitkilerde yetiştiği bu kurgu, üretim ile tarım arasındaki sınırı sarsar.', question: 'Üretim nerede başlar?' },
  { id: 'yetki', label: 'Yetki', example: 'Growth Assembly üzerine soru', reading: 'Yetiştirilen ürünler, biyoteknolojik üretim üzerindeki söz hakkını kamusal tartışmaya açar.', question: 'Kim karar verir, kim reddedebilir?' },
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
  { name: 'Digitarians', vehicle: 'Digicars', specimen: 'umk-digicar', rule: 'Hareketliliği bireysel sözleşmeler ve anlık piyasa fiyatlandırması düzenler.', tension: 'Kolektif erişim hakları doğrudan satın alma gücüne bağlanır.', question: 'Ödeme yapmadan ya da veri paylaşmadan kim yolculuk edebilir?', document: 'Yolculuk dökümü', entries: [['Erişim', 'Yolculuk başına ödeme'], ['Veri koşulları', 'Bireysel sözleşmeyle belirlenir'], ['Öncelik', 'Satın alınan bir hizmet']] },
  { name: 'Bioliberals', vehicle: 'Biocars', specimen: 'umk-biocar', rule: 'Biyolojik deneyler ve kendi kendine yeterlilik ulaşım kültürünü biçimlendirir.', tension: 'Canlı ulaşım araçları sürekli malzeme, zaman ve bakım emeği gerektirir.', question: 'Bu sistemlerin bakımını kim üstlenir, erişimi kim denetler?', document: 'Biocar bakım kaydı', entries: [['Araç', 'Tankta yetiştirilmiş Biocar'], ['Yolculuk', 'Yavaş ve kaynaklara bağımlı'], ['Hizmet', 'Sürekli biyolojik bakım']] },
  { name: 'Anarcho-Evolutionists', vehicle: 'Very Large Bikes', specimen: 'umk-bike', rule: 'Bedensel ve ekolojik uyarlanma, hızın yerine kolektif hareketliliği koyar.', tension: 'Kendi kendine yeterlilik normu, yeni bedensel erişim engelleri üretebilir.', question: 'Farklı bedenlere ve destek gereksinimlerine sahip kişiler nasıl katılabilir?', document: 'Yolculuk hazırlığı', entries: [['Araç', 'Very Large Bike'], ['Hazırlık', 'Uyum ve bakım'], ['Destek', 'Araştırılacak bir soru']] },
  { name: 'Communo-Nuclearists', vehicle: '3 km’lik toryumla çalışan tren', specimen: 'umk-train', rule: 'Ortak nükleer altyapı, sıfır büyümeyi benimseyen bir toplumu ayakta tutar.', tension: 'Paylaşılan dev sistem, bireysel ayrılma ve tercih özgürlüğünü daraltır.', question: 'Uzun erimli nükleer sorumluluğu kim yönetir ve denetler?', document: 'Ortak yolculuk bildirimi', entries: [['Araç', '3 km’lik nükleer tren'], ['Altyapı', 'Kolektif olarak paylaşılır'], ['Büyüme', 'Bilinçli olarak sınırlandırılır']] },
]

export const AUDIT_QUESTIONS = [
  { title: 'Temizliği ve onarımı kim yapar?', first: 'Gündelik bakım; düzenli zaman, teknik beceri ve yedek parça gerektirir.', second: 'Bu emeğin karşılığı ödenmezse kimin gündelik imkânları daralır?' },
  { title: 'Kim dışarıda kalır?', first: 'Yetiştirme düzeneği için ek alan, su, elektrik ve güvenceli barınma gerekir.', second: 'Hane içi uyum çabaları, ev sahipleri ile kiracılar arasındaki eşitsizliği büyütür mü?' },
  { title: 'Hangi geçici çözüm ortaya çıkar?', first: 'Komşular donanımı paylaşabilir ya da parçaları dönüşümlü kullanabilir.', second: 'Bu paylaşımı kim düzenler, riski kim üstlenir, anlaşmazlıkları kim çözer?' },
  { title: 'Hangi mücadele görünmez olur?', first: 'Anlatı, yapısal gıda güvencesizliğini hanenin kendi sorumluluğuna indirgeyebilir.', second: 'Hangi kamusal yükümlülükler ya da mevcut topluluk pratikleri çerçevenin dışında kalır?' },
]

export const STANDPOINT_POSITIONS = [
  { key: 'investor', title: 'Bir ulaşım yatırımcısı', concern: 'Öngörülebilir gelir akışı, düzenleyici güvence ve kamusal meşruiyet.', preference: 'Bu gelir modelinden kim yararlanır, kim buna itiraz edebilir?' },
  { key: 'worker', title: 'Gece vardiyasında çalışanların derneği', concern: 'Güvenilir gece seferleri, karşılanabilir ücretler ve veri mahremiyeti.', preference: 'Üyeler hangi güvenceleri talep eder; yine de kim dışarıda kalır?' },
] as const

export const STANDPOINT_LENSES = {
  Muhtemel: 'Bu beklentiyi hangi kanıtlar destekler; hangi kırılma onu kesintiye uğratabilir?',
  Makul: 'Hangi varsayımlar bu senaryoyu inandırıcı kılar; hangileri henüz sınanmadı?',
  Mümkün: 'Bunun gerçekleşebilmesi için bugün nelerin değişmesi gerekir?',
} as const

export const ARTIFACT_STAGES = [
  { title: 'Nesnenin ayrıntısı', text: 'Evde gıda yetiştirme döngüsü; düzenli su, ışık, alan, zaman ve bakım emeği gerektirir. Bu bağımlılıkları hangi toplumsal düzen sürdürebilir?' },
  { title: 'Bağlamı', text: 'Superflux’ın Mitigation of Shock (Londra, 2017–2019) işi, fiilen çalışan yetiştirme sistemlerini 2050 yılındaki kurgusal bir Londra dairesine yerleştirir.' },
  { title: 'İki okuma', text: 'Bir okuma, ev içinde yaratıcı uyum becerisi ve umut görür. Diğeri ise bunu mümkün kılacak güvenceli barınmaya, enerjiye, alana ve zamana kimin sahip olduğunu sorar.' },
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
  { title: 'WE ARE HERE BECAUSE OF THOSE THAT ARE NOT (Black Trans Archive)', maker: 'Danielle Brathwaite-Shirley', tradition: 'Siyah trans karşı-arşivcilik', href: 'https://blacktransarchive.com/' },
  { title: 'Growth Assembly', maker: 'Alexandra Daisy Ginsberg ve Sascha Pohflepp (çizim: Sion Ap Tomos)', tradition: 'eleştirel biyo-spekülasyon ve sentetik biyoloji', href: GROWTH },
]

export interface ReadingRoute {
  heading: string
  links: SourceItem[]
}

export const READING_ROUTES: ReadingRoute[] = [
  { heading: 'Yerel okumalar', links: [{ label: 'Türkçe rapor', href: TR_REPORT }, { label: 'English report', href: EN_REPORT }, { label: 'Kitap PDF', href: SE(12) }] },
  { heading: 'Dunne & Raby · Speculative Everything', links: [{ label: 'basılı s. 2–6, 44', href: SE(13) }, { label: '28–29', href: SE(39) }, { label: '90–94', href: SE(101) }, { label: '173–188', href: SE(184), textAfter: ' (PDF = s. + 11)' }] },
  { heading: 'Colani · Lovegrove · T90', links: [{ label: 'Kitap s. 29 (PDF 40)', href: SE(40) }, { label: 'Colani Arşivi', href: 'https://colani.ch/' }, { label: 'Canon T90', href: CANON_T90 }, { label: 'Lovegrove', href: 'https://www.rosslovegrove.com/' }] },
  { heading: 'Anlam ve yaşayan biyo-tasarım', links: [{ label: 'Semantic Turn', href: 'https://doi.org/10.4324/9780203299951' }, { label: 'Myers', href: 'https://www.biology-design.com/' }, { label: 'Karana vd. (2020)', href: 'https://www.ijdesign.org/index.php/IJDesign/article/view/3957' }, { label: 'Botanica', href: 'https://formafantasma.com/work/botanica' }] },
  { heading: 'Biyo-tekstil ve İstanbul / ıslak donanım', links: [{ label: 'Collet (2017)', href: 'https://doi.org/10.21606/eksig2017.101' }, { label: 'Faber Futures', href: 'https://faberfutures.com/' }, { label: 'Telhan (2017)', href: 'https://doi.org/10.1017/9781316481165.012' }, { label: 'Adamatzky (2022)', href: 'https://doi.org/10.1016/j.biosystems.2021.104588' }] },
  { heading: 'Gelecek yöntemleri', links: [{ label: 'Balagtas, Making Futures Work', href: 'https://www.oreilly.com/library/view/making-futures-work/9781098148898/' }, { label: 'Auger (2013)', href: 'https://doi.org/10.1080/14626268.2013.767276' }] },
  { heading: 'Düşünce gelenekleri ve hesap verebilirlik', links: [{ label: 'Beyond Speculative Design (2021)', href: 'https://speculativeedu.eu/beyond-speculative-design/' }, { label: 'Ginsberg & Pohflepp', href: GROWTH }] },
  { heading: 'Superflux ve Prado/Oliveira', links: [{ label: 'Mitigation of Shock', href: 'https://superflux.in/index.php/work/mitigation-of-shock/' }, { label: 'Prado & Oliveira (2015)', href: 'https://modesofcriticism.org/futuristic-gizmos-conservative-ideals/' }] },
  { heading: 'Lewis vd. · Indigenous Protocol and AI', links: [{ label: 'IP//AI görüş belgesi', href: 'https://www.indigenous-ai.net/position-paper/' }] },
  { heading: 'Critical Design Lab · Remote Access', links: [{ label: 'Remote Access', href: 'https://www.criticaldesignlab.com/project/remote-access-party' }, { label: 'Crip Technoscience Manifesto', href: 'https://doi.org/10.28968/cftt.v5i1.29607' }] },
  { heading: 'Zaman standartları ve ret', links: [{ label: 'Time Zone Protocols', href: 'https://timezoneprotocols.space/about/' }, { label: 'WE ARE HERE BECAUSE OF THOSE THAT ARE NOT (Black Trans Archive)', href: 'https://blacktransarchive.com/' }] },
  { heading: 'Stüdyo yöntemleri', links: [{ label: 'Bendor & Lupetti (2024)', href: 'https://doi.org/10.1007/s10798-024-09908-3' }, { label: 'The Thing From The Future', href: THING }] },
]
