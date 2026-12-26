import * as T from '../vendor/three.module.min.js'
import { forecast, reachOf } from '../combat/strike.js'

// One world unit is a tile edge. Diagonal aim uses the same Euclidean reach
// as forecast(), even though its third tick is between tile centers.
export function sightPike(state, id) {
  if (state.weapon !== 'pike' || state.result) return null
  const target = state.foes.find(foe => foe.id === id)
  if (!target || !forecast(state, target).reach) return null
  const x = target.x - state.hero.x
  const z = target.z - state.hero.z
  const length = Math.hypot(x, z)
  if (!length) return null
  const reach = reachOf(state)
  const dx = x / length
  const dz = z / length
  // Clip only the guide, never the attack. Leave room for the point.
  function toWall(origin, direction) {
    if (!direction) return Infinity
    const edge = direction > 0 ? 8.45 : -.45
    return (edge - origin) / direction
  }
  const span = Math.min(reach, toWall(state.hero.x, dx), toWall(state.hero.z, dz))
  return { span, length, yaw: Math.atan2(dx, dz) }
}

// Batch the inlay, bright spine, scale marks and target corners together.
// The strip sits just above the hazard decals and keeps ordinary depth testing.
export function pikeGuide(scene) {
  const shape = new T.BoxGeometry(1, 1, 1)
  const enamel = new T.MeshBasicMaterial({ fog:false })
  const marks = new T.InstancedMesh(shape, enamel, 48)
  const guide = new T.Group()
  const stamp = new T.Object3D()
  const bronze = new T.Color(0x54250a)
  const amber = new T.Color(0xffae18)
  const light = new T.Color(0xfffac5)
  const fill = new T.Mesh(
    new T.PlaneGeometry(.45, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color:0xffa320, transparent:true, opacity:.26,
      blending:T.AdditiveBlending, depthWrite:false
    })
  )
  guide.add(marks, fill)
  scene.add(guide)
  guide.visible = false
  marks.frustumCulled = false
  let index = 0
  let previous = ''

  function stroke(x, z, width, depth, color, layer, angle = 0) {
    stamp.position.set(x, .095 + layer * .006, z)
    stamp.rotation.y = angle
    stamp.scale.set(width, .005, depth)
    stamp.updateMatrix()
    marks.setMatrixAt(index, stamp.matrix)
    marks.setColorAt(index, color)
    index++
  }

  function arrow(z, width) {
    for (const side of [-1, 1]) {
      const offset = side * width * .27
      const tilt = -side * .82
      stroke(offset, z, .16, width, bronze, 3, tilt)
      stroke(offset, z, .11, width, amber, 4, tilt)
      stroke(offset, z, .046, width, light, 5, tilt)
    }
  }

  function brackets(center) {
    // The selected enemy has four corners instead of a second torch ring.
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        stroke(.51*x, center+.32*z, .09, .4, amber, 4)
        stroke(.32*x, center+.51*z, .4, .09, amber, 4)
        stroke(.51*x, center+.32*z, .04, .4, light, 5)
        stroke(.32*x, center+.51*z, .4, .04, light, 5)
      }
    }
  }

  function aim(state, id) {
    const key = [state.seed, state.turn, state.room, id, state.weapon].join('/')
    if (key === previous) return false
    previous = key
    const shot = sightPike(state, id)
    guide.visible = Boolean(shot)
    if (!shot) return true
    const { span, yaw, length } = shot
    guide.position.set(state.hero.x, 0, state.hero.z)
    guide.rotation.y = yaw
    index = 0
    const shaft = span - .23
    const middle = shaft / 2
    fill.position.set(0, .089, middle)
    fill.scale.z = shaft
    stroke(0, middle, .215, shaft, bronze, 0)
    stroke(0, middle, .154, shaft, amber, 1)
    stroke(0, middle, .067, shaft, light, 2)
    for (let mark = 1; mark < span - .25; mark++) {
      for (const side of [-1,1]) {
        stroke(.23*side, mark, .135, .135, bronze, 2, Math.PI/4)
        stroke(.23*side, mark, .096, .096, light, 3, Math.PI/4)
      }
    }
    arrow(span - .23, Math.min(.62, span * .42))
    brackets(length)
    marks.count = index
    marks.instanceMatrix.needsUpdate = true
    marks.instanceColor.needsUpdate = true
    return true
  }
  return aim
}
