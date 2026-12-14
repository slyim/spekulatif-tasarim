<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const props = defineProps<{ phase: number }>()
const emit = defineEmits<{ advance: [] }>()

const host = ref<HTMLDivElement>()
const webglFailed = ref(false)

const MINT = 0x80efbe
const CYAN = 0x81e1fa
const AMBER = 0xffc177
const COPPER = 0xd48854

// Assembly pose per phase: Arıza (angled), Bakım (closer inspection), Gelir (front-ish, clock)
const POSES = [
  { rx: 0.18, ry: -0.35, z: 0 },
  { rx: 0.3, ry: -0.72, z: 1.1 },
  { rx: 0.12, ry: -0.22, z: 0.45 },
]

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let envTex: THREE.Texture | null = null
let raf = 0
let ro: ResizeObserver | null = null
let cleanupEvents: (() => void) | null = null
let moved = 0
let dragYaw = 0
let dragPitch = 0
let clockElapsed = 0

function onTap() {
  const wasDrag = moved > 6
  moved = 0
  if (!wasDrag) emit('advance')
}

watch(() => props.phase, (p) => {
  dragYaw = 0
  dragPitch = 0
  if (p === 2) clockElapsed = 0
})

function roundedSquare(s: number, r: number) {
  const shape = new THREE.Shape()
  shape.moveTo(-s + r, -s)
  shape.lineTo(s - r, -s)
  shape.quadraticCurveTo(s, -s, s, -s + r)
  shape.lineTo(s, s - r)
  shape.quadraticCurveTo(s, s, s - r, s)
  shape.lineTo(-s + r, s)
  shape.quadraticCurveTo(-s, s, -s, s - r)
  shape.lineTo(-s, -s + r)
  shape.quadraticCurveTo(-s, -s, -s + r, -s)
  return shape
}

// Swept, cambered and twisted blade; radial axis along +x, rotor axis along +z.
function bladeGeometry() {
  const r0 = 0.34
  const r1 = 1.3
  const n = 16
  const sweepAt = (x: number) => 0.38 * Math.min(1, Math.max(0, (x - r0) / (r1 - r0))) ** 2
  const lead: THREE.Vector2[] = []
  const trail: THREE.Vector2[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const r = r0 + (r1 - r0) * t
    const w = 0.14 + 0.3 * Math.sin(Math.PI * (0.25 + 0.6 * t))
    lead.push(new THREE.Vector2(r, sweepAt(r) + w * 0.55))
    trail.push(new THREE.Vector2(r, sweepAt(r) - w * 0.45))
  }
  const a = lead[n]
  const b = trail[n]
  const mid = (a.y + b.y) / 2
  const half = (a.y - b.y) / 2
  const tip: THREE.Vector2[] = []
  for (let k = 1; k < 6; k++) {
    const ang = (k / 6) * Math.PI
    tip.push(new THREE.Vector2(r1 + Math.sin(ang) * 0.07, mid + Math.cos(ang) * half))
  }
  const shape = new THREE.Shape([...lead, ...tip, ...trail.reverse()])
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.024, bevelEnabled: false, curveSegments: 4 })
  geo.translate(0, 0, -0.012)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const c = sweepAt(x)
    const dy = pos.getY(i) - c
    const z = pos.getZ(i) - 0.7 * dy * dy // camber
    const t = Math.min(1, Math.max(0, (x - r0) / (r1 - r0)))
    const pitch = 0.62 - 0.28 * t // twist: steeper at root
    pos.setXYZ(i, x, c + dy * Math.cos(pitch) - z * Math.sin(pitch), dy * Math.sin(pitch) + z * Math.cos(pitch))
  }
  geo.computeVertexNormals()
  return geo
}

