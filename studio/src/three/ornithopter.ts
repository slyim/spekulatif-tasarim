import * as THREE from 'three'

type Point = [number, number, number]

// A study model, with the nose along -X and the wing span along Z.
export function ornithopter() {
  const body = new THREE.Group()
  const metal = (color: number, roughness = .55, metalness = .62) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, flatShading: true })
  const hull = metal(0x807b69), plate = metal(0xada38b), edge = metal(0x595e57)
  const glass = metal(0x285666, .14, .55), dark = metal(0x34383a), brass = metal(0xb08a51)
  const blade = metal(0x7c8279, .38), stripe = metal(0xd4bb80)
  const box = new THREE.BoxGeometry()
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 10)
  const up = new THREE.Vector3(0, 1, 0)
  function part(parent: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: Point) {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(...p)
    parent.add(mesh)
    return mesh
  }
  function block(p: Point, size: Point, mat = hull, parent = body) {
    const mesh = part(parent, box, mat, p)
    mesh.scale.set(...size)
    return mesh
  }
  function rod(a: Point, b: Point, radius: number, mat = edge, parent = body) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b)
    const axis = end.clone().sub(start)
    const mesh = part(parent, cylinder, mat, a)
    mesh.position.lerp(end, .5)
    mesh.scale.set(radius, axis.length(), radius)
    mesh.quaternion.setFromUnitVectors(up, axis.normalize())
  }
  function skin(parent: THREE.Group, points: Point[], mat: THREE.Material) {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))
    const faces: number[] = []
    for (let i = 1; i < points.length - 1; i++) faces.push(0, i, i + 1)
    geo.setIndex(faces)
    geo.computeVertexNormals()
    part(parent, geo, mat, [0,0,0])
  }

  // Octagonal stations form a glazed nose, high shoulder and tapering tail.
  const rings = [
    [-5.5,-.12,.23,.38], [-4.9,.02,.65,.82], [-3.8,.15,.95,1.03],
    [-2.6,.16,1.05,1.07], [-1.45,.14,1.05,1.02], [.9,.12,.95,.96],
    [2.05,.15,.65,.62], [3.1,.2,.38,.36], [6.8,.42,.17,.18], [7.3,.45,.13,.13],
  ].map(([x,y,h,w]) => [[.95,-.52],[.95,.52],[.34,1],[-.42,1],[-1,.58],[-1,-.58],[-.42,-1],[.34,-1]]
    .map(([v,u]): Point => [x,y+v*h,u*w]))
  rings.forEach((ring,i) => {
    if (!i || i === rings.length-1) skin(body, ring, edge)
    if (!i) return
    const prev = rings[i-1]
    ring.forEach((p,j) => {
      const k = (j+1)%8
      const window = i <= 3 && (j < 3 || j > 5)
      skin(body,[prev[j],p,ring[k],prev[k]], window ? glass : j === 4 ? dark : j === 0 ? plate : hull)
      rod(p,ring[k],i <= 4 ? .037 : .021,edge)
      if (window || j === 1 || j === 7) rod(prev[j],p,.034,edge)
    })
  })

  // Tail bands and the raised access panels along the spine.
  for (let i=0;i<5;i++) {
    const x=3.3+i*.64, r=.35-i*.034
    rod([x,.2+i*.04,0],[x+.075,.2+i*.04,0],r,edge)
  }
  for (let i=0;i<4;i++) {
    const x = -1.09 + i*.64
    const y = 1.13 - i*.033
    block([x,y,0],[.59,.08,.91],edge)
    block([x,y+.05,0],[.53,.06,.84],hull)
    for (let j=0;j<4;j++) block([x-.18+j*.12,y+.09,0],[.045,.024,.57],dark)
  }
  const hinges: THREE.Group[] = []
  for (const sign of [-1,1]) {
    const side = (x:number,y:number,z:number): Point => [x,y,z*sign]
    // Cabin seams, access panels, slotted vents and paired outriggers.
    block(side(-2.04,.07,1.035),[1.02,1.03,.05],edge)
    block(side(-2.04,.05,1.07),[.93,.9,.04],hull)
    block(side(-2.04,.22,1.1),[.74,.36,.02],glass)
    block(side(-1.73,-.11,1.11),[.14,.05,.03],brass)
    rod(side(-4.7,-.32,.85),side(-2.7,-.42,1.08),.052,plate)
    rod(side(-2.6,-.57,1),side(.85,-.53,.91),.068,dark)
    block(side(.1,.06,1),[2.66,.66,.16],edge)
    block(side(-.68,.04,1.1),[.94,.53,.07],plate)
    for(let i=0;i<11;i++) block(side(i*.12,.08,1.1),[.066,.51,.08],dark).rotation.z=-.3
    rod(side(1.4,-.26,.8),side(2.7,.07,.5),.12,plate)
    rod(side(-1.45,-.62,.6),side(-1.03,-1.16,.87),.08,edge)
    rod(side(-.22,-.56,.68),side(-1.03,-1.16,.87),.056,plate)
    rod(side(-1.28,-1.16,.87),side(-.44,-1.16,.87),.052,dark)
    skin(body,[side(5.45,.5,.1),side(6.8,1.47,.8),side(7.49,1.49,.84),side(7.04,.4,.12)],edge)
    skin(body,[side(5.75,.36,.12),side(7.24,.15,1.45),side(7.57,.13,1.46),side(7.1,.36,.1)],hull)
    rod(side(5.45,.5,.1),side(6.8,1.47,.8),.037,plate)
    rod(side(-1.76,1,.68),side(1.55,.91,.68),.19,dark)
    for(let i=0;i<4;i++) {
      const x=-1.5+i*.86, y=1.15-i*.055
      rod(side(x,.82,.58),side(x,y,1.24),.22,edge)
      rod(side(x,y-.18,1.24),side(x,y+.18,1.24),.2,brass)
      rod(side(x,y+.18,1.24),side(x,y+.23,1.24),.13,dark)
      const wing = new THREE.Group()
      wing.position.set(...side(x,y,1.24))
      wing.scale.z=sign
      body.add(wing)
      hinges.push(wing)
      const length=9.8-Math.abs(1.5-i)*.64
      const sections = [[0,.09],[.52,.12],[1.12,.33],[2.4,.34],[length*.72,.25],[length-.55,.19],[length-.42,.18],[length,.07]]
      sections.forEach(([z,width],j)=>{
        if (!j) return
        const [a,w]=sections[j-1]
        const mat=j===6 ? stripe : j===2 ? hull : blade
        for(const s of [-1,1]) {
          skin(wing,[[0,.065,a],[s*w,0,a],[s*width,0,z],[0,.065,z]],mat)
          rod([s*w,0,a],[s*width,0,z],.018,edge,wing)
        }
        rod([0,.064,a],[0,.064,z],.021,edge,wing)
      })
      block([0,0,.45],[.22,.18,.8],edge,wing)
      for(const z of [.25,.65,.85]) block([0,0,z],[.25,.21,.07],plate,wing)
    }
  }
  function spread(open: number, beat = 0) {
    hinges.forEach((wing,n)=>{
      const i=n%4
      wing.rotation.order='YXZ'
      wing.rotation.y=wing.scale.z*((1-open)*(1.36+.052*i)+open*(-.38+i*.33))
      wing.rotation.x=wing.scale.z*((i-1.5)*.042+beat*(i%2===0?1:-1))
    })
  }
  spread(1)
  return { body, spread }
}
