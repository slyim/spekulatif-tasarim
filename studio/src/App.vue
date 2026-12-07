<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import LandingHub from './views/LandingHub.vue'
import InteractiveDeck from './views/InteractiveDeck.vue'
import CharacterHub from './views/CharacterHub.vue'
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
}

onMounted(() => window.addEventListener('hashchange', onHashChange))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

const isExportOrGif = computed(
  () => currentHash.value.query.get('export') === '1' || currentHash.value.route === '/gif' || currentHash.value.query.get('gif') === '1'
)

const activeTab = computed(() => {
  const r = currentHash.value.route
  if (r.startsWith('/slides')) return 'slides'
  if (r.startsWith('/hub')) return 'hub'
  if (r.startsWith('/quiz')) return 'quiz'
  return 'home'
})
</script>

<template>
  <div class="mono-app">
    <header v-if="!isExportOrGif" class="mono-topbar">
      <a href="#/" class="mono-brand" @click.prevent="navigate('/')">
        <span class="mono-brand-badge">YTÜ // ILT_3811</span>
        <span>SPEKÜLATİF TASARIM · BİYO-MUSEO 3B</span>
      </a>
      <nav class="mono-nav" aria-label="Ana uygulama gezinmesi">
        <a href="#/" :aria-current="activeTab === 'home' ? 'page' : undefined" @click.prevent="navigate('/')">00 // ARŞİV</a>
        <a href="#/slides" :aria-current="activeTab === 'slides' ? 'page' : undefined" @click.prevent="navigate('/slides')">01 // SUNUM (18)</a>
        <a href="#/hub" :aria-current="activeTab === 'hub' ? 'page' : undefined" @click.prevent="navigate('/hub')">03 // 3B KARAKTER</a>
        <a href="#/quiz" :aria-current="activeTab === 'quiz' ? 'page' : undefined" @click.prevent="navigate('/quiz')">04 // CANLI QUIZ</a>
      </nav>
    </header>

    <main>
      <TurntableCapture v-if="currentHash.route === '/gif' || currentHash.query.get('gif') === '1'" :query="currentHash.query" />
      <InteractiveDeck v-else-if="activeTab === 'slides'" :query="currentHash.query" @navigate="navigate" />
      <CharacterHub v-else-if="activeTab === 'hub'" :query="currentHash.query" @navigate="navigate" />
      <LiveQuiz v-else-if="activeTab === 'quiz'" :query="currentHash.query" @navigate="navigate" />
      <LandingHub v-else @navigate="navigate" />
    </main>
  </div>
</template>
