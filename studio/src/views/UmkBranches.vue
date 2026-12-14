<script setup lang="ts">
import { computed, ref } from 'vue'
import { playCue } from '../lib/soundscape'

interface Kingdom {
  name: string
  vehicle: string
  file: string
  alt: string
  definition: string
  book: string
  question: string
  pages: string
  pdfPage: number
  color: string
}

const kingdoms: Kingdom[] = [
  {
    name: 'Digitarians',
    vehicle: 'Digicars',
    file: 'digicars',
    alt: 'Bir masa etrafında Digicar maketleri',
    definition: 'Dijitalleşmek isteyenler, geleceği nümerik dünyada görenler.',
    book: 'P5 tarifesi: fiyat, hız, alan, öncelik ve mahremiyet her yolculukta ayrı fiyatlanır.',
    question: 'Ödeme yapmadan kim yolculuk edebilir?',
    pages: 's. 175–176',
    pdfPage: 186,
    color: '#81e1fa',
  },
  {
    name: 'Bioliberals',
    vehicle: 'Biocars',
    file: 'biocar',
    alt: 'Biocar için hazırlanan biyolojik malzemeler',
    definition: 'Biyolojik ve liberal dönüşümün öncüleri.',
    book: 'Organik olarak yetiştirilen, çürüyen atıktan çıkan biyogazla çalışan yavaş araçlar; herkes kendi enerjisini üretir.',
    question: 'Hızdan vazgeçtiğimizde canlı bir aracın bakımını kim üstlenir?',
    pages: 's. 180–182',
    pdfPage: 191,
    color: '#80efbe',
  },
  {
    name: 'Anarcho-Evolutionists',
    vehicle: 'Very Large Bikes',
    file: 'bike',
    alt: 'Çok kişilik bisikletin pedal düzeneği',
    definition: 'Evrimsel süreç içerisinde insanların fiziksel olarak daha güçlü ve daha zeki evrimleşmesi.',
    book: 'Çok kişilik bisikletlerde herkes ortak ritme katılır; kitaba göre yaşlılar ve çocuklar taşınır, şarkı ve hikâye anlatır.',
    question: 'Taşınmak katılım mıdır, yoksa yeni bir hiyerarşi mi?',
    pages: 's. 183–184',
    pdfPage: 194,
    color: '#ffc177',
  },
  {
    name: 'Communo-Nuclearists',
    vehicle: 'Train · 3 km, toryum',
    file: 'train',
    alt: 'Tren maketinin yanında bir ziyaretçi',
    definition: 'Nükleer enerji temelli bir yaşam standardı; nükleer enerjinin diğer enerji kaynaklarının yerini aldığı bir dünya.',
    book: 'Toryumla çalışan üç kilometrelik trende nüfus sabittir ve ekonomik büyüme durdurulmuştur.',
    question: 'Her ihtiyacınız karşılansa da içeri kimin alınacağına kim karar verir?',
    pages: 's. 185–187',
    pdfPage: 196,
    color: '#ff9588',
  },
]

const selected = ref(0)
const preview = ref<number | null>(null)
const current = computed(() => preview.value ?? selected.value)
const active = computed(() => kingdoms[current.value])

function hover(event: PointerEvent, i: number) {
  if (event.pointerType === 'mouse') preview.value = i
}
function choose(i: number) {
  selected.value = i
  preview.value = null
  if (i === 0) playCue('select', { rate: 1.15 })
  else if (i === 1) playCue('growth', { variant: 1 })
  else if (i === 2) playCue('clock-mech')
  else playCue('fan-fault', { volume: 0.42 })
}
</script>

