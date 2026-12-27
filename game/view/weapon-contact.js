import * as T from '../vendor/three.module.min.js'
import { gildedTrails } from './gilded-trails.js'

// Use the cut list before the enemy turn changes positions. In particular,
// a killed splash target no longer exists in state.foes when the frame draws.
export function weaponContact(scene, camera) {
  const strokes = gildedTrails(scene, camera)
  const hand = new T.Vector3()
  const contact = new T.Vector3()
  const center = new T.Vector3()
  const offset = new T.Vector3()
  const left = new T.Vector3()
  const right = new T.Vector3()
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({color:0xfff6ba, transparent:true, depthWrite:false}),
    48
  )
  sparks.frustumCulled = false
  sparks.visible = false
  scene.add(sparks)
  const pin = new T.Object3D()
  const facing = new T.Quaternion()
  camera.getWorldQuaternion(facing)
  let hits = []
  let weapon
  let king

  function arm(state) {
    weapon = state.weapon
    const special = weapon === 'chain' || weapon === 'lance'
    hits = special ? state.events.filter(e => e.kind === 'cut') : []
    king = state.foes.find(e => e.type === 'regent')?.id
  }

  function flare(at, spread, size) {
    for (let j = 0; j < 8; j++) {
      const angle = j * Math.PI / 4 + .21
      const radius = j % 2 ? .72 : 1
      const reach = radius * spread
      pin.position.set(Math.cos(angle)*reach, Math.sin(angle)*reach, 0)
      pin.position.applyQuaternion(facing).add(at)
      pin.quaternion.copy(facing)
      pin.rotateZ(angle)
      pin.scale.set(size*radius, .048, .043)
      pin.updateMatrix()
      sparks.setMatrixAt(sparks.count++, pin.matrix)
    }
  }

  function lanceRays(target, growth, width, primary) {
    // The fork throws three blades of light through a single contact point.
    // A secondary enemy receives only one branch from the central tine.
    hand.set(-.49,1.68,.23).applyMatrix4(target.matrixWorld)
    strokes.sweep(hand, contact, offset.set(0,.025,0), width*.43, growth)
    if (!primary) return
    for (const side of [-1,1]) {
      hand.set(-.49 + side*.205,1.59,.23).applyMatrix4(target.matrixWorld)
      offset.set(0, side*.88, .46).applyQuaternion(facing)
      strokes.sweep(hand, contact, offset, width*.32, growth)
      offset.multiplyScalar(1.19)
      strokes.sweep(hand,contact,offset,width*.075,growth)
    }
  }

  function flailWake(model, growth, width, outward) {
    hand.set(-.98,1.04,.25).applyMatrix4(model.matrixWorld)
    // The heavy head travels in an arc. The gold wake splits outwards at
    // the primary impact, then touches each neighbor that took splash damage.
    offset.set(-.19,.45,.85).applyQuaternion(facing)
    strokes.sweep(hand,center,offset,width*.28,growth)
    const reach = 1.12 + outward * .84
    left.set(-reach,.34,0).applyQuaternion(facing).add(center)
    right.set(reach,.34,0).applyQuaternion(facing).add(center)
    offset.set(0,-.96,1.12).applyQuaternion(facing)
    strokes.sweep(left,right,offset,width*.48,growth)
    if (outward > 0) {
      left.y -= .21
      right.y -= .21
      strokes.sweep(left,right,offset,width*.12,growth)
    }
  }

  function draw(model, age) {
    sparks.visible = false
    strokes.begin(0)
    if (!hits.length || age >= .82) return
    model.updateWorldMatrix(true, false)
    const growth = Math.min(1,age/.145)
    const outward = T.MathUtils.smoothstep(age,.12,.46)
    const strength = 1 - T.MathUtils.smoothstep(age,.47,.82)
    const width = (.58 + .42 * growth) * strength
    strokes.begin(strength)
    sparks.count = 0
    sparks.material.opacity = strength
    center.set(hits[0].x,.61,hits[0].z)
    if (weapon === 'chain') flailWake(model,growth,width,outward)
    for (const hit of hits) {
      const primary = hit === hits[0]
      const royal = hit.id === king
      contact.set(hit.x,royal ? .69 : primary && weapon==='chain' ? .61 : .81,hit.z)
      if (weapon === 'lance') {
        lanceRays(model,growth,width,primary)
      } else if (!primary) {
        offset.set(.45,-.25,.99).applyQuaternion(facing)
        strokes.sweep(center,contact,offset,width*.31,Math.min(1,outward*2.4))
      }
      if (age > .13) {
        // Keep the sparks just in front of the armor at the same tile.
        offset.set(0,0,royal ? 1.05 : .78).applyQuaternion(facing)
        contact.add(offset)
        const shard = royal ? .32 : primary ? .22 : .23
        flare(contact, royal?.29+.15*outward:.24+.46*outward, width*shard)
      }
    }
    sparks.instanceMatrix.needsUpdate = true
    sparks.visible = sparks.count > 0
    strokes.finish()
  }

  return {arm, draw}
}
