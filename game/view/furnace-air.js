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
  const smoke = document.createElement('canvas')
  smoke.width=smoke.height=128
  const veil=smoke.getContext('2d')
  for(let i=0;i<128;i++){
    const t=i/128,r=6+42*t
    const beam=veil.createLinearGradient(64-r,0,64+r,0)
    const a=.67*Math.sin(Math.PI*Math.pow(t,.52))
    beam.addColorStop(0,'#ffffff00')
    beam.addColorStop(.5,'rgba(255,255,255,'+a+')')
    beam.addColorStop(1,'#ffffff00')
    veil.fillStyle=beam
    veil.fillRect(0,i,128,1)
  }
  const plume=new T.CanvasTexture(smoke)
  function glow(texture) {
    const haze=new T.Sprite(new T.SpriteMaterial({
      map:texture,depthWrite:false,blending:T.AdditiveBlending
    }))
    scene.add(haze)
    return haze
  }
  const cones=Array.from({length:5},()=>glow(plume))
  const doors=Array.from({length:4},()=>glow(map))
  let lastDoors,doorCount
  const loot=Array.from({length:2},()=>[glow(map),glow(plume),glow(map)])
  function gleam(s,time,brand){
    const carried=cones[4]
    carried.visible=!s.out
    carried.position.copy(brand.position)
    carried.position.y=1.18
    carried.material.color.set(s.wax?0x38f7d1:0xff941d)
    carried.material.opacity=.45
    carried.scale.set(2.8,1.97,1)
    let n=0
    for(const d of s.drops){
      if(d.item==='salt'||n===loot.length)continue
      const red=d.item==='vial'
      const [pool,ray,star]=loot[n++]
      const scale=red?.83:1
      const wave=.86+.09*Math.cos(time*4+n)
      for(const sprite of [pool,ray,star]){
        sprite.visible=true
        sprite.material.color.set(red?0xff2548:0xffb422)
        sprite.material.opacity=wave
      }
      pool.position.set(d.x,.44,d.z)
      pool.scale.set(2.1,1.52,1)
      ray.position.set(d.x,1.15*scale,d.z)
      ray.scale.set(1.23*scale,-2.36*scale,1)
      star.position.set(d.x,.87*scale,d.z)
      star.scale.set(.17,2.1*wave,1)
    }
    while(n<loot.length)for(const sprite of loot[n++])sprite.visible=false
  }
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
  return function draw(state,time,brand) {
    const {floor,room}=state
    if(lastDoors!==state.doors || state.doors.length!==doorCount){
      lastDoors=state.doors
      doorCount=lastDoors.length
      for(const [i,halo] of doors.entries()){
        const d=state.doors[i]
        halo.visible=!!d
        if(!d)continue
        const near=d.x===8||d.z===8
        halo.position.set(d.x+(d.x-4)*.104,near?.38:1.07,d.z+(d.z-4)*.104)
        halo.scale.set(2.46,near?1.55:3.36,1)
        halo.material.color.set(d.label==='Shrine'?0x51edc9:0xff7618)
        halo.material.opacity=near?.54:.77
      }
    }
    gleam(state,time,brand)
    if((room===forge || floor===4) && !river){
      river=new T.Mesh(new T.PlaneGeometry(17,19),new T.MeshBasicMaterial({map:waxFlow()}))
      river.rotation.x=-Math.PI/2
      river.position.set(4,-2.19,4)
      scene.add(river)
    }
    if(river){
      river.visible=room===forge || floor===4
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
      const cone=cones[i]
      cone.position.copy(lamp.position)
      cone.position.y-=1.25
      cone.material.color.copy(lamp.material.color)
      cone.material.opacity=.46
      cone.scale.set(4.3,3.65,1)
      const size = 4.36+.24*Math.sin(time*4.8+i*1.56)
      lamps[i].scale.set(size,size*.89,1)
    }
    for (let j=0;j<drift.count;j++) {
      const p = lamps[j%4].position
      const u = (j*.618+time*(.17+.016*(j%6)))%1
      const wind = u*.56*Math.sin(j*25.43+time*.42)
      const x = p.x + wind + Math.sin(j*2.34)*.78
      const z = p.z - wind + Math.cos(j*1.7)*.86
      const y = (room===forge?.55:2.26) + u*2.06
      const r = .034*Math.sin(u*Math.PI)
      matrix.makeScale(r,r*1.5,r)
      matrix.setPosition(x,y,z)
      drift.setMatrixAt(j,matrix)
    }
    drift.instanceMatrix.needsUpdate = true
  }
}
