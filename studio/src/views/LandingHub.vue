<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SlideSpecimenCanvas from '../three/SlideSpecimenCanvas.vue'
import { COURSE_META } from '../data/slidesData'
import type { SpecimenKind } from '../data/quizData'

const emit = defineEmits<{ navigate: [path: string] }>()

interface HeroSpecimen {
  id: 'earth' | 'orbital' | 'lunar' | 'martian'
  slotClass: string
  title: string
  gravity: string
  shortLabel: string
  footDelta: string
  heightDelta: string
  boneDensity: string
  radiation: string
  plate: string
  heightPct: number
  pressureId: string
  normX: number
  normY: number
}

const heroSpecimens: HeroSpecimen[] = [
  {
    id: 'earth',
    slotClass: 'figure-slot--earth',
    title: 'DÜNYA İNSANI (1.00G)',
    gravity: '1.00G',
    shortLabel: 'Dünya 1G',
    footDelta: 'Referans',
    heightDelta: '0 cm',
    boneDensity: 'NORMAL',
    radiation: 'DÜŞÜK',
    plate: './assets/plates/figure-earth.png',
    heightPct: 79,
    pressureId: 'pathogen',
    normX: 0.90,
    normY: 0.72,
  },
  {
    id: 'orbital',
    slotClass: 'figure-slot--orbital',
    title: 'YÖRÜNGE İNSANI (0.00G)',
    gravity: '0.00G',
    shortLabel: 'Yörünge 0G',
    footDelta: '+18 cm',
    heightDelta: '+18 cm',
    boneDensity: 'DÜŞÜK',
    radiation: 'YÜKSEK',
    plate: './assets/plates/figure-orbital.png',
    heightPct: 91,
    pressureId: 'microgravity',
    normX: 0.08,
    normY: 0.14,
  },
  {
    id: 'lunar',
    slotClass: 'figure-slot--lunar',
    title: 'AY İNSANI (1/6G)',
    gravity: '0.17G',
    shortLabel: 'Ay 1/6G',
    footDelta: '+10 cm',
    heightDelta: '+10 cm',
    boneDensity: 'ORTA',
    radiation: 'ORTA-YÜKSEK',
    plate: './assets/plates/figure-lunar.png',
    heightPct: 86,
    pressureId: 'closed',
    normX: 0.35,
    normY: 0.38,
  },
  {
    id: 'martian',
    slotClass: 'figure-slot--martian',
    title: 'MARS İNSANI (3/8G)',
    gravity: '0.38G',
    shortLabel: 'Mars 3/8G',
    footDelta: '-4 cm',
    heightDelta: '-4 cm',
    boneDensity: 'YOĞUN',
    radiation: 'KRİTİK',
    plate: './assets/plates/figure-martian.png',
    heightPct: 82,
    pressureId: 'radiation',
    normX: 0.62,
    normY: 0.86,
  },
]

interface PressureMode {
  id: string
  label: string
  specimenId: HeroSpecimen['id']
}

const pressureModes: PressureMode[] = [
  { id: 'microgravity', label: 'Mikro Yerçekimi', specimenId: 'orbital' },
  { id: 'radiation', label: 'Radyasyon', specimenId: 'martian' },
  { id: 'closed', label: 'Kapalı Ortam', specimenId: 'lunar' },
  { id: 'pathogen', label: 'Düşük Patojen', specimenId: 'earth' },
  { id: 'gravity', label: 'Farklı Yerçekimi', specimenId: 'lunar' },
]

const selectedFigureId = ref<HeroSpecimen['id']>('orbital')
const selectedPressureId = ref<string>('microgravity')
const sparkCanvas = ref<HTMLCanvasElement | null>(null)

const activeFigure = computed(
  () => heroSpecimens.find((s) => s.id === selectedFigureId.value) ?? heroSpecimens[1]
)

function selectFigure(fig: HeroSpecimen) {
  selectedFigureId.value = fig.id
  selectedPressureId.value = fig.pressureId
}

function selectPressure(mode: PressureMode) {
  selectedPressureId.value = mode.id
  selectedFigureId.value = mode.specimenId
}

