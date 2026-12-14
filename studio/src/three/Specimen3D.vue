<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  kind: 'clock' | 'tooth'
  phase: number
  photoSrc: string
  photoAlt: string
}>()

const emit = defineEmits<{ advance: [] }>()

const host = ref<HTMLDivElement>()
const view = ref<'3d' | 'photo'>('3d')
const webglFailed = ref(false)

let renderer: THREE.WebGLRenderer | null = null
let raf = 0
let cleanupEvents: (() => void) | null = null
let targetYaw = 0
let targetPitch = 0.08
let targetZoom = 1

function updateCameraTarget() {
  if (props.kind === 'clock') {
    if (props.phase === 0) { targetYaw = 0.42; targetPitch = 0.14; targetZoom = 0.92 }
    else if (props.phase === 1) { targetYaw = -0.32; targetPitch = 0.04; targetZoom = 1.0 }
    else { targetYaw = 0.12; targetPitch = -0.08; targetZoom = 0.88 }
  } else {
    if (props.phase === 0) { targetYaw = 0.28; targetPitch = 0.12; targetZoom = 1.0 }
    else if (props.phase === 1) { targetYaw = -0.38; targetPitch = 0.05; targetZoom = 0.82 }
    else { targetYaw = 0.0; targetPitch = 0.18; targetZoom = 0.96 }
  }
}

function makeClockDisplayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 96
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#070c08'
  ctx.fillRect(0, 0, 256, 96)
  ctx.fillStyle = '#48ff64'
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
  grad.addColorStop(0, '#ddd2b6')
  grad.addColorStop(0.5, '#efe7d2')
  grad.addColorStop(1, '#cfc2a1')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 512)
  // Subtle caught flies along the sticky belt
  const flies = [
    [68, 70, 0.3], [164, 130, -0.5], [108, 210, 0.8],
    [186, 290, -0.2], [74, 355, 1.1], [142, 445, -0.7],
  ]
  for (const [x, y, a] of flies) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.fillStyle = 'rgba(20, 18, 16, 0.78)'
    ctx.beginPath()
    ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(120, 115, 105, 0.35)'
    ctx.beginPath()
    ctx.ellipse(-2, -4, 5, 2.2, -0.5, 0, Math.PI * 2)
    ctx.ellipse(-2, 4, 5, 2.2, 0.5, 0, Math.PI * 2)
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
  scene.add(group)

  const redBody = new THREE.MeshPhysicalMaterial({
    color: 0xd12618, roughness: 0.22, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.16,
  })
  const aluminum = new THREE.MeshStandardMaterial({ color: 0xc9d0d6, roughness: 0.28, metalness: 0.85 })
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.45, metalness: 0.65 })
  const acrylic = new THREE.MeshPhysicalMaterial({
    color: 0xdbe6ee, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.36,
  })
  const coreFluid = new THREE.MeshStandardMaterial({ color: 0x2a3136, roughness: 0.55, metalness: 0.2 })

  // Tall vertical red monolith
  const backTower = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.85, 0.58), redBody)
  backTower.position.set(0, 0.15, -0.22)
  group.add(backTower)

  // Bottom protruding L-ledge
  const bottomLedge = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 1.32), redBody)
  bottomLedge.position.set(0, -1.46, 0.15)
  group.add(bottomLedge)

  // Recessed black display + green 05:45 readout
  const lcdBezel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.04), darkMetal)
  lcdBezel.position.set(-0.42, -1.46, 0.81)
  group.add(lcdBezel)

  const lcdFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.15),
    new THREE.MeshBasicMaterial({ map: makeClockDisplayTexture() })
  )
  lcdFace.position.set(-0.42, -1.46, 0.835)
  group.add(lcdFace)

  // Brushed aluminum roller mount + cylinder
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

  // Moving sticky flypaper ribbon
  const beltTex = makeFlypaperTexture()
  const beltMat = new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.7, metalness: 0.02, side: THREE.DoubleSide })
  const beltFront = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.55), beltMat)
  beltFront.position.set(-0.18, 1.48, 0.48)
  group.add(beltFront)

  const beltWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.68, 24, 1, true, 0, Math.PI), beltMat)
  beltWrap.rotation.z = Math.PI / 2
  beltWrap.rotation.x = Math.PI / 2
  beltWrap.position.set(-0.18, 0.72, 0.32)
  group.add(beltWrap)

  // Clear stacked acrylic Microbial Fuel Cell chamber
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
        beltTex.offset.y -= dt * (props.phase === 2 ? 0.03 : 0.14)
        roller.rotation.x += dt * (props.phase === 2 ? 0.2 : 1.0)
      }
    },
  }
}

