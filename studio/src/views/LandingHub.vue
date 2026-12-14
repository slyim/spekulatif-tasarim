<script setup lang="ts">
import { ref } from 'vue'
import { COURSE_META } from '../data/slidesData'

const emit = defineEmits<{ navigate: [path: string] }>()
const heroVideo = ref<HTMLVideoElement | null>(null)
const videoPaused = ref(false)

function toggleHeroVideo() {
  const el = heroVideo.value
  if (!el) return
  if (el.paused) {
    el.play().catch(() => {})
    videoPaused.value = false
  } else {
    el.pause()
    videoPaused.value = true
  }
}

const pillars = [
  {
    title: '“Ya … olsaydı?” sorusu',
    cite: 'Dunne & Raby (2013), s. 2–3, 11',
    body: 'Spekülatif tasarım ürün satmaya ya da geleceği tahmin etmeye çalışmaz. Olası bir dünyayı gündelik bir nesneye sığdırır ve “burada yaşamak ister miydik?” diye sordurur. Dunne ve Raby’nin deyişiyle harita değil, pusula üretir (compasses rather than maps, s. 44).',
  },
  {
    title: 'Uygulamalardan sonuçlara',
    cite: 'Speculative Everything, s. vi–vii, 49',
    body: 'A sorun çözer, B sorun bulur. B, A’nın yerine geçmiyor; yanına ikinci bir mercek koyuyor ve bize tüketici olarak değil, yurttaş olarak bakıyor.',
  },
  {
    title: 'Algısal köprü ve eşik',
    cite: 'Dunne & Raby s. 43 · Auger (2012)',
    body: 'Bir önerme fazla tuhafsa sanat diye güvenli bir mesafeye itilir; fazla normalse sistem tarafından kolayca yutulur. Auger’ın “algısal köprü”sü tanıdık bir nesneye tek bir tuhaflık ekler: önce tanırsınız, sonra durup düşünürsünüz.',
  },
]

const traditions = [
  ['Söylemsel Tasarım (Discursive Design)', 'Tharp & Tharp (2019), MIT Press, s. 84 · Eleştirel, spekülatif ve alternatif yaklaşımları tartışma başlatan nesneler çatısında toplar.'],
  ['Beş Tarihsel Damar', 'Radikal tasarım (Superstudio, Archizoom, Colani), gelecek çalışmaları, bilimkurgu prototipleri, sorgulayıcı kamusal sanat (Wodiczko) ve kıt kaynaklı gündelik gelecek pratikleri (Beyond Speculative Design, 2021).'],
  ['Gelecekler Konisi (PPPP)', 'Muhtemel, Makul ve Mümkün alanlar mevcut bilgiye dayalı beklentiyi gösterir; Fantezi koninin dışındadır. Çift yönlü koni bugünün yanı sıra alternatif geçmişlere de bakar. Tercih edilen alan bir değer yargısıdır: “Kimin için ve kim karar verir?” (s. 3–5).'],
  ['Başka yerlerden bakınca', 'Luiza Prado & Pedro Oliveira (2015), Indigenous Protocol and AI (Lewis vd., 2020), Remote Access (Critical Design Lab) ve Time Zone Protocols (Black Quantum Futurism) tek bir Batı merkezli gelecek fikrini sorgular.'],
]
</script>