// Render a razor-sharp single-line telemetry curve in HTML Canvas (zero background lines, zero large inline SVG)
function drawTelemetryCurve() {
  const el = sparkCanvas.value
  if (!el) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = el.clientWidth || 420
  const h = el.clientHeight || 36
  el.width = Math.round(w * dpr)
  el.height = Math.round(h * dpr)
  const ctx = el.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, w, h)

  const ordered = [heroSpecimens[1], heroSpecimens[2], heroSpecimens[3], heroSpecimens[0]]
  const pts = ordered.map((s) => ({ x: 16 + s.normX * (w - 32), y: 10 + s.normY * (h - 16), id: s.id }))

  const grad = ctx.createLinearGradient(0, 0, w, 0)
  grad.addColorStop(0, '#7BB3FF')
  grad.addColorStop(0.45, '#FFC857')
  grad.addColorStop(1, '#FF3E1F')

  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) {
    const midX = (pts[i - 1].x + pts[i].x) / 2
    ctx.bezierCurveTo(midX, pts[i - 1].y, midX, pts[i].y, pts[i].x, pts[i].y)
  }
  ctx.strokeStyle = grad
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.stroke()

  for (const pt of pts) {
    const active = pt.id === selectedFigureId.value
    if (active) {
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255, 200, 87, 0.55)'
      ctx.lineWidth = 1.2
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, active ? 4 : 2.8, 0, Math.PI * 2)
    ctx.fillStyle = active ? '#FFC857' : '#E6F1FF'
    ctx.fill()
  }
}

let sparkObserver: ResizeObserver | null = null

onMounted(() => {
  drawTelemetryCurve()
  if (typeof ResizeObserver !== 'undefined' && sparkCanvas.value) {
    sparkObserver = new ResizeObserver(() => drawTelemetryCurve())
    sparkObserver.observe(sparkCanvas.value)
  }
})

onBeforeUnmount(() => {
  sparkObserver?.disconnect()
  sparkObserver = null
})

watch(selectedFigureId, drawTelemetryCurve)

const heightRules = [
  { label: '200 cm', topPct: 4 },
  { label: '180 cm', topPct: 24 },
  { label: '160 cm', topPct: 45 },
  { label: '140 cm', topPct: 66 },
  { label: '120 cm', topPct: 87 },
]

const showcaseSpecimens: Array<{ id: SpecimenKind; label: string; desc: string }> = [
  { id: 'colani-morph', label: 'Colani Biyodinamik Morf', desc: 'Kutu biçimini kıran aerodinamik formun sınırları' },
  { id: 'bio-gradient', label: 'Anlamsal Gradyan', desc: 'Tanıdıklık ile yadırgatma arasındaki Z0–Z3 kuşağı' },
  { id: 'umk-biocar', label: 'BioCar (UmK)', desc: 'Biyoliberal mikro krallığın biyofactürlü yavaş aracı' },
  { id: 'futures-cone', label: 'Gelecekler Konisi', desc: 'Muhtemel, Makul, Mümkün ve Tercih Edilen ufuklar' },
  { id: 'receipt', label: 'Digiland Yolculuk Fişi', desc: 'Gündelik bir kâğıt parçasından toplumsal düzen okuması' },
]
const selectedSpecimenIdx = ref(0)
const activeSpecimen = computed(() => showcaseSpecimens[selectedSpecimenIdx.value].id)

const mosaicLineages = [
  { img: './images/spaceborne/lineage-orbital.png', alt: 'Yörünge İnsanı (0G) portresi' },
  { img: './images/spaceborne/lineage-lunar.png', alt: 'Ay İnsanı (1/6G) portresi' },
  { img: './images/spaceborne/lineage-martian.png', alt: 'Mars İnsanı (3/8G) portresi' },
  { img: './images/spaceborne/lineage-deepspace.png', alt: 'Derin Uzay İnsanı portresi' },
  { img: './images/spaceborne/lineage-genship.png', alt: 'Kuşak Gemisi İnsanı portresi' },
  { img: './images/spaceborne/lineage-habitat.png', alt: 'Yapay Habitat İnsanı portresi' },
]

