<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ornithopter } from '../three/ornithopter'

const canvas = ref<HTMLCanvasElement>()
const unavailable = ref(false)
const opening = ref(100)
const soundOn = ref(false)

const HERO_POS = new THREE.Vector3(-16.5, 9.2, 13.5)
const HERO_TARGET = new THREE.Vector3(0, 2.7, 0)
const TOP_POS = new THREE.Vector3(0, 32, 0.01)

const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 260)
let controls: OrbitControls | undefined
let model: ReturnType<typeof ornithopter> | undefined
let cleanup: (() => void) | undefined
let draw = () => {}
let flightAudio: HTMLAudioElement | null = null

function syncAudioParams() {
  if (!flightAudio) return
  const open = Math.max(0, Math.min(1, opening.value / 100))
  flightAudio.volume = 0.14 + 0.42 * open
  flightAudio.playbackRate = 0.72 + 0.38 * open
}

async function toggleAudio() {
  if (!flightAudio) {
    flightAudio = new Audio('./audio/ornithopter-flight.mp3')
    flightAudio.loop = true
    flightAudio.preload = 'auto'
  }
  if (soundOn.value) {
    flightAudio.pause()
    soundOn.value = false
    return
  }
  syncAudioParams()
  try {
    await flightAudio.play()
    soundOn.value = true
  } catch {
    soundOn.value = false
  }
}

function view(top = false) {
  if (!controls) return
  const damping = controls.enableDamping
  controls.enableDamping = false
  camera.position.copy(top ? TOP_POS : HERO_POS)
  controls.target.copy(HERO_TARGET)
  controls.update()
  controls.enableDamping = damping
  draw()
}

watch(opening, (value) => {
  model?.spread(value / 100, 0)
  syncAudioParams()
  draw()
})

function createDustTexture(): THREE.CanvasTexture | null {
  const texCanvas = document.createElement('canvas')
  texCanvas.width = texCanvas.height = 32
  const ctx = texCanvas.getContext('2d')
  if (!ctx) return null
  const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16)
  grad.addColorStop(0, 'rgba(235, 200, 145, 0.9)')
  grad.addColorStop(0.5, 'rgba(230, 196, 142, 0.35)')
  grad.addColorStop(1, 'rgba(230, 196, 142, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(texCanvas)
}

