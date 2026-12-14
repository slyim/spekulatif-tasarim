<script setup lang="ts">
import { computed, ref } from 'vue'

const futures = [
  { name: 'Mümkün', file: 'mumkun', color: '#81e1fa', alt: 'Kız Kulesi çevresinde köprülerle birbirine bağlanan yüzen mahalleler.',
    question: 'Ya İstanbul denizin üzerine doğru büyüseydi?' },
  { name: 'Makul', file: 'makul', color: '#ffc177', alt: 'Gece vapurları ve ışıklarla aydınlanan kıyı pazarı.',
    question: 'Yazlar daha da ısınırsa şehir geceleri mi canlanır?' },
  { name: 'Muhtemel', file: 'muhtemel', color: '#ff9588', alt: 'Gün batımında iki kıyıyı da kaplayan otoyollar ve yoğun trafik.',
    question: 'Böyle büyümeye devam edersek kıyıda yürüyebilecek miyiz?' },
  { name: 'Tercih edilen', file: 'tercih', color: '#80efbe', alt: 'Ağaçların arasından geçen tramvay, sahil bahçeleri ve halka açık plajlar.',
    question: 'Kıyının tamamı halka açık olsa İstanbul’da hayat nasıl değişirdi?' },
]
const selected = ref(0)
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
  <div class="city" :style="{ '--accent': futures[current].color }">
    <img v-for="(scene,i) in futures" :key="scene.file" :src="'./images/istanbul/' + scene.file + '.webp'"
      :alt="scene.alt" :aria-hidden="current !== i" :class="{ visible: current === i }" />
    <header>
      <h1>İstanbul 2050</h1>
      <small>Gelecekler konisi</small>
    </header>
    <div class="caption">
      <p aria-live="polite">{{ futures[current].question }}</p>
      <svg viewBox="0 0 310 148" aria-hidden="true" @pointerleave="preview = null">
        <path v-for="i in [0,1,2]" :key="i" :d="`M10 74 L300 ${5+i*24} V${143-i*24} Z`"
          :fill="current === i ? futures[i].color : '#14181d'" :fill-opacity="current === i ? .92 : .78"
          @pointerenter="hover($event,i)" @pointerleave="preview = null" @click="choose(i)" />
        <ellipse cx="202" cy="58" rx="40" ry="32" stroke-dasharray="5 4"
          :fill="current === 3 ? futures[3].color : 'transparent'" @pointerenter="hover($event,3)" @pointerleave="preview = null" @click="choose(3)" />
        <circle cx="10" cy="74" r="4" fill="white"/>
      </svg>
    </div>
    <div class="futures" role="group" aria-label="İstanbul için gelecek senaryoları" @pointerleave="preview = null">
      <button v-for="(scene,i) in futures" :key="scene.file" type="button" :aria-pressed="selected === i"
        :class="{ active: current === i }" @pointerenter="hover($event,i)"
        @focus="preview = ($event.currentTarget as HTMLElement).matches(':focus-visible') ? i : null" @blur="preview = null"
        @click="choose(i)">{{ scene.name }}</button>
    </div>
    <small class="credit">Dunne ve Raby, 2013, s. 5 · Kurgu görseller Gemini ile üretildi.</small>
  </div>
</template>

<style scoped>
.city {
  isolation: isolate; position: relative; display: flex; flex-direction: column;
  background: #101418; color: white; padding: 4vh var(--edge) 2vh;
}
.city img, .city::after {
  position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; pointer-events: none;
}
.city img { object-fit: cover; opacity: 0; }
.city img.visible { opacity: 1; }
.city::after {
  content: ''; z-index: -1;
  background: linear-gradient(180deg, rgb(0 0 0 / 76%), transparent 30%, transparent 51%, rgb(0 0 0 / 84%) 83%, #080b0e);
}
header { margin-bottom: auto; }
h1 { color: white; font-size: clamp(2.4rem,5.2vw,6rem); line-height: 1.1; margin: 0; }
small { color: var(--accent); font-size: .88em; }
.caption { display: flex; justify-content: space-between; align-items: end; margin: 1em 0; }
p { margin: 0; max-width: 34ch; font: 500 clamp(1.4rem,2.25vw,2.8rem)/1.25 var(--font-mono); color: white; text-wrap: balance; }
svg { width: 24%; stroke: white; stroke-width: 1.35; cursor: pointer; }
.futures { display: grid; grid-template-columns: repeat(4, 1fr); }
.futures button {
  background: transparent; color: white; font: 500 1em var(--font-mono);
  border: 0; border-radius: 0; border-top: 2px solid #ffffff80; padding: .8em 0; text-align: left;
}
.futures .active { color: var(--accent); border-color: currentColor; }
.futures button:focus-visible { outline: 2px solid white; outline-offset: -2px; }
.credit { color: #ccc; font-size: clamp(.7rem, .95vw, 1rem); }
@media (prefers-reduced-motion: no-preference) {
  .city img { transition: opacity .32s ease-out; }
  .futures button { transition: color .16s, border-color .16s; }
}
@media (max-width: 760px) {
  .futures { grid-template-columns: 1fr 1fr; }
  .futures button { font-size: clamp(.86rem,3.7vw,1.1rem); }
  .caption { flex-direction: column-reverse; align-items: start; gap: .6em; }
  svg { width: 9rem; }
  h1 { font-size: 9vw; }
  p { font-size: clamp(1.1rem,5vw,1.4rem); min-height: 5em; }
  .city::after { background: linear-gradient(#000d,#0009 14%,transparent 28%,transparent 38%,#000d 62%,#07090c); }
}
</style>
