<script setup lang="ts">
import { ref } from 'vue'
import { playCue } from '../lib/soundscape'

interface Approach {
  name: string
  tr: string
  clock: string
  core?: boolean
}

const approaches: Approach[] = [
  {
    name: 'Adversarial Design',
    tr: 'Muhalif tasarım · Güç ilişkilerini ve çatışmayı görünür kılar (DiSalvo).',
    clock: 'Veri toplayan saatin karşısına rüyayı şifreleyen bir karşı-araç koyuyoruz.',
    core: true,
  },
  {
    name: 'Anti-Design',
    tr: 'Karşı-tasarım · Tüketim estetiğine ve işlevselci kurallara bilinçli itiraz.',
    clock: 'Pürüzsüz ekran yerine uykuyu bölen, bilerek rahatsız bir saat üretiyoruz.',
  },
  {
    name: 'Contestational Design',
    tr: 'Çekişmeci tasarım · Kamusal alanda doğrudan itiraz ve karşı-eylem başlatır.',
    clock: 'Zorunlu uyku takibi politikasına karşı sınıfta ortak kapatma düğmesi kuruyoruz.',
  },
  {
    name: 'Critical Design',
    tr: 'Eleştirel tasarım · Gündelik nesnelerle bugünün kabullerini sorgular (Dunne).',
    clock: 'Neden her anımızı kaydetmek istiyoruz?',
    core: true,
  },
  {
    name: 'Critical Jugaad',
    tr: 'Eleştirel jugaad · Kıt kaynaklı yerel doğaçlamayla yerleşik sistemleri sorgular (Butoliya).',
    clock: 'Eski bir radyodan yapılan ev yapımı rüya kaydedici, pahalı bulut aboneliğini boşa çıkarır.',
  },
  {
    name: 'Design Fiction',
    tr: 'Tasarım kurgusu · Kurgusal dünyayı sıradan bir nesneyle okunur kılar (Bleecker).',
    clock: 'Saatin kutusunda bir uyarı var. “Rüyalarınız 30 gün sonra silinir.”',
    core: true,
  },
  {
    name: 'Dissident Design',
    tr: 'Aykırı tasarım · Egemen tasarım kültürüne ve piyasa beklentilerine mesafe alır.',
    clock: 'Kullanıcıyı verimli uyandırmak yerine uykuyu ölçmeyi reddeden bir saat öneriyoruz.',
  },
  {
    name: 'Guerrilla Futures',
    tr: 'Gerilla gelecekler · Kurgusal gelecek parçalarını sokakta, beklenmedik yerlere bırakır (Candy).',
    clock: 'Vapur iskelesine asılan kurgusal “Rüya Yedekleme Noktası” tabelası yolcuları durdurur.',
  },
  {
    name: 'Interrogative Design',
    tr: 'Sorgulayıcı tasarım · Dışlanan deneyimlere işlevsel kamusal araçlar üretir (Wodiczko).',
    clock: 'Gece vardiyasında çalışanların uyku hakkını kamusal alana taşıyan bir araç kuruyoruz.',
    core: true,
  },
  {
    name: 'Radical Design',
    tr: 'Radikal tasarım · 1960–70’lerde endüstriyel normları kavramsal önermelerle sarsar.',
    clock: 'Yatak odasını fabrika mesaisinden ayıran yeni bir zaman ve dinlenme düzeni hayal ediyoruz.',
  },
  {
    name: 'Reflective Design',
    tr: 'Düşünümsel tasarım · Kullanıcının kendi bilinçdışı teknoloji alışkanlıklarını fark etmesini sağlar.',
    clock: 'Saat, her sabah dün gece ne kadar verinin paylaşıldığını sessizce ekrana yansıtır.',
  },
  {
    name: 'Speculative Design',
    tr: 'Spekülatif tasarım · “Ya … olsaydı?” diye sorar ve cevabı elle tutulur bir nesneye çevirir (Dunne & Raby).',
    clock: 'Ya her sabah rüyamızı tekrar izleyebilseydik?',
    core: true,
  },
  {
    name: 'Speculative Re-design',
    tr: 'Spekülatif yeniden tasarım · Mevcut tanıdık bir ürünü tek bir kuralı değiştirerek yeniden kurar.',
    clock: 'Sıradan başucu saatine tek bir yeni düğme ekliyoruz: “Rüyayı izle.”',
  },
  {
    name: 'Tactical Media',
    tr: 'Taktik medya · Kısa süreli medya ve arayüz müdahaleleriyle kamusal tartışma açar.',
    clock: 'Sahte bir “Ulusal Rüya Arşivi” bildirim ekranı bir günlüğüne kampüste dolaşıma girer.',
  },
  {
    name: 'Un-Design',
    tr: 'Tasarımsızlık · Yeni bir ürün eklemek yerine mevcut bir sistemi bilinçli olarak geri çeker.',
    clock: 'Rüya kaydını iyileştirmek yerine, yatak odasından ekranı ve ölçümü tamamen çıkarıyoruz.',
  },
]

const selected = ref<Approach>(approaches[11])

function chooseApproach(item: Approach, idx: number) {
  selected.value = item
  playCue(item.core ? 'toggle' : 'select', {
    rate: 0.92 + (idx % 5) * 0.04,
    volume: item.core ? 0.44 : 0.40,
  })
}
</script>