function mountScene() {
  const el = host.value
  if (!el) return
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' })
  } catch {
    webglFailed.value = true
    return
  }
  const r = renderer
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  r.setSize(Math.max(200, el.clientWidth), Math.max(200, el.clientHeight))
  r.toneMapping = THREE.ACESFilmicToneMapping
  r.toneMappingExposure = 1.12
  el.innerHTML = ''
  el.appendChild(r.domElement)

  const sc = new THREE.Scene()
  scene = sc
  const pmrem = new THREE.PMREMGenerator(r)
  envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  sc.environment = envTex
  sc.environmentIntensity = 0.55

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)

  sc.add(new THREE.AmbientLight(0xd8eafc, 0.45))
  const key = new THREE.DirectionalLight(0xfff4e6, 1.6)
  key.position.set(4, 5, 6)
  sc.add(key)
  const rim = new THREE.DirectionalLight(CYAN, 0.6)
  rim.position.set(-4, 2.5, -3)
  sc.add(rim)
  const inspect = new THREE.DirectionalLight(CYAN, 0)
  inspect.position.set(-2.5, 3.5, 5)
  sc.add(inspect)

  const assembly = new THREE.Group()
  sc.add(assembly)

  // Materials
  const anodized = new THREE.MeshStandardMaterial({ color: 0x1a222c, roughness: 0.38, metalness: 0.7 })
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0f141b, roughness: 0.5, metalness: 0.6 })
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0b0f14, roughness: 0.85, metalness: 0 })
  const aluminum = new THREE.MeshStandardMaterial({ color: 0xd3dae1, roughness: 0.3, metalness: 0.92 })
  const steel = new THREE.MeshStandardMaterial({ color: 0x5d6773, roughness: 0.42, metalness: 0.8 })
  const copper = new THREE.MeshStandardMaterial({ color: COPPER, roughness: 0.3, metalness: 0.88 })
  const bladeBright = new THREE.Color(0xdfe8f0)
  const bladeDim = new THREE.Color(0x3a4450)
  const bladeMat = new THREE.MeshPhysicalMaterial({ color: 0xdfe8f0, roughness: 0.3, metalness: 0.55, clearcoat: 0.5, side: THREE.DoubleSide })
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: AMBER, emissiveIntensity: 2 })

  // Housing: rounded square frame with circular shroud aperture
  const outline = roundedSquare(1.6, 0.34)
  const aperture = new THREE.Path()
  aperture.absarc(0, 0, 1.42, 0, Math.PI * 2, true)
  outline.holes.push(aperture)
  const housingGeo = new THREE.ExtrudeGeometry(outline, { depth: 0.46, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 56 })
  housingGeo.translate(0, 0, -0.23)
  assembly.add(new THREE.Mesh(housingGeo, anodized))

  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.022, 10, 96), aluminum)
  lip.position.z = 0.27
  assembly.add(lip)

  // Corner bushings + cross-slot screws
  const bushingGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 28)
  const screwGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.05, 24)
  const slotGeo = new THREE.BoxGeometry(0.13, 0.022, 0.02)
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const g = new THREE.Group()
    g.position.set(sx * 1.28, sy * 1.28, 0)
    const bushing = new THREE.Mesh(bushingGeo, rubber)
    bushing.rotation.x = Math.PI / 2
    bushing.position.z = 0.3
    const screw = new THREE.Mesh(screwGeo, aluminum)
    screw.rotation.x = Math.PI / 2
    screw.position.z = 0.35
    const slotA = new THREE.Mesh(slotGeo, darkMetal)
    slotA.position.z = 0.372
    slotA.rotation.z = Math.PI / 4
    const slotB = slotA.clone()
    slotB.rotation.z = -Math.PI / 4
    g.add(bushing, screw, slotA, slotB)
    assembly.add(g)
  }

  // Bezel status LED
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), ledMat)
  led.position.set(-0.98, -1.36, 0.29)
  const ledBezel = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 24), darkMetal)
  ledBezel.position.copy(led.position)
  const ledLight = new THREE.PointLight(AMBER, 0.6, 1.6)
  ledLight.position.set(-0.98, -1.36, 0.45)
  assembly.add(led, ledBezel, ledLight)

  // Rear protective struts + motor mount
  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 40), darkMetal)
  mount.rotation.x = Math.PI / 2
  mount.position.z = -0.21
  assembly.add(mount)
  const strutGeo = new THREE.BoxGeometry(0.95, 0.08, 0.06)
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group()
    g.rotation.z = Math.PI / 4 + (k * Math.PI) / 2
    g.position.z = -0.21
    const strut = new THREE.Mesh(strutGeo, anodized)
    strut.position.x = 0.96
    g.add(strut)
    assembly.add(g)
  }
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.016, 8, 80), darkMetal)
  guard.position.z = -0.23
  assembly.add(guard)

  // Copper-wound stator behind the hub
  const stator = new THREE.Group()
  stator.position.z = -0.1
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 32), steel)
  core.rotation.x = Math.PI / 2
  stator.add(core)
  const toothGeo = new THREE.BoxGeometry(0.24, 0.06, 0.13)
  const coilGeo = new THREE.TorusGeometry(0.062, 0.032, 10, 18)
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group()
    g.rotation.z = (i / 9) * Math.PI * 2
    const tooth = new THREE.Mesh(toothGeo, steel)
    tooth.position.x = 0.4
    const coil = new THREE.Mesh(coilGeo, copper)
    coil.rotation.y = Math.PI / 2
    coil.position.x = 0.42
    g.add(tooth, coil)
    stator.add(g)
  }
  assembly.add(stator)

  // Rotor: brushed hub + 9 blades
  const rotor = new THREE.Group()
  rotor.position.z = 0.08
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.26, 48), aluminum)
  hub.rotation.x = Math.PI / 2
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), aluminum)
  dome.rotation.x = Math.PI / 2
  dome.scale.y = 0.38
  dome.position.z = 0.13
  const badge = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 8, 40), darkMetal)
  badge.position.z = 0.26
  rotor.add(hub, dome, badge)
  const bladeGeo = bladeGeometry()
  for (let i = 0; i < 9; i++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMat)
    blade.rotation.z = (i / 9) * Math.PI * 2
    rotor.add(blade)
  }
  assembly.add(rotor)

  // Gelir: amber shift-clock in front of the stalled rotor
  const clock = new THREE.Group()
  clock.position.z = 0.62
  const clockMat = new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 1.3, roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0 })
  const veilMat = new THREE.MeshBasicMaterial({ color: 0x0b0f16, transparent: true, opacity: 0, depthWrite: false })
  const veil = new THREE.Mesh(new THREE.CircleGeometry(1.18, 64), veilMat)
  veil.position.z = -0.04
  clock.add(veil)
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.03, 12, 120), clockMat))
  const majorGeo = new THREE.BoxGeometry(0.06, 0.24, 0.04)
  const minorGeo = new THREE.BoxGeometry(0.035, 0.13, 0.03)
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group()
    g.rotation.z = (-i * Math.PI) / 6
    const tick = new THREE.Mesh(i % 3 === 0 ? majorGeo : minorGeo, clockMat)
    tick.position.y = i % 3 === 0 ? 0.98 : 1.03
    g.add(tick)
    clock.add(g)
  }
  const hourGeo = new THREE.BoxGeometry(0.07, 0.55, 0.04)
  hourGeo.translate(0, 0.25, 0)
  const minuteGeo = new THREE.BoxGeometry(0.045, 0.86, 0.035)
  minuteGeo.translate(0, 0.4, 0)
  const hourHand = new THREE.Mesh(hourGeo, clockMat)
  hourHand.position.z = 0.03
  const minuteHand = new THREE.Mesh(minuteGeo, clockMat)
  minuteHand.position.z = 0.07
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 24), clockMat)
  cap.rotation.x = Math.PI / 2
  cap.position.z = 0.09
  clock.add(hourHand, minuteHand, cap)
  assembly.add(clock)

  // Interaction: drag rotates, click (<= 6px travel) advances
  let dragging = false
  let startX = 0
  let startY = 0
  let lastX = 0
  let lastY = 0
  const onDown = (e: PointerEvent) => {
    dragging = true
    moved = 0
    startX = lastX = e.clientX
    startY = lastY = e.clientY
    el.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    moved = Math.max(moved, Math.hypot(e.clientX - startX, e.clientY - startY))
    dragYaw += (e.clientX - lastX) * 0.01
    dragPitch = Math.max(-0.7, Math.min(0.7, dragPitch + (e.clientY - lastY) * 0.008))
    lastX = e.clientX
    lastY = e.clientY
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    el.releasePointerCapture?.(e.pointerId)
  }
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp)
  el.addEventListener('pointercancel', onUp)
  cleanupEvents = () => {
    el.removeEventListener('pointerdown', onDown)
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerup', onUp)
    el.removeEventListener('pointercancel', onUp)
  }

  const fit = () => {
    const w = Math.max(200, el.clientWidth)
    const h = Math.max(200, el.clientHeight)
    const aspect = w / h
    camera.aspect = aspect
    camera.position.set(0, 0.1, aspect < 0.8 ? (9 * 0.8) / aspect : 9)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    r.setSize(w, h)
  }
  fit()
  ro = new ResizeObserver(fit)
  ro.observe(el)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = POSES[props.phase] ?? POSES[0]
  assembly.rotation.set(start.rx, start.ry, 0)
  assembly.position.z = start.z
  let inspectT = props.phase === 1 ? 1 : 0
  let clockT = props.phase === 2 ? 1 : 0
  let dimT = clockT
  let speed = 0
  let rotorAngle = 0
  let elapsed = 0

  const renderOnce = (dt: number) => {
    const p = props.phase
    const pose = POSES[p] ?? POSES[0]
    if (!reduced) {
      elapsed += dt
      if (p === 2) clockElapsed += dt
    }
    const k = reduced || dt === 0 ? 1 : Math.min(1, dt * 3.2)
    const kView = dragging ? Math.min(1, dt * 14) : k

    assembly.rotation.x += (pose.rx + dragPitch - assembly.rotation.x) * kView
    assembly.rotation.y += (pose.ry + dragYaw - assembly.rotation.y) * kView
    inspectT += ((p === 1 ? 1 : 0) - inspectT) * k
    clockT += ((p === 2 ? 1 : 0) - clockT) * k
    dimT += ((p === 2 ? 1 : 0) - dimT) * k

    // Arıza: spin with cyclic sputter; otherwise brake to a stop
    let target = 0
    let dip = 0
    if (p === 0 && !reduced) {
      const cyc = (elapsed % 3.6) / 3.6
      dip = Math.exp(-(((cyc - 0.72) / 0.08) ** 2))
      target = 12 * (1 - 0.9 * dip)
    }
    speed = reduced ? 0 : speed + (target - speed) * Math.min(1, dt * (p === 0 ? 7 : 1.4))
    rotorAngle -= speed * dt
    rotor.rotation.z = rotorAngle

    const tremor = p === 0 && !reduced ? 0.4 + dip : 0
    assembly.position.z += (pose.z - assembly.position.z) * k
    assembly.position.x = Math.sin(elapsed * 47) * 0.006 * tremor
    rotor.position.z = 0.08 + Math.sin(elapsed * 61) * 0.012 * tremor

    const fault = p !== 0 || reduced || dip > 0.3
    const ledHex = fault ? AMBER : MINT
    ledMat.emissive.setHex(ledHex)
    ledLight.color.setHex(ledHex)
    const blink = p === 0 && fault && !reduced ? (Math.sin(elapsed * 30) > 0 ? 2.6 : 0.5) : 2
    ledMat.emissiveIntensity = blink
    ledLight.intensity = 0.3 * blink

    rim.intensity = 0.6 + 1.8 * inspectT
    inspect.intensity = 1.4 * inspectT
    bladeMat.color.lerpColors(bladeBright, bladeDim, dimT)

    clock.visible = clockT > 0.01
    clock.scale.setScalar(0.92 + 0.08 * clockT)
    clockMat.opacity = clockT
    veilMat.opacity = 0.5 * clockT
    minuteHand.rotation.z = -clockElapsed * 0.9
    hourHand.rotation.z = -1.05 - clockElapsed * 0.075

    r.render(sc, camera)
  }

  renderOnce(0)
  let prev = performance.now()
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
  ro?.disconnect()
  ro = null
  scene?.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    const mat = m.material
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
    else mat?.dispose()
  })
  scene = null
  envTex?.dispose()
  envTex = null
  renderer?.dispose()
  renderer?.domElement.remove()
  renderer = null
}

