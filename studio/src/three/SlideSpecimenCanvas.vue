<script lang="ts">
import * as T from 'three'
import { onMounted, onBeforeUnmount, ref, watch, type Ref } from 'vue'

export type SpecimenKind =
  | 'receipt' | 'ab-prism' | 'lineages' | 'colani-morph' | 'bio-gradient'
  | 'umk-digicar' | 'umk-biocar' | 'umk-bike' | 'umk-train' | 'futures-cone' | 'standpoints'
  | 'hydro-pod' | 'contested-split' | 'relational-weave' | 'time-rings' | 'maintenance-loop'
  | 'tension-cube' | 'archive-grid'

export type MaterialMode = 'solid' | 'wireframe' | 'xray'
type Point = [number, number, number]
const tau = Math.PI * 2

if (typeof document !== 'undefined' && new URLSearchParams(location.search).get('export') === '1') {
  document.documentElement.classList.add('export-mode')
}

export function sculpture(group: T.Group) {
  function mesh(geo: T.BufferGeometry, pos: Point, color: number | string = 0xd8d8d8, roughness = 0.44, metalness = 0.14) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })
    )
    m.position.set(...pos)
    group.add(m)
    return m
  }
  function wire(geo: T.BufferGeometry, pos: Point, color: number | string = 0xffffff, opacity = 0.28) {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity })
    )
    m.position.set(...pos)
    m.userData.keepWire = true
    group.add(m)
    return m
  }
  function oval(pos: Point, size: Point, color?: number | string) {
    const m = mesh(new T.SphereGeometry(1, 36, 24), pos, color)
    m.scale.set(...size)
    return m
  }
  function box(pos: Point, size: Point, color?: number) {
    return mesh(new T.BoxGeometry(...size), pos, color)
  }
  function ring(pos: Point, radius: number, tube: number, color?: number, segs = 72) {
    return mesh(new T.TorusGeometry(radius, tube, 12, segs), pos, color)
  }
  function rod(a: Point, b: Point, radius: number, color?: number, end = radius) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b)
    const delta = to.clone().sub(from)
    const m = mesh(new T.CylinderGeometry(end, radius, Math.max(0.001, delta.length()), 18), [0, 0, 0], color)
    m.position.copy(from).lerp(to, 0.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
    return m
  }
  function tube(points: Point[], radius: number, color?: number, closed = false) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed)
    return mesh(new T.TubeGeometry(path, 68, radius, 10, closed), [0, 0, 0], color)
  }
  return { mesh, wire, oval, box, ring, rod, tube }
}

