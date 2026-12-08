export type PressureId = 'microgravity' | 'radiation' | 'closed' | 'pathogen' | 'gravity'
export type LineageId = 'orbital' | 'lunar' | 'martian' | 'deepspace' | 'genship' | 'habitat'
export type FeatureId = 'eyes' | 'skin' | 'bone' | 'ear' | 'proportions' | 'hair'
export type HabitatId = 'orbital' | 'lunar' | 'martian' | 'genship' | 'artificial'

export interface EnvironmentalPressure {
  id: PressureId
  title: string
  summary: string
  detail: string
  affectedLineages: LineageId[]
  affectedFeatures: FeatureId[]
}

export interface LineageMorph {
  statureBias: number
  limbSlenderness: number
  corticalThickness: number
  ribWidth: number
  cranialElongation: number
  ocularScale: number
  vestibularRing: number
  accentHex: number
}

export interface SpaceborneLineage {
  id: LineageId
  name: string
  shortName: string
  environment: string
  gravityG: number
  gravityLabel: string
  heightCm: number
  heightLabel: string
  heightDelta: string
  boneDensityLabel: string
  radiationLabel: string
  image: string
  pressures: PressureId[]
  features: FeatureId[]
  traits: string[]
  diegeticRule: string
  criticalQuestion: string
  dunneRabyLens: string
  morph: LineageMorph
}

export interface AnthropometricReference {
  id: string
  label: string
  gravityLabel: string
  gravityG: number
  heightCm: number
  deltaLabel: string
  lineageId: LineageId | null
}

export interface AnatomicalFeature {
  id: FeatureId
  title: string
  image: string
  pressures: PressureId[]
  primaryLineageId: LineageId
  traits: string[]
}

export interface SpaceHabitat {
  id: HabitatId
  title: string
  telemetry: string
  image: string
  linkedLineageId: LineageId
  adaptation: string
  socialTension: string
}

export const ENVIRONMENTAL_PRESSURES: EnvironmentalPressure[] = [
  {
    id: 'microgravity',
    title: 'Mikro Yerçekimi',
    summary: '0G omurga uzaması, kemik mineral yoğunluğu ve denge değişimi',
    detail:
      'Sürekli ağırlıksızlık omurlar arası diskleri genişletir, yük taşımayan iskelet kaslarını inceltir ve iç kulaktaki denge organını üç boyutlu yönelime göre yeniden kalibre eder.',
    affectedLineages: ['orbital', 'lunar', 'deepspace'],
    affectedFeatures: ['bone', 'ear', 'proportions'],
  },
  {
    id: 'radiation',
    title: 'Kozmik ve Morötesi Radyasyon',
    summary: 'DNA onarımı, koruyucu melanin ve pigment değişimleri',
    detail:
      'Dünya’nın manyetosferi ve kalın atmosferi olmadan maruz kalınan yüksek enerjili parçacıklar; gelişmiş DNA onarım enzimlerini, özelleşmiş melanin varyantlarını ve dirençli kıl dokularını zorunlu kılar.',
    affectedLineages: ['orbital', 'lunar', 'martian', 'deepspace'],
    affectedFeatures: ['skin', 'eyes', 'hair'],
  },
  {
    id: 'closed',
    title: 'Kapalı Ortamlar',
    summary: 'Filtrelenmiş hava, geri dönüştürülmüş su ve yapay ışıkla sirkadiyen döngü',
    detail:
      'Güneş ışığından kopuk kapalı döngü yaşam alanları; gözlerde düşük ışık hassasiyetini, ciltte nem tutma bariyerini ve uyku-uyanıklık ritimlerinin yeniden programlanmasını tetikler.',
    affectedLineages: ['orbital', 'deepspace', 'genship', 'habitat'],
    affectedFeatures: ['eyes', 'skin'],
  },
  {
    id: 'pathogen',
    title: 'Düşük Patojen Maruziyeti',
    summary: 'İzole habitatlarda hedeflenmiş bağışıklık yeniden kalibrasyonu',
    detail:
      'Yalıtılmış ve steril ekosistemler bağışıklık sistemini geniş spektrumlu savunmadan kontrollü mikrobiyom eşiklerine ve hedeflenmiş hücresel yanıtlara doğru dönüştürür.',
    affectedLineages: ['lunar', 'martian', 'genship', 'habitat'],
    affectedFeatures: ['skin'],
  },
  {
    id: 'gravity',
    title: 'Farklı Yerçekimi Rejimleri',
    summary: 'Yörünge 0G, Ay 1/6G, Mars 3/8G ve dönen yapay yerçekimi',
    detail:
      'Her gezegenin ve dönen silindirin özgün çekim ivmesi; boy ortalamasını, kortikal kemik kalınlığını, dolaşım basıncını ve günlük hareket ergonomisini kalıcı biçimde ayrıştırır.',
    affectedLineages: ['orbital', 'lunar', 'martian', 'deepspace', 'genship', 'habitat'],
    affectedFeatures: ['bone', 'ear', 'proportions'],
  },
]

