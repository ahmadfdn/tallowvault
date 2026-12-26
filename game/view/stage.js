import * as T from '../vendor/three.module.min.js'
import {chamber} from '../world/foundry.js'
import {disposeTree} from '../world/sculpt.js'
import {keeper,torch} from '../world/keeper.js'
import {effigy} from '../world/bestiary.js'
import {relic} from '../world/relics.js'
import {isometric} from './camera.js'
import {lighting} from './light.js'
import {aura} from './effects.js'
import {flame,inTorchlight} from '../combat/torch.js'

export function stage(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene(),lens=isometric()
  scene.fog=new T.FogExp2(0x05252c,.017)
  const scenery=new T.Group(), cast=new T.Group()
  scene.add(scenery,cast)
  const light=lighting(scene),fx=aura(scene),brand=torch()
  scene.add(brand)
  const cursor=new T.Mesh(new T.BoxGeometry(.94,.024,.94),new T.MeshBasicMaterial({color:0xffdc74,transparent:true,opacity:.44}))
  scene.add(cursor)
  let room,state,last,tick,hit,actors=[],reduced=false,paused=false
  function resize(){
    lens.resize(innerWidth,innerHeight)
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
    renderer.setSize(innerWidth,innerHeight)
  }
  function update(s,opts){
    const changed=room!==s.room||state?.seed!==s.seed
    const old=actors
    if(changed){
      disposeTree(scenery)
      scenery.add(chamber(s))
      room=s.room
    }
    state=s
    reduced=opts.reduced
    paused=opts.paused||!!s.result
    disposeTree(cast)
    actors=[]
    function place(model,p,id,angle=.52){
      const previous=!changed&&old.find(a=>a.id===id)
      const from=previous?previous.to:p
      model.position.set(p.x,0,p.z)
      model.rotation.y=angle
      cast.add(model)
      actors.push({model,from,to:{...p},id})
    }
    place(keeper(s.weapon),s.hero,'hero')
    for(const f of s.foes)place(effigy(f.type,inTorchlight(s,f)),f,f.id,.53+Math.sign(s.hero.x-f.x)*.35)
    for(const d of s.drops){
      const m=relic(d.item)
      m.position.set(d.x,0,d.z)
      m.rotation.y=.46
      cast.add(m)
    }
    const p=flame(s)
    brand.position.set(p.x+(s.anchor?-.29:.47),0,p.z+(s.anchor?.22:-.06))
    light(s)
    fx.update(s)
    tick=performance.now()
    hit=s.events.find(e=>e.kind==='cut')
    renderer.shadowMap.needsUpdate=true
    render(tick)
  }
  function render(now){
    if(!state)return
    const t=reduced||paused?0:now*.001
    const dt=reduced||paused?1:(now-tick)*.001
    const u=Math.min(1,dt/.205),v=1-(1-u)**3
    for(const {model,from,to,id} of actors){
      const moved=from.x!==to.x||from.z!==to.z
      model.position.set(from.x+(to.x-from.x)*v,moved?.14*Math.sin(u*Math.PI):0,from.z+(to.z-from.z)*v)
      if(id==='hero'&&hit&&u<1){
        model.rotation.y=.52+Math.sin(u*Math.PI)*1.68
        model.position.x+=(hit.x-to.x)*.16*Math.sin(u*Math.PI)
        model.position.z+=(hit.z-to.z)*.16*Math.sin(u*Math.PI)
      }else if(id==='hero')model.rotation.y=.52
      model.rotation.z=hit?.id===id?Math.sin(u*Math.PI)*.32:0
    }
    fx.animate(brand,t,dt,hit)
    renderer.render(scene,lens.camera)
    last=now
  }
  function frame(t){
    if(!document.hidden&&!paused&&!reduced&&t-last>30)render(t)
    requestAnimationFrame(frame)
  }
  resize()
  requestAnimationFrame(frame)
  addEventListener('resize',()=>{resize();render(performance.now())})
  function hover(p){
    cursor.visible=!!p
    if(p)cursor.position.set(p.x,.058,p.z)
    if(reduced)render(performance.now())
  }
  cursor.visible=false
  return {...lens,update,hover,report:()=>({...renderer.info.render,...renderer.info.memory})}
}
