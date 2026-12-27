import * as T from '../vendor/three.module.min.js'
import {waxCast} from '../world/wax-cast.js'
import {landings} from '../combat/wax-double.js'
import {inTorchlight} from '../combat/torch.js'
import {gildedTrails} from './gilded-trails.js'

export function casting(scene, camera) {
  const statue = waxCast()
  const arcs = gildedTrails(scene, camera, true)
  const source = new T.Vector3()
  const point = new T.Vector3()
  const bend = new T.Vector3()
  const stamp = new T.Object3D()
  const enamel = new T.MeshBasicMaterial()
  const ticks = new T.InstancedMesh(new T.BoxGeometry(), enamel, 64)
  const jewels = new T.InstancedMesh(new T.OctahedronGeometry(1), enamel, 72)
  const mint = new T.Color(0x67ffe7)
  const pearl = new T.Color(0xfff6cf)
  const amber = new T.Color(0xffaf36)
  const danger = new T.Color(0xff6553)
  ticks.frustumCulled = jewels.frustumCulled = false
  scene.add(statue,ticks,jewels)
  let event, victims, choices = []
  let targeting = false

  function mark(batch,x,y,z,w,h,d,angle,color) {
    stamp.position.set(x,y,z)
    stamp.scale.set(w,h,d)
    stamp.rotation.y = angle
    stamp.updateMatrix()
    const i = batch.count++
    batch.setMatrixAt(i,stamp.matrix)
    batch.setColorAt(i,color)
  }

  function place(s) {
    event = s.events.find(e => ['cast','shatter','melt'].includes(e.kind))
    if (s.wax) {
      statue.position.set(s.anchor.x,0,s.anchor.z)
      victims = s.foes.filter(f => inTorchlight(s,f))
    } else {
      victims = s.events.filter(e => e.kind === 'scald' || e.kind === 'unseal')
    }
    targeting = false
    choices = []
  }

  function preview(s, active) {
    if (targeting === active) return false
    targeting = active
    choices = active ? landings(s) : []
    return true
  }

  function destination(tile) {
    for (let i=0;i<4;i++) {
      const a = i*Math.PI/2
      const x = tile.x + .39*Math.sin(a)
      const z = tile.z + .39*Math.cos(a)
      mark(ticks,x,.068,z,.83,.028,.061,a,tile.risk ? danger : mint)
    }
    mark(jewels,tile.x,.19,tile.z,.16,.125,.16,0,pearl)
  }

  function bind(s, time, age) {
    const {x,z} = s.anchor
    const birth = event?.kind === 'cast' ? Math.min(1,age/.24) : 1
    statue.scale.y = 1-(1-birth)**3
    for (let j=0;j<16;j++) {
      const a = j*Math.PI/8
      mark(ticks,x+.65*Math.sin(a),.073,z+.65*Math.cos(a),.16,.032,
        j%4 ? .052 : .19,a,j%4 ? mint : pearl)
    }
    // Follow the keeper with a low string of wax beads. The higher strands
    // show the live shatter targets, including foes outside weapon range.
    source.set(x,.65,z)
    for (let i=0;i<9;i++) {
      const u = ((i + time*.94) % 9)/9
      const size = .046+.028*Math.sin(u*Math.PI)
      mark(jewels,x+u*(s.hero.x-x),.12+.24*Math.sin(u*Math.PI),
        z+u*(s.hero.z-z),size,size*1.2,size,0,i%3 ? mint : pearl)
    }
    for (const f of victims) {
      const a = Math.atan2(f.x-x,f.z-z)
      const distance = Math.hypot(f.x-x,f.z-z)
      point.set(f.x,.15,f.z)
      bend.set(.18*Math.cos(a),.14+.08*Math.sin(time*2+f.id),-.18*Math.sin(a))
      arcs.sweep(source,point,bend,.075,birth)
      for (let j=0;j<4;j++) {
        const r = .54+(distance-.54)*(j+.35)/4
        mark(ticks,x+r*Math.sin(a),.065,z+r*Math.cos(a),.044,.016,
          (distance-.54)*.16,a,amber)
      }
    }
    for (let i=0;i<12;i++) {
      const a = i*2.4 + time*.95
      const u = (time*.54 + i*.397)%1
      const r = .49+.21*Math.sin(u*Math.PI)
      const size = .055*Math.sin(u*Math.PI)
      mark(jewels,x+r*Math.sin(a),.25+1.68*u,z+r*Math.cos(a),
        size,size*2,size,a,i%2 ? mint : pearl)
    }
  }

  function release(s, age) {
    const u = Math.min(1,age/.66)
    const out = event.kind === 'shatter'
    const spread = 1-(1-u)**3
    source.set(event.x,1,event.z)
    for (let i=0;i<36;i++) {
      const a = i*2.4
      const r = out ? spread*(.7+(i%7)*.22) : 1-u
      const y = out ? .98 + (i%9)*.19*spread - 1.32*u*u : 1.5*u
      const w = (1-u)*.114
      mark(jewels,event.x+r*Math.sin(a),y,event.z+r*Math.cos(a),
        w,w*2.3,w,a,!out ? mint : i%3 ? amber : pearl)
    }
    const n = out ? victims.length : 1
    for (let i=0;i<n;i++) {
      const p = out ? victims[i] : s.hero
      point.set(p.x,.85,p.z)
      bend.set(0,out ? .51 : .94,0)
      arcs.sweep(source,point,bend,.21*(1-u),Math.min(1,u*5))
    }
  }

  function draw(s,time,age) {
    ticks.count = jewels.count = 0
    statue.visible = !!s.wax
    arcs.begin(1)
    for (const tile of choices) destination(tile)
    if (s.wax) bind(s,time,age)
    else if (event && age<.66) release(s,age)
    arcs.finish()
    commit(ticks)
    commit(jewels)
  }
  function commit(batch) {
    batch.visible = batch.count > 0
    if (!batch.visible) return
    batch.instanceMatrix.needsUpdate = true
    batch.instanceColor.needsUpdate = true
  }
  return {place, preview, draw}
}
