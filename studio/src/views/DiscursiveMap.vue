<script setup lang="ts">
import { ref } from 'vue'

const approaches = [
  'Adversarial Design', 'Anti-Design', 'Contestational Design', 'Critical Design',
  'Critical Jugaad', 'Design Fiction', 'Dissident Design', 'Guerrilla Futures',
  'Interrogative Design', 'Radical Design', 'Reflective Design', 'Speculative Design',
  'Speculative Re-design', 'Tactical Media', 'Un-Design',
]
const examples: Record<string, string> = {
  'Adversarial Design': 'Veri toplayan saatin karşısına rüyayı şifreleyen bir karşı-araç koyuyoruz.',
  'Critical Design': 'Neden her anımızı kaydetmek istiyoruz?',
  'Design Fiction': 'Saatin kutusunda bir uyarı var. “Rüyalarınız 30 gün sonra silinir.”',
  'Interrogative Design': 'Gece vardiyasında çalışanların uyku hakkını kamusal alana taşıyan bir araç kuruyoruz.',
  'Speculative Design': 'Ya her sabah rüyamızı tekrar izleyebilseydik?',
}
const selected = ref('Speculative Design')
</script>

<template>
  <figure class="map">
    <div class="intro">
      <h1>Spekülatif tasarım nerede?</h1>
      <p>Tharp ve Tharp, nesnelerle tartışma başlatan yaklaşımları ortak bir başlıkta topluyor.</p>
    </div>
    <div class="root"><strong lang="en">Discursive Design</strong><span>Söylemsel tasarım</span></div>
    <div class="example" aria-live="polite">
      <small>Çalar saat örneğimiz · <span lang="en">{{ selected }}</span></small>
      <p :key="selected">{{ examples[selected] }}</p>
    </div>
    <ul lang="en">
      <li v-for="(name, i) in approaches" :key="name" :style="{ '--row': i }">
        <button v-if="examples[name]" :aria-pressed="selected === name" @click="selected = name">{{ name }}</button>
        <span v-else>{{ name }}</span>
      </li>
    </ul>
    <figcaption>
      Bruce M. Tharp &amp; Stephanie M. Tharp (2019).
      <a href="https://mitpress.mit.edu/9780262038980/discursive-design/" target="_blank" rel="noopener" lang="en">Discursive Design: Critical, Speculative, and Alternative Things</a>.
      MIT Press, s. 84’ten uyarlanmıştır.
    </figcaption>
  </figure>
</template>

<style scoped>
.map {
  display: grid;
  grid-template-columns: 54% 46%;
  grid-template-rows: 1fr auto 1fr auto;
  align-items: center;
  height: 84svh;
  text-align: left;
}
.intro, .example { padding-right: 5vw; }
.intro { align-self: start; }
h1 { font-size: min(4.1vw,7vh); margin-bottom: .4em; }
p { margin: 0; text-wrap: pretty; }
.root { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0 1em; }
.root strong { font-size: 1.58em; }
.root::after { content: ''; height: 2px; background: currentColor; grid-area: 1/2/3/3; }
.root span { grid-row: 2; }
.example { align-self: start; margin-top: 5vh; }
.example small { color: #375580; font-size: .8em; }
.example p { margin-top: .5em; font-weight: 600; }
ul {
  grid-area: 1/2/4/3; align-self: stretch; margin: 0; padding: 1vh 0 1vh 2vw;
  display: grid; grid-template-rows: repeat(15,1fr); position: relative;
  border-left: 2px solid; list-style: none; font-size: min(1.86vw,3.32vh,36px);
}
ul::before, ul::after {
  content: ''; position: absolute; left: -1px; width: .6em; height: .6em;
  border: solid; border-width: 2px 2px 0 0;
}
ul::before { top: 0; transform: translateX(-50%) rotate(-45deg); }
ul::after { bottom: 0; transform: translateX(-50%) rotate(135deg); }
li { display: flex; align-items: center; color: #526073; }
li span, button { padding: 0 .55em; }
button {
  font: inherit; font-weight: 700; border: none; border-radius: 0; height: 100%;
  text-decoration: underline; text-underline-offset: .17em; text-decoration-thickness: 1px;
}
button[aria-pressed=true], button:hover:not(:disabled) {
  background: #162d50; color: white; text-decoration: none;
}
figcaption { grid-column: 1/-1; margin-top: 2.8vh; color: #39475b; font-size: clamp(12px,1.02vw,18px); text-wrap: pretty; }
@media (prefers-reduced-motion:no-preference) {
  li { animation: enter .6s ease-out calc(var(--row) * 40ms) both; }
  .example p { animation: enter .55s ease-out; }
}
@keyframes enter { from { opacity: 0; transform: translateX(.6em); } }
@media (max-width:800px) {
  .map { height: auto; grid-template-columns: 1fr; grid-template-rows: auto; gap: 1.6svh; font-size: 15px; }
  h1 { font-size: clamp(22px,6vw,32px); }
  .intro, .example { padding: 0; }
  .root { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .75em; }
  .root strong { font-size: 1.1em; }
  .root::after { display: none; }
  ul { grid-area: 3/1; font-size: clamp(14px,3.8vw,20px); margin-left: .5em; padding: .5em 0 .5em 1em; grid-template-rows: repeat(15, max(25px,3.3svh)); }
  .example { margin: 0; min-height: 6em; }
  .example small { font-size: .86em; }
  figcaption { margin: 0; }
}
</style>
