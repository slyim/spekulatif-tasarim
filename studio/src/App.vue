<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import LandingHub from './views/LandingHub.vue'
import Seminar from './views/Seminar.vue'
import DreamRoom from './views/DreamRoom.vue'
import Documentation from './views/Documentation.vue'

const InteractiveDeck = defineAsyncComponent(() => import('./views/InteractiveDeck.vue'))
const Ornithopter = defineAsyncComponent(() => import('./views/Ornithopter.vue'))
const LiveQuiz = defineAsyncComponent(() => import('./views/LiveQuiz.vue'))
const TurntableCapture = defineAsyncComponent(() => import('./views/TurntableCapture.vue'))

interface ParsedHash {
  route: string
  query: URLSearchParams
}

function parseHash(): ParsedHash {
  const rawHash = window.location.hash || '#/'
  const cleaned = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash
  const [pathPart, qs = ''] = cleaned.split('?')
  const normalizedRoute = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  const merged = new URLSearchParams(window.location.search)
  new URLSearchParams(qs).forEach((v, k) => merged.set(k, v))
  return { route: normalizedRoute, query: merged }
}

const currentHash = ref<ParsedHash>(parseHash())

function onHashChange() {
  currentHash.value = parseHash()
}

function navigate(path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`
  window.location.hash = `#${clean}`
  currentHash.value = parseHash()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (clean.includes('section=rapor')) {
    nextTick(() => {
      document.getElementById('rapor')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
    })
  } else if (!clean.startsWith('/slides')) {
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }
}

onMounted(() => window.addEventListener('hashchange', onHashChange))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

const isExportOrGif = computed(
  () => currentHash.value.query.get('export') === '1' || currentHash.value.route === '/gif' || currentHash.value.query.get('gif') === '1'
)

const activeTab = computed(() => {
  const r = currentHash.value.route
  if (r === '/ruya' || r === '/katil') return 'dream'
  if (r.startsWith('/slides')) {
    const q = currentHash.value.query
    return q.has('slide') || q.has('research') || isExportOrGif.value ? 'archive' : 'slides'
  }
  if (r === '/ornitopter' || r.startsWith('/spaceborne') || r.startsWith('/hub')) return 'ornitopter'
  if (r.startsWith('/belgeler')) return 'docs'
  if (r.startsWith('/quiz')) return 'quiz'
  if (currentHash.value.query.get('section') === 'rapor') return 'rapor'
  return 'home'
})
</script>

<template>
  <div class="obs-app">
    <header v-if="!isExportOrGif && activeTab !== 'slides' && activeTab !== 'dream'"
      class="obs-topbar">
      <div class="obs-topbar-inner">
        <a href="#/" class="obs-brand" @click.prevent="navigate('/')">
          <img
            :src="'./images/ytu-logo.svg'"
            alt="Yıldız Teknik Üniversitesi 1911 logosu"
            class="obs-brand-logo"
            width="32"
            height="32"
          />
          <span>YTÜ · Tasarım Teorisi</span>
        </a>

        <nav class="obs-nav" aria-label="Ana menü">
          <a href="#/" :aria-current="activeTab === 'home' ? 'page' : undefined" @click.prevent="navigate('/')">Ana sayfa</a>
          <a href="#/slides" :aria-current="activeTab === 'slides' ? 'page' : undefined" @click.prevent="navigate('/slides')">Sunum</a>
          <a href="#/ornitopter" :aria-current="activeTab === 'ornitopter' ? 'page' : undefined" @click.prevent="navigate('/ornitopter')">Projem</a>
          <a href="#/belgeler" :aria-current="activeTab === 'docs' ? 'page' : undefined" @click.prevent="navigate('/belgeler')">Belgeler</a>
          <a href="#/?section=rapor" :aria-current="activeTab === 'rapor' ? 'page' : undefined" @click.prevent="navigate('/?section=rapor')">Kaynaklar</a>
          <a href="#/quiz" :aria-current="activeTab === 'quiz' ? 'page' : undefined" @click.prevent="navigate('/quiz')">Quiz</a>
        </nav>

      </div>
    </header>

    <main>
      <TurntableCapture v-if="currentHash.route === '/gif' || currentHash.query.get('gif') === '1'" :query="currentHash.query" />
      <DreamRoom v-else-if="activeTab === 'dream'" :key="currentHash.route + ':' + (currentHash.query.get('room') || '')" :guest="currentHash.route === '/katil'" :query="currentHash.query" />
      <Seminar v-else-if="activeTab === 'slides'" :step="currentHash.query.get('step')" @navigate="navigate" />
      <InteractiveDeck v-else-if="activeTab === 'archive'" :query="currentHash.query" @navigate="navigate" />
      <Ornithopter v-else-if="activeTab === 'ornitopter'" />
      <Documentation v-else-if="activeTab === 'docs'" @navigate="navigate" />
      <LiveQuiz v-else-if="activeTab === 'quiz'" :query="currentHash.query" @navigate="navigate" />
      <LandingHub v-else @navigate="navigate" />
    </main>
  </div>
</template>
