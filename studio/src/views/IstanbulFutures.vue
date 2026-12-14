<script setup lang="ts">
import { computed, ref } from 'vue'
import { playCue } from '../lib/soundscape'

interface CityScene {
  name: string
  shortLabel: string
  file: string
  color: string
  side: 'past' | 'today' | 'future'
  alt: string
  caption: string
}

const scenes: CityScene[] = [
  {
    name: 'Geçmiş · Mümkün',
    shortLabel: 'Mümkün',
    file: 'gecmis-mumkun',
    color: '#81e1fa',
    side: 'past',
    alt: 'Köprüsüz Boğaz’da yelkenli tekneler, ahşap iskeleler ve kıyıdaki yüzen bahçeler.',
    caption: 'Köprüsüz Boğaz · Yelkenli deniz ulaşımı ve yüzen kıyı bahçeleri',
  },
  {
    name: 'Geçmiş · Makul',
    shortLabel: 'Makul',
    file: 'gecmis-makul',
    color: '#ffc177',
    side: 'past',
    alt: '1970’lerde Kız Kulesi karşısında sahil bostanları, bordo tramvay ve ahşap deniz hamamları.',
    caption: '1970’ler · Otoyol yerine kıyı bostanları ve sahil tramvayı',
  },
  {
    name: 'Geçmiş · Muhtemel',
    shortLabel: 'Muhtemel',
    file: 'gecmis-muhtemel',
    color: '#ff9588',
    side: 'past',
    alt: '1960’larda köprüsüz ve gökdelensiz Boğaz kıyısı, klasik ahşap vapurlar ve düşük katlı Üsküdar.',
    caption: '1960’lar · Dikey yapılaşmasız, alçak katlı Boğaz kıyısı',
  },
  {
    name: 'Bugün',
    shortLabel: 'Bugün',
    file: 'bugun',
    color: '#fff',
    side: 'today',
    alt: 'İstanbul Boğazı, Üsküdar kıyısı ve Kız Kulesi’nin havadan görünümü.',
    caption: 'Bugün · Üsküdar kıyısı ve Kız Kulesi’nden mevcut durum',
  },
  {
    name: 'Mümkün',
    shortLabel: 'Mümkün',
    file: 'mumkun',
    color: '#81e1fa',
    side: 'future',
    alt: 'Kız Kulesi çevresinde köprülerle birbirine bağlanan yüzen mahalleler.',
    caption: '2050 · Kız Kulesi çevresinde denize yayılan yüzen mahalleler',
  },
  {
    name: 'Makul',
    shortLabel: 'Makul',
    file: 'makul',
    color: '#ffc177',
    side: 'future',
    alt: 'Gece vapurları ve ışıklarla aydınlanan kıyı pazarı.',
    caption: '2050 · İklim kriziyle geceye taşınan kıyı ve vapur hayatı',
  },
  {
    name: 'Muhtemel',
    shortLabel: 'Muhtemel',
    file: 'muhtemel',
    color: '#ff9588',
    side: 'future',
    alt: 'Gün batımında iki kıyıyı da kaplayan otoyollar ve yoğun trafik.',
    caption: '2050 · İki kıyıyı kaplayan otoyollar ve yoğun trafik',
  },
  {
    name: 'Tercih edilen',
    shortLabel: 'Tercih edilen',
    file: 'tercih',
    color: '#80efbe',
    side: 'future',
    alt: 'Ağaçların arasından geçen tramvay, sahil bahçeleri ve halka açık plajlar.',
    caption: 'Tercih edilen · Yeşil sahil, ağaçlar arası tramvay ve kamusal kıyılar',
  },
]

const today = 3
const paintOrder = [0, 1, 2, 4, 5, 6, 7, 3]
const selected = ref(today)
const preview = ref<number | null>(null)
const current = computed(() => preview.value ?? selected.value)

function hover(event: PointerEvent, i: number) {
  if (event.pointerType === 'mouse') preview.value = i
}
function choose(i: number) {
  selected.value = i
  preview.value = null
  const chosen = scenes[i]
  if (chosen.side === 'past') playCue('chime-bright', { rate: 0.82 + i * 0.04, volume: 0.48 })
  else if (chosen.side === 'today') playCue('select')
  else playCue('chime-bright', { rate: 0.98 + (i - 4) * 0.05, volume: 0.52 })
}
</script>