<template>
  <div class="home-shell">
    <!-- Atmospheric Full-Bleed Hero -->
    <section class="cover home-hero">
      <div class="hero-bg" aria-hidden="true">
        <video
          ref="heroVideo"
          class="hero-video"
          :class="{ paused: videoPaused }"
          autoplay
          muted
          loop
          playsinline
          preload="metadata"
          :poster="'./images/slides/bg-cover.webp'"
        >
          <source :src="'./images/hero-reel.mp4'" type="video/mp4" />
        </video>
        <img class="hero-poster" :src="'./images/slides/bg-cover.webp'" alt="" />
      </div>
      <div class="home-wrap hero-inner">
        <div class="hero-copy">
          <h1>Spekülatif<br />Tasarım</h1>
          <p class="hero-thesis">Her şey tek bir soruyla başlar: <strong>Ya … olsaydı?</strong></p>
          <p class="hero-body">Bir çalar saate tek bir düğme ekleyince neler değişir? Gündelik nesnelerden, canlı malzemelerden ve İstanbul’un olası geleceklerinden yola çıkan 25 dakikalık bir seminer ve arkasındaki araştırma.</p>
          <div class="hero-actions">
            <a class="obs-btn-primary hero-primary" href="#/slides" @click.prevent="emit('navigate', '/slides')">Sunumu başlat</a>
            <a class="hero-ghost" href="#/belgeler" @click.prevent="emit('navigate', '/belgeler')">Belgeler ve istem kaydı</a>
          </div>
        </div>
        <figure class="hero-plate">
          <img :src="'./images/projects/kitchen.jpg'" alt="Yemek masasının yanında bitki yetiştirme rafları bulunan Londra dairesi" />
          <figcaption>Superflux, <a href="https://superflux.in/work/mitigation-of-shock/" target="_blank" rel="noopener">Mitigation of Shock (London)</a>, 2017–2019 · Özgün yerleştirme fotoğrafı</figcaption>
        </figure>
      </div>
      <button
        type="button"
        class="hero-reel-toggle"
        :aria-pressed="videoPaused"
        @click="toggleHeroVideo"
      >
        {{ videoPaused ? 'Arka planı oynat' : 'Arka planı duraklat' }}
      </button>
    </section>

    <!-- Chapter 1: Factual Foundations -->
    <section class="home-band">
      <div class="home-wrap">
        <h2>Spekülatif tasarım nedir?</h2>
        <div class="pillars">
          <article v-for="p in pillars" :key="p.title" class="pillar">
            <h3>{{ p.title }}</h3>
            <p>{{ p.body }}</p>
            <small>{{ p.cite }}</small>
          </article>
        </div>
      </div>
    </section>

    <!-- Chapter 2: Speculative Design x Biodesign -->
    <section class="home-band bio-band">
      <div class="home-wrap bio-grid">
        <div class="bio-copy">
          <h2>Spekülatif tasarım ve biyo-tasarım kesişimi</h2>
          <p>Bu çalışmada beni en çok ilgilendiren yer, spekülatif tasarımın canlı organizmalarla buluştuğu nokta. Luigi Colani’nin 1970–80’lerdeki biyodinamik eğrileri güzel ama cansız kabuklar; satmak için çizilmişler. <em>Philips Microbial Home</em> (2011), <em>Growth Assembly</em> (Ginsberg &amp; Pohflepp, 2009), <em>Flypaper Robotic Clock</em> (Auger–Loizeau, 2009) ve <em>Biocars</em> (Dunne &amp; Raby, 2013) ise nesneyi büyüyen, beslenen, her gün bakım isteyen canlı bir sisteme çeviriyor.</p>
          <p class="bio-question">Bir nesne yalnızca üretilmeyip yetiştirildiğinde, onun bakımını, erişimini ve reddetme hakkını kim üstlenir?</p>
          <a class="inline-jump" href="#/slides?step=14" @click.prevent="emit('navigate', '/slides?step=14')">Seminerde biyo-tasarım bölümüne git (Slayt 14) →</a>
        </div>
        <div class="bio-plates">
          <figure>
            <img :src="'./images/projects/biocar.png'" alt="Biocar için hazırlanan biyolojik malzemeler" loading="lazy" />
            <figcaption>Dunne &amp; Raby · Biocars (2013), s. 180–182</figcaption>
          </figure>
          <figure>
            <img :src="'./images/projects/clock.png'" alt="Kırmızı gövdeli Flypaper Robotic Clock" loading="lazy" />
            <figcaption>Auger–Loizeau · Flypaper Robotic Clock (2009), s. 50</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Chapter 3: Theoretical Map -->
    <section class="home-band">
      <div class="home-wrap">
        <h2>Kuramsal çerçeve ve itirazlar</h2>
        <div class="trad-grid">
          <div v-for="[head, desc] in traditions" :key="head" class="trad-row">
            <h3>{{ head }}</h3>
            <p>{{ desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Chapter 4: Separate Pages & Course Resources -->
    <section id="rapor" class="home-band">
      <div class="home-wrap">
        <h2>Ayrı sayfalar ve ders kaynakları</h2>
        <p class="band-note">Dune projem, canlı rüya atölyesi ve sınıf quizi seminerin içinde değil; her birinin kendi sayfası var.</p>
        <div class="portal-grid">
          <a class="portal-card" href="#/slides" @click.prevent="emit('navigate', '/slides')">
            <strong>26 sayfalık etkileşimli seminer</strong>
            <span>Tam ekran görseller, Tasarım Sistemleri matrisi, 15 yaklaşımlı Söylemsel Tasarım haritası, çift yönlü geçmiş/gelecek konisi ve 3B modeller.</span>
          </a>
          <a class="portal-card" href="#/ornitopter" @click.prevent="emit('navigate', '/ornitopter')">
            <strong>Projem: Dune / Ornitopter</strong>
            <span>Seminerden ayrı tasarım projem — çöl ortamında etkileşimli 3B ornitopter modeli ve kanat sesi.</span>
          </a>
          <a class="portal-card" href="#/ruya" @click.prevent="emit('navigate', '/ruya')">
            <strong>Bu rüya kimin? (Canlı atölye)</strong>
            <span>Sınıfın ortak kelimelerinden tek bir rüya sahnesi üreten ayrı etkinlik sayfası.</span>
          </a>
          <a class="portal-card" href="#/quiz" @click.prevent="emit('navigate', '/quiz')">
            <strong>Canlı sınıf quizi</strong>
            <span>QR kodlu çok oyunculu veya tek kişilik ders quizi sayfası.</span>
          </a>
          <a class="portal-card" href="#/belgeler" @click.prevent="emit('navigate', '/belgeler')">
            <strong>Belgeler ve istem kaydı</strong>
            <span>Tüm yapay zekâ görsel istemleri, özgün fotoğraf şeffaflığı ve 26 slaytlık kaynak haritası.</span>
          </a>
          <a class="portal-card" href="#/slides?research=1" @click.prevent="emit('navigate', '/slides?research=1')">
            <strong>Araştırma arşivi (18 slayt)</strong>
            <span>Seminere sığmayan her şey: uzun kuramsal okuma, gerilim kartı atölyesi ve 12 örnek.</span>
          </a>
        </div>

        <div class="links home-downloads">
          <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf">Araştırma raporu (APA 7 · PDF)</a>
          <a href="./sources/arastirma-raporu-tr.md">Rapor metni (Markdown)</a>
          <a href="./sources/research-report.md">İngilizce rapor (Markdown)</a>
          <a href="./sources/ortak-ruya.html">Rüya atölyesi (elle giriş)</a>
          <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download>Blooket soruları (20 soru · CSV)</a>
        </div>
      </div>
    </section>

    <footer class="home-foot">
      <div class="home-wrap">
        {{ COURSE_META.institution }} · {{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.instructor }} · {{ COURSE_META.studentNo }}
      </div>
    </footer>
  </div>
</template>

<style scoped>
.home-shell {
  background: #0b0f16;
  color: #e6f0fa;
}
.home-wrap {
  width: min(100%, 1376px);
  margin-inline: auto;
  padding-inline: var(--wrap-gutter);
}

/* Override app.css light .cover cleanly with full-bleed atmospheric layout */
.home-hero.cover {
  position: relative;
  display: block;
  min-height: calc(100svh - 62px);
  padding-block: clamp(3rem, 7vh, 5.5rem);
  overflow: hidden;
  border-bottom: 1px solid rgb(255 255 255 / 14%);
  isolation: isolate;
}
.hero-bg {
  position: absolute; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
}
.hero-bg video,
.hero-bg img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
@keyframes hero-glide {
  from { transform: scale(1); }
  to { transform: scale(1.028); }
}
@media (prefers-reduced-motion: no-preference) {
  .hero-video {
    will-change: transform;
    animation: hero-glide 28s ease-in-out alternate infinite;
  }
  .hero-video.paused {
    animation-play-state: paused;
  }
}
.hero-poster { display: none; }
.hero-bg::after {
  content: ''; position: absolute; inset: 0;
  background:
    linear-gradient(100deg, rgb(7 10 15 / 92%) 0%, rgb(7 10 15 / 76%) 52%, rgb(7 10 15 / 54%) 100%),
    linear-gradient(180deg, rgb(7 10 15 / 35%) 0%, transparent 30%, rgb(7 10 15 / 88%) 100%);
}
.hero-reel-toggle {
  position: absolute; right: var(--wrap-gutter); bottom: 1rem; z-index: 3;
  min-height: 36px; padding: .32rem .75rem; border-radius: 0;
  background: rgb(11 15 22 / 78%); color: #b8c9dc; border: 1px solid rgb(255 255 255 / 24%);
  font: 500 .74rem var(--font-mono); letter-spacing: .04em;
}
.hero-reel-toggle:hover, .hero-reel-toggle[aria-pressed="true"] {
  background: #162336; color: #fff; border-color: #80efbe;
}
.hero-inner {
  position: relative; z-index: 2;
  display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);
  gap: clamp(2rem, 5vw, 4.5rem); align-items: center;
  min-height: calc(100svh - 62px - clamp(6rem, 14vh, 11rem));
}
.hero-copy h1 {
  color: #fff;
  font-size: clamp(2.8rem, 5.8vw, 5.4rem);
  line-height: 1.04;
  margin: 0 0 1.4rem;
}
.hero-thesis {
  font-size: clamp(1.18rem, 1.8vw, 1.65rem);
  color: #fff; margin: 0 0 1rem; max-width: 38ch;
}
.hero-thesis strong { color: #80efbe; }
.hero-body {
  font-size: clamp(.98rem, 1.2vw, 1.12rem);
  color: #cddbea; margin: 0 0 2rem; max-width: 48ch; line-height: 1.6;
}
.hero-actions { display: flex; flex-wrap: wrap; gap: .85rem; }
.hero-primary.obs-btn-primary {
  background: #80efbe; color: #081117; border-color: #80efbe; font-weight: 700;
}
.hero-primary.obs-btn-primary:hover { background: #a8f7d3; text-decoration: none; }
.hero-ghost {
  display: inline-flex; align-items: center; min-height: 44px; padding: .75rem 1.3rem;
  border: 1px solid rgb(255 255 255 / 34%); color: #fff; text-decoration: none; font-weight: 500;
}
.hero-ghost:hover { background: rgb(255 255 255 / 12%); }

.hero-plate { margin: 0; }
.hero-plate img {
  width: 100%; display: block; border: 1px solid rgb(255 255 255 / 18%);
  box-shadow: 0 26px 64px rgb(0 0 0 / 55%);
}
.hero-plate figcaption {
  margin-top: .7rem; color: #b8c9dc; font: 400 .82rem/1.4 var(--font-mono);
}
.hero-plate figcaption a { color: #fff; }

.home-band {
  padding-block: clamp(3rem, 6.5vh, 5rem);
  border-bottom: 1px solid rgb(255 255 255 / 12%);
}
.home-band h2 {
  color: #fff; font-size: clamp(1.6rem, 2.7vw, 2.45rem); margin: 0 0 1.8rem;
}
.band-note { color: #b8c9dc; margin: -1rem 0 1.8rem; max-width: 66ch; }

.pillars {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem;
}
.pillar { border-top: 1px solid rgb(255 255 255 / 22%); padding-top: 1.15rem; display: grid; gap: .65rem; align-content: start; }
.pillar h3 { color: #81e1fa; font-size: 1.15rem; margin: 0; font-weight: 600; }
.pillar p { margin: 0; color: #d5e2f0; font-size: .96rem; line-height: 1.6; }
.pillar small { color: #8fa3b8; font: 400 .78rem var(--font-mono); }

.bio-band { background: linear-gradient(180deg, #0e141f 0%, #0b0f16 100%); }
.bio-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: clamp(2rem, 4.5vw, 4rem); align-items: start; }
.bio-copy p { color: #d5e2f0; margin: 0 0 1.15rem; line-height: 1.65; }
.bio-question { color: #fff; font-weight: 600; border-left: 3px solid #80efbe; padding-left: 1rem; }
.inline-jump { display: inline-flex; align-items: center; min-height: 44px; color: #80efbe; font: 600 .92rem var(--font-mono); text-decoration: none; }
.inline-jump:hover { text-decoration: underline; }
.bio-plates { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
.bio-plates figure { margin: 0; }
.bio-plates img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; display: block; border: 1px solid rgb(255 255 255 / 16%); }
.bio-plates figcaption { margin-top: .5rem; color: #9ab0c7; font: 400 .76rem var(--font-mono); }

.trad-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.6rem 2.6rem; }
.trad-row { border-top: 1px solid rgb(255 255 255 / 18%); padding-top: 1rem; }
.trad-row h3 { color: #fff; font-size: 1.05rem; margin: 0 0 .45rem; font-weight: 600; }
.trad-row p { margin: 0; color: #cddbea; font-size: .94rem; line-height: 1.58; }

.portal-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-bottom: 2rem; }
.portal-card {
  display: grid; gap: .45rem; align-content: start; padding: 1.15rem;
  border: 1px solid rgb(255 255 255 / 18%); background: rgb(255 255 255 / 3%);
  text-decoration: none; color: #fff;
}
.portal-card strong { color: #80efbe; font-size: 1rem; }
.portal-card span { color: #c8d6e6; font-size: .88rem; line-height: 1.48; }
.portal-card:hover { border-color: #80efbe; background: rgb(128 239 190 / 8%); }

.home-downloads { padding-top: 1.4rem; border-top: 1px solid rgb(255 255 255 / 14%); }
.home-downloads a { color: #81e1fa; font: 500 .9rem var(--font-mono); min-height: 40px; display: inline-flex; align-items: center; }
.home-downloads a:hover { color: #fff; }

.home-foot { padding-block: 2rem; font: 400 .82rem var(--font-mono); color: #8fa3b8; }

@media (prefers-reduced-motion: reduce) {
  .hero-video, .hero-reel-toggle { display: none; }
  .hero-poster { display: block; }
}

@media (max-width: 900px) {
  .hero-inner, .pillars, .bio-grid, .trad-grid, .portal-grid { grid-template-columns: 1fr; }
  .home-hero.cover { min-height: auto; padding-block: 2.5rem; }
  .hero-inner { min-height: auto; }
  .bio-plates { grid-template-columns: 1fr 1fr; }
}
</style>
