<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'
import BioMotifs, { type BioMotifVariant } from '../components/BioMotifs.vue'
import SlideSpecimenCanvas from '../three/SlideSpecimenCanvas.vue'
import {
  ARTIFACT_STAGES,
  AUDIT_QUESTIONS,
  BIO_GRADIENT_DISCLAIMER,
  BIO_GRADIENT_STAGES,
  CASE_LIBRARY,
  CONTESTED_DATA,
  JOURNEY_RECEIPT,
  READING_ROUTES,
  SLIDES_META,
  STANDPOINT_LENSES,
  STANDPOINT_POSITIONS,
  UMK_WORLDS,
  WORKED_CARD,
} from '../data/slidesData'
import {
  TENSION_FIELDS,
  deckSettings,
  downloadCardText,
  formatCardText,
  printTensionCard,
  tensionDraft,
} from '../lib/tensionDraft'

const props = defineProps<{ query: URLSearchParams }>()
const emit = defineEmits<{ navigate: [path: string] }>()

const isExport = computed(() =>
  props.query.get('export') === '1' ||
  (typeof document !== 'undefined' && (new URLSearchParams(location.search).get('export') === '1' || document.documentElement.classList.contains('export-mode')))
)

const slideIdx = ref(0)
watch(() => props.query.get('slide'), (s) => {
  const n = Number(s)
  if (Number.isInteger(n) && n >= 1 && n <= SLIDES_META.length) {
    slideIdx.value = n - 1
  }
}, { immediate: true })

const current = computed(() => SLIDES_META[slideIdx.value])
const showNotes = ref(false)
const showTable = computed(() => deckSettings.textMode || isExport.value)

// Per-slide local interactive states (strictly clean resets/isolation)
const receiptRow = ref(0)
const abSide = ref<'both' | 'A' | 'B'>('both')
const colaniStep = ref(0)
const bioStop = ref(0)
const worldIdx = ref(0)
const futuresFocus = ref<number | null>(null)
const investorLens = ref<keyof typeof STANDPOINT_LENSES | ''>('')
const workerLens = ref<keyof typeof STANDPOINT_LENSES | ''>('')
const investorPref = ref(false)
const workerPref = ref(false)
const artifactStage = ref(0)
const artifactMemo = ref('')
const contestedMode = ref<'advisory' | 'summary' | 'full' | 'skip'>('advisory')
const lineageFocus = ref(0)
const selectedAudits = ref<number[]>([])
const workedFocus = ref(0)
const cardStatus = ref('')
const caseFilter = ref<'all' | 'bio' | 'plural'>('all')
const qrSvg16 = ref('')

// Synchronize illustrative static export states when ?export=1 renders specific slides
watch([slideIdx, isExport], ([idx, exp]) => {
  if (!exp) return
  if (idx === 7) {
    investorLens.value = 'Muhtemel'
    workerLens.value = 'Mümkün'
    investorPref.value = true
    workerPref.value = true
  } else if (idx === 9) {
    contestedMode.value = 'full'
  } else if (idx === 16) {
    caseFilter.value = 'all'
  }
}, { immediate: true })

onMounted(async () => {
  try {
    const baseUrl = `${location.origin}${location.pathname}`
    qrSvg16.value = await QRCode.toString(`${baseUrl}#/spaceborne`, {
      type: 'svg',
      margin: 1,
      color: { dark: '#07070A', light: '#ffffff' },
    })
  } catch {
    qrSvg16.value = ''
  }
})

const activeSpecimen = computed(() => {
  if (current.value.num === 6) return UMK_WORLDS[worldIdx.value].specimen
  return current.value.specimen
})

const activeMorph = computed(() => {
  if (current.value.num === 4) return colaniStep.value
  if (current.value.num === 5) return bioStop.value
  return 0
})

const filteredCases = computed(() => {
  if (caseFilter.value === 'all' || isExport.value) return CASE_LIBRARY
  if (caseFilter.value === 'bio') {
    return CASE_LIBRARY.filter(c => /biyo|endüstriyel|iklim|üretim/i.test(c.tradition))
  }
  return CASE_LIBRARY.filter(c => /Yerli|crip|Siyah|feminist/i.test(c.tradition))
})

const wideSlides = new Set([5, 6, 8, 10, 13, 14, 15, 17, 18])
const isWide = computed(() => wideSlides.has(current.value.num) && (showTable.value || [10, 14, 15, 17, 18].includes(current.value.num)))