export const SPACEBORNE_LINEAGES: SpaceborneLineage[] = [
  {
    id: 'orbital',
    name: 'Yörünge İnsanı',
    shortName: 'Yörünge',
    environment: 'Uzay istasyonları · Sıfır yerçekimi',
    gravityG: 0.0,
    gravityLabel: '0.00G',
    heightCm: 190,
    heightLabel: '+18 cm / ~190 cm',
    heightDelta: '+18 cm',
    boneDensityLabel: 'Kalsiyum Tutucu / İnce',
    radiationLabel: 'Yüksek',
    image: './images/spaceborne/lineage-orbital.png',
    pressures: ['microgravity', 'radiation', 'closed', 'gravity'],
    features: ['eyes', 'skin', 'bone', 'ear', 'proportions'],
    traits: [
      'Daha uzun, ince ve narin gövde geometrisi',
      'Uzamış kol-bacak segmentleri ve azalmış kas kütlesi',
      'Düşük ışık koşullarına uyarlanmış daha geniş gözler',
      'Radyasyona dirençli pigmentlerle soluk cilt yüzeyi',
      'Gelişmiş kalsiyum tutma ve kemik yoğunluğu koruma mekanizması',
      'Sıfır yerçekiminde üç eksenli hassas denge kontrolü',
      'Yavaşlamış hücresel yaşlanma ritmi',
    ],
    diegeticRule:
      'Yörünge İhtiyati İskân Yönetmeliği §14: Dünya yerçekimine (1.00G) dönüş izni, yalnızca 18 aylık kalsiyum yükleme ve damar direnci rehabilitasyonunu tamamlayan yurttaşlara verilir.',
    criticalQuestion:
      'İnsan bedeni seçilen yörüngeye göre yeniden biçimlendiğinde, “Dünya’ya dönüş hakkı” doğuştan gelen bir insan hakkı olmaktan çıkıp tıbbi bir izne mi dönüşür?',
    dunneRabyLens:
      'Tercih Edilen Gelecek ve Biyolojik Yurttaşlık — Çevresel uyumun yurttaşlık haklarını ve gezegenler arası hareket özgürlüğünü yeniden sınırlandırması.',
    morph: {
      statureBias: 1.05,
      limbSlenderness: 0.76,
      corticalThickness: 0.78,
      ribWidth: 0.89,
      cranialElongation: 1.09,
      ocularScale: 1.24,
      vestibularRing: 1.32,
      accentHex: 0x7bb3ff,
    },
  },
  {
    id: 'lunar',
    name: 'Ay İnsanı',
    shortName: 'Ay',
    environment: 'Ay kubbeleri ve lav tüpü kentleri · 1/6 yerçekimi',
    gravityG: 0.17,
    gravityLabel: '0.17G (1/6G)',
    heightCm: 182,
    heightLabel: '+10 cm / ~182 cm',
    heightDelta: '+10 cm',
    boneDensityLabel: 'Güçlü Tendon / Hafif',
    radiationLabel: 'Orta-Yüksek',
    image: './images/spaceborne/lineage-lunar.png',
    pressures: ['microgravity', 'radiation', 'pathogen', 'gravity'],
    features: ['eyes', 'skin', 'bone', 'proportions'],
    traits: [
      'Zayıf, uzun boylu ve düşük kütleli vücut yapısı',
      'Düşük çekimli sıçrama yüküne uyumlu güçlü kemik ve tendonlar',
      'Ay regolit tozuna dirençli cilt ve mukozal bariyerler',
      'Uzun Ay geceleri için gelişmiş gece görüşü',
      'Güçlendirilmiş radyasyon sonrası hücresel onarım',
      'Daha verimli oksijen kullanımı ve düşük kas kütlesi gereksinimi',
    ],
    diegeticRule:
      'Ay Regolit Hava Kilidi Tüzüğü §7: Yeraltı tarım galerilerine giren her sakin, elektrostatik toz bariyerini ve oksijen tüketim kotasını altı saatte bir biyometrik kontrolden geçirmek zorundadır.',
    criticalQuestion:
      'Kapalı kubbe kentlerinde düşük oksijen tüketen bedenler kurumsal avantaj kazandıkça, metabolik verimlilik yeni bir toplumsal eşitsizlik ölçütüne dönüşür mü?',
    dunneRabyLens:
      'UmK Ekolojik Yurttaşlık ve Bakım Emeği — Kaynak kıtlığının doğrudan beden ergonomisi ve gündelik hijyen protokolleriyle yönetilmesi.',
    morph: {
      statureBias: 1.02,
      limbSlenderness: 0.85,
      corticalThickness: 0.9,
      ribWidth: 0.94,
      cranialElongation: 1.05,
      ocularScale: 1.18,
      vestibularRing: 1.18,
      accentHex: 0x9ac6ff,
    },
  },
  {
    id: 'martian',
    name: 'Mars İnsanı',
    shortName: 'Mars',
    environment: 'Mars yerleşimleri · 3/8 yerçekimi',
    gravityG: 0.38,
    gravityLabel: '0.38G (3/8G)',
    heightCm: 168,
    heightLabel: '-4 cm / ~168 cm',
    heightDelta: '-4 cm',
    boneDensityLabel: 'Yoğun Kortikal',
    radiationLabel: 'Kritik',
    image: './images/spaceborne/lineage-martian.png',
    pressures: ['radiation', 'pathogen', 'gravity'],
    features: ['skin', 'bone', 'proportions', 'hair'],
    traits: [
      'Daha güçlü, kompakt ve dayanıklı gövde mimarisi',
      'Yüksek alyuvar ve oksijen taşıma verimliliği',
      'Mars tozuna ve yoğun morötesi ışınıma dirençli cilt yapısı',
      'Gelişmiş demir metabolizması ve üstün ısı düzenlemesi',
      'Daha dirençli bağışıklık sistemi',
      'Yörünge insanına kıyasla daha kompakt boy ortalaması',
    ],
    diegeticRule:
      'Kızıl Vadi Radyasyon Nöbeti Protokolü §22: Güneş fırtınası sırasında dış yüzey onarım vardiyaları yalnızca yüksek kortikal yoğunluklu Mars yerlilerine açılır; diğer sakinler yeraltı kalkanında kalır.',
    criticalQuestion:
      'Gezegensel dayanıklılık için evrimleşen veya seçilen biyolojik özellikler, yüksek riskli dış bakım emeğinin kime devredileceğini meşrulaştıran bir ayrım aracına mı dönüşür?',
    dunneRabyLens:
      'Z2 Yadırgatma Bandı ve Risk Bölüşümü — “Dayanıklı beden” söyleminin arkasındaki görünmez emek ve gezegensel sınıf ayrımı.',
    morph: {
      statureBias: 0.94,
      limbSlenderness: 1.16,
      corticalThickness: 1.24,
      ribWidth: 1.12,
      cranialElongation: 0.97,
      ocularScale: 1.04,
      vestibularRing: 1.02,
      accentHex: 0xff6b4a,
    },
  },
  {
    id: 'deepspace',
    name: 'Derin Uzay İnsanı',
    shortName: 'Derin Uzay',
    environment: 'Uzun menzilli uzay araçları · Çok kuşaklı',
    gravityG: 0.1,
    gravityLabel: 'Çok Kuşaklı 0.10G',
    heightCm: 178,
    heightLabel: '+6 cm / ~178 cm',
    heightDelta: '+6 cm',
    boneDensityLabel: 'Hafifletilmiş Kafes',
    radiationLabel: 'Aşırı Kozmik',
    image: './images/spaceborne/lineage-deepspace.png',
    pressures: ['microgravity', 'radiation', 'closed', 'gravity'],
    features: ['eyes', 'skin', 'bone', 'ear'],
    traits: [
      'Gelişmiş radyasyon direnci sağlayan özelleşmiş melanin varyantları',
      'Yüksek verimli DNA hasar onarım enzimleri',
      'Doğal güneş sirkadiyen ritmine bağlılığın büyük ölçüde azalması',
      'Karanlık derin uzay koşulları için daha iri gözler ve keskin düşük ışık görüşü',
      'Geri dönüştürülmüş kapalı besin döngüsüne uyarlanmış metabolizma',
      'Uzun süreli yalıtım için nöral uyum ve yapay seçilimle çeşitlenen dış görünüm',
    ],
    diegeticRule:
      'Yıldızlararası Seyir Zaman Çizelgesi §3: Gemi içinde 24 saatlik Dünya günü yerine 9 saatlik üç vardiya döngüsü geçerlidir; sirkadiyen uyumsuzluk bildiren mürettebat yapay melatonin kalibrasyonuna alınır.',
    criticalQuestion:
      'Güneşin hiç doğmadığı bir rotada biyolojik saat mühendislikle yeniden yazıldığında, insanın zaman ve dinlenme hakkı kimin tasarım kararıdır?',
    dunneRabyLens:
      'Kronopolitika ve Anlamsal Gradyan (Z2–Z3) — Gezegensel zamanın silinmesiyle bedenin kurumsal vardiya mimarisine uyarlanması.',
    morph: {
      statureBias: 1.01,
      limbSlenderness: 0.88,
      corticalThickness: 0.85,
      ribWidth: 0.93,
      cranialElongation: 1.07,
      ocularScale: 1.34,
      vestibularRing: 1.26,
      accentHex: 0xffc857,
    },
  },
  {
    id: 'genship',
    name: 'Kuşak Gemisi İnsanı',
    shortName: 'Kuşak Gemisi',
    environment: 'Çok yüzyıllık yolculuklar · Kapalı döngü',
    gravityG: 0.25,
    gravityLabel: 'Kapalı Döngü 0.25G',
    heightCm: 174,
    heightLabel: '+2 cm / ~174 cm',
    heightDelta: '+2 cm',
    boneDensityLabel: 'Dengeli / Düşük Yük',
    radiationLabel: 'Kalkanlı Orta',
    image: './images/spaceborne/lineage-genship.png',
    pressures: ['closed', 'pathogen', 'gravity'],
    features: ['eyes', 'skin', 'ear', 'hair'],
    traits: [
      'Tamamen kapalı döngü yaşam alanları için optimize edilmiş fizyoloji',
      'Doğal güneş ışığına düşük bağımlılık ve yeniden biçimlenmiş uyku döngüleri',
      'Çok kuşaklı kapalı yaşam için artırılmış psikolojik dayanıklılık',
      'Yüksek metabolik verimlilik ve düşük kaynak kaybı',
      'Gemi nüfus dengesine duyarlı esnek üreme biyolojisi',
      'Gemi kültürü ve tasarım seçimleriyle geniş biçimde çeşitlenen dış görünüm',
    ],
    diegeticRule:
      'Kuşak Gemisi Nüfus ve Hafıza Sözleşmesi §11: Hedef gezegeni yaşamı boyunca göremeyecek ara kuşaklar, doğdukları yıl geminin yaşam destek altyapılarından birinin ömür boyu bakım sorumluluğunu devralır.',
    criticalQuestion:
      'Hiç onay vermediği bir yolculuğun ortasında doğan kuşakların bedeni ve psikolojisi gemiye göre uyarlandığında, tasarım etiğinde rıza nasıl tanımlanır?',
    dunneRabyLens:
      'Eleştirel Gelecekler ve Kuşaklararası Sözleşme — Tasarımın yalnızca bugünün nesnesini değil, doğmamış kuşakların varoluş koşullarını kurması.',
    morph: {
      statureBias: 0.99,
      limbSlenderness: 0.96,
      corticalThickness: 0.95,
      ribWidth: 0.98,
      cranialElongation: 1.03,
      ocularScale: 1.15,
      vestibularRing: 1.12,
      accentHex: 0x7bb3ff,
    },
  },
  {
    id: 'habitat',
    name: 'Yapay Habitat İnsanı',
    shortName: 'Yapay Habitat',
    environment: 'Dönen silindir habitatlar · Değişken yapay yerçekimi',
    gravityG: 0.85,
    gravityLabel: 'Dönen 0.85G',
    heightCm: 173,
    heightLabel: '~173 cm',
    heightDelta: '+1 cm',
    boneDensityLabel: 'Dünya’ya Yakın',
    radiationLabel: 'Düşük / Kalkanlı',
    image: './images/spaceborne/lineage-habitat.png',
    pressures: ['closed', 'pathogen', 'gravity'],
    features: ['ear', 'proportions', 'hair', 'skin'],
    traits: [
      'Dengeli beden oranları ve Dünya insanına en yakın görünüm',
      'Farklı halkalardaki değişken yapay yerçekimi rejimlerine uyum',
      'Geniş ten tonu, saç dokusu ve kültürel estetik çeşitliliği',
      'Coriolis ivmesine dayanıklı güçlü kalp-damar ve vestibüler sistem',
      'Her habitatın iklimi ve kültürüyle ayrışan yüksek fenotipik çeşitlilik',
    ],
    diegeticRule:
      'O’Neill Silindiri Katman Geçiş Tarifesi §5: Merkezdeki 0.10G rekreasyon ekseninden dış çeperdeki 0.85G konut halkasına geçiş, vestibüler baş dönmesi sensörü onayına bağlıdır.',
    criticalQuestion:
      'Dönen bir silindirde merkeze yakın düşük çekimli katmanlarla dış çeperin fiziği ayrıştığında, mimari geometri yeni bir mekânsal hiyerarşi üretir mi?',
    dunneRabyLens:
      'A/B Manifestosu ve Tasarlanmış Doğa — “Dünya’ya en benzer” yapay ekosistemin dahi hangi normatif estetik ve sınıfsal kabulleri taşıdığını görünür kılmak.',
    morph: {
      statureBias: 1.0,
      limbSlenderness: 1.0,
      corticalThickness: 1.02,
      ribWidth: 1.01,
      cranialElongation: 1.0,
      ocularScale: 1.02,
      vestibularRing: 1.22,
      accentHex: 0xffc857,
    },
  },
]