onMounted(() => {
  const el = canvas.value
  if (!el) return
  const context = el.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) {
    unavailable.value = true
    return
  }

  const renderer = new THREE.WebGLRenderer({ canvas: el, context, alpha: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0c1118)
  scene.fog = new THREE.FogExp2(0x282018, 0.0115)
  scene.environmentIntensity = 0.95

  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(room)
  scene.environment = env.texture
  room.dispose()
  pmrem.dispose()

  // Dusk desert sky dome (slate zenith to warm copper-amber horizon)
  const skyGeo = new THREE.SphereGeometry(160, 32, 20)
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(0x0c1118) },
      uMid: { value: new THREE.Color(0x242933) },
      uHorizon: { value: new THREE.Color(0xb98048) },
      uSunDir: { value: new THREE.Vector3(-18, 5, -10).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith, uMid, uHorizon, uSunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
        col = mix(col, uZenith, smoothstep(0.18, 0.72, h));
        float sun = pow(max(dot(normalize(vDir), uSunDir), 0.0), 18.0);
        col += vec3(0.45, 0.28, 0.12) * sun;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const sky = new THREE.Mesh(skyGeo, skyMat)
  scene.add(sky)

  // Procedural sculpted Arrakis sand dunes
  const duneGeo = new THREE.PlaneGeometry(240, 240, 120, 120)
  duneGeo.rotateX(-Math.PI / 2)
  const posAttr = duneGeo.attributes.position
  const colors = new Float32Array(posAttr.count * 3)
  const crest = new THREE.Color(0xb68d57)
  const trough = new THREE.Color(0x483725)
  const tint = new THREE.Color()
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i)
    const z = posAttr.getZ(i)
    const primary = Math.sin(x * 0.055 + z * 0.032) * 2.1 + Math.cos(z * 0.048 - x * 0.022) * 1.4
    const ridge = (1 - Math.abs(Math.sin(x * 0.038 - z * 0.029))) * 1.15
    const ripple = Math.sin(x * 0.42 + z * 0.16) * 0.08
    const y = primary + ridge + ripple - 1.35
    posAttr.setY(i, y)
    const blend = THREE.MathUtils.clamp((y + 3.2) / 5.4, 0, 1)
    tint.copy(trough).lerp(crest, blend)
    colors[i * 3] = tint.r
    colors[i * 3 + 1] = tint.g
    colors[i * 3 + 2] = tint.b
  }
  duneGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  duneGeo.computeVertexNormals()
  const duneMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  })
  scene.add(new THREE.Mesh(duneGeo, duneMat))

  // Drifting warm sand dust motes
  const moteCount = 360
  const motePositions = new Float32Array(moteCount * 3)
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 90
    motePositions[i * 3 + 1] = 0.2 + Math.random() * 14
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 90
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
  const dustTex = createDustTexture()
  const moteMat = new THREE.PointsMaterial({
    color: 0xe6c48e,
    size: 0.28,
    map: dustTex ?? undefined,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  })
  const motes = new THREE.Points(moteGeo, moteMat)
  scene.add(motes)

  // Three-point warm desert illumination
  const sun = new THREE.DirectionalLight(0xffcf8b, 2.7)
  sun.position.set(-18, 12, -10)
  const rim = new THREE.DirectionalLight(0x81e1fa, 1.15)
  rim.position.set(14, 9, 14)
  const bounce = new THREE.DirectionalLight(0xd99b52, 0.85)
  bounce.position.set(0, -6, 4)
  const hemi = new THREE.HemisphereLight(0x9fb2c7, 0x6b4b2a, 1.0)

  model = ornithopter()
  model.body.position.y = 2.9
  model.spread(opening.value / 100, 0)
  scene.add(model.body, sun, rim, bounce, hemi)

  controls = new OrbitControls(camera, el)
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 9
  controls.maxDistance = 36
  controls.maxPolarAngle = Math.PI * 0.485

  draw = () => renderer.render(scene, camera)
  controls.addEventListener('change', draw)
  view(false)

  const resize = new ResizeObserver(() => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    const aspect = w / h
    camera.fov = aspect < 1 ? Math.min(84, Math.round(52 / Math.pow(aspect, 0.72))) : 42
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    draw()
  })
  resize.observe(el)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let rafId = 0
  let startMs = 0

  function animate(now: number) {
    if (!startMs) startMs = now
    const t = (now - startMs) * 0.001
    const open = opening.value / 100
    if (model) {
      model.body.position.y = 2.9 + Math.sin(t * 1.7) * 0.16 * (0.35 + 0.65 * open)
      model.body.rotation.z = Math.sin(t * 1.1) * 0.032 * open
      const beat = open > 0 ? Math.sin(t * 26) * 0.045 * open : 0
      model.spread(open, beat)
    }
    const attr = moteGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < moteCount; i++) {
      let x = attr.getX(i) + 0.03
      if (x > 45) x = -45
      attr.setX(i, x)
    }
    attr.needsUpdate = true
    controls?.update()
    draw()
    rafId = requestAnimationFrame(animate)
  }

  if (!reduced) {
    rafId = requestAnimationFrame(animate)
  }

  cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId)
    resize.disconnect()
    controls?.removeEventListener('change', draw)
    controls?.dispose()
    const resources = new Set<THREE.BufferGeometry | THREE.Material>()
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        resources.add(obj.geometry)
        if (Array.isArray(obj.material)) obj.material.forEach(m => resources.add(m))
        else resources.add(obj.material)
      }
    })
    resources.forEach(r => r.dispose())
    dustTex?.dispose()
    env.dispose()
    renderer.dispose()
  }
})

onBeforeUnmount(() => {
  if (flightAudio) {
    flightAudio.pause()
    flightAudio.src = ''
    flightAudio = null
  }
  cleanup?.()
})
</script>