<template>
  <div class="umk-stage">
    <div class="photos">
      <img v-for="(item, i) in kingdoms" :key="item.file"
        :src="'./images/projects/' + item.file + '.png'"
        decoding="sync" :fetchpriority="i === 0 ? 'high' : 'auto'"
        :alt="item.alt" :aria-hidden="current !== i"
        :class="{ visible: current === i }" />
    </div>

    <header class="caption-bar" aria-live="polite">
      <div :key="active.file" class="copy-wrap">
        <div class="title-row">
          <h1 lang="en">{{ active.name }}</h1>
          <span class="vehicle" :style="{ '--tone': active.color }" :lang="active.file === 'train' ? 'tr' : 'en'">{{ active.vehicle }}</span>
        </div>
        <p class="def">{{ active.definition }}</p>
        <p class="detail">{{ active.book }} <strong>{{ active.question }}</strong></p>
        <small>
          <a :href="'./sources/speculative-everything.pdf#page=' + active.pdfPage" target="_blank" rel="noopener">
            Dunne &amp; Raby · Speculative Everything (2013), {{ active.pages }}
          </a> · Sorular: ders yorumu
        </small>
      </div>
    </header>

    <svg class="branch-tree" viewBox="0 0 640 270" role="group" aria-label="United Micro Kingdoms dallanma şeması" @click.stop>
      <g class="root-node">
        <rect x="8" y="99" width="166" height="72" rx="4" />
        <text x="91" y="129" text-anchor="middle" lang="en">United Micro</text>
        <text x="91" y="153" text-anchor="middle" lang="en">Kingdoms</text>
      </g>
      <path v-for="(item, i) in kingdoms" :key="'p-' + item.file"
        class="branch" :class="{ active: current === i }" :style="{ '--tone': item.color }"
        :d="`M174 135 C 232 135, 224 ${36 + i * 66}, 288 ${36 + i * 66}`" fill="none" />
      <g v-for="(item, i) in kingdoms" :key="item.file" role="button" tabindex="0"
        :aria-label="item.name + ' — ' + item.vehicle" :aria-pressed="selected === i"
        :class="{ active: current === i }" :style="{ '--tone': item.color }"
        @pointerenter="hover($event, i)" @pointerleave="preview = null"
        @focus="preview = ($event.currentTarget as SVGElement).matches(':focus-visible') ? i : null"
        @blur="preview = null" @click="choose(i)"
        @keydown.enter.prevent.stop="choose(i)" @keydown.space.prevent.stop="choose(i)">
        <rect class="pill" x="288" :y="10 + i * 66" width="342" height="52" rx="4" />
        <circle class="dot" cx="308" :cy="36 + i * 66" r="5" />
        <text class="k-name" x="324" :y="33 + i * 66" lang="en">{{ item.name }}</text>
        <text class="k-veh" x="324" :y="52 + i * 66">{{ item.vehicle }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.umk-stage {
  position: fixed; inset: 0; z-index: 1; isolation: isolate;
  background: #0d1218; color: #fff;
}
.photos, .umk-stage::after {
  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
}
.photos { z-index: 0; overflow: hidden; }
.photos img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0;
}
.photos img.visible { opacity: 1; }
.umk-stage::after {
  content: ''; z-index: 1;
  background:
    linear-gradient(180deg, rgb(8 12 18 / 86%) 0%, rgb(8 12 18 / 68%) 30%, rgb(8 12 18 / 12%) 56%, rgb(8 12 18 / 74%) 100%);
}
.caption-bar {
  position: relative; z-index: 2;
  max-width: min(64ch, 92vw);
  padding: clamp(20px, 4.2vh, 48px) clamp(20px, 4.5vw, 72px) 0;
}
.title-row {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: .45em .9em;
}
h1 {
  color: #fff; margin: 0; text-transform: uppercase;
  font: 400 clamp(1.9rem, min(4.3vw, 7vh), 4.4rem)/1.06 var(--font-display);
}
.vehicle {
  font: 600 clamp(.88rem, 1.3vw, 1.25rem)/1.2 var(--font-mono);
  color: #081117; background: var(--tone);
  padding: .22em .62em;
}
.def {
  margin: .65em 0 0; font-size: clamp(1.05rem, min(1.85vw, 3vh), 1.75rem);
  line-height: 1.32; font-weight: 600; color: #fff; text-wrap: pretty;
}
.detail {
  margin: .45em 0 0; font-size: clamp(.86rem, min(1.22vw, 2.15vh), 1.18rem);
  line-height: 1.45; color: #e2ecf6; text-wrap: pretty;
}
.detail strong { color: #fff; }
.caption-bar small {
  display: inline-block; margin-top: .55em;
  font: 400 clamp(12px, .95vw, 15px)/1.35 var(--font-mono); color: #cdd9e6;
}
.caption-bar a { color: #fff; text-underline-offset: .2em; }

.branch-tree {
  position: absolute; right: 2.2vw; bottom: 2vh; z-index: 2;
  width: min(44vw, 72vh, 660px);
}
.root-node rect { fill: rgb(11 17 24 / 92%); stroke: #fff; stroke-width: 1.6; }
.root-node text { fill: #fff; font: 600 18px var(--font-mono); }
g[role="button"] { cursor: pointer; outline: none; }
.branch { stroke: rgb(255 255 255 / 58%); stroke-width: 2; }
.pill { fill: rgb(11 17 24 / 86%); stroke: rgb(255 255 255 / 62%); stroke-width: 1.5; }
.dot { fill: var(--tone); }
.k-name { fill: #fff; font: 700 17px var(--font-mono); }
.k-veh { fill: #cfdbe8; font: 400 13.5px var(--font-mono); }

.branch.active { stroke: var(--tone); stroke-width: 3.5; }
g[role="button"].active .pill { fill: var(--tone); stroke: #fff; stroke-width: 2; }
g[role="button"].active .dot { fill: #081117; }
g[role="button"].active .k-name { fill: #081117; }
g[role="button"].active .k-veh { fill: #182534; font-weight: 600; }
g[role="button"]:focus-visible .pill { stroke: #fff; stroke-width: 3.2; }

@media (prefers-reduced-motion: no-preference) {
  .photos img { transition: opacity 1.1s cubic-bezier(.37,0,.63,1), transform 5.5s ease-out; }
  .photos img.visible { transform: scale(1.035); }
  .copy-wrap { animation: copy-in .35s ease-out; }
  .pill, .branch { transition: fill .25s ease, stroke .25s ease; }
}
@keyframes copy-in { from { opacity: 0; transform: translateY(.25em); } }
@media (max-width: 800px), (orientation: portrait) {
  .caption-bar { padding: 18px 16px 0; }
  .def { font-size: 1rem; }
  .detail { font-size: .84rem; }
  .branch-tree {
    width: 96vw; right: 2vw; bottom: 5.5vh;
  }
}
</style>
