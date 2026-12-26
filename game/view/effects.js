import * as T from '../vendor/three.module.min.js'
import {flame,radius} from '../combat/torch.js'
import {incoming} from '../combat/monsters.js'
import {at,inside} from '../crawl/rooms.js'

function glow(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const pen=canvas.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,63)
  ;['#ffffd6','#ffad3cc9','#ff731646','#f3590000'].forEach((c,i)=>g.addColorStop([0,.12,.4,1][i],c))
  pen.fillStyle=g
  pen.fillRect(0,0,128,128)
  return new T.CanvasTexture(canvas)
}
export function aura(scene){
  const map=glow()
  const halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(halo)
  const edge=new T.Mesh(new T.RingGeometry(.985,1,112),new T.MeshBasicMaterial({color:0xffc34b,transparent:true,opacity:.86,depthWrite:false}))
  edge.rotation.x=-Math.PI/2
  scene.add(edge)
  const dust=new T.InstancedMesh(new T.OctahedronGeometry(.024),new T.MeshBasicMaterial({color:0xffcc55}),28)
  dust.frustumCulled=false
  const m=new T.Matrix4()
  scene.add(dust)
  const threats=new T.InstancedMesh(new T.PlaneGeometry(.91,.91).rotateX(-Math.PI/2),new T.MeshBasicMaterial({
    color:0xff3416,transparent:true,opacity:.59,depthWrite:false}),81)
  threats.frustumCulled=false
  scene.add(threats)
  const arc=new T.Mesh(new T.RingGeometry(.67,.765,28,1,0,2.9),new T.MeshBasicMaterial({color:0xffebab,side:T.DoubleSide,transparent:true}))
  scene.add(arc)
  function update(s){
    const p=flame(s)
    edge.position.set(p.x,.036,p.z)
    edge.scale.setScalar(radius(s))
    threats.count=0
    for(let x=0;x<9;x++)for(let z=0;z<9;z++){
      if(incoming(s,at(x,z)))threats.setMatrixAt(threats.count++,m.makeTranslation(x,.043,z))
    }
    threats.instanceMatrix.needsUpdate=true
    const hit=s.events.find(e=>e.kind==='cut')
    if(hit)arc.position.set(hit.x,.7,hit.z)
  }
  function animate(torch,t,delta,hit){
    halo.position.copy(torch.position)
    halo.position.y+=1.78
    halo.scale.setScalar(2.12+.134*Math.sin(t*6))
    for(let i=0;i<28;i++){
      const phase=(i*.618+t*.49)%1
      dust.setMatrixAt(i,m.makeScale(1-phase,2*(1-phase),1-phase).setPosition(
        torch.position.x+.28*Math.sin(i*152+t*2)*phase,1.78+phase*.97,
        torch.position.z+.25*Math.cos(i*86+t)*phase))
    }
    dust.instanceMatrix.needsUpdate=true
    arc.visible=!!hit&&delta<.35
    if(arc.visible){
      arc.rotation.set(1.04,delta*9,.44)
      arc.material.opacity=Math.min(1,2-delta*5.7)
    }
  }
  return {update,animate}
}
