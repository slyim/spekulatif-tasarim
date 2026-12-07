<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import BioMotifs from '../components/BioMotifs.vue'
import CharacterStage from '../three/CharacterStage.vue'
import type { MaterialMode } from '../three/SlideSpecimenCanvas.vue'
import {
  DEFAULT_AVATAR,
  HAIR_STYLES,
  SILHOUETTES,
  SKIN_TONES,
  SPECULATIVE_RELICS,
  decodeAvatarDna,
  encodeAvatarDna,
  randomAvatar,
  type AvatarConfig,
} from '../three/avatarTypes'

const props = defineProps<{ query: URLSearchParams }>()
const emit = defineEmits<{ navigate: [path: string] }>()

const initialDna = props.query.get('avatar')
const config = reactive<AvatarConfig>(initialDna ? decodeAvatarDna(initialDna) : { ...DEFAULT_AVATAR })
const materialMode = ref<MaterialMode>('solid')
const paused = ref(false)
const playerName = ref(props.query.get('name') || '')
const stageRef = ref<InstanceType<typeof CharacterStage> | null>(null)
const statusText = ref('')

const roomCode = computed(() => props.query.get('room') || '')
const dna = computed(() => encodeAvatarDna(config))
const activeSilhouette = computed(() => SILHOUETTES.find(s => s.id === config.silhouette))
const activeSkin = computed(() => SKIN_TONES.find(s => s.id === config.skinId))

watch(() => props.query.get('avatar'), (val) => {
  if (val) Object.assign(config, decodeAvatarDna(val))
})

function randomize() {
  Object.assign(config, randomAvatar())
  statusText.value = 'Rastgele 3B konsept avatar üretildi.'
}

function resetDefault() {
  Object.assign(config, DEFAULT_AVATAR)
  materialMode.value = 'solid'
  stageRef.value?.resetCamera()
  statusText.value = 'Varsayılan monokrom figüre dönüldü.'
}

function downloadPng() {
  const dataUrl = stageRef.value?.capturePng()
  if (!dataUrl) {
    statusText.value = 'PNG yakalanamadı.'
    return
  }
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = `Konsept-Avatar-${dna.value}.png`
  a.click()
  statusText.value = '3B avatar PNG olarak indirildi.'
}

function joinLiveQuiz() {
  const params = new URLSearchParams()
  params.set('avatar', dna.value)
  if (playerName.value.trim()) params.set('name', playerName.value.trim())
  if (roomCode.value.trim()) {
    params.set('room', roomCode.value.trim().toUpperCase())
    params.set('role', 'player')
  }
  emit('navigate', `/quiz?${params.toString()}`)
}
</script>

