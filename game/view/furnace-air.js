import * as T from '../vendor/three.module.min.js'
import {waxFlow} from '../world/mineral.js'
import {forge} from '../crawl/hidden-forge.js'

// The braziers and salt vents occupy the same four raised wall sockets.
// Depth-tested cards illuminate the smoke without washing out the tile grid.
export function furnaceAir(scene) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const pen = canvas.getContext('2d')
  const fog = pen.createRadialGradient(64,64,0,64,64,64)
  fog.addColorStop(0,'rgba(255,255,255,.75)')
  fog.addColorStop(.24,'rgba(255,255,255,.26)')
  fog.addColorStop(.56,'rgba(255,255,255,.08)')
  fog.addColorStop(1,'rgba(255,255,255,0)')
  pen.fillStyle = fog
  pen.fillRect(0,0,128,128)
  const map = new T.CanvasTexture(canvas)
  const sockets = [[-1,2],[-1,6],[2,-1],[6,-1]]
  const lamps = sockets.map(([x,z])=>{
    const material = new T.SpriteMaterial({
      map,depthWrite:false,blending:T.AdditiveBlending
    })
    const haze = new T.Sprite(material)
    haze.position.set(x,2.94,z)
    scene.add(haze)
    return haze
  })
  const drift = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.87}),88
  )
  drift.frustumCulled = false
  scene.add(drift)
  const matrix = new T.Matrix4()
  const flame = new T.Color()
  const ash = new T.Color(0xffedab)
  let current = -1
  let river
  return function draw(state,time) {
    const {floor,room}=state
    if(room===forge && !river){
      river=new T.Mesh(new T.PlaneGeometry(17,19),new T.MeshBasicMaterial({map:waxFlow()}))
      river.rotation.x=-Math.PI/2
      river.position.set(4,-2.19,4)
      scene.add(river)
    }
    if(river){
      river.visible=room===forge
      if(river.visible)river.material.map.offset.y=time*.048
    }
    if (floor !== current) {
      current = floor
      flame.set([0xff8a27,0x47fffe,0xff9445,0xff6234,0xff4921][floor])
      for (const lamp of lamps) lamp.material.color.copy(flame)
      for (let j=0;j<drift.count;j++) drift.setColorAt(j,j%3 ? flame : ash)
      drift.instanceColor.needsUpdate = true
    }
    for (let i=0;i<4;i++) {
      const lamp = lamps[i]
      if(room===forge){
        lamp.position.set(i%2?8.57:-.57,i<2?1.1:2.2,3.32)
        lamp.material.color.set(state.brand?0x7d4926:i%2?0x18fafa:0xff7e1a)
      }else{
        lamp.position.set(sockets[i][0],2.94,sockets[i][1])
        lamp.material.color.copy(flame)
      }
      const size = 3.18+.14*Math.sin(time*4.8+i*1.56)
      lamps[i].scale.set(size,size*.89,1)
    }
    for (let j=0;j<drift.count;j++) {
      const p = lamps[j%4].position
      const u = (j*.618+time*(.17+.016*(j%6)))%1
      const wind = u*.56*Math.sin(j*25.43+time*.42)
      const x = p.x + wind + Math.sin(j*2.34)*.78
      const z = p.z - wind + Math.cos(j*1.7)*.86
      const y = (room===forge?.55:2.26) + u*2.06
      const r = .023*Math.sin(u*Math.PI)
      matrix.makeScale(r,r*1.5,r)
      matrix.setPosition(x,y,z)
      drift.setMatrixAt(j,matrix)
    }
    drift.instanceMatrix.needsUpdate = true
  }
}
