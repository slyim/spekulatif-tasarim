<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SlideSpecimenCanvas, { type MaterialMode } from '../three/SlideSpecimenCanvas.vue'
import CharacterStage from '../three/CharacterStage.vue'
import { DEFAULT_AVATAR } from '../three/avatarTypes'
import type { SpecimenKind } from '../data/quizData'

const props = defineProps<{ query: URLSearchParams }>()

const kind = computed(() => props.query.get('kind') || 'specimen')
const specimen = computed(() => (props.query.get('specimen') || 'colani-morph') as SpecimenKind)
const materialMode = computed(() => (props.query.get('mode') || 'solid') as MaterialMode)
const morph = ref(Number(props.query.get('morph') || 0))

const specimenRef = ref<InstanceType<typeof SlideSpecimenCanvas> | null>(null)
const charRef = ref<InstanceType<typeof CharacterStage> | null>(null)

const gifCharacter = {
  ...DEFAULT_AVATAR,
  skinId: 'plaster',
  silhouette: 'feminine' as const,
  hair: 'biodynamic-helm' as const,
  relic: 'colani-shell' as const,
}

onMounted(() => {
  ;(window as unknown as Record<string, unknown>).__turntableRef = {
    setAngle(yaw: number, pitch = 0.14) {
      specimenRef.value?.setAngle(yaw, pitch)
      charRef.value?.setAngle(yaw, pitch)
    },
    setMorph(stage: number) {
      morph.value = stage
    },
  }
})

onBeforeUnmount(() => {
  delete (window as unknown as Record<string, unknown>).__turntableRef
})
</script>

<template>
  <div class="gif-capture-stage">
    <CharacterStage
      v-if="kind === 'character'"
      ref="charRef"
      :config="gifCharacter"
      :material-mode="materialMode"
      :paused="true"
      label="Dönen 3B karakter modeli"
    />
    <SlideSpecimenCanvas
      v-else
      ref="specimenRef"
      :specimen="specimen"
      :morph-stage="morph"
      :material-mode="materialMode"
      :paused="true"
      :show-controls="false"
      :label="specimen"
    />
  </div>
</template>