export const ANTHROPOMETRIC_REFERENCES: AnthropometricReference[] = [
  {
    id: 'earth',
    label: 'Dünya Bugün',
    gravityLabel: '1.00G',
    gravityG: 1.0,
    heightCm: 172,
    deltaLabel: 'Referans',
    lineageId: null,
  },
  {
    id: 'orbital',
    label: 'Yörünge 0G',
    gravityLabel: '0.00G',
    gravityG: 0.0,
    heightCm: 190,
    deltaLabel: '+18 cm',
    lineageId: 'orbital',
  },
  {
    id: 'lunar',
    label: 'Ay 1/6G',
    gravityLabel: '0.17G',
    gravityG: 0.17,
    heightCm: 182,
    deltaLabel: '+10 cm',
    lineageId: 'lunar',
  },
  {
    id: 'martian',
    label: 'Mars 3/8G',
    gravityLabel: '0.38G',
    gravityG: 0.38,
    heightCm: 168,
    deltaLabel: '-4 cm',
    lineageId: 'martian',
  },
  {
    id: 'deepspace',
    label: 'Derin Uzay',
    gravityLabel: '0.10G',
    gravityG: 0.1,
    heightCm: 178,
    deltaLabel: '+6 cm',
    lineageId: 'deepspace',
  },
]