onMounted(mountScene)
onBeforeUnmount(disposeScene)
</script>

<template>
  <button type="button" class="object rotor fan-3d" :class="{ stopped: phase > 0 }" aria-label="Bir sonraki sonucu göster" @click="onTap">
    <div ref="host" class="fan-canvas" :class="{ failed: webglFailed }" />
    <span class="fan-hint">{{ webglFailed ? '3B desteklenmiyor · tıkla' : '3B · Döndür / tıkla' }}</span>
  </button>
</template>

<style scoped>
/* The parent's SVG-rotor keyframes also match this root (.rotor); keep the button itself still. */
.fan-3d, .fan-3d.stopped { animation: none !important; transform: none !important; }
.fan-3d { width: 100%; position: relative; }
.fan-3d:focus-visible { outline: 2px solid #80efbe; outline-offset: 4px; }
.fan-canvas {
  width: 100%;
  height: min(54vh, 420px);
  cursor: grab;
  touch-action: pan-y;
}
.fan-canvas:active { cursor: grabbing; }
.fan-canvas.failed {
  background: radial-gradient(circle at 50% 50%, #1a2330 0%, transparent 68%);
  cursor: pointer;
}
.fan-hint {
  position: absolute; left: 12px; bottom: 10px; pointer-events: none;
  font: 500 12px/1 var(--font-mono, ui-monospace, monospace); letter-spacing: .04em;
  color: #81e1fa; opacity: .78;
}
@media (max-width: 800px) {
  .fan-canvas { height: min(34vh, 250px); }
}
</style>
