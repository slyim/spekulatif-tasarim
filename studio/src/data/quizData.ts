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
    topic: 'Rüya saati',
    question: 'Rüya saati fikrini bir nesneye dönüştürmenin amacı ne?',
    options: [
      'Alarmı daha kolay kurmak',
      'Uykuyu daha iyi ölçmek',
      'Kaydın sonuçlarını tartışmak',
      'Yeni bir saati satışa hazırlamak',
    ],
    correctIndex: 2,
    timeLimitSec: 20,
    explanation: 'Rüya kaydeden bir saat, özel bir deneyimi kimin görebileceği sorusunu somutlaştırır.',
    specimenKind: 'time-rings',
  },
  {
    id: 2,
    topic: 'Dunne ve Raby',
    question: 'A ve B yaklaşımları arasındaki ilişkiyi hangisi anlatır?',
    options: [
      'İki yaklaşım yan yana var olabilir',
      'B zamanla A’nın yerini alır',
      'A her zaman B’den önce gelir',
      'İkisi de aynı soruna çözüm arar',
    ],
    correctIndex: 0,
    timeLimitSec: 20,
    explanation: 'A sorunlara çözüm ararken B hangi sorunları gözden kaçırdığımızı sorar.',
    specimenKind: 'ab-prism',
  },
  {
    id: 3,
    topic: 'Algısal köprü',
    question: 'Bir tasarım fazla tuhaf görünürse izleyici nasıl tepki verebilir?',
    options: [
      'Satışa çıkmasını bekleyebilir',
      'Gündelik bir ürün sanabilir',
      'Alıştığı işlevleri hemen tanıyabilir',
      '“Bu sadece sanat” deyip geçebilir',
    ],
    correctIndex: 3,
    timeLimitSec: 20,
    explanation: 'İzleyici nesneyi kendi hayatıyla ilişkilendiremezse tasarımın açtığı soruyu da kaçırabilir.',
    specimenKind: 'tension-cube',
  },
  {
    id: 4,
    topic: 'Kadıköy vapuru',
    question: 'Mahremiyet ücretini bir vapur fişinde göstermek kurguyu nasıl etkiler?',
    options: [
      'Tarifenin geçerli olduğunu kanıtlar',
      'Kurguyu gündelik hayata taşır',
      'Yolcunun kayda izin verdiğini gösterir',
      'Rota kaydını kendiliğinden kapatır',
    ],
    correctIndex: 1,
    timeLimitSec: 20,
    explanation: 'Tanıdık bir fiş, yolcunun böyle bir seçimle nerede karşılaşabileceğini gösterir.',
    specimenKind: 'receipt',
  },
  {
    id: 5,
    topic: 'United Micro Kingdoms',
    question: 'Kadıköy vapur fişindeki mahremiyet ücretine hangi ulaşım örneği ilham verdi?',
    options: [
      'Organik olarak yetiştirilen Biocars',
      'Digicars’ın P5 tarifesi',
      'Anarcho-Evolutionists’in bisikletleri',
      'Toryumla çalışan uzun tren',
    ],
    correctIndex: 1,
    timeLimitSec: 25,
    explanation: 'Vapur fişi, Digitarians’ın araç tarifesindeki veri paylaşımı fikrini İstanbul’a taşır.',
    specimenKind: 'umk-digicar',
  },
  {
    id: 6,
    topic: 'İstanbul ve gelecekler',
    question: 'İstanbul örneğinde Gelecekler Konisi’nin sol tarafına hangi soru yerleşir?',
    options: [
      'Mahalleler su üstüne taşınır mı?',
      'Kıyı boyunca otoyol yapılır mı?',
      'Sahil pazarı geceye kayar mı?',
      'Boğaz’a köprü yapılmasaydı ne olurdu?',
    ],
    correctIndex: 3,
    timeLimitSec: 20,
    explanation: 'Koninin sol tarafı, geçmişte farklı bir seçim yapılsaydı bugünün nasıl olabileceğini gösterir.',
    specimenKind: 'futures-cone',
  },
  {
    id: 7,
    topic: 'Biyo-tasarım',
    question: 'BIQ Hamburg’da canlı biyo-tasarımı hangi ayrıntı gösterir?',
    options: [
      'Cephede alglerin yetişmesi',
      'Yapının bir bitkiye benzemesi',
      'Dış yüzeyin organik görünmesi',
      'Kabuğun kıvrımlı olması',
    ],
    correctIndex: 0,
    timeLimitSec: 25,
    explanation: 'BIQ Hamburg’da algler yaşar ve bakım isterken Colani’nin tasarımları doğadan biçim alır.',
    specimenKind: 'bio-gradient',
  },
  {
    id: 8,
    topic: 'Mitigation of Shock',
    question: 'Sebze rafının fanı durduğunda hangi soru bakım emeğini görünür kılar?',
    options: [
      'Raf evin neresinde duruyor?',
      'Fan ne kadar yer kaplıyor?',
      'Kim işini bırakıp rafla ilgilenecek?',
      'Bu rafta hangi sebzeler yetişebiliyor?',
    ],
    correctIndex: 2,
    timeLimitSec: 20,
    explanation: 'Rafla ilgilenen kişi o sırada çalışamazsa bir arıza gelir kaybına dönüşebilir.',
    specimenKind: 'maintenance-loop',
  },
  {
    id: 9,
    topic: 'Audio Tooth Implant',
    question: 'Şeffaf diş maketinin basında gerçek sanılması hangi riski gösterir?',
    options: [
      'Sesin kemikten iletilememesi',
      'Maketin sergide fark edilmemesi',
      'Ürünün kullanımının zorlaşması',
      'Kurgunun aldatmacaya dönüşmesi',
    ],
    correctIndex: 3,
    timeLimitSec: 20,
    explanation: 'MIBEC adıyla sunulan maketi bazı gazeteciler çalışan bir ürün sandı.',
    specimenKind: 'contested-split',
  },
  {
    id: 10,
    topic: 'Growth Assembly',
    question: 'Growth Assembly’de hangi soru kişinin üretime katılmama hakkıyla ilgilidir?',
    options: [
      'Tohumun patentini kim alacak?',
      'Bitkinin bakımını kim üstlenecek?',
      'Bu tohumu reddedebilir miyim?',
      'Hangi parça hangi bitkide yetişecek?',
    ],
    correctIndex: 2,
    timeLimitSec: 25,
    explanation: 'Tohumun sahibi kadar onu kullanmak istemeyen kişinin söz hakkı da önemlidir.',
    specimenKind: 'bio-gradient',
  },
  {
    id: 11,
    topic: 'Remote Access',
    question: 'Remote Access yaklaşımında erişim nasıl sağlanır?',
    options: [
      'Tasarımcı herkes adına karar verir',
      'Katılımcılar erişimi birlikte kurar',
      'Herkes aynı yönteme uyum sağlar',
      'Erişim kararı en sona bırakılır',
    ],
    correctIndex: 1,
    timeLimitSec: 20,
    explanation: 'Katılımcılar neye ihtiyaç duyduklarını paylaşarak erişim koşullarını birlikte şekillendirir.',
    specimenKind: 'relational-weave',
  },
  {
    id: 12,
    topic: 'Ortak Rüya Atölyesi',
    question: 'Rüya Paylaşım Kartı’nı doldururken hangi soru doğrudan rızayla ilgilidir?',
    options: [
      'Kim paylaşmaya izin verdi?',
      'Rüya nerede geçiyor?',
      'Rüyada kimler vardı?',
      'Rüyadan geriye ne kaldı?',
    ],
    correctIndex: 0,
    timeLimitSec: 20,
    explanation: 'Bir rüyayı kaydetmek, onu başkalarıyla paylaşmak için izin alındığı anlamına gelmez.',
    specimenKind: 'time-rings',
  },
]