export const ANATOMICAL_FEATURES: AnatomicalFeature[] = [
  {
    id: 'eyes',
    title: 'Gözler',
    image: './images/spaceborne/feature-eyes.png',
    pressures: ['radiation', 'closed'],
    primaryLineageId: 'deepspace',
    traits: [
      'Daha geniş iris açıklığı ve artırılmış ışık toplama kapasitesi',
      'Loş yapay habitatlarda gelişmiş düşük ışık ve gece görüşü',
      'Uzun süreli gösterge ve sensör okumasında azalmış göz yorgunluğu',
      'Çoğunlukla daha açık veya yansıtıcı koruyucu pigment dokusu',
    ],
  },
  {
    id: 'skin',
    title: 'Deri ve Pigment',
    image: './images/spaceborne/feature-skin.png',
    pressures: ['radiation', 'closed', 'pathogen'],
    primaryLineageId: 'deepspace',
    traits: [
      'Kozmik ve morötesi ışınıma dirençli özelleşmiş pigmentler',
      'Azaltılmış UV kaynaklı hücresel hasar ve hızlı bariyer onarımı',
      'Filtrelenmiş kuru habitat havasına uyumlu pürüzsüz cilt dokusu',
      'Yalnızca soluk değil, habitata göre çeşitlenen ton spektrumu',
    ],
  },
  {
    id: 'bone',
    title: 'Kemik Yapısı',
    image: './images/spaceborne/feature-bone.png',
    pressures: ['microgravity', 'gravity'],
    primaryLineageId: 'orbital',
    traits: [
      'Kalsiyum kaybını dengeleyen yeniden düzenlenmiş kemik yoğunluğu',
      'Düşük çekimli sıvı dağılımına uyumlu hafifçe uzamış kafatası formu',
      'Ağırlık-dayanım oranı optimize edilmiş daha hafif, dirençli kafes yapı',
    ],
  },
  {
    id: 'ear',
    title: 'Kulak ve Denge',
    image: './images/spaceborne/feature-ear.png',
    pressures: ['microgravity', 'gravity'],
    primaryLineageId: 'habitat',
    traits: [
      'Sıfır yerçekimi ve dönen silindirler için yeniden kalibre edilmiş vestibüler sistem',
      'Coriolis ivmesine uyarlanmış farklılaşmış iç kulak geometrisi',
      'Doğrusal ve açısal hareket değişimlerine karşı artırılmış mikro hassasiyet',
    ],
  },
  {
    id: 'proportions',
    title: 'Beden Oranları',
    image: './images/spaceborne/feature-proportions.png',
    pressures: ['microgravity', 'gravity'],
    primaryLineageId: 'orbital',
    traits: [
      '0G rejiminde daha uzun, ince gövde ve genişlemiş omurga aralığı',
      'Uzamış kol ve bacak segmentleri ile azaltılmış kaba kas kütlesi',
      'Yaşanılan gezegenin çekim ivmesine göre esneyen orantı mimarisi',
    ],
  },
  {
    id: 'hair',
    title: 'Saç ve Koruyucu Doku',
    image: './images/spaceborne/feature-hair.png',
    pressures: ['radiation'],
    primaryLineageId: 'martian',
    traits: [
      'Statik yüke ve yüzey aşınmasına karşı daha kalın, dirençli saç telleri',
      'Artırılmış UV direnci ve mikro-toz tutmayan yüzey pulcukları',
      'Farklı habitat kültürleri ve tasarım tercihleriyle çeşitlenen renk ve dokular',
    ],
  },
]

