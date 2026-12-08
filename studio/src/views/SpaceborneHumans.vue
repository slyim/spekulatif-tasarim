<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import SpaceborneMorphStage from '../three/SpaceborneMorphStage.vue'
import type { MaterialMode } from '../three/SlideSpecimenCanvas.vue'
import {
  ANATOMICAL_FEATURES,
  ANTHROPOMETRIC_REFERENCES,
  ENVIRONMENTAL_PRESSURES,
  SPACE_HABITATS,
  SPACEBORNE_LINEAGES,
  computeMorphTelemetry,
  getLineageById,
  type AnthropometricReference,
  type HabitatId,
  type LineageId,
  type PressureId,
} from '../data/spaceborneData'

const props = defineProps<{ query?: URLSearchParams }>()
const emit = defineEmits<{ navigate: [path: string] }>()

function parseInitialLineage(): LineageId {
  const param = props.query?.get('lineage')
  const match = SPACEBORNE_LINEAGES.find((l) => l.id === param)
  return match ? match.id : 'orbital'
}

const selectedPressureId = ref<PressureId | null>(null)
const selectedLineageId = ref<LineageId>(parseInitialLineage())
const selectedHabitatId = ref<HabitatId>('orbital')

const gravityG = ref<number>(getLineageById(selectedLineageId.value).gravityG)
const isEarthReference = ref<boolean>(false)
const materialMode = ref<MaterialMode>('solid')
const showEarthGhost = ref<boolean>(true)
const stagePaused = ref<boolean>(false)
const exportStatus = ref<string>('')
const morphStageRef = ref<InstanceType<typeof SpaceborneMorphStage> | null>(null)

watch(
  () => props.query?.get('lineage'),
  (val) => {
    const match = SPACEBORNE_LINEAGES.find((l) => l.id === val)
    if (match) selectLineage(match.id)
  }
)

const activePressure = computed(
  () => ENVIRONMENTAL_PRESSURES.find((p) => p.id === selectedPressureId.value) ?? null
)

const activeLineage = computed(() => getLineageById(selectedLineageId.value))

const activeHabitat = computed(
  () => SPACE_HABITATS.find((h) => h.id === selectedHabitatId.value) ?? SPACE_HABITATS[0]
)

const linkedHabitatLineage = computed(() => getLineageById(activeHabitat.value.linkedLineageId))

const effectiveLineageId = computed(() => (isEarthReference.value ? 'earth' : selectedLineageId.value))
const liveTelemetry = computed(() => computeMorphTelemetry(effectiveLineageId.value, gravityG.value))

const materialModes: ReadonlyArray<{ id: MaterialMode; label: string }> = [
  { id: 'solid', label: 'Katı' },
  { id: 'wireframe', label: 'Kafes' },
  { id: 'xray', label: 'Röntgen' },
]

function isLineageHighlighted(id: LineageId): boolean {
  if (!activePressure.value) return true
  return activePressure.value.affectedLineages.includes(id)
}

function isFeatureHighlighted(pressures: PressureId[]): boolean {
  if (!activePressure.value) return true
  return pressures.includes(activePressure.value.id)
}

function togglePressure(id: PressureId) {
  if (selectedPressureId.value === id) {
    selectedPressureId.value = null
    return
  }
  selectedPressureId.value = id
  const pressure = ENVIRONMENTAL_PRESSURES.find((p) => p.id === id)
  if (pressure && !pressure.affectedLineages.includes(selectedLineageId.value)) {
    selectLineage(pressure.affectedLineages[0])
  }
}

function selectLineage(id: LineageId) {
  isEarthReference.value = false
  selectedLineageId.value = id
  gravityG.value = getLineageById(id).gravityG
}

