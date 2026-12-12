export type SpecimenKind =
  | 'receipt' | 'ab-prism' | 'lineages' | 'colani-morph' | 'bio-gradient'
  | 'umk-digicar' | 'umk-biocar' | 'umk-bike' | 'umk-train'
  | 'futures-cone' | 'standpoints' | 'hydro-pod' | 'contested-split'
  | 'relational-weave' | 'time-rings' | 'maintenance-loop'
  | 'tension-cube' | 'archive-grid'

export interface QuizQuestion {
  id: number
  topic: string
  question: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  timeLimitSec: number
  explanation: string
  specimenKind: SpecimenKind
}

export const LIVE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Provokasyon · Kurgusal fiş',
    question: 'Açılıştaki Digiland yolculuk makbuzu neyin örneğidir?',
    options: [
      'Dunne & Raby’nin UmK için ürettiği özgün nesne',
      'UmK’den esinlenen, bu derse özgü eğitim kurgusu',
      'Gerçek bir ulaşım şirketinin tarifesi',
      'Voros’un gelecek konisinden bir kategori',
    ],
    correctIndex: 1,
    timeLimitSec: 20,
    explanation: 'Fiş, United Micro Kingdoms: A Design Fiction (2013) eserinden esinlenen özgün bir eğitim kurgusudur; Dunne ve Raby’nin özgün nesnesi veya gerçek bir tarife değildir.',
    specimenKind: 'receipt',
  },
  {
    id: 2,
    topic: 'Provokasyon · Kaynak',
    question: 'Speculative Everything’in açılışındaki “Dreams are powerful…” alıntısı kime aittir?',
    options: ['Anthony Dunne', 'Fiona Raby', 'Stephen Duncombe', 'Joseph Voros'],
    correctIndex: 2,
    timeLimitSec: 25,
    explanation: 'Alıntı Stephen Duncombe’a aittir (2007, s. 182); Dunne & Raby (2013) onu basılı s. 1’de ve bölüm 1, not 1’de (s. 190) aktarır.',
    specimenKind: 'ab-prism',
  },
  {
    id: 3,
    topic: 'Biyo-eksen · Colani',
    question: 'Hangi kronoloji doğrudur?',
    options: [
      'Passenger Aircraft 1986 · Canon T90 1977 · Microbial Home 2011',
      'Passenger Aircraft 1977 · Canon T90 1986 · Microbial Home 2011',
      'Passenger Aircraft 2011 · Canon T90 1986 · Microbial Home 1977',
      'Passenger Aircraft 1977 · Canon T90 2011 · Microbial Home 1986',
    ],
    correctIndex: 1,
    timeLimitSec: 30,
    explanation: 'Colani’nin Passenger Aircraft tasarımı 1977’ye, Canon T90 1986’ya, Philips Microbial Home 2011’e aittir; aralarında doğrudan bir etki zinciri iddia edilmez.',
    specimenKind: 'colani-morph',
  },
  {
    id: 4,
    topic: 'Biyo-eksen · Anlamsal gradyan',
    question: 'Kutu → Eğri → Döngü → Büyüme → Yetki gradyanının statüsü nedir?',
    options: [
      'Dunne & Raby’nin 2013’te yayımladığı terim',
      'Ölçülmüş bir biyolojik ölçek',
      'Krippendorff’un tanımladığı beş aşamalı kuram',
      'Kaynaklardan beslenen özgün bir ders sentezi',
    ],
    correctIndex: 3,
    timeLimitSec: 30,
    explanation: 'Beş duraklı gradyan; Krippendorff, Myers, Dunne & Raby ve Ginsberg & Pohflepp’ten beslenen özgün bir ders okumasıdır, bu yazarların yayımladığı bir terim değildir.',
    specimenKind: 'bio-gradient',
  },
  {
    id: 5,
    topic: 'Biyo-eksen · United Micro Kingdoms',
    question: 'Hangi UmK dünya–araç eşleşmesi doğrudur?',
    options: [
      'Bioliberals → 3 km’lik toryumla çalışan tren',
      'Digitarians → Very Large Bikes',
      'Communo-Nuclearists → 3 km’lik toryumla çalışan tren',
      'Anarcho-Evolutionists → Biocars',
    ],
    correctIndex: 2,
    timeLimitSec: 25,
    explanation: 'Digitarians → Digicars; Bioliberals → Biocars; Anarcho-Evolutionists → Very Large Bikes; Communo-Nuclearists → 3 km’lik toryumla çalışan tren. Tren asla Bioliberals’a atanmaz.',
    specimenKind: 'umk-train',
  },
  {
    id: 6,
    topic: 'Biyo-eksen · United Micro Kingdoms',
    question: 'Bioliberals dünyasının aracı hangisidir?',
    options: ['Biocars', 'Digicars', 'Very Large Bikes', '3 km’lik toryumla çalışan tren'],
    correctIndex: 0,
    timeLimitSec: 20,
    explanation: 'Bioliberals, yavaş ve organik olarak yetiştirilen Biocars kullanır; bu araçlar sürekli biyolojik bakım gerektirir.',
    specimenKind: 'umk-biocar',
  },
  {
    id: 7,
    topic: 'Biyo-eksen · Gelecek konisi',
    question: '“Projected” ve “Preposterous” terimlerinin doğru kaynağı hangisidir?',
    options: [
      'Dunne & Raby 2013 PPPP’nin ek kategorileri',
      'Stuart Candy’nin özgün koni kategorileri',
      'Phil Balagtas’ın backcasting adımları',
      'Joseph Voros’un (2017) genişletilmiş terimleri',
    ],
    correctIndex: 3,
    timeLimitSec: 25,
    explanation: 'PPPP Dunne & Raby’nin Candy’den uyarlayıp Voros’a atıf yaptığı şemadır; Projected ve Preposterous ise Voros’un (2017) genişletmeleridir, D&R 2013 kategorileri değildir.',
    specimenKind: 'futures-cone',
  },
  {
    id: 8,
    topic: 'Biyo-eksen · Konumlar',
    question: 'PPPP’de “Tercih edilen (Preferable)” neyi sorar?',
    options: [
      'Mevcut koşullarda en olası olanı',
      'Kimin için, kim tarafından arzu edilir bulunduğunu',
      'Mevcut bilimsel bilgiyle mümkün olanı',
      'Gelecek konisinin yüzdelik payını',
    ],
    correctIndex: 1,
    timeLimitSec: 25,
    explanation: 'Tercih edilen normatif bir değer yargısıdır ve muhtemel, makul veya mümkün geleceklerle kesişebilir; yüzdelik bir ölçü değildir.',
    specimenKind: 'standpoints',
  },
  {
    id: 9,
    topic: 'Biyo-eksen · Nesne okuması',
    question: 'Superflux’ın Mitigation of Shock (2017–2019) işi için doğru ifade hangisidir?',
    options: [
      'Çalışan sistemler 2050’yi bilimsel olarak kanıtlar',
      'Bir yerleştirmenin teknik çizimidir',
      'İşleyen gıda sistemlerini kurgusal 2050 Londra dairesine yerleştirir',
      'Devlet eliyle karne dağıtımını önerir',
    ],
    correctIndex: 2,
    timeLimitSec: 25,
    explanation: 'Superflux, işleyen gıda yetiştirme sistemlerini kurgusal bir 2050 dairesine yerleştirir; bir sistemin çalışması o geleceği doğrulamaz.',
    specimenKind: 'hydro-pod',
  },
  {
    id: 10,
    topic: 'Eleştiri · Tartışmalı örnek',
    question: 'Republic of Salivation’a yönelik “felaket turizmi” eleştirisi kime aittir?',
    options: [
      'Luiza Prado & Pedro Oliveira (2015)',
      'Michael Burton & Michiko Nitta',
      'Dunne & Raby',
      'Superflux',
    ],
    correctIndex: 0,
    timeLimitSec: 25,
    explanation: 'Karne önermesi Burton & Nitta’ya (2010–2011), mevcut eşitsizlikleri Batı için distopya olarak çerçeveleme eleştirisi Prado & Oliveira’ya (2015) aittir.',
    specimenKind: 'contested-split',
  },
  {
    id: 11,
    topic: 'Eleştiri · İlişkisellik',
    question: 'Indigenous Protocol and AI (IP//AI) belgesinin doğru künyesi hangisidir?',
    options: [
      'United Micro Kingdoms sergi metni',
      'Tek yazarlı bir Dunne & Raby metni',
      'UK spekülatif tasarımının son aşaması',
      'Jason Edward Lewis ve katkı sunanlar, 2020',
    ],
    correctIndex: 3,
    timeLimitSec: 25,
    explanation: 'IP//AI, editör Jason Edward Lewis ve çok sayıda katkı sunanla (2020) hazırlanmıştır; Birleşik Krallık spekülatif tasarımından ayrı bir düşünce geleneğinde durur.',
    specimenKind: 'relational-weave',
  },
  {
    id: 12,
    topic: 'Eleştiri · Zaman ve ret',
    question: 'Black Trans Archive / WE ARE HERE BECAUSE OF THOSE THAT ARE NOT için doğru ifade hangisidir?',
    options: [
      'Herkese açık genel bir arşivdir',
      'Brathwaite-Shirley’nin eseri; rıza ve ret karşılaşmayı biçimlendirir',
      'Black Quantum Futurism’in zaman protokolüdür',
      'Erişim kapısı sınıfça yeniden kurulabilir',
    ],
    correctIndex: 1,
    timeLimitSec: 30,
    explanation: 'Danielle Brathwaite-Shirley’nin Siyah trans karşı arşivi reddetmeyi bir etkileşim ilkesi olarak kurar; erişim kapısı ziyaret edilmez, yeniden kurulmaz veya aşılmaz.',
    specimenKind: 'archive-grid',
  },
]
