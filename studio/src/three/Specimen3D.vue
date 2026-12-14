<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { playCue } from '../lib/soundscape'

const props = defineProps<{
  kind: 'clock' | 'tooth'
  title: string
  titleLang?: 'en' | 'tr'
  phase: number
  labels: string[]
  stories: string[]
  photoSrc: string
  photoAlt: string
  creditHref: string
  creditLabel: string
}>()

const emit = defineEmits<{ 'update:phase': [value: number] }>()

const host = ref<HTMLDivElement>()
const view = ref<'3d' | 'photo'>('3d')
const webglFailed = ref(false)

let renderer: THREE.WebGLRenderer | null = null
let raf = 0
let cleanupEvents: (() => void) | null = null

// Cinematic camera keyframes per stage (yaw, pitch, radius, lookY, shiftX)
let targetYaw = 0.45
let targetPitch = 0.16
let targetRadius = 7.4
let targetLookY = 0.3
let dragYaw = 0
let dragPitch = 0

function updateCameraTarget() {
  dragYaw = 0
  dragPitch = 0
  if (props.kind === 'clock') {
    if (props.phase === 0) {
      // Swoop high & close to the moving flypaper ribbon and aluminum roller
      targetYaw = 0.58; targetPitch = 0.24; targetRadius = 5.4; targetLookY = 0.95
    } else if (props.phase === 1) {
      // Glide down & across to the stacked acrylic fuel cell + green 05:45 LCD
      targetYaw = -0.46; targetPitch = -0.06; targetRadius = 6.2; targetLookY = -0.65
    } else {
      // Dramatic architectural 3/4 full monolith showcase
      targetYaw = 0.24; targetPitch = 0.08; targetRadius = 8.4; targetLookY = 0.0
    }
  } else {
    if (props.phase === 0) {
      // Low angle around the 3 roots showcasing pulsing bone-conduction waves
      targetYaw = 0.44; targetPitch = -0.18; targetRadius = 5.8; targetLookY = -0.35
    } else if (props.phase === 1) {
      // Tight zoom into the crystal crown & gold-pinned silicon microchip
      targetYaw = -0.52; targetPitch = 0.22; targetRadius = 4.1; targetLookY = 0.48
    } else {
      // Dramatic full-specimen hero showcase for MIBEC fiction
      targetYaw = 0.16; targetPitch = 0.08; targetRadius = 6.2; targetLookY = 0.05
    }
  }
}

function makeClockDisplayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 96
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#050b06'
  ctx.fillRect(0, 0, 256, 96)
  ctx.fillStyle = '#5cff77'
  ctx.font = '700 62px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('05:45', 128, 52)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeFlypaperTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 512
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 256, 0)
  grad.addColorStop(0, '#d8cca9')
  grad.addColorStop(0.5, '#efe6ce')
  grad.addColorStop(1, '#c9ba94')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 512)
  const flies = [
    [68, 70, 0.3], [164, 130, -0.5], [108, 210, 0.8],
    [186, 290, -0.2], [74, 355, 1.1], [142, 445, -0.7],
  ]
  for (const [x, y, a] of flies) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.fillStyle = 'rgba(18, 16, 14, 0.82)'
    ctx.beginPath()
    ctx.ellipse(0, 0, 5.8, 3.3, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(120, 115, 105, 0.38)'
    ctx.beginPath()
    ctx.ellipse(-2, -4, 5.2, 2.3, -0.5, 0, Math.PI * 2)
    ctx.ellipse(-2, 4, 5.2, 2.3, 0.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function buildFlypaperClock(scene: THREE.Scene) {
  const group = new THREE.Group()
  // Slight rightward bias on wide screens so the left text never covers the model
  group.position.x = 0.65
  scene.add(group)

  const redBody = new THREE.MeshPhysicalMaterial({
    color: 0xd62819, roughness: 0.2, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.14,
  })
  const aluminum = new THREE.MeshStandardMaterial({ color: 0xd2d8de, roughness: 0.26, metalness: 0.86 })
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e2329, roughness: 0.42, metalness: 0.65 })
  const acrylic = new THREE.MeshPhysicalMaterial({
    color: 0xe2edf5, roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.34,
  })
  const coreFluid = new THREE.MeshStandardMaterial({ color: 0x262f35, roughness: 0.5, metalness: 0.2 })

  const backTower = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.85, 0.58), redBody)
  backTower.position.set(0, 0.15, -0.22)
  group.add(backTower)

  const bottomLedge = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 1.32), redBody)
  bottomLedge.position.set(0, -1.46, 0.15)
  group.add(bottomLedge)

  const lcdBezel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.04), darkMetal)
  lcdBezel.position.set(-0.42, -1.46, 0.81)
  group.add(lcdBezel)

  const lcdFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.15),
    new THREE.MeshBasicMaterial({ map: makeClockDisplayTexture() })
  )
  lcdFace.position.set(-0.42, -1.46, 0.835)
  group.add(lcdFace)

  const mountPlate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.06), aluminum)
  mountPlate.position.set(-0.08, 0.72, 0.09)
  group.add(mountPlate)

  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.82, 24), aluminum)
  roller.rotation.z = Math.PI / 2
  roller.position.set(-0.18, 0.72, 0.32)
  group.add(roller)

  for (const sx of [-0.62, 0.26]) {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.46), aluminum)
    clamp.position.set(sx, 0.72, 0.28)
    group.add(clamp)
  }

  const beltTex = makeFlypaperTexture()
  const beltMat = new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.68, metalness: 0.02, side: THREE.DoubleSide })
  const beltFront = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.55), beltMat)
  beltFront.position.set(-0.18, 1.48, 0.48)
  group.add(beltFront)

  const beltWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.68, 24, 1, true, 0, Math.PI), beltMat)
  beltWrap.rotation.z = Math.PI / 2
  beltWrap.rotation.x = Math.PI / 2
  beltWrap.position.set(-0.18, 0.72, 0.32)
  group.add(beltWrap)

  const cellGroup = new THREE.Group()
  cellGroup.position.set(-0.14, -0.22, 0.34)
  group.add(cellGroup)

  const digestCore = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.74, 0.24), coreFluid)
  cellGroup.add(digestCore)

  for (const zOff of [-0.18, -0.06, 0.06, 0.18]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.9, 0.045), acrylic)
    plate.position.z = zOff
    cellGroup.add(plate)
  }
  for (const [bx, by] of [[-0.44, 0.42], [0.44, 0.42], [-0.44, -0.42], [0.44, -0.42]]) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.5, 10), aluminum)
    bolt.rotation.x = Math.PI / 2
    bolt.position.set(bx, by, 0)
    cellGroup.add(bolt)
  }

  return {
    group,
    tick(dt: number, paused: boolean) {
      if (!paused) {
        beltTex.offset.y -= dt * (props.phase === 0 ? 0.2 : props.phase === 1 ? 0.1 : 0.04)
        roller.rotation.x += dt * (props.phase === 0 ? 1.3 : 0.65)
      }
    },
  }
}

