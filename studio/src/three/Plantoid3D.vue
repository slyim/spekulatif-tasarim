<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const props = defineProps<{ stage: number }>()
const emit = defineEmits<{ advance: [] }>()

const host = ref<HTMLDivElement>()
const webglFailed = ref(false)

const EMERALD = 0x2eb872
const MINT = 0x80efbe
const CYAN = 0x81e1fa
const AMBER = 0xffc177
const BRASS = 0xd9b372

// Camera per stage: Tohum (close on the seed), Büyüme (full stem), Yetki (wide, with lattice ring)
const VIEWS = [
  { yaw: 0.5, pitch: 0.26, radius: 5.4, lookY: -1.2 },
  { yaw: -0.35, pitch: 0.14, radius: 7.6, lookY: -0.1 },
  { yaw: 0.25, pitch: 0.22, radius: 8.6, lookY: 0.05 },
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

function onTap() {
  const wasDrag = moved > 6
  moved = 0
  if (!wasDrag) emit('advance')
}

watch(() => props.stage, () => {
  dragYaw = 0
  dragPitch = 0
})

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => 1 - (1 - clamp01(v)) ** 3

// TubeGeometry with radius scaled along its length (vertex rings are ordered by segment).
function taperedTube(curve: THREE.Curve<THREE.Vector3>, segs: number, radius: number, radial: number, taper: (u: number) => number) {
  const geo = new THREE.TubeGeometry(curve, segs, radius, radial, false)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    curve.getPointAt(u, c)
    const s = taper(u)
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(s).add(c)
      pos.setXYZ(idx, v.x, v.y, v.z)
    }
  }
  geo.computeVertexNormals()
  return geo
}

function rod(from: THREE.Vector3, to: THREE.Vector3, radius: number, mat: THREE.Material) {
  const dir = to.clone().sub(from)
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 6), mat)
  m.position.copy(from).lerp(to, 0.5)
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return m
}

// Leaf blade: length along +x, cupped along z, tip drooping.
function leafGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.17, 0.14, 0.2, 0.5, 0, 0.82)
  s.bezierCurveTo(-0.2, 0.5, -0.17, 0.14, 0, 0)
  const geo = new THREE.ShapeGeometry(s, 14)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i)
    const sy = pos.getY(i)
    pos.setXYZ(i, sy, 0.38 * sy - 0.5 * sy * sy + 0.45 * Math.abs(sx), sx)
  }
  geo.computeVertexNormals()
  return geo
}

function nozzle(mat: THREE.Material) {
  const g = new THREE.Group()
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 16), mat)
  pipe.position.y = 0.07
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 6), mat)
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.034, 0.13, 22), mat)
  cone.position.y = -0.09
  g.add(pipe, nut, cone)
  return g
}

function gear(mat: THREE.Material) {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 8, 28), mat))
  const toothGeo = new THREE.BoxGeometry(0.044, 0.05, 0.05)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const t = new THREE.Mesh(toothGeo, mat)
    t.position.set(Math.cos(a) * 0.135, Math.sin(a) * 0.135, 0)
    t.rotation.z = a
    g.add(t)
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 14), mat)
  axle.rotation.x = Math.PI / 2
  g.add(axle)
  return g
}