export function useStage(
  host: Ref<HTMLDivElement | null>,
  build: () => T.Group,
  mode: () => MaterialMode,
  paused: () => boolean,
  miniature: () => boolean,
  tick?: (dt: number, reduced: boolean, elapsed: number) => boolean,
  showPlinth = false
) {
  const failed = ref(false)
  const scene = new T.Scene()
  const pivot = new T.Group()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 100)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let renderer: T.WebGLRenderer | undefined
  let observer: ResizeObserver | undefined
  let model: T.Group | undefined
  let yaw = -0.35
  let pitch = 0.14
  let pointer: number | null = null
  let x = 0
  let y = 0
  let previous = 0
  let elapsed = 0

  // Yörünge Ufku Gözlemevi 3-point lighting on #07070A void
  scene.add(pivot, new T.HemisphereLight(0xe6f1ff, 0x1a1f33, 1.25))
  for (const [color, px, py, pz, intensity] of [
    [0xe6f1ff, 3.4, 4.8, 4.2, 3.4],   // ice-white key
    [0x7bb3ff, -3.8, 2.6, -4.4, 4.2], // cool approach rim
    [0xff6b4a, 0, -4.0, 2.2, 1.1],    // subtle ember bounce
  ] as const) {
    const light = new T.DirectionalLight(color, intensity)
    light.position.set(px, py, pz)
    scene.add(light)
  }

  if (showPlinth) {
    const plinth = new T.Group()
    plinth.position.y = -0.96
    const p = sculpture(plinth)
    p.ring([0, 0, 0], 1.04, 0.007, 0x2b2f3d, 96).rotation.x = Math.PI / 2
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4
      const isNorth = i === 3
      p.rod(
        [(isNorth ? 0.96 : 0.98) * Math.cos(a), 0, (isNorth ? 0.96 : 0.98) * Math.sin(a)],
        [(isNorth ? 1.12 : 1.10) * Math.cos(a), 0, (isNorth ? 1.12 : 1.10) * Math.sin(a)],
        isNorth ? 0.007 : 0.006,
        isNorth ? 0xffc857 : 0x5f728f
      )
    }
    pivot.add(plinth)
  }

  camera.position.z = 5

  function render() {
    pivot.rotation.set(pitch, yaw, 0, 'XYZ')
    renderer?.render(scene, camera)
  }

  function clearModel() {
    if (!model) return
    model.traverse(o => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    pivot.remove(model)
  }

  function material() {
    model?.traverse(o => {
      if (!(o instanceof T.Mesh) || o.userData.keepWire) return
      const m = o.material as T.MeshStandardMaterial
      m.wireframe = mode() === 'wireframe'
      m.transparent = mode() === 'xray'
      m.opacity = m.transparent ? 0.34 : 1
      m.depthWrite = !m.transparent
      m.needsUpdate = true
    })
    render()
  }

  function rebuild() {
    if (!renderer) return
    clearModel()
    model = build()
    const bounds = new T.Box3().setFromObject(model)
    const center = bounds.getCenter(new T.Vector3())
    const size = bounds.getSize(new T.Vector3())
    const scale = 1.72 / Math.max(size.y, Math.hypot(size.x, size.z), 0.01)
    model.position.copy(center).multiplyScalar(-scale)
    model.scale.setScalar(scale)
    model.userData.baseScale = scale
    pivot.add(model)
    tick?.(0, true, elapsed)
    material()
  }

  function resize() {
    if (!host.value || !renderer) return
    const w = Math.max(1, host.value.clientWidth)
    const h = Math.max(1, host.value.clientHeight)
    const ratio = w / h
    camera.right = Math.max(1, ratio)
    camera.left = -camera.right
    camera.top = Math.max(1, 1 / ratio)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    render()
  }

  function setAngle(a: number, b = pitch) {
    yaw = a
    pitch = T.MathUtils.clamp(b, -1.35, 1.35)
    render()
  }

  function resetCamera() { setAngle(-0.35, 0.14) }
  function capturePng() { render(); return renderer?.domElement.toDataURL('image/png') ?? '' }

  function down(e: PointerEvent) {
    if (miniature() || pointer !== null || e.button !== 0) return
    host.value?.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    x = e.clientX
    y = e.clientY
  }

  function move(e: PointerEvent) {
    if (pointer !== e.pointerId) return
    setAngle(yaw + (e.clientX - x) * 0.009, pitch + (e.clientY - y) * 0.009)
    x = e.clientX
    y = e.clientY
  }

  function up(e: PointerEvent) {
    if (e.pointerId === pointer) pointer = null
  }

  watch(mode, material)

  onMounted(() => {
    if (!host.value) return
    try {
      renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false })
    } catch {
      failed.value = true
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x07070a, 1)
    host.value.appendChild(renderer.domElement)
    rebuild()
    resize()
    observer = new ResizeObserver(resize)
    observer.observe(host.value)
    renderer.setAnimationLoop(time => {
      const dt = Math.min(0.05, (time - previous) / 1000)
      previous = time
      const spinning = !paused() && !motion.matches && pointer === null
      if (spinning) {
        yaw += dt * 0.22
        elapsed += dt
      }
      const changing = tick?.(dt, motion.matches || paused(), elapsed)
      if (spinning || changing) render()
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    renderer?.setAnimationLoop(null)
    clearModel()
    renderer?.dispose()
    renderer?.forceContextLoss()
    renderer?.domElement.remove()
  })

  return { failed, rebuild, setAngle, resetCamera, capturePng, down, move, up, getModel: () => model }
}
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  specimen: SpecimenKind
  morphStage?: number
  materialMode?: MaterialMode
  paused?: boolean
  compact?: boolean
  showControls?: boolean
  label?: string
}>(), {
  morphStage: 0,
  materialMode: 'solid',
  showControls: true,
})

const host = ref<HTMLDivElement | null>(null)
const mode = ref(props.materialMode)
const stopped = ref(props.paused)
watch(() => props.materialMode, v => { mode.value = v })
watch(() => props.paused, v => { stopped.value = v })

