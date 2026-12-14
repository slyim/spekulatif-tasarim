<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ornithopter } from '../three/ornithopter'

const exercise = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const unavailable = ref(false)
const opening = ref(100)
const reversed = ref(false)
const rule = ref(0)
const first = computed(() => reversed.value ? 'Sağlık görevlisi' : 'İşçi')
const seat = computed(() => rule.value ? 'Sağlık görevlisi' : first.value)
const camera = new THREE.OrthographicCamera(-12,12,8,-8,.1,120)
let controls: OrbitControls
let model: ReturnType<typeof ornithopter>
let cleanup: (() => void) | undefined
let draw = () => {}

function view(top = false) {
  if (top) camera.position.set(0,30,.01)
  else camera.position.set(-18,17,12)
  camera.zoom = top ? Math.min(1, camera.top / 11.6) : 1
  camera.updateProjectionMatrix()
  controls.update()
  draw()
}
watch(opening, value => {
  model.spread(value / 100)
  draw()
})

onMounted(() => {
  const el = canvas.value!
  const context = el.getContext('webgl2', { antialias: true, alpha: true })
  if (!context) { unavailable.value = true; return }
  const renderer = new THREE.WebGLRenderer({ canvas: el, context, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  const scene = new THREE.Scene()
  scene.environmentIntensity = 1.15
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(room)
  scene.environment = env.texture
  room.dispose()
  pmrem.dispose()
  const sun = new THREE.DirectionalLight(0xfff3d9,2.15)
  sun.position.set(-5,9,4)
  const rim = new THREE.DirectionalLight(0x81e1fa,1.45)
  rim.position.set(10,6,-12)
  const bounce = new THREE.DirectionalLight(0xffc177,.75)
  bounce.position.set(2,-8,6)
  model = ornithopter()
  scene.add(model.body,sun,rim,bounce,new THREE.HemisphereLight(0xe6f1ff,0x1a2233,1.15))
  controls = new OrbitControls(camera,el)
  controls.enablePan = false
  controls.minZoom = .6
  controls.maxZoom = 3
  draw = () => renderer.render(scene,camera)
  controls.addEventListener('change',draw)
  view()
  const resize = new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight
    if (!w || !h) return
    const aspect = w/h
    const half = Math.max(8.2,11.4/aspect)
    camera.left = -half*aspect
    camera.right = half*aspect
    camera.top = half
    camera.bottom = -half
    if (camera.position.y > 29.99) camera.zoom = Math.min(1, half / 11.6)
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    draw()
  })
  resize.observe(el)
  cleanup = () => {
    resize.disconnect()
    controls.removeEventListener('change',draw)
    controls.dispose()
    const resources = new Set<THREE.BufferGeometry | THREE.Material>()
    model.body.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        resources.add(obj.geometry)
        resources.add(obj.material)
      }
    })
    resources.forEach(resource => resource.dispose())
    env.dispose()
    renderer.dispose()
  }
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <article class="flight">
    <section class="study">
      <header>
        <h1>Dune</h1>
        <strong>Spekülatif tasarım projem</strong>
        <p>Arrakis’te son ornitopter kalkmak üzere. İki yolcu, tek boş koltuk. Kimin bineceğine kim karar verir?</p>
        <button class="obs-btn-primary" @click="exercise?.focus()">Kararını ver</button>
      </header>
      <figure>
        <p v-if="unavailable">Bu tarayıcı 3B görünümü açamadı. Sekiz uzun kanat, camlı bir kabinin iki yanında gövdeye doğru katlanıyor.</p>
        <template v-else>
          <canvas ref="canvas" role="img" aria-label="Cam kabinli, dört çift katlanır kanatlı ornitopter. Döndürmek için sürükleyin." />
          <div class="tools">
            <label>Kanat açıklığı <input type="range" v-model.number="opening" aria-label="Kanat açıklığı" /></label>
            <button @click="view(true)">Üstten</button>
            <button @click="view()">İlk açı</button>
          </div>
        </template>
        <figcaption>Atreides ornitopteri · Dune (2021) tasarımının benim 3B yorumum. Döndürmek için sürükleyin.</figcaption>
      </figure>
    </section>

    <section class="study reading">
      <h2>Bir aracı inandırıcı kılan ne?</h2>
      <div>
        <p>Yusufçuğu andıran kanatların altında tanıdık bir kokpit var. Yapım tasarımcısı Patrice Vermette, çekim için iki Atreides ornitopterinin kanatlar dışında tam boy üretildiğini anlatıyor. <a href="https://www.pushing-pixels.org/2024/04/10/production-design-of-dune-interview-with-patrice-vermette.html">Vermette ile söyleşi</a></p>
        <p>Kanatların sesi de tanıdık parçalardan oluşuyor. Ses ekibi böcek kanatlarını, kedi mırıltısını ve rüzgârda titreşen bir kayışı bir araya getirdi. <a href="https://www.motionpictures.org/2022/03/dune-oscar-nominated-sound-team-on-sandworms-ornithopters-more/">Mangini ve Green ile söyleşi</a></p>
      </div>
    </section>

    <section id="sefer" ref="exercise" tabindex="-1" aria-label="Son koltuk deneyi" class="study reading">
      <div>
        <h2>Son koltuk</h2>
        <p>Bu senaryoda bir işçi ve uzak bir yerleşimin tek sağlık görevlisi aynı yere gitmek istiyor. İkisi de yarınki ilk uçuşa kadar başka bir araç bulamayacak.</p>
        <p>Önce bir kural seç. Sonra başvuru sırasını değiştir. Aynı kural hâlâ adil mi?</p>
      </div>
      <div>
        <div class="tools" role="group" aria-label="Koltuk tahsis kuralı">
          <button :aria-pressed="rule === 0" @click="rule = 0">İlk başvuran</button>
          <button :aria-pressed="rule === 1" @click="rule = 1">Sağlık hizmeti önceliği</button>
        </div>
        <dl aria-live="polite">
          <div><dt>İlk başvuru</dt><dd>{{ first }}</dd></div>
          <div><dt>Uçuşa kabul edilen</dt><dd>{{ seat }}</dd></div>
          <div><dt>Yarın gidecek</dt><dd>{{ seat === 'İşçi' ? 'Sağlık görevlisi' : 'İşçi' }}</dd></div>
        </dl>
        <button @click="reversed = !reversed">Başvuru sırasını değiştir</button>
      </div>
    </section>
    <section class="study reading">
      <figure class="project-photo">
        <img :src="'./images/projects/dune-stillsuit.jpg'" alt="Fremen giysisinin maskesinden göğse uzanan hortumlar" />
        <figcaption>Stillsuit · Warner Bros. Pictures / <a href="https://www.vogue.com/slideshow/dune-costume-designers-interview-definitive-science-fiction-fantasy">Vogue</a></figcaption>
      </figure>
      <div>
        <h2>Giysin bozulursa yola çıkabilir misin?</h2>
        <p>Arrakis’te Fremenlerin giydiği stillsuit teri içme suyuna dönüştürür. Bu projede bir koşulu değiştiriyorum. Giysileri yalnızca tek bir atölye onarabilseydi ne olurdu?</p>
        <p>Giysinin bileğindeki etikette en erken onarım tarihi yazıyor. Uzakta yaşayan birinin atölyeye ulaşmak için bile sağlam bir giysiye ihtiyacı var. Her yerleşim kendi giysilerini onarabilseydi etiketin anlamı nasıl değişirdi?</p>
      </div>
    </section>
    <footer>
      <p>Yolcu önceliği ve onarım etiketi bu projeye ait iki varsayım. Dunne ve Raby’nin <a href="./sources/speculative-everything.pdf#page=91">düşünce deneyi yöntemini</a> kullanarak ulaşım hakkının hangi kurallara bağlı olduğunu araştırıyorum.</p>
      <a href="./downloads/Ornitopter.glb" download>3B modeli indir (GLB)</a>
      <a href="./sources/ornitopter-tr.md">Araştırma notları ve kaynaklar</a>
      <a href="#/">Ana sayfa</a>
    </footer>
  </article>
