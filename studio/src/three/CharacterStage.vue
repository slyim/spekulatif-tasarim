<script setup lang="ts">
import * as T from 'three'
import { ref, watch } from 'vue'
import { useStage, sculpture, type MaterialMode } from './SlideSpecimenCanvas.vue'
import { SKIN_TONES, type AvatarConfig } from './avatarTypes'
const props = withDefaults(defineProps<{config: AvatarConfig; materialMode?: MaterialMode; paused?: boolean; miniature?: boolean; label?: string}>(),{materialMode:'solid'})
const host=ref<HTMLDivElement|null>(null)
function build() {
  const cfg=props.config
  const group=new T.Group(), figure=new T.Group()
  group.add(figure)
  const base=sculpture(group), {mesh,oval,box,rod,ring,tube}=sculpture(figure)
  const dark=0x111111, graphite=0x4a4a4a, pearl=0xd4d4d4
  const skin=SKIN_TONES.find(s=>s.id===cfg.skinId) ?? SKIN_TONES[0]
  function finish(part:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>) {
    part.material.color.set(skin.hex)
    part.material.roughness=skin.id==='chrome'?.25:skin.id==='obsidian'?.81:.68
    part.material.metalness=skin.id==='chrome'?.82:.02
    return part
  }
  const width=T.MathUtils.clamp(cfg.shoulderScale,.8,1.25)
  const shoulder=(cfg.silhouette==='masculine'?.45:cfg.silhouette==='feminine'?.345:.39)*width
  const waist=cfg.silhouette==='feminine'?.207:.255
  const hip=cfg.silhouette==='feminine'?.342:.29
  figure.scale.y=T.MathUtils.clamp(cfg.heightScale,.88,1.14)
  const lathe=(profile:number[][],depth:number,color:number) => {
    const shape=mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48),[0,0,0],color)
    shape.scale.z=depth
    return shape
  }
  lathe([[.17,1.42],[hip,1.53],[hip,1.62],[waist,1.82],[shoulder*.87,2.06],[shoulder,2.17],[shoulder*.86,2.25],[.13,2.32]],.69,graphite)
  lathe([[waist,1.72],[waist+.024,1.76],[waist+.01,1.81]],.76,dark)
  finish(rod([0,2.26,0],[0,2.48,0],.107))
  ring([0,2.31,0],.125,.022,pearl).rotation.x=Math.PI/2
  const head=lathe([[.058,2.38],[.127,2.42],[.17,2.52],[.192,2.66],[.185,2.76],[.137,2.85],[0,2.89]],.9,pearl)
  finish(head)
  finish(oval([0,2.585,.153],[.041,.068,.049]))
  for(const s of [-1,1]) {
    finish(oval([s*.183,2.615,-.005],[.034,.066,.037]))
    oval([s*.074,2.655,.153],[.043,.009,.013],dark)
    const elbow=shoulder+.074, hand=shoulder+.11
    oval([s*shoulder,2.145,0],[.123,.142,.128],graphite)
    finish(rod([s*shoulder,2.12,0],[s*elbow,1.77,.024],.099,pearl,.071))
    finish(rod([s*elbow,1.76,.024],[s*hand,1.45,.056],.081,pearl,.049))
    finish(oval([s*hand,1.374,.065],[.064,.112,.054]))
    finish(oval([s*(hand-.047),1.389,.094],[.029,.061,.029]))
    const thigh=hip*.58
    rod([s*thigh,1.53,0],[s*.193,.86,.026],.147,graphite,.1)
    rod([s*.193,.86,.026],[s*.218,.22,-.008],.102,graphite,.067)
    oval([s*.218,.145,.066],[.102,.131,.175],dark)
    rod([s*.215,.2,0],[s*.211,.37,0],.085,dark,.095)
    if(cfg.silhouette==='modular') for(const [x,y,z,r] of [[elbow,1.77,.024,.086],[.193,.86,.026,.111],[shoulder,2.15,0,.135]]) {
      oval([s*x,y,z],[r,r,r],dark)
      ring([s*x,y,z],r,.016,pearl).rotation.x=1.19
    }
  }
  const hair=cfg.hair
  const cap=mesh(new T.SphereGeometry(1,40,20,0,Math.PI*2,0,1.38),[0,2.68,-.016],hair==='biodynamic-helm'?pearl:dark)
  cap.scale.set(.205,.226,.191)
  if(hair==='long' || hair==='headscarf') {
    oval([0,2.52,-.116],[.208,.355,.116],dark)
    for(const s of [-1,1]) oval([s*.157,2.56,-.012],[.063,.245,.115],dark)
    if(hair==='headscarf') lathe([[.31,2.205],[.282,2.27],[.18,2.43],[.14,2.49]],.83,graphite)
  }
  if(hair==='afro') {
    oval([0,2.78,-.043],[.282,.251,.225],dark)
    for(let i=0;i<32;i++){
      const y=i/31, radial=Math.sqrt(1-y*y), a=i*2.4
      oval([.239*radial*Math.cos(a),2.73+y*.233,.193*radial*Math.sin(a)-.03],[.067,.067,.065],dark)
    }
  }
  if(hair==='braids') for(let i=0;i<9;i++) {
    const a=i*Math.PI/8
    for(let j=0;j<8;j++) oval([.188*Math.cos(a)+.014*Math.sin(j*2+i),2.69-j*.05,-.166*Math.sin(a)-.017],[.036,.044,.036],graphite)
  }
  if(hair==='biodynamic-helm') {
    oval([0,2.74,-.104],[.22,.175,.29],pearl)
    oval([0,2.69,.112],[.202,.054,.109],dark)
  }
  switch(cfg.relic) {
    case 'digicar-visor':
      oval([0,2.65,.135],[.211,.049,.099],graphite)
      box([0,2.656,.226],[.219,.012,.009],0xffffff)
      break
    case 'biocar-loop':
      ring([0,2.17,-.22],.389,.053,pearl).scale.set(.87,1.37,1)
      tube([[0,1.66,-.14],[-.24,1.9,-.21],[0,2.2,-.24],[.18,2.44,-.22]],.039,graphite)
      break
    case 'kinetic-exo':
      for(const s of [-1,1]) tube([[s*.16,1.67,-.16],[s*.49,1.95,-.24],[s*.64,2.45,-.32],[s*.37,2.24,-.17],[s*.16,1.67,-.16]],.047,pearl)
      break
    case 'thorium-collar':
      for(let i=0;i<4;i++) ring([0,2.29+i*.033,0],.23-i*.017,.02,pearl).rotation.x=Math.PI/2
      break
    case 'colani-shell':
      oval([shoulder,2.16,0],[.236,.191,.185],pearl).rotation.z=-.56
      break
    case 'care-kit':
      tube([[-shoulder,2.21,-.02],[-.24,2.12,.17],[.08,1.88,.22],[hip,1.6,.13]],.028,pearl)
      box([hip,1.56,.075],[.24,.27,.22],dark)
      rod([hip+.07,1.56,.21],[hip+.07,1.8,.21],.018,pearl)
      break
  }
  base.mesh(new T.CircleGeometry(.77,80),[0,.006,0],graphite).rotation.x=-Math.PI/2
  base.ring([0,.012,0],.756,.009,pearl).rotation.x=Math.PI/2
  return group
}
const stage=useStage(host,build,()=>props.materialMode,()=>props.paused,()=>props.miniature)
const {failed,setAngle,resetCamera,capturePng}=stage
watch(()=>props.config,stage.rebuild,{deep:true})
defineExpose({setAngle,resetCamera,capturePng})
</script>
<template>
  <div class="specimen-shell">
    <div ref="host" class="specimen-port" :class="{compact:miniature,miniature}" role="img" :aria-label="label || 'Karakter görünümü'"
      @pointerdown="stage.down" @pointermove="stage.move" @lostpointercapture="stage.up" @pointerup="stage.up" @pointercancel="stage.up">
      <span v-if="failed">3B görünüm tarayıcı desteğine ihtiyaç duyar.</span>
    </div>
  </div>
</template>