const actMotif = computed<BioMotifVariant>(() => {
  switch (current.value.act) {
    case 'PROVOKASYON': return 'colani-flow'
    case 'BİYO-EKSEN': return 'radiolarian'
    case 'ELEŞTİRİ': return 'mycelium'
    default: return 'cell-grid'
  }
})

function goSlide(n: number) {
  const target = Math.max(1, Math.min(SLIDES_META.length, n))
  slideIdx.value = target - 1
  if (!isExport.value) {
    emit('navigate', `/slides?slide=${target}`)
  }
}

function toggleAudit(i: number) {
  const pos = selectedAudits.value.indexOf(i)
  if (pos >= 0) selectedAudits.value.splice(pos, 1)
  else selectedAudits.value.push(i)
}

async function copyTension() {
  try {
    await navigator.clipboard.writeText(formatCardText())
    cardStatus.value = 'Kart panoya kopyalandı.'
  } catch {
    cardStatus.value = 'Panoya erişilemiyor; Metni indir düğmesini kullanın.'
  }
}

function clearTension() {
  TENSION_FIELDS.forEach(([key]) => { tensionDraft[key] = '' })
  cardStatus.value = 'Taslak bellekten temizlendi.'
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return
  if (e.key === 'ArrowRight' || e.key === 'PageDown') {
    e.preventDefault()
    goSlide(current.value.num + 1)
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault()
    goSlide(current.value.num - 1)
  } else if (e.key.toLowerCase() === 'n') {
    showNotes.value = !showNotes.value
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <section class="mono-stage">
    <div class="slide-stage-wrap">
      <article class="slide-frame" :class="[`slide-${current.id}`, { 'export-mode': isExport }]">
        <BioMotifs :variant="actMotif" placement="top-right" />
        <header class="slide-head">
          <div class="slide-head-title">
            <h1>{{ current.title }}</h1>
            <p class="slide-sub">{{ current.subtitle }}</p>
          </div>
          <div class="slide-meta-stamp">
            {{ String(current.num).padStart(2, '0') }}/18 · {{ current.act }} · {{ current.cumulativeTime }}
          </div>
        </header>

        <div class="slide-main" :class="{ 'wide-only': isWide }">
          <div class="slide-left">
            <!-- SLIDE 1: Digiland Receipt -->
            <template v-if="current.num === 1">
              <div class="receipt-paper">
                <h2>{{ JOURNEY_RECEIPT.heading.join(' ') }}</h2>
                <p class="receipt-fiction">{{ JOURNEY_RECEIPT.fictionLabel }} (Özgün eğitim kurgusudur; gerçek tarife değildir.)</p>
                <div role="group" aria-label="Makbuz satırlarını inceleyin">
                  <button
                    v-for="([k, v], i) in JOURNEY_RECEIPT.entries"
                    :key="k"
                    type="button"
                    class="receipt-row"
                    :aria-pressed="receiptRow === i"
                    @click="receiptRow = i"
                  >
                    <span>{{ k }}</span><strong>{{ v }}</strong>
                  </button>
                </div>
                <p style="margin: .6rem 0 0; font-weight: 700; font-size: .95rem; color: var(--ink-dark);">{{ JOURNEY_RECEIPT.question }}</p>
              </div>
              <div class="mono-prompt-bar">{{ current.prompt }}</div>
              <p class="literal-note" v-if="deckSettings.literalMode">
                İncelenen satır: {{ JOURNEY_RECEIPT.entries[receiptRow][0] }} → {{ JOURNEY_RECEIPT.entries[receiptRow][1] }}
              </p>
            </template>

            <!-- SLIDE 2: A/B Definition + Critical/Speculative -->
            <template v-else-if="current.num === 2">
              <p style="margin: 0; font-size: .92rem;">{{ current.lead }}</p>
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Odak seçimi">
                <button type="button" :aria-pressed="abSide === 'both'" @click="abSide = 'both'">A + B Karşılaştır</button>
                <button type="button" :aria-pressed="abSide === 'A'" @click="abSide = 'A'">Yalnız A (Mevcut Kural)</button>
                <button type="button" :aria-pressed="abSide === 'B'" @click="abSide = 'B'">Yalnız B (Soru Kuran)</button>
              </div>
              <div class="card-grid-3">
                <section v-for="b in (current.blocks || []).slice(0, 3)" :key="b.heading" class="mono-box">
                  <h3>{{ b.heading }}</h3>
                  <p v-if="abSide === 'both'">{{ b.text }}</p>
                  <p v-else-if="abSide === 'A'">{{ b.text.split(' B: ')[0] }}</p>
                  <p v-else>B: {{ b.text.split(' B: ')[1] }}</p>
                </section>
              </div>
              <div class="card-grid-2">
                <section v-for="b in (current.blocks || []).slice(3)" :key="b.heading" class="mono-box inverted">
                  <h3>{{ b.heading }}</h3>
                  <p>{{ b.text }}</p>
                </section>
              </div>
              <div class="mono-prompt-bar">{{ current.prompt }}</div>
            </template>

            <!-- SLIDE 3: Multiple Histories -->
            <template v-else-if="current.num === 3">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Tarihsel katman seçimi">
                <button
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  type="button"
                  :aria-pressed="lineageFocus === i"
                  @click="lineageFocus = i"
                >{{ b.heading }}</button>
              </div>
              <div class="card-grid-2">
                <section
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  class="mono-box"
                  :class="{ inverted: !isExport && lineageFocus === i }"
                >
                  <h3>{{ b.heading }}</h3>
                  <p>{{ b.text }}</p>
                </section>
              </div>
            </template>

            <!-- SLIDE 4: Colani & Bio-Design Roots -->
            <template v-else-if="current.num === 4">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="3B biçim geçişi">
                <button type="button" :aria-pressed="colaniStep === 0" @click="colaniStep = 0">01 · Kutu (Biçim)</button>
                <button type="button" :aria-pressed="colaniStep === 1" @click="colaniStep = 1">02 · Colani Eğri (T90 / 1977)</button>
                <button type="button" :aria-pressed="colaniStep === 2" @click="colaniStep = 2">03 · Ev İçi Döngü (2011)</button>
              </div>
              <section
                v-for="(b, i) in current.blocks"
                :key="b.heading"
                class="mono-box"
                :class="{ inverted: !isExport && colaniStep === i }"
              >
                <h3>{{ b.heading }} · <span class="mono-index-tag">{{ b.meta }}</span></h3>
                <p>{{ b.text }}</p>
              </section>
            </template>

            <!-- SLIDE 5: 5-Stop Semantic Bio-Design Gradient -->
            <template v-else-if="current.num === 5">
              <p class="mono-index-tag" style="margin: 0;">Beş okuma, ders için hazırlanmış bir karşılaştırmadır.</p>
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Anlamsal gradyan durakları">
                <button
                  v-for="(s, i) in BIO_GRADIENT_STAGES"
                  :key="s.id"
                  type="button"
                  :data-stage="s.id"
                  :aria-pressed="bioStop === i"
                  @click="bioStop = i"
                >{{ i + 1 }}. {{ s.label }}</button>
              </div>
              <div v-if="!showTable" class="mono-box inverted">
                <h3>{{ BIO_GRADIENT_STAGES[bioStop].example }}</h3>
                <p style="font-size: 1rem; margin-bottom: .45rem; color: var(--ink);">{{ BIO_GRADIENT_STAGES[bioStop].reading }}</p>
                <p style="font-weight: 600; color: var(--accent);">Soru: {{ BIO_GRADIENT_STAGES[bioStop].question }}</p>
              </div>
              <table v-else class="table-mono">
                <thead>
                  <tr><th>Durak</th><th>Örnek</th><th>Okuma</th><th>Açık soru</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(s, i) in BIO_GRADIENT_STAGES" :key="s.id" :class="{ 'deck-row-active': !isExport && bioStop === i }">
                    <th>{{ s.label }}</th><td>{{ s.example }}</td><td>{{ s.reading }}</td><td>{{ s.question }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-if="deckSettings.literalMode" class="literal-note">{{ BIO_GRADIENT_DISCLAIMER }}</p>
            </template>

            <!-- SLIDE 6: Four Political Fables (UmK) -->
            <template v-else-if="current.num === 6">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Siyasal fabl seçimi">
                <button
                  v-for="(w, i) in UMK_WORLDS"
                  :key="w.name"
                  type="button"
                  :aria-pressed="worldIdx === i"
                  @click="worldIdx = i"
                >{{ w.name }}</button>
              </div>
              <div v-if="!showTable" class="card-grid-2">
                <section class="mono-box">
                  <h3>{{ UMK_WORLDS[worldIdx].vehicle }}</h3>
                  <p><strong>Önerme:</strong> {{ UMK_WORLDS[worldIdx].rule }}</p>
                  <p style="margin-top: .35rem;"><strong>Gerilim:</strong> {{ UMK_WORLDS[worldIdx].tension }}</p>
                  <p style="margin-top: .35rem; color: var(--ink);"><strong>Açık soru:</strong> {{ UMK_WORLDS[worldIdx].question }}</p>
                </section>
                <section class="receipt-paper">
                  <h2 style="font-size: 1.05rem;">{{ UMK_WORLDS[worldIdx].document }}</h2>
                  <p class="receipt-fiction">Bu derse özgü kurgudur.</p>
                  <div v-for="[k, v] in UMK_WORLDS[worldIdx].entries" :key="k" class="receipt-row" style="cursor: default;">
                    <span>{{ k }}</span><strong>{{ v }}</strong>
                  </div>
                </section>
              </div>
              <table v-else class="table-mono">
                <thead>
                  <tr><th>Dünya / Ulaşım</th><th>Düzeni belirleyen önerme</th><th>İç gerilim</th><th>Açık soru</th></tr>
                </thead>
                <tbody>
                  <tr v-for="w in UMK_WORLDS" :key="w.name">
                    <th>{{ w.name }}<br /><small style="font-weight: 400; color: var(--ink-muted);">{{ w.vehicle }}</small></th>
                    <td>{{ w.rule }}</td><td>{{ w.tension }}</td><td>{{ w.question }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-if="deckSettings.literalMode" class="literal-note">
                Bunlar tasarlanmış siyasal fabllardır; geleceği öngören simülasyonlar değildir. Kazanan bir dünya yoktur.
              </p>
            </template>

            <!-- SLIDE 7: Futures Cone + Backcasting + Bridge -->
            <template v-else-if="current.num === 7">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Gelecek terimleri">
                <button
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  type="button"
                  :aria-pressed="futuresFocus === i"
                  @click="futuresFocus = futuresFocus === i ? null : i"
                >{{ b.heading }}</button>
              </div>
              <div class="card-grid-2">
                <section
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  class="mono-box"
                  :class="{ inverted: futuresFocus === i }"
                >
                  <h3>{{ b.heading }} <span class="mono-index-tag">· {{ b.meta }}</span></h3>
                  <p>{{ b.text }}</p>
                </section>
              </div>
              <div class="mono-prompt-bar">{{ current.prompt }}</div>
            </template>

            <!-- SLIDE 8: Standpoint Readings -->
            <template v-else-if="current.num === 8">
              <p style="margin: 0; font-size: .92rem;">Tek önerme: <strong>Karayolunda her yolculuğun bir bedeli vardır.</strong></p>
              <p v-if="isExport" class="literal-note" style="color: var(--ink);">
                Açıklayıcı örnek: iki yapısal konum, ayrı beklenti mercekleri (Muhtemel / Mümkün) ve bağımsız tercih soruları.
              </p>
              <div class="card-grid-2">
                <section v-for="p in STANDPOINT_POSITIONS" :key="p.key" class="mono-box">
                  <h3>{{ p.title }}</h3>
                  <p>{{ p.concern }}</p>
                  <template v-if="!isExport">
                    <label :for="`lens-${p.key}`" class="mono-index-tag" style="display:block; margin-top:.45rem;">Beklenti merceği</label>
                    <select
                      :id="`lens-${p.key}`"
                      :value="p.key === 'investor' ? investorLens : workerLens"
                      @change="e => { const val = (e.target as HTMLSelectElement).value as any; if (p.key === 'investor') investorLens = val; else workerLens = val }"
                      style="width:100%; margin-top:.2rem;"
                    >
                      <option value="">Yanıtsız bırak / geç</option>
                      <option v-for="(_, k) in STANDPOINT_LENSES" :key="k" :value="k">{{ k }}</option>
                    </select>
                    <p style="margin-top: .35rem; color: var(--ink);">
                      {{ (p.key === 'investor' ? investorLens : workerLens) ? STANDPOINT_LENSES[(p.key === 'investor' ? investorLens : workerLens) as keyof typeof STANDPOINT_LENSES] : 'Mercek seçiniz.' }}
                    </p>
                    <label style="display:flex; gap:.45rem; align-items:center; margin-top:.45rem; font-size:.82rem;">
                      <input
                        type="checkbox"
                        :checked="p.key === 'investor' ? investorPref : workerPref"
                        @change="e => { const ck = (e.target as HTMLInputElement).checked; if (p.key === 'investor') investorPref = ck; else workerPref = ck }"
                      />
                      Tercih sorusunu ayrıca incele
                    </label>
                  </template>
                </section>
              </div>
              <table v-if="showTable || investorPref || workerPref" class="table-mono">
                <thead><tr><th>Konum</th><th>Beklenti</th><th>Tercih sorusu</th></tr></thead>
                <tbody>
                  <tr>
                    <th>{{ STANDPOINT_POSITIONS[0].title }}</th>
                    <td>{{ investorLens || 'Yanıtsız' }}</td>
                    <td>{{ investorPref ? STANDPOINT_POSITIONS[0].preference : 'Açılmadı' }}</td>
                  </tr>
                  <tr>
                    <th>{{ STANDPOINT_POSITIONS[1].title }}</th>
                    <td>{{ workerLens || 'Yanıtsız' }}</td>
                    <td>{{ workerPref ? STANDPOINT_POSITIONS[1].preference : 'Açılmadı' }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-if="deckSettings.literalMode" class="literal-note">
                Bunlar yapısal konumları örnekler; görüşme veya rol yapma değildir. Beklenti ve tercih birbirinden bağımsızdır.
              </p>
            </template>

            <!-- SLIDE 9: Artifact Probe -->
            <template v-else-if="current.num === 9">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Okuma aşamaları">
                <button
                  v-for="(st, i) in ARTIFACT_STAGES"
                  :key="st.title"
                  type="button"
                  :aria-pressed="artifactStage === i"
                  @click="artifactStage = i"
                >{{ i + 1 }}. {{ st.title }}</button>
              </div>
              <div v-if="!showTable" class="mono-box inverted">
                <h3>{{ ARTIFACT_STAGES[artifactStage].title }}</h3>
                <p style="font-size: .98rem; color: var(--ink);">{{ ARTIFACT_STAGES[artifactStage].text }}</p>
              </div>
              <ol v-else style="margin: 0; padding-left: 1.2rem; display: flex; flex-direction: column; gap: .4rem; font-size: .88rem;">
                <li v-for="st in ARTIFACT_STAGES" :key="st.title">
                  <strong>{{ st.title }}:</strong> {{ st.text }}
                </li>
              </ol>
              <div v-if="!isExport">
                <label for="artifact-memo" class="mono-index-tag" style="display: block; margin-bottom: .25rem;">İlk çıkarımınız (isteğe bağlı, kaydedilmez)</label>
                <input id="artifact-memo" v-model="artifactMemo" class="mono-input" placeholder="Hangi kuralı veya bağımlılığı okuyorsunuz?" />
              </div>
              <p v-if="deckSettings.literalMode" class="literal-note">
                Belgelenmiş bağlam ile karşı okumamız ayrıdır. Bir parçanın çalışması, hayal edilen geleceği doğrulamaz.
              </p>
            </template>

            <!-- SLIDE 10: Contested Case (Advisory Gate) -->
            <template v-else-if="current.num === 10">
              <div v-if="contestedMode === 'advisory' && !isExport" class="mono-box inverted">
                <h3>{{ CONTESTED_DATA.advisoryHeading }}</h3>
                <p style="font-size: .95rem; margin-bottom: .75rem;">{{ CONTESTED_DATA.advisoryWarning }}</p>
                <div class="pill-strip">
                  <button type="button" @click="contestedMode = 'full'">{{ CONTESTED_DATA.actions.full }}</button>
                  <button type="button" @click="contestedMode = 'summary'">{{ CONTESTED_DATA.actions.summary }}</button>
                  <button type="button" @click="contestedMode = 'skip'">{{ CONTESTED_DATA.actions.skip }}</button>
                </div>
              </div>
              <div v-else-if="contestedMode === 'skip' && !isExport" class="mono-box">
                <h3>{{ CONTESTED_DATA.skip.statement }}</h3>
                <p>{{ CONTESTED_DATA.skip.hint }}</p>
                <button type="button" style="margin-top: .65rem;" @click="contestedMode = 'advisory'">{{ CONTESTED_DATA.actions.back }}</button>
              </div>
              <div v-else-if="contestedMode === 'summary' && !isExport" class="mono-box">
                <h3>{{ CONTESTED_DATA.summary.title }}</h3>
                <p>{{ CONTESTED_DATA.summary.text }}</p>
                <div class="pill-strip" style="margin-top: .65rem;">
                  <button type="button" @click="contestedMode = 'full'">{{ CONTESTED_DATA.actions.readAll }}</button>
                  <button type="button" @click="contestedMode = 'advisory'">{{ CONTESTED_DATA.actions.back }}</button>
                </div>
              </div>
              <template v-else>
                <div v-if="isExport" class="mono-box" style="padding: .5rem .75rem;">
                  <p style="color: var(--ink); font-size: .84rem;">
                    <strong>{{ CONTESTED_DATA.advisoryHeading }}:</strong> {{ CONTESTED_DATA.advisoryWarning }} {{ CONTESTED_DATA.exportSkipNote }}
                  </p>
                </div>
                <div class="card-grid-2">
                  <section class="mono-box">
                    <h3>{{ CONTESTED_DATA.premise.heading }}</h3>
                    <p style="font-size: .94rem; color: var(--ink);">{{ CONTESTED_DATA.premise.text }}</p>
                  </section>
                  <section class="mono-box">
                    <h3>{{ CONTESTED_DATA.critique.heading }}</h3>
                    <p style="font-size: .94rem; color: var(--ink);">{{ CONTESTED_DATA.critique.text }}</p>
                  </section>
                </div>
                <div class="mono-prompt-bar">{{ CONTESTED_DATA.prompt }}</div>
                <p v-if="deckSettings.literalMode" class="literal-note">{{ CONTESTED_DATA.literal }}</p>
                <div v-if="!isExport">
                  <button type="button" @click="contestedMode = 'advisory'">{{ CONTESTED_DATA.actions.back }}</button>
                </div>
              </template>
            </template>

            <!-- SLIDES 11 & 12: Independent Lineages -->
            <template v-else-if="current.num === 11 || current.num === 12">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Düşünce geleneği odağı">
                <button
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  type="button"
                  :aria-pressed="lineageFocus === i"
                  @click="lineageFocus = i"
                >{{ b.heading }}</button>
              </div>
              <div class="card-grid-2">
                <section
                  v-for="(b, i) in current.blocks"
                  :key="b.heading"
                  class="mono-box"
                  :class="{ inverted: !isExport && lineageFocus === i }"
                >
                  <h3>{{ b.heading }}</h3>
                  <p style="font-family: var(--font-mono); font-size: .74rem; margin-bottom: .4rem;">{{ b.meta }}</p>
                  <p>{{ b.text }}</p>
                </section>
              </div>
            </template>

            <!-- SLIDE 13: Maintenance & 2nd-Order Audit -->
            <template v-else-if="current.num === 13">
              <div v-if="!showTable" class="card-grid-2">
                <div style="display: flex; flex-direction: column; gap: .45rem;">
                  <label
                    v-for="(a, i) in AUDIT_QUESTIONS"
                    :key="a.title"
                    class="mono-box"
                    style="display:flex; gap:.5rem; align-items:center; cursor:pointer; font-size:.88rem;"
                  >
                    <input type="checkbox" :checked="selectedAudits.includes(i)" @change="toggleAudit(i)" />
                    <span>{{ a.title }}</span>
                  </label>
                  <button type="button" @click="selectedAudits = []">Yanıtsız bırak / temizle</button>
                </div>
                <div class="mono-box">
                  <h3>Olası Bağımlılık Zinciri</h3>
                  <p v-if="!selectedAudits.length">Bir bağımlılığı izlemek için soldan soru seçin.</p>
                  <div v-for="i in selectedAudits" :key="i" style="margin-bottom: .5rem; border-bottom: 1px solid var(--line); padding-bottom: .4rem;">
                    <strong style="font-size: .85rem; color: var(--ink);">{{ AUDIT_QUESTIONS[i].title }}</strong>
                    <p style="font-size: .82rem;">{{ AUDIT_QUESTIONS[i].first }}</p>
                    <p style="font-size: .82rem; color: var(--ink);">{{ AUDIT_QUESTIONS[i].second }}</p>
                  </div>
                </div>
              </div>
              <table v-else class="table-mono">
                <thead><tr><th>Soru</th><th>Doğrudan bağımlılık</th><th>Sorgulanacak dolaylı sonuç</th></tr></thead>
                <tbody>
                  <tr v-for="a in AUDIT_QUESTIONS" :key="a.title">
                    <th>{{ a.title }}</th><td>{{ a.first }}</td><td>{{ a.second }}</td>
                  </tr>
                </tbody>
              </table>
            </template>

            <!-- SLIDE 14: Worked Tension Card -->
            <template v-else-if="current.num === 14">
              <p class="mono-index-tag" style="margin: 0;">{{ WORKED_CARD.disclaimer }}</p>
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Kart alanı odağı">
                <button
                  v-for="(s, i) in WORKED_CARD.sections"
                  :key="s.heading"
                  type="button"
                  :aria-pressed="workedFocus === i"
                  @click="workedFocus = i"
                >{{ s.heading }}</button>
              </div>
              <div class="card-grid-2">
                <section
                  v-for="(s, i) in WORKED_CARD.sections"
                  :key="s.heading"
                  class="mono-box"
                  :class="{ inverted: !isExport && workedFocus === i }"
                >
                  <h3>{{ s.heading }}</h3>
                  <p>{{ s.text }}</p>
                </section>
              </div>
            </template>

            <!-- SLIDE 15: Studio Tension Card Builder -->
            <template v-else-if="current.num === 15">
              <p class="literal-note" style="border-top: 0; border-bottom: 1px solid var(--line); padding: 0 0 .45rem; color: var(--ink);">
                Yanıtlar yalnızca sayfa belleğinde kalır; sunucuya gönderilmez, sayfa yenilenince temizlenir.
              </p>
              <div class="tension-fields">
                <div v-for="[key, label, ph] in TENSION_FIELDS" :key="key">
                  <label :for="`tension-${key}`">{{ label }} (isteğe bağlı)</label>
                  <textarea
                    :id="`tension-${key}`"
                    v-model="tensionDraft[key]"
                    maxlength="800"
                    :placeholder="isExport ? '' : ph"
                  ></textarea>
                </div>
              </div>
              <div v-if="!isExport" class="pill-strip">
                <button type="button" @click="copyTension">Kartı kopyala</button>
                <button type="button" @click="downloadCardText(); cardStatus = 'Metin dosyası indirildi.'">Metni indir</button>
                <button type="button" @click="printTensionCard(false)">Kartı yazdır</button>
                <button type="button" @click="printTensionCard(true)">Geç / boş kart yazdır</button>
                <button type="button" @click="clearTension">Temizle</button>
              </div>
              <p v-if="cardStatus && !isExport" class="mono-index-tag" role="status" style="color: var(--accent);">{{ cardStatus }}</p>
            </template>

            <!-- SLIDE 16: Close + QR to Spaceborne Humans Project & Optional Live Quiz -->
            <template v-else-if="current.num === 16">
              <div class="mono-prompt-bar" style="border-top: 0; padding-top: 0; font-size: 1.35rem;">
                Bugünün hangi kuralı artık daha az kaçınılmaz görünüyor?
              </div>
              <div class="card-grid-3">
                <section v-for="b in current.blocks" :key="b.heading" class="mono-box">
                  <h3>{{ b.heading }}</h3>
                  <p>{{ b.text }}</p>
                </section>
              </div>
              <div class="mono-box inverted slide16-handoff">
                <div>
                  <h3>Uzay İnsanları Projesi ve Sınıf Etkinliği</h3>
                  <p>Kuramsal çerçeveyi 1.000.000 yıl sonrasına uygulayan Uzay İnsanları stüdyosunu inceleyin veya isteğe bağlı canlı sınıf sınavına geçin.</p>
                  <div v-if="!isExport" class="pill-strip slide16-actions">
                    <button type="button" class="obs-btn-primary deck-cta-btn" @click="emit('navigate', '/spaceborne')">Uzay İnsanları Stüdyosu →</button>
                    <button type="button" class="obs-btn-ghost deck-cta-btn" @click="emit('navigate', '/quiz')">İsteğe Bağlı Canlı Quiz →</button>
                  </div>
                </div>
                <div v-if="qrSvg16" class="slide16-qr" v-html="qrSvg16" aria-label="Uzay İnsanları stüdyosu karekodu"></div>
              </div>
            </template>

            <!-- SLIDE 17: 12-Case Library -->
            <template v-else-if="current.num === 17">
              <div v-if="!isExport" class="pill-strip" role="group" aria-label="Örnek filtresi">
                <button type="button" :aria-pressed="caseFilter === 'all'" @click="caseFilter = 'all'">Tümü (12)</button>
                <button type="button" :aria-pressed="caseFilter === 'bio'" @click="caseFilter = 'bio'">Biyo &amp; Endüstriyel</button>
                <button type="button" :aria-pressed="caseFilter === 'plural'" @click="caseFilter = 'plural'">Çoğul Gelenekler</button>
              </div>
              <div class="case-two-col">
                <div v-for="c in filteredCases" :key="c.title" class="case-row">
                  <strong>
                    <a v-if="c.href" :href="c.href" target="_blank" rel="noopener">{{ c.title }}</a>
                    <span v-else style="color: var(--ink);">{{ c.title }}</span>
                  </strong>
                  <span>{{ c.maker }} · {{ c.tradition }}</span>
                  <span v-if="c.advisory" style="display:block; color: var(--ink); font-size: .72rem;">İçerik notu: {{ c.advisory }}</span>
                </div>
              </div>
            </template>

            <!-- SLIDE 18: Reading Routes -->
            <template v-else-if="current.num === 18">
              <div class="case-two-col">
                <div v-for="r in READING_ROUTES" :key="r.heading" class="case-row">
                  <strong>{{ r.heading }}</strong>
                  <span>
                    <template v-for="(lk, li) in r.links" :key="lk.label">
                      <a v-if="lk.href" :href="lk.href" target="_blank" rel="noopener">{{ lk.label }}</a>
                      <span v-else>{{ lk.label }}</span>
                      <span v-if="lk.textAfter">{{ lk.textAfter }}</span>
                      <span v-if="li < r.links.length - 1 && !lk.textAfter"> · </span>
                    </template>
                  </span>
                </div>
              </div>
            </template>
          </div>

          <div v-if="!isWide" class="slide-right">
            <SlideSpecimenCanvas
              :specimen="activeSpecimen"
              :morph-stage="activeMorph"
              :material-mode="deckSettings.materialMode"
              :paused="deckSettings.pausedMotion || isExport"
              :show-controls="!isExport"
              :label="current.specimenCaption"
            />
            <p class="specimen-caption">{{ current.specimenCaption }}</p>
            <p class="interaction-hint">{{ current.interactionHint }}</p>
          </div>
        </div>

        <footer class="slide-foot">
          <div class="slide-sources">
            <template v-for="(s, si) in current.sourceItems" :key="si">
              <a v-if="s.href" :href="s.href" target="_blank" rel="noopener">{{ s.label }}</a>
              <span v-else>{{ s.label }}</span>
              <span v-if="s.textAfter">{{ s.textAfter }}</span>
            </template>
          </div>
        </footer>
      </article>

      <div v-if="!isExport" class="deck-toolbar">
        <div class="group">
          <button type="button" :disabled="current.num <= 1" @click="goSlide(current.num - 1)">← Önceki</button>
          <select
            aria-label="Slayt seçimi"
            :value="current.num"
            @change="e => goSlide(Number((e.target as HTMLSelectElement).value))"
          >
            <option v-for="s in SLIDES_META" :key="s.num" :value="s.num">
              {{ String(s.num).padStart(2, '0') }}/18 · {{ s.title }}
            </option>
          </select>
          <button type="button" :disabled="current.num >= SLIDES_META.length" @click="goSlide(current.num + 1)">Sonraki →</button>
        </div>
        <div class="group">
          <button type="button" :aria-pressed="deckSettings.textMode" @click="deckSettings.textMode = !deckSettings.textMode">
            Metin / tablo
          </button>
          <button type="button" :aria-pressed="deckSettings.literalMode" @click="deckSettings.literalMode = !deckSettings.literalMode">
            Açık anlatım
          </button>
          <button type="button" :aria-pressed="deckSettings.pausedMotion" @click="deckSettings.pausedMotion = !deckSettings.pausedMotion">
            Hareketi Durdur
          </button>
          <button type="button" :aria-pressed="showNotes" @click="showNotes = !showNotes">
            Konuşmacı Notları (N)
          </button>
        </div>
      </div>

      <aside v-if="showNotes && !isExport" class="presenter-drawer" aria-label="Konuşmacı notları">
        <h2>Konuşmacı Notu · Slayt {{ current.num }} ({{ current.cumulativeTime }})</h2>
        <p style="margin: 0;">{{ current.presenterNote }}</p>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.receipt-paper {
  background: #ffffff;
  color: var(--ink-dark);
}

.mono-box.inverted h3 {
  color: var(--ink);
}

.mono-box.inverted .mono-index-tag {
  color: var(--accent);
}

.deck-row-active {
  background: var(--surface-2);
  font-weight: 600;
}

.deck-row-active th {
  color: var(--accent);
}

.slide16-handoff {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.slide16-actions {
  margin-top: 0.55rem;
}

.deck-cta-btn {
  min-height: 36px;
  padding: 0.42rem 0.92rem;
  font-size: 0.78rem;
}

.slide16-qr {
  width: 82px;
  height: 82px;
  flex-shrink: 0;
  background: #ffffff;
  padding: 4px;
  border-radius: 8px;
}

.slide16-qr :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}

.case-row a {
  color: var(--approach-bright);
}

.case-row a:hover {
  color: var(--accent);
}

@media (max-width: 640px) {
  .slide-head {
    flex-wrap: wrap;
  }

  .deck-toolbar .group {
    max-width: 100%;
  }

  .deck-toolbar select {
    max-width: 100%;
    min-width: 0;
  }
}
</style>
