import * as T from '../vendor/three.module.min.js'

// A fan of brass needles at each contact, plus connecting cuts for secondary hits.
export function splinters(scene){
  const material = new T.MeshBasicMaterial({transparent:true,depthWrite:false})
  const fragments = new T.InstancedMesh(new T.OctahedronGeometry(1),material,80)
  const lines = new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,8)
  const flash = new T.PointLight(0xff9b30,0,4)
  fragments.frustumCulled = lines.frustumCulled = false
  const stem=new T.Object3D()
  const gold=new T.Color(0xffca52), ice=new T.Color(0x7df9ff), core=new T.Color(0xfff7cd)
  scene.add(fragments,lines,flash)
  let cuts=[], origin, splash=false
  function trigger(s){
    cuts=s.events.filter(e=>e.kind==='cut')
    origin=s.hero
    splash=s.weapon==='chain'
    if(cuts.length)flash.position.set(cuts[0].x,1.35,cuts[0].z)
  }
  function draw(age){
    const active=cuts.length>0 && age<.72
    fragments.visible=lines.visible=active
    flash.intensity=0
    if(!active)return
    const u=Math.max(0,(age-.055)/.665)
    const speed=1-(1-u)**3
    flash.intensity=Math.max(0,1-Math.abs(age-.12)*7)*13
    material.opacity=Math.min(1,(1-u)*2.2)
    let n=0,links=0
    for(let j=0;j<cuts.length;j++){
      const p=cuts[j], color=p.lit?gold:ice
      const from=splash&&j?cuts[0]:origin
      const dx=p.x-from.x,dz=p.z-from.z
      if(j && age<.37){
        stem.position.set(from.x+dx/2,.7,from.z+dz/2)
        stem.rotation.set(0,Math.atan2(dx,dz),0)
        stem.scale.set(.09*(1-u),.12*(1-u),Math.hypot(dx,dz))
        stem.updateMatrix()
        lines.setMatrixAt(links,stem.matrix)
        lines.setColorAt(links++,core)
      }
      for(let i=0;i<10;i++){
        const a=i*2.4+p.id*.19, r=speed*(.42+.13*(i%5))
        stem.position.set(p.x+r*Math.sin(a),.48+u*(1-u)*(2+i%4),p.z+r*Math.cos(a))
        stem.rotation.set(0,a,0)
        stem.rotateX(.38+u*1.5)
        stem.scale.set(.045,.21*(1-u),.045)
        stem.updateMatrix()
        fragments.setMatrixAt(n,stem.matrix)
        fragments.setColorAt(n++,i%3?color:core)
      }
    }
    fragments.count=n
    lines.count=links
    fragments.instanceMatrix.needsUpdate=true
    fragments.instanceColor.needsUpdate=true
    lines.instanceMatrix.needsUpdate=true
    if(lines.instanceColor)lines.instanceColor.needsUpdate=true
  }
  return {trigger,draw}
}