<template>
  <div class="city">
    <div class="landscapes">
      <img v-for="(scene, i) in scenes" :key="scene.file" :src="'./images/istanbul/' + scene.file + '.webp'"
        decoding="sync" :fetchpriority="i === today ? 'high' : 'auto'" :alt="scene.alt" :aria-hidden="current !== i"
        :class="{ visible: current === i, today: i === today }" />
    </div>
    <header class="city-head">
      <h1>İstanbul 2050</h1>
      <p class="scene-caption" aria-live="polite">
        <Transition name="question" mode="out-in">
          <span :key="current">{{ scenes[current].caption }}</span>
        </Transition>
      </p>
    </header>
    <svg viewBox="0 0 920 330" role="group" aria-label="Alternatif geçmişten bugüne ve 2050’ye İstanbul · Çift yönlü koni" @click.stop>
      <line x1="60" y1="24" x2="860" y2="24" class="axis" />
      <line x1="460" y1="24" x2="460" y2="176" class="axis" />
      <text x="170" y="16" text-anchor="middle" class="axis-lbl">← Alternatif Geçmiş</text>
      <text x="750" y="16" text-anchor="middle" class="axis-lbl">Gelecek 2050 →</text>

      <g v-for="i in paintOrder" :key="scenes[i].file" role="button" tabindex="0"
        :aria-label="scenes[i].name" :aria-pressed="selected === i"
        :class="{ active: current === i }" :style="{ '--tone': scenes[i].color }"
        @pointerenter="hover($event, i)" @pointerleave="preview = null"
        @focus="preview = ($event.currentTarget as SVGElement).matches(':focus-visible') ? i : null"
        @blur="preview = null" @click="choose(i)"
        @keydown.enter.prevent.stop="choose(i)" @keydown.space.prevent.stop="choose(i)">
        <path v-if="i < 3" :d="`M460 176 L24 ${44 + i * 44} V${308 - i * 44} Z`" />
        <path v-else-if="i >= 4 && i <= 6" :d="`M460 176 L896 ${44 + (i - 4) * 44} V${308 - (i - 4) * 44} Z`" />
        <ellipse v-else-if="i === 7" cx="645" cy="146" rx="86" ry="34" stroke-dasharray="6 4" />
        <template v-if="i === today">
          <rect x="415" y="128" width="90" height="114" fill="transparent" stroke="none" />
          <circle cx="460" cy="176" r="10" stroke="white" stroke-width="3" :fill="current === today ? 'white' : '#101418'" />
          <text x="460" y="218" text-anchor="middle" class="origin">{{ scenes[i].shortLabel }}</text>
        </template>
        <text v-else-if="i < 3" :x="80" :y="[85, 123, 181][i]" text-anchor="middle">{{ scenes[i].shortLabel }}</text>
        <template v-else-if="i === 7">
          <text x="645" y="142" text-anchor="middle" class="pref">Tercih</text>
          <text x="645" y="164" text-anchor="middle" class="pref">edilen</text>
        </template>
        <text v-else :x="840" :y="[85, 123, 181][i - 4]" text-anchor="middle">{{ scenes[i].shortLabel }}</text>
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
  background: linear-gradient(#000d, #000a 20%, transparent 38%);
}
.city-head {
  padding: 4.2vh 4vw 0;
  text-align: center;
}
h1 {
  color: white;
  text-wrap: balance;
  font-size: clamp(1.85rem, 3.6vw, 3.6rem);
  margin: 0;
}
.scene-caption {
  font: 500 clamp(1rem, 1.55vw, 1.4rem)/1.3 var(--font-mono);
  color: #e8eff8;
  max-width: 52ch;
  margin: 0.55rem auto 0;
}
svg { position: absolute; bottom: 1.5vh; right: 2vw; width: min(52vw, 76vh, 880px); }
.axis { stroke: rgb(255 255 255 / 45%); stroke-width: 1.4; }
.axis-lbl { font: 600 17px var(--font-mono); fill: #c6d6e6; letter-spacing: .04em; }
g { cursor: pointer; outline: none; }
path, ellipse { stroke: white; stroke-width: 1.5; fill: #111920e8; }
text { font: 600 17px var(--font-mono); fill: white; }
text.pref { font-size: 18px; }
.active path, .active ellipse { fill: var(--tone); }
.active text { fill: #081117; }
text.origin { fill: white; stroke: #101418; stroke-width: 4px; paint-order: stroke; }
g:focus-visible text { text-decoration: underline; }
g:focus-visible path, g:focus-visible ellipse, g:focus-visible circle { stroke: #fff; stroke-width: 3.2; }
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
