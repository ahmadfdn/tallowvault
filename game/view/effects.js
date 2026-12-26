import * as T from '../vendor/three.module.min.js'
import { flame, radius } from '../combat/torch.js'
import { incoming } from '../combat/monsters.js'
import { trapDamage } from '../combat/hazards.js'
import { splinters } from './splinters.js'

function gradientTexture(stops) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const pen = canvas.getContext('2d')
  const falloff = pen.createRadialGradient(64,64,0,64,64,63)
  for (const [position, color] of stops) falloff.addColorStop(position, color)
  pen.fillStyle = falloff
  pen.fillRect(0,0,128,128)
  return new T.CanvasTexture(canvas)
}

function emissive(color, extra = {}) {
  return new T.MeshBasicMaterial({
    color, transparent:true, depthWrite:false, side:T.DoubleSide,
    ...extra
  })
}

function torchPool(scene) {
  const map = gradientTexture([
    [0,'#fffdd9'], [.11,'#ffcc639c'], [.36,'#f77a1a46'], [1,'#f9570000']
  ])
  const halo = new T.Sprite(new T.SpriteMaterial({
    map, transparent:true, depthWrite:false, blending:T.AdditiveBlending
  }))
  const edge = new T.Mesh(new T.RingGeometry(.988,1,128), emissive(0xffcd64))
  edge.material.onBeforeCompile = program => {
    program.vertexShader = 'varying vec3 lightEdge;\n' + program.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n lightEdge=(modelMatrix*vec4(position,1.)).xyz;'
    )
    program.fragmentShader = 'varying vec3 lightEdge;\n' + program.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n if(max(abs(lightEdge.x-4.),abs(lightEdge.z-4.))>4.49) discard;'
    )
  }
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(.028), emissive(0xffdb6a), 24
  )
  sparks.frustumCulled = false
  edge.rotation.x = -Math.PI / 2
  const transform = new T.Matrix4()
  scene.add(halo, edge, sparks)

  function focus(state) {
    const point = flame(state)
    edge.visible = halo.visible = sparks.visible = !state.out
    edge.position.set(point.x, .039, point.z)
    edge.scale.setScalar(radius(state))
    edge.material.opacity = state.anchor ? 1 : .87
  }

  function flicker(brand, time) {
    halo.position.copy(brand.position)
    halo.position.y += 1.78
    halo.scale.setScalar(2.06 + .15 * Math.sin(time * 7))
    for (let i = 0; i < sparks.count; i++) {
      const phase = (i * .618 + time * .54) % 1
      const spread = .37 * phase
      transform.makeScale(1 - phase, 2 * (1 - phase), 1 - phase)
      transform.setPosition(
        brand.position.x + Math.sin(i * 45 + time) * spread,
        1.72 + phase * 1.05,
        brand.position.z + Math.cos(i * 49 + time) * spread
      )
      sparks.setMatrixAt(i, transform)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
  return {focus, flicker}
}

function attackTiles(scene) {
  const vents = new T.InstancedMesh(
    new T.BoxGeometry(.085,.023,.43),emissive(0xffffff),24)
  const coral = new T.Color(0xffdb97), sealed = new T.Color(0x57d3bf)
  vents.frustumCulled=false
  scene.add(vents)
  const stamp = new T.PlaneGeometry(.93, .93).rotateX(-Math.PI / 2)
  const warning = new T.InstancedMesh(stamp, emissive(0xff321c, {opacity:.72}), 81)
  const blocked = new T.InstancedMesh(
    new T.RingGeometry(.42, .48, 4, Math.PI / 4).rotateX(-Math.PI / 2),
    emissive(0xffc392), 81
  )
  const transform = new T.Matrix4()
  warning.frustumCulled = blocked.frustumCulled = false
  scene.add(warning, blocked)
  return state => {
    let count = 0
    for (let index = 0; index < 81; index++) {
      const x = index % 9
      const z = Math.floor(index / 9)
      if (!incoming(state, {x,z})) continue
      warning.setMatrixAt(count, transform.makeTranslation(x, .045, z))
      blocked.setMatrixAt(count, transform.makeTranslation(x, .05, z))
      count++
    }
    warning.count = blocked.count = count
    let bars=0
    if(state.foes.length) for(const p of state.trap.tiles){
      const active=trapDamage(state,p)
      for(let i=-1;i<=1;i++){
        transform.makeRotationY(.43).setPosition(p.x+.19*i,.071,p.z)
        vents.setMatrixAt(bars,transform)
        vents.setColorAt(bars++,active?coral:sealed)
      }
    }
    vents.count=bars
    vents.instanceMatrix.needsUpdate=true
    if(vents.instanceColor)vents.instanceColor.needsUpdate=true
    warning.instanceMatrix.needsUpdate = true
    blocked.instanceMatrix.needsUpdate = true
  }
}

function slash(scene) {
  const arc = new T.Mesh(new T.RingGeometry(.65, .759, 28, 1, 0, 2.86), emissive(0xffefb9))
  const trail = new T.Mesh(new T.BoxGeometry(.046, .049, 1), emissive(0xffc961))
  const shards = new T.InstancedMesh(new T.OctahedronGeometry(.055), emissive(0xffde77), 15)
  const transform = new T.Matrix4()
  shards.frustumCulled = false
  scene.add(arc, trail, shards)
  return (state, hit, age) => {
    const visible = Boolean(hit) && age < .45
    arc.visible = shards.visible = visible
    trail.visible = visible && age < .18
    if (!visible) return
    const dx = hit.x - state.hero.x
    const dz = hit.z - state.hero.z
    const yaw = Math.atan2(dx, dz)
    const step = Math.min(age / .14, 1)
    const length = Math.hypot(dx, dz) * step
    trail.scale.z = length
    trail.position.set(state.hero.x + dx * step / 2, .86, state.hero.z + dz * step / 2)
    trail.rotation.y = yaw
    arc.position.set(hit.x, .72, hit.z)
    arc.rotation.set(.98, yaw + age * 9, .52)
    arc.material.opacity = Math.max(0, Math.min(1, 1.6 - age * 4))
    const flight = Math.max(0, (age - .08) / .37)
    for (let i = 0; i < shards.count; i++) {
      const angle = i * 2.399
      const h = flight * (1 - flight)
      const reach = flight * (.5 + i % 3 * .18)
      transform.makeScale(h * 4, h * 9, h * 4)
      transform.setPosition(hit.x + Math.cos(angle) * reach,
        .64 + h * (i % 5 + 1), hit.z + Math.sin(angle) * reach)
      shards.setMatrixAt(i, transform)
    }
    shards.instanceMatrix.needsUpdate = true
  }
}

export function effects(scene) {
  const shatter = splinters(scene)
  const torch = torchPool(scene)
  const warnings = attackTiles(scene)
  const impact = slash(scene)
  const cursor = new T.Mesh(
    new T.BoxGeometry(.94, .018, .94), emissive(0xffdf84, {opacity:.39})
  )
  scene.add(cursor)
  cursor.visible = false
  return {
    cursor,
    update(state) {
      warnings(state)
      shatter.trigger(state)
      torch.focus(state)
    },
    animate(state, brand, time, age, hit) {
      torch.flicker(brand, time)
      const special = state.weapon === 'lance' || state.weapon === 'chain'
      impact(state, special ? null : hit, age)
      shatter.draw(age)
    }
  }
}