function jumpToMorphLab(id: LineageId) {
  selectLineage(id)
  document.getElementById('morphometry-lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function jumpToLineageDossier(id: LineageId) {
  selectLineage(id)
  document.getElementById('lineages-dossier')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function selectAnthroRef(refItem: AnthropometricReference) {
  if (refItem.lineageId) {
    isEarthReference.value = false
    selectedLineageId.value = refItem.lineageId
  } else {
    isEarthReference.value = true
  }
  gravityG.value = refItem.gravityG
}

function setCameraPreset(preset: 'front' | 'side' | 'skeleton') {
  if (preset === 'front') morphStageRef.value?.setAngle(0, 0.06)
  else if (preset === 'side') morphStageRef.value?.setAngle(Math.PI / 2, 0.06)
  else morphStageRef.value?.setAngle(-0.42, 0.24)
}

function resetStageView() {
  isEarthReference.value = false
  gravityG.value = activeLineage.value.gravityG
  materialMode.value = 'solid'
  stagePaused.value = false
  morphStageRef.value?.resetCamera()
  exportStatus.value = 'Kamera ve yerçekimi kalibrasyonu sıfırlandı.'
}

function exportMorphPng() {
  const dataUrl = morphStageRef.value?.capturePng()
  if (!dataUrl) {
    exportStatus.value = 'PNG dışa aktarılamadı; 3B sahne etkin değil.'
    return
  }
  const activeName = isEarthReference.value
    ? 'Dünya Bugün (1.00G)'
    : `${activeLineage.value.name} (${gravityG.value.toFixed(2)}G)`
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = `uzay-insanlari-${effectiveLineageId.value}-${gravityG.value.toFixed(2)}G.png`
  link.click()
  exportStatus.value = `${activeName} PNG olarak indirildi.`
}
</script>

<template>
  <div class="sb-page">
    <!-- Header & Context Clarification (Zero kicker above h1) -->
    <header class="sb-band sb-header">
      <div class="sb-header-top">
        <div class="sb-header-copy">
          <h1>Uzay İnsanları — 1.000.000 Yıl İleride</h1>
          <p class="sb-lead">
            Bu bölüm ILT_3811 Tasarım Teorisi dersinin kuramsal araştırmasından ayrı, Spekülatif Tasarım ilkelerinin Dünya-dışı evrim ve biyo-uyum senaryosuna uygulandığı stüdyo projesidir.
          </p>
        </div>
        <div class="sb-header-actions">
          <button type="button" class="obs-btn-ghost" @click="emit('navigate', '/slides')">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M11.5 4.5L7 9l4.5 4.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>Kuramsal Sunuma Dön (18 Slayt)</span>
          </button>
        </div>
      </div>

      <dl class="sb-meta-strip">
        <div>
          <dt>Zaman Ufku</dt>
          <dd>+1.000.000 Yıl</dd>
        </div>
        <div>
          <dt>Uzmanlaşmış Soy</dt>
          <dd>6 Uzay İnsanı</dd>
        </div>
        <div>
          <dt>Çevresel Rejim</dt>
          <dd>5 Temel Baskı</dd>
        </div>
        <div>
          <dt>Yerleşim Tipi</dt>
          <dd>5 Habitat Sistemi</dd>
        </div>
      </dl>
    </header>

    <!-- Section 1: 5 Environmental Pressures Interactive Matrix -->
    <section class="sb-band" aria-labelledby="sb-pressures-title">
      <div class="sb-section-head">
        <div>
          <h2 id="sb-pressures-title">Uzaydaki Temel Çevresel Baskılar</h2>
          <p class="sb-section-lead">
            Bir çevresel baskı seçerek etki alanındaki insan soylarını ve anatomik sistemleri süzün.
          </p>
        </div>
        <button
          v-if="selectedPressureId"
          type="button"
          class="obs-btn-ghost sb-clear-btn"
          @click="selectedPressureId = null"
        >
          Filtreyi Temizle
        </button>
      </div>

      <div class="sb-pressure-grid" role="group" aria-label="Çevresel baskı filtresi">
        <button
          v-for="pressure in ENVIRONMENTAL_PRESSURES"
          :key="pressure.id"
          type="button"
          class="sb-pressure-btn"
          :aria-pressed="selectedPressureId === pressure.id"
          @click="togglePressure(pressure.id)"
        >
          <span class="sb-pressure-icon" aria-hidden="true">
            <svg v-if="pressure.id === 'microgravity'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="6.5" />
              <ellipse cx="12" cy="12" rx="10.5" ry="3.5" transform="rotate(-24 12 12)" />
            </svg>
            <svg v-else-if="pressure.id === 'radiation'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="2.2" />
              <path d="M12 6.2V3M7 14.9l-2.8 1.6M17 14.9l2.8 1.6" stroke-linecap="round" />
              <path d="M8.6 8.6a5.4 5.4 0 0 1 6.8 0M6.8 13.7a5.4 5.4 0 0 0 3.4 4.1M17.2 13.7a5.4 5.4 0 0 1-3.4 4.1" stroke-linecap="round" />
            </svg>
            <svg v-else-if="pressure.id === 'closed'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="4" y="4.5" width="16" height="15" rx="2" />
              <path d="M8.5 15v-4.5M12 15V9M15.5 15v-3" stroke-linecap="round" />
            </svg>
            <svg v-else-if="pressure.id === 'pathogen'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 3.5l7 3v5.4c0 4.3-2.9 7.6-7 8.6-4.1-1-7-4.3-7-8.6V6.5l7-3Z" stroke-linejoin="round" />
              <path d="M9.5 12.2l1.8 1.8 3.6-3.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="10.5" r="4.8" />
              <ellipse cx="12" cy="10.5" rx="9.5" ry="2.6" transform="rotate(-14 12 10.5)" />
              <path d="M8.5 18.5h7" stroke-linecap="round" />
            </svg>
          </span>
          <strong class="sb-pressure-name">{{ pressure.title }}</strong>
          <span class="sb-pressure-summary">{{ pressure.summary }}</span>
        </button>
      </div>

      <div v-if="activePressure" class="sb-pressure-readout" role="status">
        <p>{{ activePressure.detail }}</p>
        <span class="sb-telemetry-tag">
          {{ activePressure.affectedLineages.length }} soy · {{ activePressure.affectedFeatures.length }} anatomik sistem vurgulandı
        </span>
      </div>
    </section>

    <!-- Section 2: 6 Spaceborne Human Lineages Interactive Dossier -->
    <section id="lineages-dossier" class="sb-band" aria-labelledby="sb-lineages-title">
      <div class="sb-section-head">
        <div>
          <h2 id="sb-lineages-title">Altı Uzay İnsanı Soyu</h2>
          <p class="sb-section-lead">
            Bir milyon yıllık evrim, biyomühendislik ve çevresel seçilim sonucunda ayrışan altı insan soyunun biyolojik özellikleri ve toplumsal kuralları.
          </p>
        </div>
      </div>

      <!-- 6-lineage tabular selector bar -->
      <div class="sb-lineage-tabs" role="tablist" aria-label="Uzay insanı soyları">
        <button
          v-for="lineage in SPACEBORNE_LINEAGES"
          :key="lineage.id"
          type="button"
          role="tab"
          class="sb-lineage-tab"
          :class="{ 'is-dimmed': !isLineageHighlighted(lineage.id) }"
          :aria-selected="selectedLineageId === lineage.id"
          @click="selectLineage(lineage.id)"
        >
          <span class="sb-lineage-tab-name">{{ lineage.shortName }}</span>
          <span class="sb-lineage-tab-g">{{ lineage.gravityLabel }}</span>
        </button>
      </div>

      <!-- Borderless 6-portrait visual rail (strictly ZERO captions/text beneath images) -->
      <div class="sb-portrait-rail" role="group" aria-label="Altı uzay insanı portresi">
        <button
          v-for="lineage in SPACEBORNE_LINEAGES"
          :key="lineage.id"
          type="button"
          class="sb-portrait-tile"
          :class="{
            'is-active': selectedLineageId === lineage.id,
            'is-dimmed': !isLineageHighlighted(lineage.id),
          }"
          :aria-pressed="selectedLineageId === lineage.id"
          :aria-label="`${lineage.name} (${lineage.gravityLabel}) dosyasını aç`"
          @click="selectLineage(lineage.id)"
        >
          <img :src="lineage.image" :alt="`${lineage.name} spekülatif portresi`" loading="lazy" />
        </button>
      </div>

      <!-- Active Lineage Structured Split Dossier (Portrait left, full dossier right — zero caption under photo) -->
      <article class="sb-dossier" aria-live="polite">
        <div class="sb-dossier-media">
          <img
            :src="activeLineage.image"
            :alt="`${activeLineage.name} — ${activeLineage.environment}`"
          />
        </div>

        <div class="sb-dossier-body">
          <div class="sb-dossier-head">
            <h3>{{ activeLineage.name }}</h3>
            <p class="sb-dossier-env">{{ activeLineage.environment }}</p>
          </div>

          <dl class="sb-dossier-metrics">
            <div>
              <dt>Yerçekimi</dt>
              <dd>{{ activeLineage.gravityLabel }}</dd>
            </div>
            <div>
              <dt>Ortalama Boy</dt>
              <dd>{{ activeLineage.heightLabel }}</dd>
            </div>
            <div>
              <dt>Kemik Profili</dt>
              <dd>{{ activeLineage.boneDensityLabel }}</dd>
            </div>
            <div>
              <dt>Radyasyon</dt>
              <dd>{{ activeLineage.radiationLabel }}</dd>
            </div>
          </dl>

          <div class="sb-dossier-block">
            <h4 class="sb-sublabel">Biyolojik ve Morfolojik Uyumlar</h4>
            <ul class="sb-trait-list">
              <li v-for="trait in activeLineage.traits" :key="trait">{{ trait }}</li>
            </ul>
          </div>

          <div class="sb-dossier-block sb-speculative-frame">
            <h4 class="sb-sublabel">Spekülatif Tasarım Çerçevesi</h4>
            <dl class="sb-speculative-dl">
              <div>
                <dt>Gündelik Kural (Diegetik Protokol)</dt>
                <dd>{{ activeLineage.diegeticRule }}</dd>
              </div>
              <div>
                <dt>Eleştirel Jüri Sorusu</dt>
                <dd class="sb-critical-q">{{ activeLineage.criticalQuestion }}</dd>
              </div>
              <div>
                <dt>Dunne &amp; Raby Merceği</dt>
                <dd>{{ activeLineage.dunneRabyLens }}</dd>
              </div>
            </dl>
          </div>

          <div class="sb-dossier-actions">
            <button type="button" class="obs-btn-primary" @click="jumpToMorphLab(activeLineage.id)">
              3B Morfometri Laboratuvarında İncele
            </button>
          </div>
        </div>
      </article>
    </section>

    <!-- Section 3: Interactive 3D Body & Skeleton Morphometry Workbench -->
    <section id="morphometry-lab" class="sb-band" aria-labelledby="sb-lab-title">
      <div class="sb-section-head">
        <div>
          <h2 id="sb-lab-title">3B Beden ve İskelet Morfometri Laboratuvarı</h2>
          <p class="sb-section-lead">
            Yerçekimi sürgüsünü 0.00G ile 1.00G arasında kaydırarak omurga uzamasını, kortikal kemik kalınlığını ve Dünya 1G referans silüetine göre boy değişimini gerçek zamanlı inceleyin.
          </p>
        </div>
      </div>

      <div class="sb-lab-grid">
        <div class="sb-lab-viewport">
          <SpaceborneMorphStage
            ref="morphStageRef"
            :lineage-id="effectiveLineageId"
            :gravity-g="gravityG"
            :material-mode="materialMode"
            :show-earth-ghost="showEarthGhost"
            :paused="stagePaused"
            :label="isEarthReference ? 'Dünya Bugün — 1.00G Referans 3B beden ve iskelet modeli' : `${activeLineage.name} — ${gravityG.toFixed(2)}G 3B beden ve iskelet modeli`"
          />
        </div>

        <div class="sb-lab-controls">
          <div class="sb-control-row">
            <span class="sb-control-label">Soy Kalibrasyonu</span>
            <div class="sb-pill-grid" role="group" aria-label="3B sahne soy seçimi">
              <button
                v-for="lineage in SPACEBORNE_LINEAGES"
                :key="lineage.id"
                type="button"
                class="sb-pill-btn"
                :aria-pressed="!isEarthReference && selectedLineageId === lineage.id"
                @click="selectLineage(lineage.id)"
              >
                {{ lineage.shortName }}
              </button>
            </div>
          </div>

          <div class="sb-control-row">
            <div class="sb-slider-head">
              <label for="sb-gravity-slider" class="sb-control-label">Sürekli Yerçekimi Rejimi</label>
              <output for="sb-gravity-slider" class="sb-mono-value">{{ gravityG.toFixed(2) }}G</output>
            </div>
            <input
              id="sb-gravity-slider"
              v-model.number="gravityG"
              type="range"
              min="0"
              max="1"
              step="0.01"
              class="sb-range"
              aria-label="Yerçekimi ivmesi (0.00G ile 1.00G arası)"
              @input="isEarthReference = false"
            />
            <div class="sb-slider-scale" aria-hidden="true">
              <span>0.00G (Yörünge)</span>
              <span>0.38G (Mars)</span>
              <span>1.00G (Dünya)</span>
            </div>

            <dl class="sb-live-readouts">
              <div>
                <dt>Tahmini Boy</dt>
                <dd>{{ liveTelemetry.heightCm }} cm</dd>
              </div>
              <div>
                <dt>Omurga Sapması</dt>
                <dd>{{ liveTelemetry.spineDeltaCm >= 0 ? '+' : '' }}{{ liveTelemetry.spineDeltaCm }} cm</dd>
              </div>
              <div>
                <dt>Kortikal Yoğunluk</dt>
                <dd>%{{ liveTelemetry.corticalPct }}</dd>
              </div>
              <div>
                <dt>Göz Açıklığı</dt>
                <dd>×{{ liveTelemetry.ocularScale.toFixed(2) }}</dd>
              </div>
            </dl>
          </div>

          <div class="sb-control-row">
            <span class="sb-control-label">Materyal ve Karşılaştırma</span>
            <div class="sb-btn-cluster">
              <button
                v-for="m in materialModes"
                :key="m.id"
                type="button"
                class="sb-tool-btn"
                :aria-pressed="materialMode === m.id"
                @click="materialMode = m.id"
              >
                {{ m.label }}
              </button>
              <button
                type="button"
                class="sb-tool-btn"
                :aria-pressed="stagePaused"
                @click="stagePaused = !stagePaused"
              >
                {{ stagePaused ? 'Döndür' : 'Duraklat' }}
              </button>
            </div>

            <button
              type="button"
              class="sb-ghost-toggle"
              :aria-pressed="showEarthGhost"
              @click="showEarthGhost = !showEarthGhost"
            >
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <circle cx="9" cy="4.2" r="2.2" />
                <path d="M5.2 10.2h7.6M7.2 7.4l-.8 7.8M10.8 7.4l.8 7.8" stroke-linecap="round" />
              </svg>
              <span>Dünya 1G Hayalet Karşılaştırma</span>
              <span class="sb-toggle-state">{{ showEarthGhost ? 'Açık' : 'Kapalı' }}</span>
            </button>
          </div>

          <div class="sb-control-row">
            <span class="sb-control-label">Kamera Açıları ve Dışa Aktarım</span>
            <div class="sb-btn-cluster">
              <button type="button" class="sb-tool-btn" @click="setCameraPreset('front')">Ön</button>
              <button type="button" class="sb-tool-btn" @click="setCameraPreset('side')">Yan</button>
              <button type="button" class="sb-tool-btn" @click="setCameraPreset('skeleton')">İskelet Odak</button>
              <button type="button" class="sb-tool-btn" @click="resetStageView">Sıfırla</button>
              <button type="button" class="sb-tool-btn sb-tool-accent" @click="exportMorphPng">PNG Dışa Aktar</button>
            </div>
            <p v-if="exportStatus" class="sb-status-note" role="status">{{ exportStatus }}</p>
          </div>
        </div>
      </div>

      <!-- Anthropometric Comparison Data Strip (2D telemetry + accessible table alternative + 3D quick snap) -->
      <div class="sb-anthro-strip" role="group" aria-label="Antropometrik boy ve yerçekimi karşılaştırması">
        <button
          v-for="item in ANTHROPOMETRIC_REFERENCES"
          :key="item.id"
          type="button"
          class="sb-anthro-item"
          :aria-pressed="item.lineageId ? (!isEarthReference && selectedLineageId === item.lineageId && Math.abs(gravityG - item.gravityG) < 0.02) : isEarthReference"
          @click="selectAnthroRef(item)"
        >
          <span class="sb-anthro-label">{{ item.label }}</span>
          <span class="sb-anthro-cm">~{{ item.heightCm }} cm</span>
          <span class="sb-anthro-bar" aria-hidden="true">
            <span class="sb-anthro-fill" :style="{ width: `${Math.round(((item.heightCm - 140) / 60) * 100)}%` }"></span>
          </span>
          <span class="sb-anthro-meta">
            <span>{{ item.gravityLabel }}</span>
            <span>{{ item.deltaLabel }}</span>
          </span>
        </button>
      </div>
    </section>

    <!-- Section 4: 6 Distinctive Anatomical Features Interactive Strip (Side-by-side layout, zero captions under photos) -->
    <section class="sb-band" aria-labelledby="sb-features-title">
      <div class="sb-section-head">
        <div>
          <h2 id="sb-features-title">Ayırt Edici Anatomik Özellikler</h2>
          <p class="sb-section-lead">
            Düşük yerçekimi, radyasyon ve kapalı atmosfer koşullarında insan anatomisinde belirginleşen altı makro yapısal değişim.
          </p>
        </div>
      </div>

      <div class="sb-feature-grid">
        <article
          v-for="feat in ANATOMICAL_FEATURES"
          :key="feat.id"
          class="sb-feature-row"
          :class="{ 'is-dimmed': !isFeatureHighlighted(feat.pressures) }"
        >
          <div class="sb-feature-media">
            <img :src="feat.image" :alt="`${feat.title} makro anatomik inceleme`" loading="lazy" />
          </div>
          <div class="sb-feature-copy">
            <h3>{{ feat.title }}</h3>
            <ul class="sb-trait-list">
              <li v-for="trait in feat.traits" :key="trait">{{ trait }}</li>
            </ul>
            <button
              type="button"
              class="sb-inline-link"
              @click="jumpToMorphLab(feat.primaryLineageId)"
            >
              3B sahnede ilgili soyu aç →
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- Section 5: 5 Life in Space Habitats Gallery (Borderless thumbnails + split dossier, zero captions under images) -->
    <section class="sb-band sb-band-last" aria-labelledby="sb-habitats-title">
      <div class="sb-section-head">
        <div>
          <h2 id="sb-habitats-title">Uzayda Yaşam ve Habitat Mimarisi</h2>
          <p class="sb-section-lead">
            Her insan soyu yalnızca bir gezegenin fiziğine değil, içinde yaşadığı kapalı mimarinin gündelik bakım kurallarına göre biçimlenir.
          </p>
        </div>
      </div>

      <div class="sb-habitat-tabs" role="tablist" aria-label="Uzay habitat tipleri">
        <button
          v-for="hab in SPACE_HABITATS"
          :key="hab.id"
          type="button"
          role="tab"
          class="sb-habitat-tab"
          :aria-selected="selectedHabitatId === hab.id"
          @click="selectedHabitatId = hab.id"
        >
          {{ hab.title }}
        </button>
      </div>

      <div class="sb-habitat-thumbs" role="group" aria-label="Habitat görsel seçici">
        <button
          v-for="hab in SPACE_HABITATS"
          :key="hab.id"
          type="button"
          class="sb-habitat-thumb"
          :class="{ 'is-active': selectedHabitatId === hab.id }"
          :aria-pressed="selectedHabitatId === hab.id"
          :aria-label="`${hab.title} habitatını incele`"
          @click="selectedHabitatId = hab.id"
        >
          <img :src="hab.image" :alt="hab.title" loading="lazy" />
        </button>
      </div>

      <article class="sb-habitat-stage" aria-live="polite">
        <div class="sb-habitat-media">
          <img :src="activeHabitat.image" :alt="`${activeHabitat.title} mimari kesiti`" />
        </div>

        <div class="sb-habitat-body">
          <h3>{{ activeHabitat.title }}</h3>
          <p class="sb-habitat-telemetry">{{ activeHabitat.telemetry }}</p>

          <div class="sb-habitat-block">
            <h4 class="sb-sublabel">Mimari ve Çevresel Uyum</h4>
            <p>{{ activeHabitat.adaptation }}</p>
          </div>

          <div class="sb-habitat-block">
            <h4 class="sb-sublabel">Gündelik Kural ve Bakım Gerilimi</h4>
            <p>{{ activeHabitat.socialTension }}</p>
          </div>

          <div class="sb-habitat-actions">
            <button
              type="button"
              class="obs-btn-ghost"
              @click="jumpToLineageDossier(activeHabitat.linkedLineageId)"
            >
              İlgili Soyu İncele: {{ linkedHabitatLineage.name }}
            </button>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>
