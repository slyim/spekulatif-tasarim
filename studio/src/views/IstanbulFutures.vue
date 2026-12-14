<script setup lang="ts">
import { computed, ref } from 'vue'

const scenes = [
  { name: 'Mümkün', file: 'mumkun', color: '#81e1fa', alt: 'Kız Kulesi çevresinde köprülerle birbirine bağlanan yüzen mahalleler.',
    question: 'Ya İstanbul denize yayılsaydı?' },
  { name: 'Makul', file: 'makul', color: '#ffc177', alt: 'Gece vapurları ve ışıklarla aydınlanan kıyı pazarı.',
    question: 'Ya iklim krizi hayatı geceye taşısaydı?' },
  { name: 'Muhtemel', file: 'muhtemel', color: '#ff9588', alt: 'Gün batımında iki kıyıyı da kaplayan otoyollar ve yoğun trafik.',
    question: 'Ya kıyılar otoyola dönüşseydi?' },
  { name: 'Tercih edilen', file: 'tercih', color: '#80efbe', alt: 'Ağaçların arasından geçen tramvay, sahil bahçeleri ve halka açık plajlar.',
    question: 'Ya İstanbul hayalimizdeki şehir olsaydı?' },
  { name: 'Bugün', file: 'bugun', color: '#fff', alt: 'İstanbul Boğazı, Üsküdar kıyısı ve Kız Kulesi’nin havadan görünümü.',
    question: 'Bugünkü İstanbul’dan neyi korurdun?' },
]
const emit = defineEmits<{ move: [direction: number] }>()
const today = scenes.length - 1
const selected = ref(today)
let startX = 0
function endSwipe(event: TouchEvent) {
  const delta = event.changedTouches[0].clientX - startX
  if (Math.abs(delta) > 70) emit('move', delta < 0 ? 1 : -1)
}
function edgeClick(event: MouseEvent) {
  if (event.clientX < innerWidth * .12) emit('move', -1)
  if (event.clientX > innerWidth * .88) emit('move', 1)
}
const preview = ref<number | null>(null)
const current = computed(() => preview.value ?? selected.value)
function hover(event: PointerEvent, i: number) {
  if (event.pointerType === 'mouse') preview.value = i
}
function choose(i: number) {
  selected.value = i
  preview.value = null
}
</script>

<template>
  <div class="city" @click="edgeClick" @touchstart.passive="startX = $event.touches[0].clientX" @touchend.passive="endSwipe">
    <div class="landscapes">
      <img v-for="(scene,i) in scenes" :key="scene.file" :src="'./images/istanbul/' + scene.file + '.webp'"
        :fetchpriority="i === today ? 'high' : 'auto'" :alt="scene.alt" :aria-hidden="current !== i"
        :class="{ visible: current === i, today: i === today }" />
    </div>
    <h1 aria-live="polite">
      <Transition name="question" mode="out-in">
        <span :key="current">{{ scenes[current].question }}</span>
      </Transition>
    </h1>
    <svg viewBox="-26 0 606 304" role="group" aria-label="Bugünden 2050’ye İstanbul · Gelecekler konisi" @click.stop>
      <g v-for="(scene,i) in scenes" :key="scene.file" role="button" tabindex="0"
        :aria-label="scene.name" :aria-pressed="selected === i"
        :class="{ active: current === i }" :style="{ '--tone': scene.color }"
        @pointerenter="hover($event,i)" @pointerleave="preview = null"
        @focus="preview = ($event.currentTarget as SVGElement).matches(':focus-visible') ? i : null"
        @blur="preview = null" @click="choose(i)"
        @keydown.enter.prevent.stop="choose(i)" @keydown.space.prevent.stop="choose(i)">
        <path v-if="i < 3" :d="`M14 152 L566 ${8 + i*48} V${296 - i*48} Z`" />
        <ellipse v-else-if="i === 3" cx="251" cy="134" rx="110" ry="43" stroke-dasharray="6 4"/>
        <template v-if="i === today">
          <rect x="-25" y="115" width="90" height="100" fill="transparent"/>
          <circle cx="14" cy="152" r="10" stroke="white" stroke-width="3" :fill="current === today ? 'white' : '#101418'"/>
          <text x="14" y="198" text-anchor="middle" class="origin">{{ scene.name }}</text>
        </template>
        <text v-else :x="i === 3 ? 251 : 496" :y="i === 3 ? 141 : [57, 97, 159][i]" text-anchor="middle">{{ scene.name }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.city {
  position: fixed; inset: 0; z-index: 1; isolation: isolate; background: #101418; color: white;
}
.landscapes, .city::after {
  position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; pointer-events: none;
}
.landscapes { isolation: isolate; overflow: hidden; }
/* Blend the photographs together without darkening the midpoint of the dissolve. */
.city img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; mix-blend-mode: plus-lighter;
}
.city img.visible { opacity: 1; }
.city::after {
  content: ''; z-index: -1;
  background: linear-gradient(#000b, #0009 16%, transparent 32%);
}
h1 {
  color: white; text-transform: none; text-align: center; text-wrap: balance;
  font: 500 clamp(1.55rem,3.1vw,4.5rem)/1.18 var(--font-mono);
  max-width: 40ch; margin: 0 auto; padding: 5vh 4vw 0;
}
svg { position: absolute; bottom: 1.5vh; right: 2vw; width: min(36vw,64vh,760px); }
g { cursor: pointer; outline: none; }
path, ellipse { stroke: white; stroke-width: 1.5; fill: #111920e8; }
text { font: 600 22px var(--font-mono); fill: white; }
.active path, .active ellipse { fill: var(--tone); }
.active text { fill: #081117; }
text.origin { fill: white; stroke: #101418; stroke-width: 4px; paint-order: stroke; }
g:focus-visible text { text-decoration: underline; }
@media (prefers-reduced-motion: no-preference) {
  .city img {
    transition: opacity 1.6s cubic-bezier(.37,0,.63,1), transform 6s ease-out;
  }
  .city img.visible { transform: scale(1.035); }
  .question-leave-active { transition: opacity .35s ease-in; }
  .question-enter-active { transition: opacity .75s ease-out .18s; }
  .question-enter-from, .question-leave-to { opacity: 0; }
  path, ellipse, text { transition: fill .35s ease; }
}
@media (orientation: portrait) {
  .city img.today { object-position: 82% center; }
  svg { width: 96vw; right: 2vw; bottom: 5vh; }
  .city::after { background: linear-gradient(#000d, #0008 19%, transparent 38%); }
}
</style>
