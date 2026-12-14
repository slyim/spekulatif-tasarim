<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'

const host = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer | null = null
let raf = 0
let onResize: (() => void) | null = null

onMounted(() => {
  const el = host.value
  if (!el) return
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' })
  } catch {
    return
  }

  const width = Math.max(240, el.clientWidth)
  const height = Math.max(240, el.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height)
  el.innerHTML = ''
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40)
  camera.position.set(0, 0.2, 8.6)
  camera.lookAt(0, 0, 0)

  scene.add(new THREE.AmbientLight(0xd8eafc, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 1.5)
  key.position.set(4, 6, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x80efbe, 1.1)
  rim.position.set(-5, -2, -4)
  scene.add(rim)

  const helix = new THREE.Group()
  helix.rotation.z = -0.22
  scene.add(helix)

  const strandA = new THREE.MeshPhysicalMaterial({ color: 0x81e1fa, roughness: 0.22, metalness: 0.25, clearcoat: 0.8 })
  const strandB = new THREE.MeshPhysicalMaterial({ color: 0x80efbe, roughness: 0.22, metalness: 0.25, clearcoat: 0.8 })
  const rungMat = new THREE.MeshStandardMaterial({ color: 0xdbe8f5, roughness: 0.4, metalness: 0.55, transparent: true, opacity: 0.65 })
  const amberNode = new THREE.MeshStandardMaterial({ color: 0xffc177, roughness: 0.25, metalness: 0.35 })

  const ptsA: THREE.Vector3[] = []
  const ptsB: THREE.Vector3[] = []
  const steps = 64
  const heightSpan = 5.4
  const radius = 1.05
  const turns = 2.35

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = t * Math.PI * 2 * turns
    const y = (t - 0.5) * heightSpan
    ptsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius))
    ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius))
  }

  const curveA = new THREE.CatmullRomCurve3(ptsA)
  const curveB = new THREE.CatmullRomCurve3(ptsB)
  helix.add(new THREE.Mesh(new THREE.TubeGeometry(curveA, 96, 0.055, 12, false), strandA))
  helix.add(new THREE.Mesh(new THREE.TubeGeometry(curveB, 96, 0.055, 12, false), strandB))

  const sphereGeo = new THREE.SphereGeometry(0.105, 16, 14)
  const rungGeo = new THREE.CylinderGeometry(0.024, 0.024, 1, 8)
  const up = new THREE.Vector3(0, 1, 0)

  for (let i = 3; i < steps - 2; i += 4) {
    const a = ptsA[i]
    const b = ptsB[i]
    const nodeA = new THREE.Mesh(sphereGeo, i % 12 === 3 ? amberNode : strandA)
    nodeA.position.copy(a)
    helix.add(nodeA)

    const nodeB = new THREE.Mesh(sphereGeo, strandB)
    nodeB.position.copy(b)
    helix.add(nodeB)

    const dir = b.clone().sub(a)
    const rung = new THREE.Mesh(rungGeo, rungMat)
    rung.position.copy(a).lerp(b, 0.5)
    rung.scale.set(1, dir.length(), 1)
    rung.quaternion.setFromUnitVectors(up, dir.normalize())
    helix.add(rung)
  }

  onResize = () => {
    if (!renderer || !host.value) return
    const w = Math.max(200, host.value.clientWidth)
    const h = Math.max(200, host.value.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let prev = performance.now()
  let elapsed = 0

  const renderOnce = (dt: number) => {
    if (!reduced) {
      elapsed += dt
      helix.rotation.y = elapsed * 0.42
      helix.position.y = Math.sin(elapsed * 0.9) * 0.14
    }
    renderer?.render(scene, camera)
  }

  renderOnce(0)
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    renderOnce(dt)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (onResize) window.removeEventListener('resize', onResize)
  renderer?.dispose()
  renderer = null
})
</script>

<template>
  <div ref="host" class="helix-stage" role="img" aria-label="Spekülatif tasarım ve biyo-tasarım kesişimini simgeleyen dönen 3B çift sarmal" />
</template>

<style scoped>
.helix-stage {
  width: 100%;
  height: min(68vh, 520px);
  pointer-events: none;
}
@media (max-width: 800px) {
  .helix-stage { height: min(32vh, 240px); }
}
</style>