const modes = [['solid', 'Katı'], ['wireframe', 'Kafes'], ['xray', 'Röntgen']] as const
const organicSpecimens = new Set<SpecimenKind>(['bio-gradient', 'umk-biocar', 'hydro-pod', 'relational-weave'])

let layers: T.Group[] = []
let phase = 0

function target() { return T.MathUtils.clamp(props.morphStage || 0, 0, 4) }

function animate(dt: number, reduced: boolean, elapsedTime: number) {
  let dirty = false
  if (layers.length && (dt === 0 || phase !== target())) {
    phase = reduced ? target() : T.MathUtils.damp(phase, target(), 9, dt)
    if (Math.abs(phase - target()) < 0.001) phase = target()
    layers.forEach((g, i) => {
      const weight = Math.max(0, 1 - Math.abs(phase - i))
      g.visible = weight > 0.001
      g.scale.setScalar(Math.max(0.001, weight))
      g.rotation.y = (phase - i) * 0.65
    })
    dirty = true
  }

  const rootModel = stage.getModel()
  if (rootModel && organicSpecimens.has(props.specimen) && !reduced && dt > 0) {
    const baseScale = rootModel.userData.baseScale || 1
    const pulse = 1 + Math.sin(elapsedTime * 1.4) * 0.025
    rootModel.scale.setScalar(baseScale * pulse)
    dirty = true
  }

  return dirty
}