<template>
  <article class="flight">
    <figure class="desert-stage">
      <div v-if="unavailable" class="desert-fallback">
        <h1>Dune · Ornitopter</h1>
        <p>Bu tarayıcı 3B görünümü açamadı. Sekiz uzun kanat, camlı bir kabinin iki yanında gövdeye doğru katlanıyor.</p>
      </div>
      <template v-else>
        <canvas
          ref="canvas"
          role="img"
          aria-label="Arrakis çöl ortamında süzülen cam kabinli ve dört çift katlanır kanatlı 3B ornitopter. Döndürmek için sürükleyin."
        />
        <header class="desert-hud-top">
          <h1>Dune · Ornitopter</h1>
          <figcaption class="desert-caption">Arrakis çöl ortamında 3B model · döndürmek için sürükle</figcaption>
        </header>
        <div class="desert-dock">
          <label class="wing-control">
            <span>Kanat açıklığı</span>
            <input type="range" min="0" max="100" v-model.number="opening" aria-label="Kanat açıklığı" />
          </label>
          <div class="dock-actions">
            <button type="button" @click="view(true)">Üstten</button>
            <button type="button" @click="view(false)">İlk açı</button>
            <button type="button" :aria-pressed="soundOn" @click="toggleAudio">
              {{ soundOn ? '🔊 Kanat sesi açık' : '🔇 Kanat sesi' }}
            </button>
            <a class="dock-link" href="./downloads/Ornitopter.glb" download>GLB indir</a>
          </div>
        </div>
      </template>
    </figure>
  </article>
</template>

<style scoped>
.flight {
  position: relative;
  width: 100%;
  height: calc(100svh - 62px);
  min-height: 540px;
  overflow: hidden;
  background: #0c1118;
}
.desert-stage {
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
  background: #0c1118;
}
canvas:active {
  cursor: grabbing;
}
.desert-fallback {
  min-height: 100%;
  padding: 2rem var(--wrap-gutter);
  display: grid;
  align-content: center;
  gap: 0.75rem;
}
.desert-hud-top {
  position: absolute;
  top: clamp(1rem, 2.5vw, 1.8rem);
  left: var(--wrap-gutter);
  max-width: min(88vw, 48rem);
  pointer-events: none;
  z-index: 2;
}
.desert-hud-top h1 {
  margin: 0;
  font-size: clamp(2rem, 4.4vw, 3.8rem);
  line-height: 1.08;
  color: #ffffff;
  text-shadow: 0 2px 16px rgb(7 9 14 / 75%);
}
.desert-caption {
  margin: 0.4rem 0 0;
  font-size: 0.94rem;
  color: #e6dfd5;
  text-shadow: 0 1px 10px rgb(7 9 14 / 85%);
}
.desert-dock {
  position: absolute;
  left: var(--wrap-gutter);
  right: var(--wrap-gutter);
  bottom: clamp(0.85rem, 2.2vw, 1.5rem);
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  padding: 0.65rem 0.95rem;
  background: rgb(11 15 22 / 80%);
  backdrop-filter: blur(10px);
  border: 1px solid rgb(255 255 255 / 16%);
}
.wing-control {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  color: #e6f0fa;
  font-size: 0.88rem;
  flex: 1 1 220px;
}
.wing-control input[type="range"] {
  flex: 1;
  min-width: 7rem;
  accent-color: #80efbe;
}
.dock-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.dock-actions button {
  border-radius: 0;
  font-size: 0.86rem;
  min-height: 36px;
}
.dock-actions button[aria-pressed="true"] {
  background: #80efbe;
  color: #081117;
  border-color: #80efbe;
  font-weight: 600;
}
.dock-link {
  color: #81e1fa;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  padding-inline: 0.45rem;
  text-underline-offset: 0.25em;
}
@media (max-width: 850px) {
  .flight {
    height: calc(100svh - 104px);
    min-height: 460px;
  }
  .desert-hud-top h1 {
    font-size: min(8.6vw, 2.2rem);
  }
  .desert-dock {
    padding: 0.55rem 0.65rem;
    gap: 0.45rem;
    bottom: 0.75rem;
  }
  .wing-control {
    flex-basis: 100%;
    font-size: 0.8rem;
  }
  .dock-actions {
    width: 100%;
    justify-content: space-between;
    gap: 0.35rem;
  }
  .dock-actions button {
    font-size: 0.76rem;
    min-height: 32px;
    padding: 0.32rem 0.55rem;
  }
  .dock-link {
    font-size: 0.75rem;
    padding-inline: 0.25rem;
  }
}
</style>