const widerAtlasCards = [
  {
    title: 'Morfogenez: Haeckel ve D’Arcy Thompson',
    summary: 'Ernst Haeckel’in (1899–1904) radyolarya çizimleri ve D’Arcy Thompson’ın (1917) On Growth and Form eseri, canlı simetri ve büyüme fiziğinin tasarım morfolojisindeki temelidir.',
    refLabel: 'Kunstformen der Natur · On Growth and Form',
  },
  {
    title: 'Colani ve Ross Lovegrove (Biyodinamik)',
    summary: 'Luigi Colani (1977/1986) el yontusu aerodinamik kabuklarla; Ross Lovegrove CAD/CNC tabanlı Organik Özselcilik ile kutuyu kırdı—ikisi de hâlâ cansız polimerde kalır.',
    refLabel: 'colani.ch · rosslove' + 'grove.com',
    href: 'https://colani.ch/',
  },
  {
    title: 'Formafantasma, Collet ve Natsai Audrey Chieza',
    summary: 'Botanica (2011) petrol-öncesi reçineleri; Carole Collet’in Biolace’i kök-tekstil hibritini; Faber Futures ise Streptomyces bakterileriyle boyamayı araştırır.',
    refLabel: 'formafantasma.com · faberfutures.com',
    href: 'https://formafantasma.com/work/botanica',
  },
  {
    title: 'Elvin Karana ve DREAM: Yaşayan Nesneler',
    summary: 'Karana, Barati ve Giaccardi (2020), öldürülmeden kullanım boyunca yaşayan nesneler için Living Aesthetics, Mutualistic Care ve Habitabilities kavramlarını tanımlar.',
    refLabel: 'International Journal of Design, 14(3)',
    href: 'https://www.ijdesign.org/index.php/IJDesign/article/view/3957',
  },
  {
    title: 'Orkan Telhan ve İstanbul Tasarım Bienali',
    summary: '2016 30-Day Simit Diet ve 2020 Microbial Fruits of Istanbul işleri, mikrobiyom ve sentetik biyoloji siyasetini İstanbul’un bostan ve simit kültürüne taşır.',
    refLabel: 'DOI: 10.1017/9781316481165.012',
    href: 'https://doi.org/10.1017/9781316481165.012',
  },
  {
    title: 'Andrew Adamatzky ve Organoid Islak Yazılım',
    summary: 'Adamatzky (2022–2025) mantar miselyumu elektroniğini ve rezervuar hesaplamasını araştırır; Cortical Labs CL1 (2025) ile birlikte donör rızası ve yaşam etikleri gündeme gelir.',
    refLabel: 'DOI: 10.1016/j.biosystems.2021.104588',
    href: 'https://doi.org/10.1016/j.biosystems.2021.104588',
  },
]
</script>