function buildAudioTooth(scene: THREE.Scene) {
  const group = new THREE.Group()
  scene.add(group)

  // Crystal-clear sculpted acrylic/glass molar shell
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf4eee8,
    roughness: 0.08,
    metalness: 0.02,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  })

  // Crown sculpted from 4 organic cusps + main body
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

  // Three curved tapering roots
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

  // Internal microchip PCB & gold leads (visible inside the clear molar)
  const chipGroup = new THREE.Group()
  chipGroup.position.set(0, 0.48, 0.02)
  chipGroup.rotation.y = 0.2
  group.add(chipGroup)

  const silicon = new THREE.MeshStandardMaterial({ color: 0x161d28, roughness: 0.32, metalness: 0.55 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a848, roughness: 0.25, metalness: 0.9 })
  const copper = new THREE.MeshStandardMaterial({ color: 0xb86d3b, roughness: 0.35, metalness: 0.85 })

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.11), silicon)
  chipGroup.add(pcb)

  const die = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0x2e3b4e, roughness: 0.2, metalness: 0.8 }))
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

  // Micro-transducer coil underneath the chip
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 14, 32), copper)
  coil.rotation.x = Math.PI / 2
  coil.position.set(0, -0.05, 0)
  group.add(coil)

  // Concentric bone-conduction acoustic wave rings radiating downward
  const waveMat = new THREE.MeshBasicMaterial({ color: 0x375580, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  const waves: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.4, 40), waveMat.clone())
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
        const t = ((elapsed * 0.7 + i * 0.25) % 1)
        const scale = 0.8 + t * 2.1
        ring.scale.set(scale, scale, 1)
        ring.position.y = -0.15 - t * 1.45
        ;(ring.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.65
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

  const width = Math.max(260, el.clientWidth)
  const height = Math.max(260, el.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  el.innerHTML = ''
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40)

  scene.add(new THREE.AmbientLight(0xffffff, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 1.55)
  key.position.set(4, 5, 6)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xbcd3ee, 0.85)
  rim.position.set(-5, 2, -4)
  scene.add(rim)
  const fill = new THREE.DirectionalLight(0xffe7d2, 0.45)
  fill.position.set(0, -4, 3)
  scene.add(fill)

  const model = props.kind === 'clock' ? buildFlypaperClock(scene) : buildAudioTooth(scene)
  updateCameraTarget()

  let yaw = targetYaw
  let pitch = targetPitch
  let zoom = targetZoom
  let dragYaw = 0
  let dragPitch = 0
  let dragging = false
  let moved = false
  let lastX = 0
  let lastY = 0

  const dom = renderer.domElement
  const onDown = (e: PointerEvent) => {
    dragging = true
    moved = false
    lastX = e.clientX
    lastY = e.clientY
    dom.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true
    dragYaw += dx * 0.01
    dragPitch = Math.max(-0.55, Math.min(0.65, dragPitch + dy * 0.008))
    lastX = e.clientX
    lastY = e.clientY
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    dom.releasePointerCapture?.(e.pointerId)
    if (!moved) emit('advance')
  }
  const onResize = () => {
    if (!renderer || !host.value) return
    const w = Math.max(240, host.value.clientWidth)
    const h = Math.max(240, host.value.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }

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
  const baseRadius = props.kind === 'clock' ? 8.3 : 6.4
  const renderOnce = (dt: number) => {
    if (!reduced && !dragging) dragYaw += dt * 0.24
    yaw += (targetYaw + dragYaw - yaw) * (reduced || dt === 0 ? 1 : 0.1)
    pitch += (targetPitch + dragPitch - pitch) * (reduced || dt === 0 ? 1 : 0.1)
    zoom += (targetZoom - zoom) * (reduced || dt === 0 ? 1 : 0.1)

    const r = baseRadius * zoom
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * r,
      Math.sin(pitch) * r,
      Math.cos(yaw) * Math.cos(pitch) * r
    )
    camera.lookAt(0, props.kind === 'clock' ? -0.05 : 0.05, 0)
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

watch(() => props.phase, updateCameraTarget)
watch(view, (v) => {
  if (v === '3d') nextTick(mountScene)
  else disposeScene()
})
onMounted(() => {
  if (view.value === '3d') mountScene()
})
onBeforeUnmount(disposeScene)
</script>

<template>
  <div class="specimen-3d" :data-kind="kind">
    <div v-if="view === '3d'" ref="host" class="stage-box" role="img" :aria-label="photoAlt + ' — etkileşimli 3B model (sürükleyerek döndürün)'" />
    <button v-else type="button" class="photo-box" @click="emit('advance')">
      <img :src="photoSrc" :alt="photoAlt" />
    </button>
    <span v-if="kind === 'tooth' && phase === 2" class="stamp">MIBEC · KURGU</span>
    <div v-if="!webglFailed" class="mode-bar">
      <button type="button" :aria-pressed="view === '3d'" @click="view = '3d'">3B Model</button>
      <button type="button" :aria-pressed="view === 'photo'" @click="view = 'photo'">Fotoğraf</button>
      <small v-if="view === '3d'">Sürükleyerek döndürün</small>
    </div>
  </div>
</template>

<style scoped>
.specimen-3d {
  position: relative;
  display: grid;
  gap: .55rem;
  width: 100%;
  justify-items: stretch;
}
.stage-box {
  width: 100%;
  height: min(56vh, 430px);
  background: radial-gradient(circle at 50% 42%, #f7f9fc 0%, #e7edf5 100%);
  border: 1px solid #d4dde8;
  cursor: grab;
  touch-action: none;
  overflow: hidden;
}
.specimen-3d[data-kind="tooth"] .stage-box {
  background: radial-gradient(circle at 50% 44%, #3c2620 0%, #170e0c 100%);
  border-color: #2c1e1a;
}
.stage-box:active { cursor: grabbing; }
.photo-box {
  display: grid; place-items: center; width: 100%; height: min(56vh, 430px);
  padding: 0; border: 1px solid #d4dde8; background: #fff; cursor: pointer; overflow: hidden;
}
.photo-box img { max-height: 100%; max-width: 100%; object-fit: contain; display: block; }
.stamp {
  position: absolute; top: 44%; left: 50%; transform: translate(-50%, -50%) rotate(-10deg);
  padding: .28em .6em; border: 3px solid #101826; background: #fffffff0; color: #101826;
  font-weight: 700; pointer-events: none;
}
.mode-bar {
  display: flex; align-items: center; gap: .45rem; flex-wrap: wrap;
}
.mode-bar button {
  font: 500 .78rem/1.2 var(--font-mono);
  padding: .35rem .72rem; min-height: 36px; border: 1px solid #8290a3;
  background: #fff; color: #101826; border-radius: 0; transition: none;
}
.mode-bar button:hover:not([aria-pressed="true"]) { background: #edf2f8; }
.mode-bar button[aria-pressed="true"] { background: #101826; color: #fff; border-color: #101826; }
.mode-bar small {
  margin-left: auto; font: 400 .76rem/1.2 var(--font-mono); color: #526073;
}
@media (max-width: 800px) {
  .stage-box, .photo-box { height: min(34vh, 270px); }
}
</style>