function valve(mat: THREE.Material) {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 12), mat))
  const stubs = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 14), mat)
  stubs.rotation.z = Math.PI / 2
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), mat)
  stem.position.y = 0.09
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 24), mat)
  wheel.rotation.x = Math.PI / 2
  wheel.position.y = 0.15
  g.add(stubs, stem, wheel)
  return g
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
  sc.environmentIntensity = 0.5

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 45)
  sc.add(new THREE.AmbientLight(0xd8eafc, 0.45))
  const key = new THREE.DirectionalLight(0xfff4e6, 1.5)
  key.position.set(4, 6, 5)
  sc.add(key)
  const rim = new THREE.DirectionalLight(CYAN, 1.0)
  rim.position.set(-5, 2, -4)
  sc.add(rim)
  const fill = new THREE.DirectionalLight(AMBER, 0.35)
  fill.position.set(2, -3, 4)
  sc.add(fill)

  const plant = new THREE.Group()
  sc.add(plant)

  // Materials
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd8f5e8, roughness: 0.14, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false })
  const brass = new THREE.MeshStandardMaterial({ color: BRASS, roughness: 0.32, metalness: 0.9 })
  const embryoMat = new THREE.MeshStandardMaterial({ color: MINT, emissive: EMERALD, emissiveIntensity: 1.3, roughness: 0.35 })
  const rootMat = new THREE.MeshStandardMaterial({ color: MINT, emissive: EMERALD, emissiveIntensity: 0.6, roughness: 0.5 })
  const stemMat = new THREE.MeshPhysicalMaterial({ color: EMERALD, roughness: 0.4, clearcoat: 0.5, emissive: 0x0d3a22, emissiveIntensity: 0.6 })
  const leafMat = new THREE.MeshPhysicalMaterial({ color: EMERALD, roughness: 0.42, metalness: 0.05, clearcoat: 0.4, side: THREE.DoubleSide, emissive: 0x0d3a22, emissiveIntensity: 0.5 })
  const ribMat = new THREE.MeshStandardMaterial({ color: MINT, emissive: MINT, emissiveIntensity: 0.5 })
  const fruitMat = new THREE.MeshPhysicalMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 0.55, roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0 })

  // Brass specimen mount
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 64), brass)
  pedestal.position.y = -1.98
  const pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.012, 8, 96), rootMat)
  pedestalRing.rotation.x = Math.PI / 2
  pedestalRing.position.y = -1.9
  plant.add(pedestal, pedestalRing)

  // Tohum: teardrop frosted calyx + luminous embryo + root filaments
  const profile: THREE.Vector2[] = []
  for (let i = 0; i <= 28; i++) {
    const t = i / 28
    const rad = 0.52 * Math.sin(Math.PI * t ** 0.75) * (1 - 0.35 * t)
    profile.push(new THREE.Vector2(Math.max(rad, 0.001), -0.6 + 1.35 * t))
  }
  const calyx = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), glass)
  calyx.position.y = -1.28
  calyx.renderOrder = 2
  const embryo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), embryoMat)
  embryo.scale.set(1, 1.25, 1)
  embryo.position.y = -1.36
  const embryoCore = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: MINT }))
  embryoCore.position.y = -1.33
  const embryoLight = new THREE.PointLight(EMERALD, 1.4, 3.2)
  embryoLight.position.y = -1.3
  plant.add(calyx, embryo, embryoCore, embryoLight)

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + i * 0.37
    const pts = [
      [0.04, -1.8], [0.3, -1.86], [0.62, -1.885], [0.92, -1.9], [1.08, -2.0], [1.12, -2.2],
    ].map(([rr, y], k) => {
      const wob = Math.sin(k * 1.7 + i) * 0.08 * (k / 5)
      return new THREE.Vector3(Math.cos(a + wob) * rr, y, Math.sin(a + wob) * rr)
    })
    const curve = new THREE.CatmullRomCurve3(pts)
    plant.add(new THREE.Mesh(taperedTube(curve, 32, 0.02, 6, (u) => 1 - 0.8 * u), rootMat))
  }

  const SPORES = 70
  const sporePos = new Float32Array(SPORES * 3)
  const sporeSeed: number[] = []
  for (let i = 0; i < SPORES; i++) {
    const a = i * 2.399
    const rr = 0.35 + ((i * 37) % 100) / 100
    sporePos.set([Math.cos(a) * rr, -1.9 + ((i * 53) % 100) / 100 * 2.3, Math.sin(a) * rr], i * 3)
    sporeSeed.push(a)
  }
  const sporeGeo = new THREE.BufferGeometry()
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3))
  const sporeMat = new THREE.PointsMaterial({ color: MINT, size: 0.045, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })
  plant.add(new THREE.Points(sporeGeo, sporeMat))

  // Büyüme: tapered chlorophyll stem, 5 leaves, 3 glass pods with brass parts
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.05, 0), new THREE.Vector3(0.1, -0.5, 0.06), new THREE.Vector3(-0.12, 0.15, -0.04),
    new THREE.Vector3(0.1, 0.85, 0.05), new THREE.Vector3(-0.04, 1.45, -0.02), new THREE.Vector3(0.02, 1.85, 0),
  ])
  const STEM_SEGS = 90
  const STEM_RADIAL = 10
  const stemGeo = taperedTube(stemCurve, STEM_SEGS, 0.065, STEM_RADIAL, (u) => 1 - 0.65 * u)
  plant.add(new THREE.Mesh(stemGeo, stemMat))

  const leafGeo = leafGeometry()
  const ribGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8].map((x) => new THREE.Vector3(x, 0.38 * x - 0.5 * x * x + 0.004, 0))),
    14, 0.008, 4, false,
  )
  const leaves: THREE.Group[] = []
  ;[0.3, 0.42, 0.55, 0.68, 0.8].forEach((u, i) => {
    const g = new THREE.Group()
    g.position.copy(stemCurve.getPointAt(u))
    g.rotation.y = i * 2.4
    const s = new THREE.Group()
    s.scale.setScalar(1.15 - i * 0.1)
    s.add(new THREE.Mesh(leafGeo, leafMat), new THREE.Mesh(ribGeo, ribMat))
    g.add(s)
    plant.add(g)
    leaves.push(g)
  })

  const pods: THREE.Group[] = []
  const parts: THREE.Group[] = []
  const podGeo = new THREE.SphereGeometry(0.26, 32, 20)
  const podCapGeo = new THREE.CylinderGeometry(0.045, 0.08, 0.06, 16)
  ;[nozzle, gear, valve].forEach((make, k) => {
    const g = new THREE.Group()
    g.position.copy(stemCurve.getPointAt([0.36, 0.6, 0.76][k]))
    g.rotation.y = 1.2 + k * 2.1
    g.add(rod(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, 0.14, 0), 0.018, stemMat))
    const pod = new THREE.Mesh(podGeo, glass)
    pod.scale.set(1, 1.3, 1)
    pod.position.set(0.6, 0.16, 0)
    pod.renderOrder = 2
    const cap = new THREE.Mesh(podCapGeo, brass)
    cap.position.set(0.6, 0.5, 0)
    const part = make(brass)
    part.position.set(0.6, 0.16, 0)
    part.scale.setScalar(0.95)
    g.add(part, pod, cap)
    plant.add(g)
    pods.push(g)
    parts.push(part)
  })

  // Yetki: amber fruit + rotating segmented ownership lattice
  const fruits = new THREE.Group()
  fruits.position.copy(stemCurve.getPointAt(0.97))
  const fruitGeo = new THREE.SphereGeometry(0.13, 24, 18)
  const fruitCapGeo = new THREE.CylinderGeometry(0.02, 0.06, 0.05, 12)
  for (const [x, y, z] of [[0.17, -0.06, 0], [-0.1, -0.12, 0.13], [-0.08, -0.03, -0.16]]) {
    const f = new THREE.Mesh(fruitGeo, fruitMat)
    f.position.set(x, y, z)
    const c = new THREE.Mesh(fruitCapGeo, brass)
    c.position.set(x, y + 0.13, z)
    fruits.add(f, c)
  }
  plant.add(fruits)

  const ringMat = new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3, transparent: true, opacity: 0 })
  const strutMat = ringMat.clone()
  const beaconMat = new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 2.2, transparent: true, opacity: 0 })
  const haloMat = new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  const ringRoot = new THREE.Group()
  ringRoot.position.y = 0.2
  ringRoot.rotation.set(1.25, 0, 0.18)
  const ringSpin = new THREE.Group()
  ringRoot.add(ringSpin)
  const SEGMENTS = 24
  const step = (Math.PI * 2) / SEGMENTS
  const segGeo = new THREE.TorusGeometry(1.62, 0.028, 8, 10, step * 0.78)
  for (let i = 0; i < SEGMENTS; i++) {
    const seg = new THREE.Mesh(segGeo, ringMat)
    seg.rotation.z = i * step
    ringSpin.add(seg)
  }
  ringSpin.add(new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.012, 6, 160), ringMat))
  for (let i = 0; i < SEGMENTS * 2; i++) {
    const a = (i * step) / 2
    const inner = new THREE.Vector3(Math.cos(a) * 1.46, Math.sin(a) * 1.46, 0)
    const b = a + step / 4
    const outer = new THREE.Vector3(Math.cos(b) * 1.62, Math.sin(b) * 1.62, 0)
    ringSpin.add(rod(inner, outer, 0.007, strutMat))
  }
  const tickGeoS = new THREE.BoxGeometry(0.12, 0.018, 0.018)
  const tickGeoL = new THREE.BoxGeometry(0.22, 0.022, 0.022)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    const long = i % 3 === 0
    const t = new THREE.Mesh(long ? tickGeoL : tickGeoS, ringMat)
    const rr = 1.72 + (long ? 0.11 : 0.06)
    t.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0)
    t.rotation.z = a
    ringSpin.add(t)
  }
  const beacons: THREE.Mesh[] = []
  const beaconGeo = new THREE.SphereGeometry(0.055, 16, 12)
  const haloGeo = new THREE.SphereGeometry(0.12, 16, 12)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + step * 0.39
    const b = new THREE.Mesh(beaconGeo, beaconMat)
    b.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, 0)
    const h = new THREE.Mesh(haloGeo, haloMat)
    h.position.copy(b.position)
    ringSpin.add(b, h)
    beacons.push(h)
  }
  plant.add(ringRoot)

  // Interaction: drag orbits, click (<= 6px travel) advances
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
    dragYaw -= (e.clientX - lastX) * 0.01
    dragPitch = Math.max(-0.45, Math.min(0.6, dragPitch + (e.clientY - lastY) * 0.007))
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

  let fitScale = 1
  const fit = () => {
    const w = Math.max(200, el.clientWidth)
    const h = Math.max(200, el.clientHeight)
    camera.aspect = w / h
    fitScale = camera.aspect < 0.9 ? 0.9 / camera.aspect : 1
    camera.updateProjectionMatrix()
    r.setSize(w, h)
  }
  fit()
  ro = new ResizeObserver(fit)
  ro.observe(el)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const v0 = VIEWS[props.stage] ?? VIEWS[0]
  let yaw = v0.yaw
  let pitch = v0.pitch
  let radius = v0.radius
  let lookY = v0.lookY
  let growT = props.stage >= 1 ? 1 : 0
  let ownT = props.stage >= 2 ? 1 : 0
  let sporeT = props.stage === 0 ? 1 : 0.15
  let spin = 0
  let elapsed = 0

  const renderOnce = (dt: number) => {
    const s = props.stage
    const view = VIEWS[s] ?? VIEWS[0]
    if (!reduced) {
      elapsed += dt
      if (!dragging) dragYaw += dt * 0.16
    }
    const k = reduced || dt === 0 ? 1 : Math.min(1, dt * 3)
    const kView = dragging ? Math.min(1, dt * 14) : k
    yaw += (view.yaw + dragYaw - yaw) * kView
    pitch += (view.pitch + dragPitch - pitch) * kView
    radius += (view.radius * fitScale - radius) * k
    lookY += (view.lookY - lookY) * k
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * radius,
      lookY + Math.sin(pitch) * radius,
      Math.cos(yaw) * Math.cos(pitch) * radius,
    )
    camera.lookAt(0, lookY, 0)

    const kGrow = reduced || dt === 0 ? 1 : Math.min(1, dt * 0.9)
    growT += ((s >= 1 ? 1 : 0) - growT) * kGrow
    ownT += ((s >= 2 ? 1 : 0) - ownT) * kGrow
    sporeT += ((s === 0 ? 1 : 0.15) - sporeT) * k
    if (growT > 0.999) growT = 1
    if (ownT > 0.999) ownT = 1

    // Stem grows from the calyx upward via draw range
    const stemT = ease(growT * 1.15)
    stemGeo.setDrawRange(0, Math.floor(stemT * STEM_SEGS) * STEM_RADIAL * 6)
    leaves.forEach((g, i) => {
      const t = ease((growT - 0.25 - i * 0.1) / 0.4)
      g.visible = t > 0.01
      g.scale.setScalar(t)
    })
    pods.forEach((g, i) => {
      const t = ease((growT - 0.4 - i * 0.12) / 0.35)
      g.visible = t > 0.01
      g.scale.setScalar(t)
      if (!reduced) parts[i].rotation.y += dt * 0.7
    })

    const pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(elapsed * 2.2)
    embryoMat.emissiveIntensity = 1.3 * pulse
    embryoLight.intensity = (0.5 + 0.9 * (1 - growT * 0.6)) * pulse

    sporeMat.opacity = 0.85 * sporeT
    if (!reduced) {
      for (let i = 0; i < SPORES; i++) {
        let y = sporePos[i * 3 + 1] + dt * 0.14
        if (y > 0.5) y = -1.9
        sporePos[i * 3 + 1] = y
        sporePos[i * 3] += Math.sin(elapsed * 0.8 + sporeSeed[i]) * dt * 0.05
      }
      sporeGeo.attributes.position.needsUpdate = true
    }

    const own = ease(ownT)
    fruits.visible = own > 0.01
    fruits.scale.setScalar(0.4 + 0.6 * own)
    fruitMat.opacity = own
    ringRoot.visible = own > 0.01
    ringRoot.scale.setScalar(0.7 + 0.3 * own)
    if (!reduced) spin += dt * 0.25
    ringSpin.rotation.z = spin
    ringMat.opacity = own
    strutMat.opacity = 0.55 * own
    beaconMat.opacity = own
    haloMat.opacity = 0.35 * own * (reduced ? 1 : 0.6 + 0.4 * Math.sin(elapsed * 3))
    beacons.forEach((b, i) => b.scale.setScalar(reduced ? 1 : 1 + 0.25 * Math.sin(elapsed * 3 + i)))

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
  <button type="button" class="object plantoid-3d" aria-label="Biyo-tasarım aşamasını ilerlet" @click="onTap">
    <div ref="host" class="plantoid-canvas" :class="{ failed: webglFailed }" />
    <span class="fan-hint">{{ webglFailed ? '3B desteklenmiyor · tıkla' : '3B Bitki · Döndür / tıkla' }}</span>
  </button>
</template>

<style scoped>
.plantoid-3d { width: 100%; position: relative; }
.plantoid-3d:focus-visible { outline: 2px solid #80efbe; outline-offset: 4px; }
.plantoid-canvas {
  width: 100%;
  height: min(54vh, 420px);
  cursor: grab;
  touch-action: pan-y;
}
.plantoid-canvas:active { cursor: grabbing; }
.plantoid-canvas.failed {
  background: radial-gradient(circle at 50% 55%, #12261c 0%, transparent 66%);
  cursor: pointer;
}
.fan-hint {
  position: absolute; left: 12px; bottom: 10px; pointer-events: none;
  font: 500 12px/1 var(--font-mono, ui-monospace, monospace); letter-spacing: .04em;
  color: #80efbe; opacity: .78;
}
@media (max-width: 800px) {
  .plantoid-canvas { height: min(27vh, 205px); }
}
</style>