function build() {
  const g = new T.Group()
  const { mesh, wire, oval, box, ring, rod, tube } = sculpture(g)
  layers = []

  switch (props.specimen) {
    case 'receipt': {
      const paper = new T.Shape()
      paper.moveTo(-0.7, 1.4)
      paper.lineTo(0.7, 1.4)
      for (let i = 0; i <= 20; i++) paper.lineTo(0.7 - i * 0.07, -1.32 - (i % 2) * 0.08)
      paper.closePath()
      const sheet = new T.ExtrudeGeometry(paper, { depth: 0.032, bevelEnabled: false, curveSegments: 16 })
      mesh(sheet, [0, 0, 0], 0xf2f2f2, 0.36, 0.06)
      box([-0.14, 0.98, 0.048], [0.84, 0.14, 0.024], 0x111111)
      for (let i = 0; i < 10; i++) {
        box([0, 0.64 - i * 0.125, 0.046], [i % 3 === 0 ? 0.78 : 1.06, 0.024, 0.012], 0x141414)
      }
      for (let i = 0; i < 27; i++) {
        box([-0.54 + i * 0.04, -0.98, 0.046], [i % 3 === 0 ? 0.032 : 0.014, 0.27, 0.012], 0x111111)
      }
      wire(new T.BoxGeometry(1.52, 2.95, 0.22), [0, 0.02, 0], 0xffffff, 0.14)
      break
    }

    case 'ab-prism': {
      for (const s of [-1, 1]) {
        const p = mesh(new T.CylinderGeometry(0.74, 0.74, 1.85, 3), [s * 0.62, 0, 0], s < 0 ? 0x3b3b3b : 0xffffff)
        p.rotation.z = s * 0.22
        p.rotation.y = s * 0.62
        wire(new T.CylinderGeometry(0.84, 0.84, 1.92, 3), [s * 0.62, 0, 0], 0xffffff, 0.22).rotation.copy(p.rotation)
      }
      rod([-0.75, 0, 0], [0.75, 0, 0], 0.032, 0xffffff)
      break
    }

    case 'lineages': {
      oval([0, -1.04, 0], [0.22, 0.08, 0.22], 0xffffff)
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.44
        const y = 0.56 + (i % 3) * 0.34
        const z = ((i % 2) - 0.5) * 0.34
        tube([[0, -1.02, 0], [x * 0.26, -0.36, -z * 0.3], [x, 0.16, z], [x, y, z]], 0.042, i % 2 ? 0xffffff : 0xb8b8b8)
        oval([x, y, z], [0.125, 0.125, 0.125], 0xffffff)
        ring([x, y, z], 0.17, 0.012, 0x888888, 36).rotation.x = Math.PI / 2
      }
      break
    }

    case 'colani-morph':
    case 'bio-gradient': {
      for (let i = 0; i < 5; i++) {
        const layer = new T.Group()
        const a = sculpture(layer)
        if (i === 0) {
          // Stage 0: Orthogonal rectilinear SLR chassis + lens + measurement wire cage
          a.box([0, 0, 0], [1.66, 0.98, 0.72], 0xd8d8d8)
          a.box([-0.08, 0.56, 0], [0.66, 0.24, 0.54], 0x262626)
          a.box([0.52, 0.54, 0.08], [0.22, 0.1, 0.22], 0xffffff)
          const barrel = a.mesh(new T.CylinderGeometry(0.32, 0.34, 0.48, 36), [-0.08, -0.02, 0.48], 0x383838)
          barrel.rotation.x = Math.PI / 2
          a.ring([-0.08, -0.02, 0.72], 0.28, 0.024, 0xffffff, 48)
          a.wire(new T.BoxGeometry(1.92, 1.38, 1.18), [0, 0.05, 0.12], 0xffffff, 0.2)
        } else if (i === 1) {
          // Stage 1: Colani biodynamic Passenger Aircraft / aerodynamic teardrop shell
          const profile = [
            [0, -1.32], [0.18, -1.16], [0.46, -0.68], [0.58, -0.14],
            [0.48, 0.42], [0.26, 0.94], [0.06, 1.24], [0, 1.32],
          ]
          const body = a.mesh(new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), 72), [0, 0, 0], 0xe8e8e8, 0.28, 0.22)
          body.rotation.z = Math.PI / 2
          a.oval([0.36, 0.36, 0], [0.42, 0.16, 0.32], 0x161616) // Cockpit visor
          // Blended swept aerodynamic wings
          for (const s of [-1, 1]) {
            const wing = a.oval([-0.14, -0.02, s * 0.76], [0.48, 0.05, 0.68], 0xffffff)
            wing.rotation.y = s * 0.36
            a.tube([[0.38, -0.04, s * 0.32], [-0.05, -0.02, s * 1.18], [-0.62, -0.03, s * 1.32]], 0.032, 0xc8c8c8)
          }
          const fin = a.oval([-1.0, 0.26, 0], [0.28, 0.32, 0.04], 0xffffff)
          fin.rotation.z = 0.34
          a.wire(new T.TorusGeometry(1.24, 0.015, 8, 96), [0, 0, 0], 0xffffff, 0.22).rotation.x = Math.PI / 2
        } else if (i === 2) {
          // Stage 2: Microbial Home bio-digester vessels & closed vascular loops
          for (const s of [-1, 1]) {
            const vessel = a.mesh(new T.LatheGeometry([[0, -0.58], [0.34, -0.46], [0.42, -0.08], [0.32, 0.34], [0.16, 0.54], [0, 0.58]].map(([r, h]) => new T.Vector2(r, h)), 48), [s * 0.52, -0.05, 0], s < 0 ? 0xffffff : 0x545454)
            vessel.scale.z = 0.92
            a.ring([s * 0.52, 0.52, 0], 0.14, 0.025, 0xffffff, 48).rotation.x = Math.PI / 2
          }
          a.tube([[-0.52, 0.42, 0], [0, 0.72, 0.32], [0.52, 0.42, 0]], 0.042, 0xffffff)
          a.tube([[0.52, -0.32, 0], [0, -0.58, -0.34], [-0.52, -0.32, 0]], 0.042, 0xbdbdbd)
          a.ring([0, 0.02, 0], 1.02, 0.02, 0xffffff, 80).rotation.x = 1.1
        } else if (i === 3) {
          // Stage 3: Growth Assembly botanical/mycelial industrial hybrid
          a.tube([[0, -1.05, 0], [0.06, -0.35, 0.05], [-0.04, 0.35, -0.04], [0, 0.98, 0]], 0.058, 0xffffff)
          for (let j = 0; j < 5; j++) {
            const ang = (j * tau) / 5
            const h = -0.3 + j * 0.26
            const tx = Math.cos(ang) * 0.74
            const tz = Math.sin(ang) * 0.74
            a.tube([[0, h, 0], [tx * 0.55, h + 0.18, tz * 0.55], [tx, h + 0.36, tz]], 0.03, 0xd4d4d4)
            const pod = a.oval([tx, h + 0.38, tz], [0.14, 0.22, 0.14], j % 2 ? 0xffffff : 0x626262)
            pod.rotation.z = -Math.cos(ang) * 0.5
            a.tube([[tx * 0.4, h, tz * 0.4], [tx * 0.65, h - 0.36, tz * 0.65]], 0.014, 0x888888)
          }
        } else {
          // Stage 4: Organoid Intelligence neural cluster & HD-MEA radial hyphae
          for (let j = 0; j < 22; j++) {
            const y = 1 - (j / 21) * 2
            const r = Math.sqrt(1 - y * y) * 0.52
            const phi = j * 2.39996
            const p: Point = [Math.cos(phi) * r, y * 0.52, Math.sin(phi) * r]
            a.oval(p, [0.17, 0.15, 0.17], j % 3 === 0 ? 0xffffff : 0x686868)
            a.rod([0, 0, 0], p, 0.012, 0xb8b8b8)
          }
          for (let k = 0; k < 3; k++) {
            const halo = a.ring([0, 0, 0], 1.04 + k * 0.06, 0.018, k === 1 ? 0xffffff : 0x777777, 90)
            halo.rotation.set(k * 0.72, k * 1.05, 0.3)
          }
        }
        if (props.specimen === 'bio-gradient') {
          a.wire(new T.IcosahedronGeometry(1.18, 1), [0, 0, 0], 0xffffff, 0.09)
        }
        layers.push(layer)
        g.add(layer)
      }
      phase = target()
      break
    }

    case 'umk-biocar': {
      // Deliberately bulbous, slow, vat-grown Bioliberal membrane vehicle
      oval([0, 0.06, 0], [1.42, 0.46, 0.68], 0xdadada)
      oval([-0.14, 0.34, 0], [0.84, 0.38, 0.52], 0x242424)
      for (let i = -3; i <= 3; i++) {
        const arc = ring([i * 0.32, 0.1, 0], 0.54 - Math.abs(i) * 0.05, 0.022, 0xffffff, 48)
        arc.rotation.y = Math.PI / 2
      }
      for (const s of [-1, 1]) {
        tube([[-1.22, 0.08, s * 0.36], [-0.62, 0.38, s * 0.54], [0.38, 0.36, s * 0.52], [1.24, 0.1, s * 0.28]], 0.052, 0xffffff)
      }
      for (const x of [-0.78, 0.78]) {
        for (const z of [-0.52, 0.52]) {
          const wheel = mesh(new T.CylinderGeometry(0.32, 0.32, 0.24, 32), [x, -0.22, z], 0x323232)
          wheel.rotation.x = Math.PI / 2
          ring([x, -0.22, z * 1.24], 0.19, 0.028, 0xffffff)
        }
      }
      break
    }

    case 'umk-digicar': {
      box([0, 0, 0], [2.48, 0.42, 1.02], 0x808080)
      const cabin = mesh(new T.CylinderGeometry(0.62, 0.94, 0.54, 4), [-0.14, 0.4, 0], 0x1a1a1a)
      cabin.rotation.y = Math.PI / 4
      cabin.scale.z = 0.78
      box([1.26, 0.02, 0], [0.05, 0.1, 0.92], 0xffffff)
      box([-0.2, 0.7, 0], [0.46, 0.05, 0.44], 0xffffff)
      for (const x of [-0.8, 0.8]) {
        for (const z of [-0.48, 0.48]) {
          const wheel = mesh(new T.CylinderGeometry(0.31, 0.31, 0.22, 32), [x, -0.18, z], 0x2c2c2c)
          wheel.rotation.x = Math.PI / 2
          ring([x, -0.18, z * 1.24], 0.18, 0.026, 0xffffff)
        }
      }
      break
    }

    case 'umk-bike': {
      for (const x of [-1.14, 1.14]) {
        ring([x, -0.24, 0], 0.54, 0.058, 0xffffff, 64)
        for (let i = 0; i < 10; i++) {
          rod([x, -0.24, 0], [x + 0.52 * Math.cos((i * tau) / 10), -0.24 + 0.52 * Math.sin((i * tau) / 10), 0], 0.01, 0x999999)
        }
      }
      for (const x of [-0.72, 0.12]) {
        rod([x, 0.56, 0], [x + 0.34, -0.22, 0], 0.048, 0xd8d8d8)
        rod([x + 0.34, -0.22, 0], [x + 0.82, 0.55, 0], 0.048, 0xd8d8d8)
        oval([x, 0.61, 0], [0.2, 0.06, 0.12], 0x333333)
      }
      rod([-1.14, -0.24, 0], [-0.72, 0.56, 0], 0.048, 0xffffff)
      rod([0.92, 0.74, 0], [1.14, -0.24, 0], 0.054, 0xffffff)
      rod([0.9, 0.74, -0.24], [0.9, 0.74, 0.24], 0.04, 0xffffff)
      break
    }

    case 'umk-train': {
      for (const z of [-0.22, 0.22]) box([0, -0.39, z], [4.45, 0.09, 0.08], 0x808080)
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 1.02
        oval([x, 0, 0], [0.57, 0.34, 0.34], i === 0 ? 0xffffff : 0xd4d4d4)
        box([x, 0.09, 0.3], [0.76, 0.12, 0.05], 0x161616)
        box([x, -0.29, 0], [0.8, 0.13, 0.43], 0x454545)
      }
      break
    }

    case 'futures-cone': {
      oval([-1.36, 0, 0], [0.11, 0.11, 0.11], 0xffffff)
      for (let j = 1; j <= 4; j++) {
        const r = j * 0.26
        const x = -0.8 + j * 0.48
        ring([x, 0, 0], r, j === 4 ? 0.02 : 0.012, j === 1 ? 0xffffff : 0x8a8a8a, 72).rotation.y = Math.PI / 2
      }
      for (let i = 0; i < 10; i++) {
        rod([-1.36, 0, 0], [1.12, 1.04 * Math.cos((i * tau) / 10), 1.04 * Math.sin((i * tau) / 10)], 0.009, 0x6b6b6b)
      }
      const pref = ring([0.74, 0.38, 0.22], 0.4, 0.058, 0xffffff, 72)
      pref.rotation.set(0.35, 1.04, 0)
      tube([[0.74, 0.38, 0.22], [-0.15, -0.45, 0.42], [-1.3, 0, 0]], 0.022, 0xd0d0d0)
      break
    }

    case 'standpoints': {
      oval([0, 0.32, 0], [0.16, 0.16, 0.16], 0xffffff)
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3
        const x = Math.sin(a) * 0.86
        const z = Math.cos(a) * 0.86
        const h = 0.44 + i * 0.36
        rod([x, -0.78, z], [x, h, z], 0.13, i === 2 ? 0xffffff : 0x6c6c6c, 0.21)
        const lens = ring([x, h + 0.24, z], 0.24, 0.072, 0xffffff)
        lens.rotation.y = a
        rod([x, h + 0.24, z], [0, 0.32, 0], 0.008, 0x777777)
      }
      break
    }

    case 'hydro-pod': {
      mesh(new T.CylinderGeometry(0.64, 0.4, 0.57, 48), [0, -0.65, 0], 0x3b3b3b)
      for (let i = 0; i < 5; i++) ring([0, -0.35 + i * 0.28, 0], 0.58, 0.034, 0xffffff, 72).rotation.x = Math.PI / 2
      for (let i = 0; i < 4; i++) {
        const a = (i * tau) / 4
        rod([0.56 * Math.cos(a), -0.42, 0.56 * Math.sin(a)], [0.56 * Math.cos(a), 0.84, 0.56 * Math.sin(a)], 0.022, 0xb0b0b0)
      }
      rod([0, -0.43, 0], [0, 0.78, 0], 0.04, 0xffffff)
      for (let i = 0; i < 8; i++) {
        const ang = i * 1.15
        const lx = Math.cos(ang) * 0.24
        const lz = Math.sin(ang) * 0.24
        const leaf = oval([lx, -0.26 + i * 0.145, lz], [0.25, 0.085, 0.12], i % 2 ? 0xffffff : 0x999999)
        leaf.rotation.set(0.25, -ang, 0.46)
      }
      break
    }

    case 'contested-split': {
      for (const s of [-1, 1]) {
        const h = mesh(new T.SphereGeometry(0.92, 48, 28, 0, Math.PI), [s * 0.26, s * 0.14, 0], s < 0 ? 0xffffff : 0x454545)
        h.rotation.y = (s * Math.PI) / 2
        const face = mesh(new T.CircleGeometry(0.92, 48), [s * 0.26, s * 0.14, 0], 0x1c1c1c)
        face.rotation.y = Math.PI / 2
      }
      rod([0, -1.0, -0.9], [0, 1.0, 0.9], 0.016, 0xffffff)
      break
    }

    case 'relational-weave': {
      for (let j = -4; j <= 4; j++) {
        for (const flip of [false, true]) {
          const points: Point[] = []
          for (let i = -6; i <= 6; i++) {
            points.push(
              flip
                ? [j * 0.22, i * 0.22, Math.cos((i + j) * Math.PI) * 0.09]
                : [i * 0.22, j * 0.22, -Math.cos((i + j) * Math.PI) * 0.09]
            )
          }
          tube(points, 0.044, flip ? 0x6f6f6f : 0xffffff)
        }
      }
      break
    }

    case 'time-rings': {
      for (let i = 0; i < 5; i++) {
        const r = ring([0, 0, 0], 1.18 - i * 0.17, 0.032, i % 2 ? 0x777777 : 0xffffff, 80)
        r.rotation.set(i * 0.42, i * 0.66, i * 0.14)
      }
      rod([0, -1.36, 0], [0, 1.36, 0], 0.032, 0xffffff)
      oval([0, 0, 0], [0.2, 0.2, 0.2], 0x1e1e1e)
      break
    }

    case 'maintenance-loop': {
      tube(
        Array.from({ length: 56 }, (_, i): Point => {
          const a = (i * tau) / 56
          return [1.16 * Math.sin(a), 0.56 * Math.sin(2 * a), 0.28 * Math.cos(a)]
        }),
        0.125,
        0xe5e5e5,
        true
      )
      for (const x of [-0.82, 0.82]) ring([x, 0, 0], 0.23, 0.03, 0xffffff).rotation.y = 0.9
      break
    }

    case 'tension-cube': {
      for (const x of [-1, 1]) {
        for (const y of [-1, 1]) {
          rod([x, y, -1], [x, y, 1], 0.034, 0xd8d8d8)
          rod([x, -1, y], [x, 1, y], 0.034, 0xd8d8d8)
          rod([-1, x, y], [1, x, y], 0.034, 0xd8d8d8)
          for (const z of [-1, 1]) rod([x, y, z], [0, 0, 0], 0.014, 0x888888)
        }
      }
      mesh(new T.OctahedronGeometry(0.46), [0, 0, 0], 0xffffff)
      break
    }

    case 'archive-grid': {
      for (let i = 0; i < 12; i++) {
        const x = (i % 4 - 1.5) * 0.55
        const z = (Math.floor(i / 4) - 1) * 0.65
        const h = 0.77 + (i % 5) * 0.19
        box([x, h / 2, z], [0.34, h, 0.28], i % 3 ? 0x626262 : 0xffffff)
        box([x, h - 0.14, z + 0.145], [0.21, 0.027, 0.015], 0x111111)
      }
      break
    }
  }

  return g
}

const stage = useStage(
  host,
  build,
  () => mode.value,
  () => stopped.value,
  () => false,
  animate,
  true
)
const { failed, setAngle, resetCamera, capturePng } = stage
watch(() => props.specimen, stage.rebuild)
onMounted(() => animate(0, true, 0))
defineExpose({ setAngle, resetCamera, capturePng })
</script>

<template>
  <div class="specimen-shell">
    <div
      ref="host"
      class="specimen-port"
      :class="{ compact }"
      role="img"
      :aria-label="label || specimen"
      @pointerdown="stage.down"
      @pointermove="stage.move"
      @lostpointercapture="stage.up"
      @pointerup="stage.up"
      @pointercancel="stage.up"
    >
      <span v-if="failed">3B görünüm tarayıcı desteğine ihtiyaç duyar.</span>
    </div>
    <div v-if="showControls && !failed" class="specimen-controls">
      <button v-for="[key, title] in modes" :key="key" type="button" :aria-pressed="mode === key" @click="mode = key">
        {{ title }}
      </button>
      <button type="button" :aria-pressed="stopped" @click="stopped = !stopped">
        {{ stopped ? 'Döndür' : 'Duraklat' }}
      </button>
    </div>
  </div>
</template>