function buildAudioTooth(scene: THREE.Scene) {
  const group = new THREE.Group()
  group.position.x = 0.55
  scene.add(group)

  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf7f1ea,
    roughness: 0.06,
    metalness: 0.02,
    transparent: true,
    opacity: 0.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  })

  const crownCore = new THREE.Mesh(new THREE.SphereGeometry(0.88, 32, 24), enamel)
  crownCore.scale.set(1.06, 0.82, 0.96)
  crownCore.position.set(0, 0.56, 0)
  group.add(crownCore)

  for (const [cx, cz] of [[-0.36, -0.28], [0.36, -0.28], [-0.34, 0.3], [0.34, 0.3]]) {
    const cusp = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), enamel)
    cusp.scale.set(1.0, 0.85, 1.0)
    cusp.position.set(cx, 1.02, cz)
    group.add(cusp)
  }

  const rootSpecs: Array<[number, number, number, number]> = [
    [-0.44, -0.18, 0.16, 0.12],
    [0.44, -0.14, -0.16, 0.12],
    [0.02, 0.42, 0.0, -0.18],
  ]
  for (const [rx, rz, rotZ, rotX] of rootSpecs) {
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.08, 1.68, 20), enamel)
    root.position.set(rx, -0.62, rz)
    root.rotation.set(rotX, 0, rotZ)
    group.add(root)
  }

  const chipGroup = new THREE.Group()
  chipGroup.position.set(0, 0.48, 0.02)
  chipGroup.rotation.y = 0.2
  group.add(chipGroup)

  const silicon = new THREE.MeshStandardMaterial({ color: 0x161f2b, roughness: 0.28, metalness: 0.58 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xf0be59, roughness: 0.22, metalness: 0.92 })
  const copper = new THREE.MeshStandardMaterial({ color: 0xd47d44, roughness: 0.32, metalness: 0.86 })

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.11), silicon)
  chipGroup.add(pcb)

  const die = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0x3b4d66, roughness: 0.2, metalness: 0.85 }))
  chipGroup.add(die)

  for (let i = -3; i <= 3; i++) {
    const pinH = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.08, 0.04), gold)
    pinH.position.set(i * 0.082, 0.36, 0)
    chipGroup.add(pinH)
    const pinB = pinH.clone()
    pinB.position.y = -0.36
    chipGroup.add(pinB)
    const pinL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 0.04), gold)
    pinL.position.set(-0.36, i * 0.082, 0)
    chipGroup.add(pinL)
    const pinR = pinL.clone()
    pinR.position.x = 0.36
    chipGroup.add(pinR)
  }

  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 14, 32), copper)
  coil.rotation.x = Math.PI / 2
  coil.position.set(0, -0.05, 0)
  group.add(coil)

  const waveMat = new THREE.MeshBasicMaterial({ color: 0x81e1fa, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  const waves: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.43, 44), waveMat.clone())
    ring.rotation.x = Math.PI / 2
    ring.position.y = -0.35 - i * 0.35
    group.add(ring)
    waves.push(ring)
  }

  let elapsed = 0
  return {
    group,
    tick(dt: number, paused: boolean) {
      const activeSound = props.phase === 0
      if (!paused) elapsed += dt
      waves.forEach((ring, i) => {
        ring.visible = activeSound
        if (!activeSound) return
        const t = ((elapsed * 0.68 + i * 0.25) % 1)
        const scale = 0.85 + t * 2.3
        ring.scale.set(scale, scale, 1)
        ring.position.y = -0.12 - t * 1.55
        ;(ring.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.72
      })
    },
  }
}