<template>
  <figure class="map">
    <div class="intro">
      <h1>Spekülatif tasarım nerede?</h1>
      <p>Tharp ve Tharp, nesneyle tartışma açan bütün yaklaşımları tek bir şemsiyenin altına alıyor; spekülatif tasarım bunlardan sadece biri. Birine tıklayın, aynı çalar saatin nasıl değiştiğini görün.</p>
    </div>
    <div class="root"><strong lang="en">Discursive Design</strong><span>Söylemsel tasarım</span></div>
    <div class="example" aria-live="polite">
      <small><span lang="en">{{ selected.name }}</span> · 15 yaklaşım</small>
      <p class="desc" :key="'d-' + selected.name">{{ selected.tr }}</p>
      <p class="clock" :key="'c-' + selected.name">{{ selected.clock }}</p>
    </div>
    <ul lang="en" aria-label="Söylemsel tasarım şemsiyesindeki 15 yaklaşım">
      <li v-for="(item, i) in approaches" :key="item.name" :style="{ '--row': i }">
        <button type="button" :class="{ core: item.core }" :aria-pressed="selected.name === item.name" @click="chooseApproach(item, i)">
          <span class="dot" aria-hidden="true" />{{ item.name }}
        </button>
      </li>
    </ul>
    <figcaption>
      Bruce M. Tharp &amp; Stephanie M. Tharp (2019).
      <a href="https://mitpress.mit.edu/9780262038980/discursive-design/" target="_blank" rel="noopener" lang="en">Discursive Design: Critical, Speculative, and Alternative Things</a>.
      MIT Press, s. 84’ten uyarlanmıştır. Çalar saat örnekleri ders yorumudur.
    </figcaption>
  </figure>
</template>

<style scoped>
.map {
  display: grid;
  grid-template-columns: 54% 46%;
  grid-template-rows: auto auto 1fr auto;
  align-items: center;
  height: 84svh;
  text-align: left;
  gap: 1.4vh 0;
  color: #fff;
}
.intro, .example { padding-right: 4.5vw; }
.intro { align-self: start; }
h1 { font-size: clamp(2rem, min(4.1vw, 7vh), 4.5rem); margin-bottom: .3em; color: #fff; }
p { margin: 0; text-wrap: pretty; }
.intro p { font-size: .88em; color: #d5e2f0; }
.root { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0 1em; position: relative; }
.root strong { font-size: 1.48em; color: #fff; }
.root::after { content: ''; height: 2px; background: rgb(255 255 255 / 72%); grid-area: 1/2/3/3; }
.root span { grid-row: 2; color: #81e1fa; font-size: .88em; }
.example {
  align-self: start;
  margin-top: 1.8vh;
  border-left: 3px solid #80efbe;
  padding: .3em 0 .3em 1em;
  background: rgb(8 12 18 / 42%);
}
.example small { display: block; color: #80efbe; font-size: .78em; font-family: var(--font-mono); }
.example .desc { margin-top: .35em; font-size: .82em; color: #d5e2f0; line-height: 1.42; }
.example .clock { margin-top: .5em; font-weight: 700; color: #fff; line-height: 1.35; }
ul {
  grid-area: 1/2/4/3; align-self: stretch; margin: 0; padding: .4vh 0 .4vh 1.6vw;
  display: grid; grid-template-rows: repeat(15, 1fr); position: relative;
  border-left: 2px solid rgb(255 255 255 / 72%); list-style: none; font-size: min(1.52vw, 2.75vh, 28px);
}
ul::before, ul::after {
  content: ''; position: absolute; left: -2px; width: .55em; height: 2px; background: rgb(255 255 255 / 72%);
}
ul::before { top: 0; }
ul::after { bottom: 0; }
li { display: flex; align-items: center; }
ul button {
  display: inline-flex; align-items: center; gap: .48em;
  font: inherit; font-weight: 500; color: #b8c9dc;
  border: none; border-radius: 0; background: transparent;
  padding: .12em .55em; min-height: 0; width: auto; text-align: left;
  transition: none;
}
ul button.core { font-weight: 700; color: #fff; }
.dot {
  width: .34em; height: .34em; border-radius: 50%; flex-shrink: 0;
  border: 1.5px solid #8aa0b8; background: transparent;
}
ul button.core .dot { background: #81e1fa; border-color: #81e1fa; }
ul button:hover:not([aria-pressed="true"]) {
  background: rgb(255 255 255 / 14%); color: #fff;
}
ul button[aria-pressed="true"] {
  background: #80efbe; color: #081117; font-weight: 700;
}
ul button[aria-pressed="true"] .dot { background: #081117; border-color: #081117; }
figcaption {
  grid-column: 1/-1; margin-top: 1.2vh; color: #c4d3e3;
  font-size: clamp(12px, 1vw, 16px); text-wrap: pretty; text-align: left;
}
figcaption a { color: #fff; }
@media (prefers-reduced-motion: no-preference) {
  li { animation: enter .45s ease-out calc(var(--row) * 24ms) both; }
  .example .clock { animation: enter .35s ease-out; }
}
@keyframes enter { from { opacity: 0; transform: translateX(.45em); } }
@media (max-width: 800px) {
  .map { height: auto; grid-template-columns: 1fr; grid-template-rows: auto; gap: 1.3svh; font-size: 15px; }
  h1 { font-size: clamp(22px, 6.2vw, 32px); }
  .intro, .example { padding-right: 0; }
  .root { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .75em; }
  .root strong { font-size: 1.15em; }
  .root::after { display: none; }
  .example { margin: 0; min-height: 7em; }
  ul {
    grid-area: auto; font-size: clamp(14px, 3.8vw, 18px);
    margin-left: .25em; padding: .4em 0 .4em .8em;
    grid-template-rows: repeat(15, minmax(36px, auto)); gap: 2px;
  }
  ul button { min-height: 36px; padding: .25em .55em; }
  figcaption { margin: 0; }
}
</style>