<template>
  <div>
    <!-- Band 0: Option 3 Dual-Chamber Observatory Console Hero -->
    <section class="obs-hero-band" aria-label="Spekülatif Tasarım Araştırması ve Uzay İnsanları Gözlemevi">
      <div class="obs-hero-canvas">
        <div class="hero-chamber-left">
          <div class="hero-lead">
            <h1>Nasıl bir dünya?<br />Spekülatif Tasarım</h1>
            <p class="hero-subtitle">
              ILT_3811 Hafta 12 · Kuramsal Araştırma &amp; Uzay İnsanları Projesi
            </p>
          </div>

          <div class="hero-cta-row">
            <button type="button" class="obs-btn-primary" @click="emit('navigate', '/slides')">
              <span>18 Slaytı Aç</span>
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <circle cx="9" cy="9" r="6.5" />
                <circle cx="9" cy="9" r="2.2" />
              </svg>
            </button>
            <button type="button" class="obs-btn-ghost" @click="emit('navigate', '/spaceborne')">
              Uzay İnsanları Projesini İncele
            </button>
          </div>

          <div class="console-block console-block--target">
            <span class="console-label">AKTİF ÖRNEK</span>
            <div class="target-console-card">
              <div class="target-console-head">
                <span class="target-console-name">{{ activeFigure.title }}</span>
                <svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
                  <circle cx="11" cy="11" r="8.5" stroke-opacity="0.65" />
                  <circle cx="11" cy="3.5" r="1.6" fill="#FFC857" stroke="none" />
                </svg>
              </div>

              <dl class="target-metrics-row">
                <div class="target-metric">
                  <dt>BOY ARTIŞI</dt>
                  <dd>{{ activeFigure.heightDelta }}</dd>
                </div>
                <div class="target-metric">
                  <dt>KEMİK YOĞUNLUĞU</dt>
                  <dd>{{ activeFigure.boneDensity }}</dd>
                </div>
                <div class="target-metric">
                  <dt>RADYASYON</dt>
                  <dd>{{ activeFigure.radiation }}</dd>
                </div>
              </dl>

              <div class="spark-panel" aria-label="Yerçekimi eksenine göre boy değişimi verisi">
                <canvas ref="sparkCanvas" class="spark-canvas" role="img" aria-label="0.00G ile 1.00G arası boy değişimi eğrisi"></canvas>
                <div class="spark-readout-row" role="group" aria-label="Yerçekimi nokta verileri">
                  <button
                    type="button"
                    class="spark-point-pill"
                    :aria-pressed="selectedFigureId === 'orbital'"
                    @click="selectFigure(heroSpecimens[1])"
                  >
                    <span>0.00G</span>
                    <strong>+18 cm</strong>
                  </button>
                  <button
                    type="button"
                    class="spark-point-pill"
                    :aria-pressed="selectedFigureId === 'lunar'"
                    @click="selectFigure(heroSpecimens[2])"
                  >
                    <span>0.17G</span>
                    <strong>+10 cm</strong>
                  </button>
                  <button
                    type="button"
                    class="spark-point-pill"
                    :aria-pressed="selectedFigureId === 'martian'"
                    @click="selectFigure(heroSpecimens[3])"
                  >
                    <span>0.38G</span>
                    <strong>-4 cm</strong>
                  </button>
                  <button
                    type="button"
                    class="spark-point-pill"
                    :aria-pressed="selectedFigureId === 'earth'"
                    @click="selectFigure(heroSpecimens[0])"
                  >
                    <span>1.00G</span>
                    <strong>0 cm</strong>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="console-block console-block--pressures">
            <span class="console-label">ÇEVRESEL BASKI MODLARI</span>
            <div class="pressures-strip" role="group" aria-label="Çevresel baskı modları">
              <button
                v-for="mode in pressureModes"
                :key="mode.id"
                type="button"
                class="pressure-mode-btn"
                :aria-pressed="selectedPressureId === mode.id"
                @click="selectPressure(mode)"
              >
                <svg v-if="mode.id === 'microgravity'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="7" />
                  <ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-24 12 12)" />
                </svg>
                <svg v-else-if="mode.id === 'radiation'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="2.2" />
                  <path d="M12 6.5V3M7.2 14.8l-3 1.7M16.8 14.8l3 1.7M8.5 8.5A5.5 5.5 0 0 1 15.5 8.5M6.8 13.8a5.5 5.5 0 0 0 3.4 4.2M17.2 13.8a5.5 5.5 0 0 1-3.4 4.2" />
                </svg>
                <svg v-else-if="mode.id === 'closed'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <rect x="4" y="5" width="16" height="14" rx="2" />
                  <path d="M8 14.5v-3.5M12 14.5v-5M16 14.5v-2.5" />
                </svg>
                <svg v-else-if="mode.id === 'pathogen'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.3 6.3l2.2 2.2M15.5 15.5l2.2 2.2M17.7 6.3l-2.2 2.2M8.5 15.5l-2.2 2.2" />
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <ellipse cx="12" cy="10" rx="8" ry="2.8" />
                  <path d="M7 15h10M9 18h6" />
                </svg>
                <span>{{ mode.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="hero-chamber-right">
          <img
            :src="'./assets/plates/orbital-ring-backdrop.png'"
            alt=""
            class="orbital-ring-img"
          />

          <div class="scale-lines" aria-hidden="true">
            <div
              v-for="rule in heightRules"
              :key="rule.label"
              class="scale-rule-row"
              :style="{ top: `${rule.topPct}%` }"
            >
              <span class="scale-rule-label">{{ rule.label }}</span>
              <span class="scale-rule-line"></span>
            </div>
          </div>

          <div class="scale-figures-row" role="group" aria-label="Karşılaştırmalı yerçekimi insan anatomileri">
            <button
              v-for="fig in heroSpecimens"
              :key="fig.id"
              type="button"
              class="figure-select-btn"
              :class="fig.slotClass"
              :aria-pressed="selectedFigureId === fig.id"
              @click="selectFigure(fig)"
            >
              <div class="figure-plate-frame" :style="{ height: `${fig.heightPct}%` }">
                <span v-if="selectedFigureId === fig.id" class="figure-delta-tag">{{ fig.heightDelta }}</span>
                <img :src="fig.plate" :alt="fig.title" />
              </div>
              <span class="figure-foot-meta">
                <svg class="figure-tri" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
                  <path d="M5 0L10 6H0L5 0Z" />
                </svg>
                <span class="figure-foot-name">{{ fig.shortLabel }}</span>
                <span class="figure-foot-delta">{{ fig.footDelta }}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 1: Clear Separation Between Theoretical Research & Spaceborne Humans Project -->
    <section class="obs-band" aria-label="Kuramsal Araştırma ve Uygulamalı Stüdyo Projesi">
      <div class="obs-band-head">
        <div>
          <h2>Araştırma Eksenimiz ve Uygulamalı Proje</h2>
          <p class="obs-band-lead">
            Çalışma iki net katmandan oluşur: Dunne ve Raby geleneğinde Spekülatif Tasarım kuramı (araştırma raporu ve 18 slaytlık sunum) ile bu kuramın 1.000.000 yıl sonrasına uygulandığı Uzay İnsanları projesi.
          </p>
        </div>
      </div>

      <div class="tracks-split">
        <article class="track-panel">
          <div>
            <h3>Kuramsal Araştırma: Spekülatif Tasarım</h3>
            <p>
              Gündelik bir nesneyi veya kurumsal fişi toplumsal bir düzenin kanıtı olarak okuyan; Biyomorfizm, United Micro Kingdoms (UmK), Anlamsal Gradyan (Z0–Z3) ve İstanbullu mikro-tasarım örneklerini inceleyen ana akademik omurga.
            </p>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <a href="#/slides" class="obs-btn-primary" @click.prevent="emit('navigate', '/slides')">18 Slaytlık 3B Sunumu Başlat</a>
            <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf" target="_blank" rel="noopener" class="obs-btn-ghost">APA 7 Rapor (PDF)</a>
          </div>
        </article>

        <article class="track-panel">
          <div>
            <h3>Uygulamalı Stüdyo Projesi: Uzay İnsanları</h3>
            <p>
              Dünya-dışı çevrelerin (mikro yerçekimi, kozmik radyasyon, kapalı döngü yaşam) insan anatomisi ve gündelik yaşam kuralları üzerindeki uzun erimli morfolojik sonuçlarını irdeleyen 6 nesil soyağacı atlası ve etkileşimli 3B morfoloji laboratuvarı.
            </p>
          </div>
          <div class="lineage-mosaic" aria-label="Altı uzay insanı soyu önizlemesi">
            <div v-for="tile in mosaicLineages" :key="tile.alt" class="lineage-mosaic-tile">
              <img :src="tile.img" :alt="tile.alt" loading="lazy" />
            </div>
          </div>
          <div>
            <a href="#/spaceborne" class="obs-btn-primary" @click.prevent="emit('navigate', '/spaceborne')">
              Uzay İnsanları Stüdyosunu Aç →
            </a>
          </div>
        </article>
      </div>

      <dl class="course-ledger">
        <div><dt>Ders</dt><dd>{{ COURSE_META.course }} ({{ COURSE_META.term }})</dd></div>
        <div><dt>Yürütücü</dt><dd>{{ COURSE_META.instructor }}</dd></div>
        <div><dt>Hazırlayan</dt><dd>{{ COURSE_META.author }} · {{ COURSE_META.studentNo }}</dd></div>
        <div><dt>Teslim</dt><dd>15 Aralık 2026</dd></div>
      </dl>
    </section>

    <!-- Band 2: Interactive 3D Speculative Theory Workbench -->
    <section class="obs-band" aria-label="Etkileşimli 3B Kuram Laboratuvarı">
      <div class="obs-band-head">
        <div>
          <h2>Etkileşimli 3B Kuram Nesneleri</h2>
          <p class="obs-band-lead">
            Sunumun omurgasını oluşturan beş kuramsal model ve mikro krallık aracını gerçek zamanlı WebGL sahnesinde döndürüp kesitlerini inceleyin.
          </p>
        </div>
        <a href="#/slides" class="obs-btn-ghost" @click.prevent="emit('navigate', '/slides')">Tüm 18 Slayta Git →</a>
      </div>

      <div class="workbench-split">
        <div class="workbench-selector" role="group" aria-label="Kuram 3B modeli seçimi">
          <button
            v-for="(item, idx) in showcaseSpecimens"
            :key="item.id"
            type="button"
            class="workbench-item"
            :aria-pressed="selectedSpecimenIdx === idx"
            @click="selectedSpecimenIdx = idx"
          >
            <strong>{{ item.label }}</strong>
            <span>{{ item.desc }}</span>
          </button>
        </div>

        <SlideSpecimenCanvas
          :specimen="activeSpecimen"
          :morph-stage="selectedSpecimenIdx <= 1 ? 1 : 0"
          :label="showcaseSpecimens[selectedSpecimenIdx].label"
        />
      </div>
    </section>

    <!-- Band 3: Extended Bio-Design & Speculation Atlas Ledger -->
    <section class="obs-band" aria-label="Genişletilmiş Biyo-Tasarım ve Spekülasyon Atlası">
      <div class="obs-band-head">
        <div>
          <h2>Biyo-Tasarım ve Spekülasyon Soyağacı (1899–2026)</h2>
          <p class="obs-band-lead">
            Morfogenezden yaşayan nesnelere, İstanbul Tasarım Bienali mikrobiyal pratiklerinden miselyum hesaplamasına uzanan kuramsal referans dizini.
          </p>
        </div>
      </div>

      <div class="atlas-ledger">
        <article v-for="card in widerAtlasCards" :key="card.title" class="atlas-entry">
          <div>
            <h3>{{ card.title }}</h3>
            <p style="margin-top: 0.4rem;">{{ card.summary }}</p>
          </div>
          <div>
            <a v-if="card.href" :href="card.href" target="_blank" rel="noopener" class="atlas-entry-link">
              {{ card.refLabel }} ↗
            </a>
            <span v-else class="atlas-entry-link" style="color: var(--ink-muted);">{{ card.refLabel }}</span>
          </div>
        </article>
      </div>
    </section>

    <!-- Band 4: Archive & Optional Classroom Tools -->
    <section id="rapor" class="obs-band" aria-label="Akademik Rapor Arşivi ve Sınıf Araçları">
      <div class="obs-band-head">
        <div>
          <h2>Akademik Rapor ve İsteğe Bağlı Sınıf Araçları</h2>
          <p class="obs-band-lead">
            YTÜ APA 7 formatlı tam Türkçe araştırma raporunu inceleyin veya sunum sırasında kullanılmak üzere hazırlanan yardımcı sınıf araçlarına erişin.
          </p>
        </div>
      </div>

      <div class="archive-grid">
        <article class="archive-panel">
          <div>
            <h3>Akademik Araştırma Raporu (APA 7 · Türkçe)</h3>
            <p>
              Birincil sayfa numaraları doğrulama protokolüyle denetlenmiş tam kuramsal metin, 4 analitik vektör diyagram (Şekil 1–4) ve doğrulanmış kaynakça.
            </p>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf" target="_blank" rel="noopener" class="obs-btn-primary">PDF İndir / Aç</a>
            <a href="./sources/arastirma-raporu-tr.md" target="_blank" rel="noopener" class="obs-btn-ghost">Markdown Kaynağı Oku</a>
          </div>
        </article>

        <article class="archive-panel">
          <div>
            <h3>İsteğe Bağlı Sınıf Etkinliği</h3>
            <p>
              Sunum sonu tartışmalarını desteklemek için hazırlanmış gerçek zamanlı çok oyunculu sınıf sınavı ve dışa aktarılabilir 20 soruluk Blooket soru seti.
            </p>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <a href="#/quiz" class="obs-btn-ghost" @click.prevent="emit('navigate', '/quiz')">Canlı Quiz Odası Aç</a>
            <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download="Spekulatif_Tasarim_Blooket_TR.csv" class="obs-btn-ghost">Blooket CSV İndir</a>
          </div>
        </article>
      </div>
    </section>

    <footer class="obs-footer">
      <span>YTÜ Sanat ve Tasarım Fakültesi · İletişim ve Tasarımı Bölümü — ILT_3811 Tasarım Teorisi (2026 Güz)</span>
      <span>Hazırlayan: {{ COURSE_META.author }} ({{ COURSE_META.studentNo }}) · Yürütücü: {{ COURSE_META.instructor }}</span>
    </footer>
  </div>
</template>