<template>
  <section class="mono-stage">
    <div class="slide-head" style="position: relative; overflow: hidden; margin-bottom: 1rem; border: 1px solid var(--line); border-radius: 14px; padding: .85rem 1.15rem; background: var(--surface);">
      <BioMotifs variant="cell-grid" placement="top-right" />
      <div style="position: relative; z-index: 1;">
        <h1 style="font-size: clamp(1.45rem, 2.6vw, 2.25rem); margin: 0;">Spekülatif Karakter Stüdyosu</h1>
        <p class="mono-index-tag" style="margin: .2rem 0 0;">TESLİMAT 03 // 3B KONSEPT KARAKTER MERKEZİ</p>
      </div>
      <div style="position: relative; z-index: 1; text-align: right;">
        <span class="slide-meta-stamp">DNA: {{ dna }}</span>
        <p class="mono-index-tag" style="margin: .3rem 0 0;">
          {{ roomCode ? `HEDEF ODA: ${roomCode}` : 'DOĞRUDAN STÜDYO' }}
        </p>
      </div>
    </div>

    <div class="hub-split">
      <div class="hub-viewport-wrap">
        <CharacterStage
          ref="stageRef"
          :config="config"
          :material-mode="materialMode"
          :paused="paused"
          :label="`3B Karakter Önizleme — ${activeSkin?.label || ''}, ${activeSilhouette?.label || ''}`"
        />

        <div class="specimen-controls" style="margin-top: .5rem; border: 1px solid var(--line);">
          <button
            v-for="[m, lbl] in [['solid', 'Katı'], ['wireframe', 'Tel Kafes'], ['xray', 'Röntgen']] as const"
            :key="m"
            type="button"
            :aria-pressed="materialMode === m"
            @click="materialMode = m"
          >{{ lbl }}</button>
          <button type="button" :aria-pressed="paused" @click="paused = !paused">
            {{ paused ? 'Döndür' : 'Duraklat' }}
          </button>
          <button type="button" @click="randomize">Rastgele Üret</button>
          <button type="button" @click="downloadPng">PNG İndir</button>
          <button type="button" @click="resetDefault">Sıfırla</button>
        </div>

        <p v-if="statusText" class="mono-index-tag" role="status" style="margin-top: .5rem; color: var(--ink);">
          {{ statusText }}
        </p>
        <p class="specimen-caption" style="margin-top: .45rem;">
          Sürükleyerek 360° inceleyin. Beden oranları ve spekülatif donanımlar gerçek zamanlı Three.js geometrisidir.
        </p>
      </div>

      <div>
        <div class="control-block">
          <h2>1. Ten Rengi ve Arşiv Yüzeyi</h2>
          <div class="swatch-grid" role="group" aria-label="Ten rengi ve monokrom yüzey seçimi">
            <button
              v-for="s in SKIN_TONES"
              :key="s.id"
              type="button"
              class="swatch-btn"
              :data-skin="s.id"
              :aria-pressed="config.skinId === s.id"
              @click="config.skinId = s.id"
            >
              <span class="swatch-chip" :style="{ backgroundColor: s.hex }"></span>
              <span>{{ s.label }}</span>
            </button>
          </div>
        </div>

        <div class="control-block">
          <h2>2. Beden ve Cinsiyet Silüeti</h2>
          <div class="pill-strip" role="group" aria-label="Beden silüeti seçimi">
            <button
              v-for="b in SILHOUETTES"
              :key="b.id"
              type="button"
              :data-silhouette="b.id"
              :aria-pressed="config.silhouette === b.id"
              @click="config.silhouette = b.id"
            >{{ b.label }}</button>
          </div>
          <p class="mono-index-tag" style="margin: .45rem 0 0;">{{ activeSilhouette?.description }}</p>
        </div>

        <div class="control-block">
          <h2>3. Beden Oranları</h2>
          <div class="slider-row">
            <label>
              <span>Omuz Ölçeği ({{ config.shoulderScale.toFixed(2) }})</span>
              <input
                type="range"
                min="0.80"
                max="1.25"
                step="0.01"
                v-model.number="config.shoulderScale"
                aria-label="Omuz ölçeği"
              />
            </label>
            <label>
              <span>Boy Ölçeği ({{ config.heightScale.toFixed(2) }})</span>
              <input
                type="range"
                min="0.88"
                max="1.14"
                step="0.01"
                v-model.number="config.heightScale"
                aria-label="Boy ölçeği"
              />
            </label>
          </div>
        </div>

        <div class="control-block">
          <h2>4. Saç ve Başlık</h2>
          <div class="pill-strip" role="group" aria-label="Saç veya başlık seçimi">
            <button
              v-for="h in HAIR_STYLES"
              :key="h.id"
              type="button"
              :data-hair="h.id"
              :aria-pressed="config.hair === h.id"
              @click="config.hair = h.id"
            >{{ h.label }}</button>
          </div>
        </div>

        <div class="control-block">
          <h2>5. Spekülatif Donanım (Ders Evreni)</h2>
          <div class="pill-strip" role="group" aria-label="Spekülatif aksesuar seçimi">
            <button
              v-for="r in SPECULATIVE_RELICS"
              :key="r.id"
              type="button"
              :data-relic="r.id"
              :aria-pressed="config.relic === r.id"
              @click="config.relic = r.id"
            >{{ r.label }}</button>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: .65rem;">
          <label for="hub-player-name" class="mono-index-tag">Katılımcı Takma Adı (İsteğe Bağlı)</label>
          <input
            id="hub-player-name"
            v-model="playerName"
            type="text"
            maxlength="24"
            class="mono-input"
            placeholder="Örn. Lila / Ekip-04"
          />
          <button type="button" class="btn-primary" style="padding: .8rem 1rem;" @click="joinLiveQuiz">
            Canlı Quiz’e Bu Avatarla Katıl →
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
