<script setup lang="ts">
import { ref } from 'vue'

const snoozed = ref(false)
const replay = ref(false)
</script>

<template>
  <div class="comparison">
    <h1>Spekülatif tasarım</h1>
    <section v-for="dream in [false, true]" :key="Number(dream)" :class="{ dream }">
      <h2>{{ dream ? 'Spekülatif tasarım' : 'Geleneksel tasarım' }}</h2>
      <strong>{{ dream ? 'Ya başka türlü olsaydı?' : 'Bir problemi nasıl çözebiliriz?' }}</strong>
      <button type="button" :aria-pressed="dream ? replay : snoozed"
        @click="dream ? replay = !replay : snoozed = !snoozed">
        <span class="case" aria-hidden="true">
          <span class="glass">
            <span v-if="dream" class="film">
              <i v-for="file in ['mumkun','makul','tercih']" :key="file"
                :style="{ backgroundImage: 'url(./images/istanbul/' + file + '.webp)' }" />
            </span>
            <span class="digits">07<span>:</span>{{ !dream && snoozed ? '09' : '00' }}</span>
            <span class="status">{{ dream ? (replay ? '▶  RÜYA  01' : '●  REC') : (snoozed ? 'Z Z Z' : 'ALARM') }}</span>
          </span>
        </span>
        <span class="action">{{ dream ? (replay ? 'Saate dön' : 'Rüyayı izle') : (snoozed ? 'Alarmı sıfırla' : '9 dakika ertele') }}</span>
      </button>
      <p>{{ dream ? 'Ya çalar saatimiz rüyalarımızı kaydedebilseydi?' : 'Çalar saatimiz bizi nasıl daha rahat uyandırabilir?' }}</p>
    </section>
  </div>
</template>

<style scoped>
h1 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.comparison { display: flex; width: 100%; text-align: center; }
section { flex: 1; min-width: 0; padding: 3vh 0; display: grid; justify-items: center; align-content: center; gap: 2vh; }
.dream { border-left: 1px solid #bfccda; }
h2, .action { font: 500 .86em var(--font-mono); margin: 0; text-transform: none; letter-spacing: 0; }
strong { font: 600 min(3vw,5.3vh,60px)/1.08 var(--font-sans); max-width: 11em; text-wrap: balance; }
p { max-width: 31ch; margin: 0; text-wrap: balance; }
button, button:hover:not(:disabled), button[aria-pressed=true] {
  display: grid; justify-items: center; background: transparent; border: none; color: inherit;
  padding: 4vh 0 1vh; gap: 5vh; font: inherit;
}
.action { text-decoration: underline; text-underline-offset: .35em; }
.case {
  width: min(28vw,48vh,500px); aspect-ratio: 2.12; position: relative;
  padding: 4.5%; border-radius: 10% / 20%; container-type: inline-size;
  background: linear-gradient(175deg,#fafbfa,#dcdee0 60%,#c4c7cc);
  box-shadow: inset 0 2px 3px white, inset 0 -4px 5px #939ca7, 0 2px 3px #6b798a,
    0 9px 6px -5px #26395588, 0 17px 22px -9px #14285055, 0 26px 52px -14px #14285030;
}
.case::before { content: ''; position: absolute; left: 34%; width: 32%; height: 6%; top: -5%;
  background: linear-gradient(90deg,#747e88,#d0d6dc 7%,#f2f4f6 65%,#a0abb7); border-radius: 5% 5% 0 0 / 50% 50% 0 0; }
.glass { display: grid; place-items: center; position: relative; overflow: hidden; height: 100%;
  background: linear-gradient(150deg,#30363e,#10141b 52%,#080b10); color: #effaff;
  border-radius: 7% / 16%; box-shadow: 0 1px 1px white,0 -2px 2px #384253,inset 0 5px 8px #040b15; }
.digits { position: relative; font: 500 27cqw/1 var(--font-mono); letter-spacing: -.055em; padding-bottom: 4cqw; }
.status { position: absolute; bottom: 8%; font: 500 4cqw var(--font-mono); letter-spacing: .18em; }
.dream .status { color: #ffbba9; }
.film, i { position: absolute; inset: 0; background: center/cover; }
.film { opacity: .35; }
i + i { opacity: 0; }
.dream [aria-pressed=true] .film { opacity: 1; }
.dream [aria-pressed=true] .digits { opacity: 0; }
.dream [aria-pressed=true] .status { color: white; background: #071426bc; padding: .25em .5em; }
@media (prefers-reduced-motion:no-preference) {
  section { transition: flex-grow .85s ease; }
  .film, .digits { transition: opacity 1s ease; }
  .case { transition: transform .7s cubic-bezier(.2,.75,.3,1); }
  button:is(:hover,:focus-visible) .case { transform: translateY(-3%) scale(1.06); }
  [aria-pressed=true] .case::before { transform: translateY(50%); }
  .digits span { animation: blink 2s ease-in-out infinite; }
  [aria-pressed=true] .film { animation: drift 14s ease-in-out alternate infinite; }
  [aria-pressed=true] i + i { animation: memory 12s infinite; }
  [aria-pressed=true] i:last-child { animation-delay: 4s; }
}
@media (prefers-reduced-motion:no-preference) and (hover:hover) and (min-width:801px) {
  section:hover { flex-grow: 1.22; }
}
@keyframes blink { 50% { opacity: .25; } }
@keyframes memory { 0%,18%,70%,100% { opacity: 0; } 33%,55% { opacity: 1; } }
@keyframes drift { to { transform: scale(1.28); } }
@media (max-width:800px) {
  .comparison { flex-direction: column; }
  section { gap: 1.1svh; padding: 2svh 0; }
  .dream { border-left: none; border-top: 1px solid #bfccda; }
  strong { font-size: clamp(20px,5.6vw,32px); max-width: 12em; }
  .case { width: min(50vw,24svh); }
  button, button:hover:not(:disabled), button[aria-pressed=true] { padding: 1svh 0; gap: 2.2svh; }
  p { font-size: .9em; }
}
</style>