function mountScene() {
  const el = host.value
  if (!el || view.value !== '3d') return
  disposeScene()
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' })
  } catch {
    webglFailed.value = true
    view.value = 'photo'
    return
  }

  const width = Math.max(320, el.clientWidth)
  const height = Math.max(320, el.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  el.innerHTML = ''
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45)

  scene.add(new THREE.AmbientLight(0xdce8f8, 0.75))
  const key = new THREE.DirectionalLight(0xfff4e6, 1.75)
  key.position.set(4.5, 5.5, 6.5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x81e1fa, 1.05)
  rim.position.set(-5.5, 2.5, -4.5)
  scene.add(rim)
  const fill = new THREE.DirectionalLight(0xffc177, 0.55)
  fill.position.set(1, -4.5, 3.5)
  scene.add(fill)

  const model = props.kind === 'clock' ? buildFlypaperClock(scene) : buildAudioTooth(scene)
  updateCameraTarget()

  let yaw = targetYaw
  let pitch = targetPitch
  let radius = targetRadius
  let lookY = targetLookY
  let dragging = false
  let lastX = 0
  let lastY = 0

  const dom = renderer.domElement
  const onDown = (e: PointerEvent) => {
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
    dom.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    dragYaw += (e.clientX - lastX) * 0.009
    dragPitch = Math.max(-0.55, Math.min(0.6, dragPitch + (e.clientY - lastY) * 0.007))
    lastX = e.clientX
    lastY = e.clientY
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    dom.releasePointerCapture?.(e.pointerId)
  }
  const onResize = () => {
    if (!renderer || !host.value) return
    const w = Math.max(300, host.value.clientWidth)
    const h = Math.max(300, host.value.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    // Center model horizontally on narrow mobile screens
    model.group.position.x = w < 800 ? 0 : (props.kind === 'clock' ? 0.65 : 0.55)
  }
  onResize()

  dom.addEventListener('pointerdown', onDown)
  dom.addEventListener('pointermove', onMove)
  dom.addEventListener('pointerup', onUp)
  dom.addEventListener('pointercancel', onUp)
  window.addEventListener('resize', onResize)
  cleanupEvents = () => {
    dom.removeEventListener('pointerdown', onDown)
    dom.removeEventListener('pointermove', onMove)
    dom.removeEventListener('pointerup', onUp)
    dom.removeEventListener('pointercancel', onUp)
    window.removeEventListener('resize', onResize)
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let prev = performance.now()

  const renderOnce = (dt: number) => {
    if (!reduced && !dragging) dragYaw += dt * 0.2
    const lerp = reduced || dt === 0 ? 1 : Math.min(1, dt * 4.5)
    yaw += (targetYaw + dragYaw - yaw) * lerp
    pitch += (targetPitch + dragPitch - pitch) * lerp
    radius += (targetRadius - radius) * lerp
    lookY += (targetLookY - lookY) * lerp

    const cx = model.group.position.x
    camera.position.set(
      cx + Math.sin(yaw) * Math.cos(pitch) * radius,
      lookY + Math.sin(pitch) * radius,
      Math.cos(yaw) * Math.cos(pitch) * radius
    )
    camera.lookAt(cx, lookY, 0)
    model.tick(dt, reduced)
    renderer?.render(scene, camera)
  }

  renderOnce(0)
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    renderOnce(dt)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
}

function disposeScene() {
  cancelAnimationFrame(raf)
  cleanupEvents?.()
  cleanupEvents = null
  renderer?.dispose()
  renderer = null
}

watch(() => props.phase, (p) => {
  updateCameraTarget()
  if (props.kind === 'tooth') {
    playCue('tooth', { rate: [1.0, 1.16, 0.84][p] ?? 1.0 })
  } else {
    if (p === 2) playCue('fan-stop', { rate: 1.04 })
    else playCue('clock-mech', { rate: p === 0 ? 1.06 : 0.94 })
  }
})
watch(view, (v) => {
  playCue('select')
  if (v === '3d') nextTick(mountScene)
  else disposeScene()
})
onMounted(() => {
  if (view.value === '3d') mountScene()
})
onBeforeUnmount(disposeScene)
</script>

<template>
  <div class="specimen-full" :data-kind="kind">
    <div v-if="view === '3d'" ref="host" class="canvas-stage" role="img" :aria-label="photoAlt + ' — etkileşimli 3B sahne'" />
    <div v-else class="photo-stage">
      <img :src="photoSrc" :alt="photoAlt" />
    </div>

    <header class="overlay-copy">
      <h1 :lang="titleLang || 'en'">{{ title }}</h1>
      <p :key="phase" aria-live="polite">{{ stories[phase] }}</p>
      <small>
        <a :href="creditHref" target="_blank" rel="noopener">{{ creditLabel }}</a>
        <span v-if="view === '3d'"> · 3B sahneyi sürükleyerek döndürün</span>
      </small>
    </header>

    <span v-if="kind === 'tooth' && phase === 2" class="stamp">MIBEC · KURGU</span>

    <div class="bottom-dock" role="group" :aria-label="title + ' aşamaları'" @click.stop>
      <div class="dock-tabs">
        <button v-for="(label, i) in labels" :key="label" type="button"
          :aria-pressed="phase === i" @click="emit('update:phase', i)">{{ label }}</button>
      </div>
      <div v-if="!webglFailed" class="dock-mode">
        <button type="button" :aria-pressed="view === '3d'" @click="view = '3d'">3B</button>
        <button type="button" :aria-pressed="view === 'photo'" @click="view = 'photo'">Fotoğraf</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.specimen-full {
  position: fixed; inset: 0; z-index: 1; isolation: isolate;
  background: radial-gradient(circle at 65% 48%, #1e2835 0%, #0b0f16 68%, #07090e 100%);
  color: #fff;
}
.specimen-full[data-kind="tooth"] {
  background: radial-gradient(circle at 64% 48%, #3a231c 0%, #150d0b 68%, #0a0706 100%);
}
.canvas-stage, .photo-stage {
  position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0;
}
.canvas-stage { cursor: grab; touch-action: none; }
.canvas-stage:active { cursor: grabbing; }
.photo-stage { display: grid; place-items: center; padding: 12vh 6vw 12vh 36vw; }
.photo-stage img { max-height: 76vh; max-width: 100%; object-fit: contain; display: block; box-shadow: 0 24px 64px rgb(0 0 0 / 55%); }

.specimen-full::after {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background:
    linear-gradient(90deg, rgb(7 10 15 / 86%) 0%, rgb(7 10 15 / 56%) 38%, transparent 66%),
    linear-gradient(180deg, rgb(7 10 15 / 45%) 0%, transparent 25%, transparent 74%, rgb(7 10 15 / 72%) 100%);
}
.overlay-copy {
  position: relative; z-index: 2; pointer-events: none;
  max-width: min(40ch, 46vw);
  padding: clamp(24px, 6vh, 64px) clamp(24px, 4.5vw, 72px);
  display: grid; gap: 1.1rem;
}
.overlay-copy a { pointer-events: auto; color: #fff; text-underline-offset: .22em; }
h1 {
  color: #fff; margin: 0; text-transform: uppercase;
  font: 400 clamp(1.85rem, min(3.8vw, 6.6vh), 4rem)/1.08 var(--font-display);
}
p {
  margin: 0; font-size: clamp(1rem, min(1.55vw, 2.5vh), 1.45rem);
  line-height: 1.48; color: #e8f1fa; text-wrap: pretty;
}
small {
  font: 400 clamp(12px, .95vw, 15px)/1.4 var(--font-mono); color: #b7c8db;
}

.stamp {
  position: absolute; top: 44%; left: 62%; transform: translate(-50%, -50%) rotate(-10deg);
  z-index: 2; padding: .28em .65em; border: 2px solid #fff;
  background: rgb(12 16 22 / 88%); color: #ffc177;
  font: 700 clamp(1rem, 1.6vw, 1.45rem) var(--font-mono); letter-spacing: .08em;
  pointer-events: none;
}

.bottom-dock {
  position: absolute; right: clamp(16px, 2.4vw, 36px); bottom: clamp(16px, 2.6vh, 32px);
  z-index: 3; display: flex; align-items: center; gap: .55rem; flex-wrap: wrap;
}
.dock-tabs, .dock-mode {
  display: flex; border: 1px solid rgb(255 255 255 / 32%);
  background: rgb(10 15 22 / 82%); backdrop-filter: blur(8px);
}
.bottom-dock button {
  font: 600 clamp(12px, .92vw, 15px)/1 var(--font-mono);
  color: #dbe6f2; background: transparent; border: 0; border-radius: 0;
  padding: .62rem .92rem; min-height: 40px; min-width: 44px; transition: none;
}
.bottom-dock button + button { border-left: 1px solid rgb(255 255 255 / 18%); }
.bottom-dock button:hover:not([aria-pressed="true"]) { background: rgb(255 255 255 / 12%); color: #fff; }
.bottom-dock button[aria-pressed="true"] { background: #81e1fa; color: #081117; }

@media (max-width: 800px), (orientation: portrait) {
  .specimen-full::after {
    background: linear-gradient(180deg, rgb(7 10 15 / 88%) 0%, rgb(7 10 15 / 55%) 38%, transparent 62%, rgb(7 10 15 / 85%) 100%);
  }
  .overlay-copy { max-width: 100%; padding: 18px 16px 0; gap: .6rem; }
  .photo-stage { padding: 24vh 6vw 14vh; }
  .photo-stage img { max-height: 48vh; }
  .stamp { left: 50%; top: 58%; }
  .bottom-dock { left: 16px; right: 16px; bottom: 50px; justify-content: space-between; }
}
</style>