export const SPACE_HABITATS: SpaceHabitat[] = [
  {
    id: 'orbital',
    title: 'Yörünge Habitatları',
    telemetry: '0.00G – 0.35G · Dönen İstasyon ve Sıfır Çekim Çekirdeği',
    image: './images/spaceborne/habitat-orbital.png',
    linkedLineageId: 'orbital',
    adaptation:
      'İnsanlık; yapay yerçekimli geniş dönen halkaları, sıfır yerçekimli araştırma bölgelerini ve uzay temelli tarım ekosistemlerini tek bir yörünge mimarisinde birleştirir.',
    socialTension:
      'Sıfır yerçekimi çekirdeğinde çalışma saatleri sınırlıdır; bitki kubbelerinin günlük bakımı hem oksijen kotası hem de mekânsal yönelim terapisidir.',
  },
  {
    id: 'lunar',
    title: 'Ay Kentleri',
    telemetry: '0.17G · Basınçlı Kubbeler ve Yeraltı Lav Tüpleri',
    image: './images/spaceborne/habitat-lunar.png',
    linkedLineageId: 'lunar',
    adaptation:
      'Radyasyon kalkanlı kubbeler ve yeraltı kentleri, düşük yerçekiminin dikey hareket serbestisine uygun yüksek geçitlerle daha uzun ve ince insan bedenlerini biçimlendirir.',
    socialTension:
      'Hava kilitlerinden sızan keskin Ay regoliti tozunun temizlenmesi, kent yaşamının görünmez ama kesintisiz kolektif bakım emeğini oluşturur.',
  },
  {
    id: 'martian',
    title: 'Mars Yerleşimleri',
    telemetry: '0.38G · Regolit Kabuk ve Yeraltı Sera Mahalleleri',
    image: './images/spaceborne/habitat-martian.png',
    linkedLineageId: 'martian',
    adaptation:
      'Toz fırtınalarına, yoğun radyasyona ve düşük çekime dayanacak biçimde tasarlanan yerleşimler, güçlü ve dirençli topluluklar için kompakt sığınak ağları kurar.',
    socialTension:
      'Su buzulu arıtma döngüleri ve dış yüzey radyasyon nöbetleri, hangi topluluk üyelerinin hangi riske maruz kalacağını belirleyen katı kurallarla işler.',
  },
  {
    id: 'genship',
    title: 'Kuşak Gemileri',
    telemetry: '0.25G · Yüzyıllık Kapalı Döngü Hareketli Kent',
    image: './images/spaceborne/habitat-genship.png',
    linkedLineageId: 'genship',
    adaptation:
      'İnsanlar, kendi kendine yeten izole yıldızlararası gemilerde yüzyıllar boyunca hem biyolojik hem kültürel olarak özgün özellikler geliştirir.',
    socialTension:
      'Dışarıya hiçbir maddenin atılamadığı kapalı döngüde onarım, geri dönüşüm ve nüfus dengesi kişisel tercih değil ortak yaşam anayasasıdır.',
  },
  {
    id: 'artificial',
    title: 'Yapay Habitatlar',
    telemetry: '0.60G – 1.00G · Çok İklimli Dönen Silindirler',
    image: './images/spaceborne/habitat-artificial.png',
    linkedLineageId: 'habitat',
    adaptation:
      'Farklı yerçekimi katmanları, tasarlanmış iklimler ve yerel kültürler, tek bir ortak atadan olağanüstü çeşitlilikte insan görünümleri ve yaşam biçimleri üretir.',
    socialTension:
      'Yapay güneş takvimi ve yerçekimi katmanlarının ücretlendirilmesi, “doğal çevre” kavramını doğrudan kamusal ve politik bir tasarım kararına dönüştürür.',
  },
]

