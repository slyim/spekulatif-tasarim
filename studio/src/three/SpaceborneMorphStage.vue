<script setup lang="ts">
import * as T from 'three'
import { ref, watch } from 'vue'
import { useStage, sculpture, type MaterialMode } from './SlideSpecimenCanvas.vue'
import { computeMorphTelemetry, type MorphTelemetry } from '../data/spaceborneData'

const props = withDefaults(
  defineProps<{
    lineageId: string
    gravityG: number
    materialMode?: MaterialMode
    showEarthGhost?: boolean
    paused?: boolean
    label?: string
  }>(),
  {
    materialMode: 'solid',
    showEarthGhost: false,
    paused: false,
  }
)

const host = ref<HTMLDivElement | null>(null)
let vestibularGyro: T.Group | null = null

const EARTH_TELEMETRY: MorphTelemetry = {
  heightCm: 172,
  heightM: 1.72,
  spineDeltaCm: 0,
  corticalPct: 100,
  corticalScale: 1.0,
  ribScale: 1.0,
  envelopeBulk: 1.0,
  cranialElongation: 1.0,
  ocularScale: 1.0,
  vestibularScale: 1.0,
  accentHex: 0x4a79bb,
}

function addTranslucentEnvelope(parent: T.Group, m: MorphTelemetry, heightM: number, isGhost: boolean) {
  const sY = heightM / 1.72
  const w = m.envelopeBulk
  const rib = m.ribScale
  const profile: Array<[number, number]> = [
    [0.01, 0.84 * sY],
    [0.148 * w, 0.89 * sY],
    [0.152 * w, 0.96 * sY],
    [0.122 * w, 1.08 * sY],
    [0.168 * rib, 1.28 * sY],
    [0.188 * rib, 1.38 * sY],
    [0.142 * rib, 1.44 * sY],
    [0.056 * w, 1.48 * sY],
    [0.01, 1.5 * sY],
  ]
  const torsoGeo = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    isGhost ? 20 : 32
  )

  if (isGhost) {
    const ghostMat = new T.MeshBasicMaterial({
      color: 0x4a79bb,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })
    const torso = new T.Mesh(torsoGeo, ghostMat)
    torso.scale.z = 0.62
    torso.userData.keepWire = true
    parent.add(torso)

    const head = new T.Mesh(new T.SphereGeometry(0.105, 16, 12), ghostMat.clone())
    head.position.set(0, 1.61 * sY, 0.01)
    head.scale.set(0.86, 1.04, 0.95)
    head.userData.keepWire = true
    parent.add(head)

    // Ghost limb wire silhouettes for direct 1G stature and proportion reference
    for (const side of [-1, 1]) {
      const shoulderX = side * 0.205
      const armGeo = new T.CylinderGeometry(0.032, 0.044, 0.56 * sY, 10)
      const arm = new T.Mesh(armGeo, ghostMat.clone())
      arm.position.set(shoulderX + side * 0.03, 1.12 * sY, 0.01)
      arm.rotation.z = side * 0.08
      arm.userData.keepWire = true
      parent.add(arm)

      const legGeo = new T.CylinderGeometry(0.042, 0.062, 0.85 * sY, 10)
      const leg = new T.Mesh(legGeo, ghostMat.clone())
      leg.position.set(side * 0.095, 0.43 * sY, 0)
      leg.userData.keepWire = true
      parent.add(leg)
    }
    return
  }

  // Translucent outer somatic envelope around the live articulated skeleton
  const envMat = new T.MeshStandardMaterial({
    color: 0x7bb3ff,
    roughness: 0.32,
    metalness: 0.08,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const torso = new T.Mesh(torsoGeo, envMat)
  torso.scale.z = 0.64
  torso.userData.keepWire = true
  parent.add(torso)

  const wireMat = new T.MeshBasicMaterial({
    color: 0x4a79bb,
    wireframe: true,
    transparent: true,
    opacity: 0.09,
  })
  const cage = new T.Mesh(torsoGeo.clone(), wireMat)
  cage.scale.z = 0.65
  cage.userData.keepWire = true
  parent.add(cage)
}

function buildArticulatedSkeleton(parent: T.Group, m: MorphTelemetry, gravityG: number) {
  const { oval, ring, rod, tube } = sculpture(parent)
  const bone = 0xdce8f6
  const boneSoft = 0xb8cde4
  const joint = 0x7c93b0
  const eyeSocket = 0x101420

  const sY = m.heightM / 1.72
  const cort = m.corticalScale
  const rib = m.ribScale
  const slim = m.envelopeBulk
  const gNorm = T.MathUtils.clamp(gravityG, 0, 1)

  // Key anatomical vertical landmarks (feet grounded at y = 0)
  const ankleY = 0.06
  const kneeY = 0.47 * sY
  const hipY = 0.89 * sY
  const waistY = 1.04 * sY
  const chestTopY = 1.42 * sY
  const neckTopY = 1.51 * sY
  const skullY = 1.615 * sY

  const hipX = 0.105 * (0.55 + slim * 0.45)
  const shoulderX = 0.212 * rib
  const elbowX = shoulderX + 0.042
  const wristX = shoulderX + 0.065

  // 1. Cranium, mandible, bilateral ocular sockets, and vestibular inner-ear gyroscope
  const headH = 0.105 * m.cranialElongation
  const headW = 0.088 * (2 - m.cranialElongation * 0.96)
  oval([0, skullY, 0.008], [headW, headH, 0.098 * m.cranialElongation], bone)
  oval([0, skullY - 0.068 * m.cranialElongation, 0.042], [headW * 0.62, 0.044, 0.062], boneSoft)

  const eyeR = 0.022 * m.ocularScale
  for (const s of [-1, 1]) {
    const ex = s * 0.036
    const ey = skullY - 0.008
    const ez = 0.084
    oval([ex, ey, ez], [eyeR, eyeR * 0.88, 0.015], eyeSocket)
    const rim = ring([ex, ey, ez + 0.006], eyeR * 1.06, 0.0042, m.accentHex, 28)
    rim.rotation.y = s * 0.24
  }

  // Vestibular inner-ear balance rings (animated gently in tick)
  const gyro = new T.Group()
  gyro.position.set(0, skullY - 0.012, 0)
  const gSculpt = sculpture(gyro)
  const vRadius = 0.128 * m.vestibularScale
  const outerRing = gSculpt.ring([0, 0, 0], vRadius, 0.0045, m.accentHex, 48)
  outerRing.rotation.x = Math.PI / 2 - 0.22
  outerRing.userData.keepWire = true
  const tiltRing = gSculpt.ring([0, 0, 0], vRadius * 0.88, 0.003, 0x7bb3ff, 44)
  tiltRing.rotation.set(0.65, 0.35, 0.18)
  tiltRing.userData.keepWire = true
  parent.add(gyro)
  vestibularGyro = gyro

  // 2. Cervical, thoracic, and lumbar spine (natural S-curve flattens smoothly in 0G)
  const vertebraeCount = 15
  const curveAmp = 0.012 + gNorm * 0.024
  const spinePoints: Array<[number, number, number]> = []
  for (let i = 0; i < vertebraeCount; i++) {
    const t = i / (vertebraeCount - 1)
    const y = hipY + 0.03 + t * (neckTopY - hipY - 0.02)
    const z = Math.sin(t * Math.PI * 2 - 0.35) * curveAmp - 0.026
    spinePoints.push([0, y, z])
    const r = (0.026 - t * 0.008) * (0.75 + cort * 0.25)
    oval([0, y, z], [r * 1.1, 0.014 * sY, r], i % 2 === 0 ? bone : joint)
  }
  tube(spinePoints, 0.013 * (0.8 + cort * 0.2), boneSoft)

  // 3. Sculpted Ribcage (7 costal arch rings + sternum)
  const ribCount = 7
  for (let i = 0; i < ribCount; i++) {
    const t = i / (ribCount - 1)
    const y = waistY + 0.09 * sY + t * (chestTopY - waistY - 0.12 * sY)
    const archScale = Math.sin(0.28 + t * 2.45)
    const rx = (0.115 + archScale * 0.052) * rib
    const rz = (0.072 + archScale * 0.036) * rib
    const ribTubeR = 0.0085 * (0.78 + cort * 0.22)
    const pts: Array<[number, number, number]> = []
    for (let k = 0; k <= 14; k++) {
      const a = -Math.PI * 0.86 + (k / 14) * Math.PI * 1.72
      pts.push([Math.sin(a) * rx, y - Math.cos(a) * 0.014, Math.cos(a) * rz - 0.01])
    }
    tube(pts, ribTubeR, i < 5 ? bone : boneSoft)
  }
  // Sternum plate
  rod([0, waistY + 0.16 * sY, 0.088 * rib], [0, chestTopY - 0.03 * sY, 0.072 * rib], 0.018 * rib, bone, 0.024 * rib)

  // 4. Clavicles & Shoulder Girdle
  for (const s of [-1, 1]) {
    tube(
      [
        [s * 0.02, chestTopY - 0.015 * sY, 0.068 * rib],
        [s * shoulderX * 0.55, chestTopY + 0.015 * sY, 0.045 * rib],
        [s * shoulderX, chestTopY - 0.01 * sY, 0.005],
      ],
      0.011 * (0.82 + cort * 0.18),
      bone
    )
    oval([s * shoulderX, chestTopY - 0.02 * sY, 0], [0.034, 0.034, 0.034], joint)
  }

  // 5. Iliac / Pelvic Cradle
  oval([0, hipY + 0.02 * sY, -0.024], [0.046 * slim, 0.052, 0.026], boneSoft)
  for (const s of [-1, 1]) {
    const wing = oval([s * hipX * 0.92, hipY + 0.045 * sY, -0.005], [0.056 * slim, 0.068, 0.044], bone)
    wing.rotation.z = -s * 0.42
    wing.rotation.y = s * 0.35
    oval([s * hipX, hipY - 0.01, 0.004], [0.032, 0.032, 0.032], joint)
  }
  rod([-hipX * 0.85, hipY - 0.02, 0.025], [hipX * 0.85, hipY - 0.02, 0.025], 0.013 * cort, boneSoft)

  // 6. Bilateral Upper & Lower Limbs (humerus, paired radius/ulna, femur, paired tibia/fibula)
  const humerusR = 0.02 * cort
  const forearmR = 0.012 * cort
  const femurR = 0.029 * cort
  const shinR = 0.019 * cort

  const elbowY = chestTopY - 0.33 * sY
  const wristY = elbowY - 0.28 * sY

  for (const s of [-1, 1]) {
    // Humerus
    rod([s * shoulderX, chestTopY - 0.02 * sY, 0], [s * elbowX, elbowY, 0.014], humerusR, bone, humerusR * 0.84)
    oval([s * elbowX, elbowY, 0.014], [0.024 * cort, 0.024, 0.024], joint)
    // Radius & Ulna pair
    rod([s * (elbowX - 0.008), elbowY, 0.014], [s * (wristX - 0.008), wristY, 0.034], forearmR, bone, forearmR * 0.8)
    rod([s * (elbowX + 0.009), elbowY, 0.004], [s * (wristX + 0.009), wristY, 0.022], forearmR * 0.85, boneSoft, forearmR * 0.72)
    // Hand paddle
    oval([s * (wristX + 0.004), wristY - 0.055 * sY, 0.034], [0.018, 0.058 * sY, 0.028], boneSoft)

    // Femur (cortical thickness strongly communicates gravity adaptation!)
    const kneeX = hipX * 0.92
    const ankleX = hipX * 0.96
    rod([s * hipX, hipY - 0.01, 0.004], [s * kneeX, kneeY, 0.016], femurR, bone, femurR * 0.82)
    oval([s * kneeX, kneeY, 0.024], [0.032 * cort, 0.03, 0.03], joint)
    // Tibia & Fibula pair
    rod([s * kneeX, kneeY, 0.014], [s * ankleX, ankleY, -0.004], shinR, bone, shinR * 0.78)
    rod(
      [s * (kneeX + 0.018), kneeY - 0.02, 0.004],
      [s * (ankleX + 0.014), ankleY + 0.01, -0.008],
      shinR * 0.48,
      boneSoft,
      shinR * 0.42
    )
    // Foot arch resting on y = 0
    oval([s * ankleX, 0.03, 0.044], [0.034, 0.028, 0.088], boneSoft)
  }

  addTranslucentEnvelope(parent, m, m.heightM, false)
}

function buildMetricGauge(parent: T.Group, activeHeightM: number, showEarthGhost: boolean) {
  const { rod, ring } = sculpture(parent)
  const frameColor = 0x2b2f3d
  const tickColor = 0x5f728f
  const accent = 0xffc857

  // Ground plinth ring at y = 0
  const baseRing = ring([0, 0.004, 0], showEarthGhost ? 0.92 : 0.78, 0.007, frameColor, 72)
  baseRing.rotation.x = Math.PI / 2
  baseRing.userData.keepWire = true

  // Fixed 2.02m vertical metric calibration rod keeps Box3 normalization steady across gravity changes
  const gx = showEarthGhost ? 0.74 : 0.62
  const ruler = rod([gx, 0, 0], [gx, 2.02, 0], 0.0045, tickColor)
  ruler.userData.keepWire = true

  for (const mark of [1.2, 1.6, 1.8, 2.0]) {
    const tick = rod([gx - 0.055, mark, 0], [gx + 0.025, mark, 0], 0.004, tickColor)
    tick.userData.keepWire = true
  }

  // Live crown caliper marker at specimen height
  const crownX = showEarthGhost ? 0.24 : 0
  const caliper = rod([crownX, activeHeightM, 0], [gx, activeHeightM, 0], 0.0042, accent)
  caliper.userData.keepWire = true

  if (showEarthGhost) {
    const earthMark = rod([-0.34, 1.72, 0], [0.24, 1.72, 0], 0.0038, 0x4a79bb)
    earthMark.userData.keepWire = true
  }
}

function build() {
  const root = new T.Group()
  vestibularGyro = null
  const telemetry = computeMorphTelemetry(props.lineageId, props.gravityG)

  const specimenGroup = new T.Group()
  specimenGroup.position.x = props.showEarthGhost ? 0.24 : 0
  buildArticulatedSkeleton(specimenGroup, telemetry, props.gravityG)
  root.add(specimenGroup)

  if (props.showEarthGhost) {
    const ghostGroup = new T.Group()
    ghostGroup.position.x = -0.34
    addTranslucentEnvelope(ghostGroup, EARTH_TELEMETRY, EARTH_TELEMETRY.heightM, true)
    root.add(ghostGroup)
  }

  buildMetricGauge(root, telemetry.heightM, props.showEarthGhost)
  return root
}

function tick(dt: number, reduced: boolean) {
  if (!vestibularGyro || reduced || dt <= 0) return false
  vestibularGyro.rotation.y += dt * 0.55
  return true
}

const stage = useStage(
  host,
  build,
  () => props.materialMode,
  () => props.paused,
  () => false,
  tick,
  false
)

const { failed, setAngle, resetCamera, capturePng } = stage

watch(
  [() => props.lineageId, () => props.gravityG, () => props.showEarthGhost],
  () => stage.rebuild()
)

defineExpose({ setAngle, resetCamera, capturePng })
</script>

<template>
  <div class="specimen-shell sb-morph-shell">
    <div
      ref="host"
      class="specimen-port sb-morph-port"
      role="img"
      :aria-label="label || 'Uzay İnsanı 3B beden ve iskelet morfometri sahnesi'"
      @pointerdown="stage.down"
      @pointermove="stage.move"
      @lostpointercapture="stage.up"
      @pointerup="stage.up"
      @pointercancel="stage.up"
    >
      <span v-if="failed" class="sb-webgl-fallback">
        3B morfometri görünümü için tarayıcı WebGL desteği gereklidir. Aşağıdaki antropometri tablosundan tüm ölçümleri inceleyebilirsiniz.
      </span>
    </div>
  </div>
</template>