</template>

<style scoped>
.flight { width: min(100%,1376px); margin: auto; padding: 0 var(--wrap-gutter); }
.study { display: grid; grid-template-columns: 34fr 66fr; align-items: center; gap: 3vw; padding: 3rem 0; }
.study:first-child { min-height: calc(95svh - 62px); }
h1 { font-size: clamp(2.4rem,5vw,4.65rem); line-height: 1.13; }
header p { font-size: clamp(1rem,1.45vw,1.28rem); margin: 1.5rem 0 2rem; }
canvas { display: block; width: 100%; height: clamp(360px,57vh,660px); cursor: grab; background: radial-gradient(ellipse at 50% 48%, #1d2736 0%, #101723 56%, #0b0f16 100%); border: 1px solid rgb(255 255 255 / 14%); }
canvas:active { cursor: grabbing; }
.tools, label { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; }
figure .tools { border-top: 1px solid var(--line); padding-top: .9rem; }
label { margin-right: auto; color: var(--ink); }
button { border-radius: 0; font-size: .9rem; }
button[aria-pressed=true] { background: #80efbe; color: #081117; border-color: #80efbe; font-weight: 600; }
.reading, footer { border-top: 1px solid var(--line); padding-block: 3rem; }
.reading { grid-template-columns: 2fr 3fr; align-items: start; gap: 6vw; }
.reading p { margin-top: 0; }
.project-photo img { border: 1px solid var(--line); filter: none; }
dl > div { display: flex; justify-content: space-between; gap: 1rem; border-bottom: 1px dashed var(--line-strong); padding-block: .7rem; }
dd { margin: 0; font-weight: 600; text-align: right; color: #fff; }
footer > a { display: inline-block; margin: .8rem 2rem 0 0; color: var(--approach-bright); }
@media(max-width: 850px) {
  .study { grid-template-columns: 1fr; gap: 1rem; padding-block: 2rem; }
  .study:first-child { min-height: auto; }
  h1 { font-size: min(8.8vw,3.4rem); }
  canvas { height: min(82vw,470px); }
  label { width: 100%; }
  input { flex: 1; min-width: 5rem; }
}
</style>