export interface MorphTelemetry {
  heightCm: number
  heightM: number
  spineDeltaCm: number
  corticalPct: number
  corticalScale: number
  ribScale: number
  envelopeBulk: number
  cranialElongation: number
  ocularScale: number
  vestibularScale: number
  accentHex: number
}

export function getLineageById(id: string): SpaceborneLineage {
  return SPACEBORNE_LINEAGES.find((l) => l.id === id) ?? SPACEBORNE_LINEAGES[0]
}

export function computeMorphTelemetry(lineageId: string, gravityG: number): MorphTelemetry {
  if (lineageId === 'earth') {
    return {
      heightCm: 172,
      heightM: 1.72,
      spineDeltaCm: 0.0,
      corticalPct: 100,
      corticalScale: 1.0,
      ribScale: 1.0,
      envelopeBulk: 1.0,
      cranialElongation: 1.0,
      ocularScale: 1.0,
      vestibularScale: 1.0,
      accentHex: 0x4a79bb,
    }
  }
  const lineage = getLineageById(lineageId)
  const g = Math.min(1, Math.max(0, gravityG))
  const gDelta = g - lineage.gravityG
  const heightCm = Math.round(Math.min(198, Math.max(158, lineage.heightCm - gDelta * 16)))
  const spineDeltaCm = Number(((1 - g) * 6.4 - 0.8 + (lineage.morph.statureBias - 1) * 18).toFixed(1))
  const corticalScale = Math.min(1.36, Math.max(0.72, lineage.morph.corticalThickness * (1 + gDelta * 0.34)))
  const corticalPct = Math.round(corticalScale * 100)
  const ribScale = Math.min(1.22, Math.max(0.84, lineage.morph.ribWidth * (1 + gDelta * 0.16)))
  const envelopeBulk = Math.min(1.24, Math.max(0.72, lineage.morph.limbSlenderness * (1 + gDelta * 0.24)))
  const cranialElongation = Math.min(1.14, Math.max(0.94, lineage.morph.cranialElongation * (1 - gDelta * 0.05)))
  const vestibularScale = Math.min(1.42, Math.max(0.95, lineage.morph.vestibularRing * (1 - gDelta * 0.14)))

  return {
    heightCm,
    heightM: heightCm / 100,
    spineDeltaCm,
    corticalPct,
    corticalScale,
    ribScale,
    envelopeBulk,
    cranialElongation,
    ocularScale: lineage.morph.ocularScale,
    vestibularScale,
    accentHex: lineage.morph.accentHex,
  }
}
