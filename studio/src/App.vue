<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import LandingHub from './views/LandingHub.vue'
import InteractiveDeck from './views/InteractiveDeck.vue'
import SpaceborneHumans from './views/SpaceborneHumans.vue'
import LiveQuiz from './views/LiveQuiz.vue'
import TurntableCapture from './views/TurntableCapture.vue'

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
  if (clean.includes('section=rapor')) {
    nextTick(() => {
      document.getElementById('rapor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  } else if (!clean.includes('?')) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

onMounted(() => window.addEventListener('hashchange', onHashChange))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

const isExportOrGif = computed(
  () => currentHash.value.query.get('export') === '1' || currentHash.value.route === '/gif' || currentHash.value.query.get('gif') === '1'
)

const activeTab = computed(() => {
  const r = currentHash.value.route
  if (r.startsWith('/slides')) return 'slides'
  if (r.startsWith('/spaceborne') || r.startsWith('/hub')) return 'spaceborne'
  if (r.startsWith('/quiz')) return 'quiz'
  if (currentHash.value.query.get('section') === 'rapor') return 'rapor'
  return 'home'
})
</script>

<template>
  <div class="obs-app">
    <header v-if="!isExportOrGif" class="obs-topbar">
      <div class="obs-topbar-inner">
        <a href="#/" class="obs-brand" @click.prevent="navigate('/')">
          <img
            :src="'./images/ytu-logo.svg'"
            alt="Yıldız Teknik Üniversitesi 1911 logosu"
            class="obs-brand-logo"
            width="32"
            height="32"
          />
          <span>YTÜ · ILT_3811 // SPEKÜLATİF TASARIM</span>
        </a>

        <nav class="obs-nav" aria-label="Ana uygulama gezinmesi">
          <a href="#/" :aria-current="activeTab === 'home' ? 'page' : undefined" @click.prevent="navigate('/')">Araştırma</a>
          <a href="#/slides" :aria-current="activeTab === 'slides' ? 'page' : undefined" @click.prevent="navigate('/slides')">Sunum (18)</a>
          <a href="#/spaceborne" :aria-current="activeTab === 'spaceborne' ? 'page' : undefined" @click.prevent="navigate('/spaceborne')">Uzay İnsanları</a>
          <a href="#/?section=rapor" :aria-current="activeTab === 'rapor' ? 'page' : undefined" @click.prevent="navigate('/?section=rapor')">Rapor</a>
          <a href="#/quiz" :aria-current="activeTab === 'quiz' ? 'page' : undefined" @click.prevent="navigate('/quiz')">Quiz</a>
        </nav>

        <a href="#/slides" class="obs-btn-primary obs-nav-cta" @click.prevent="navigate('/slides')">
          <span>18 Slaytı Aç</span>
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <circle cx="9" cy="9" r="6.5" />
            <circle cx="9" cy="9" r="2.2" />
          </svg>
        </a>
      </div>
    </header>

    <main>
      <TurntableCapture v-if="currentHash.route === '/gif' || currentHash.query.get('gif') === '1'" :query="currentHash.query" />
      <InteractiveDeck v-else-if="activeTab === 'slides'" :query="currentHash.query" @navigate="navigate" />
      <SpaceborneHumans v-else-if="activeTab === 'spaceborne'" :query="currentHash.query" @navigate="navigate" />
      <LiveQuiz v-else-if="activeTab === 'quiz'" :query="currentHash.query" @navigate="navigate" />
      <LandingHub v-else @navigate="navigate" />
    </main>
  </div>
</template>
