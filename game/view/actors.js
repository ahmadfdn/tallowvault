import * as T from '../vendor/three.module.min.js'
import { keeper, torch } from '../world/keeper.js'
import { effigy } from '../world/bestiary.js'
import { relic } from '../world/relics.js'
import { flame, inTorchlight } from '../combat/torch.js'

// Clones reuse the immutable baked geometry for each silhouette and armor state.
export function procession(scene) {
  const originals = new Map()
  const figures = new T.Group()
  const brand = new T.Group()
  const carried = torch()
  const planted = torch(true)
  brand.add(carried,planted)
  const contact = new T.InstancedMesh(
    new T.CircleGeometry(.43, 16).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({color:0x081012, transparent:true, opacity:.49, depthWrite:false}),
    32
  )
  const matrix = new T.Matrix4()
  scene.add(figures, brand, contact)
  contact.frustumCulled = false
  let actors = new Map()
  let plantedSide = -1
  let lastAnchor = null

  function clone(key, factory) {
    if (!originals.has(key)) originals.set(key, factory())
    const model = originals.get(key).clone()
    figures.add(model)
    return model
  }

  function assemble(state, crossing) {
    carried.visible = !state.anchor
    planted.visible = Boolean(state.anchor && !state.wax)
    if (state.anchor !== lastAnchor) {
      lastAnchor = state.anchor
      if (lastAnchor) {
        // Brace the shaft on the outward corner of its tile. Retain the
        // same corner while the keeper and enemies move around the wick.
        plantedSide = lastAnchor.x > lastAnchor.z ? 1 : -1
      }
    }
    figures.clear()
    const old = actors
    actors = new Map()
    function position(model, tile, key, yaw) {
      const previous = !crossing && old.get(key)
      const from = previous ? previous.to : tile
      const to = {x:tile.x, z:tile.z}
      actors.set(key, {model, from, to, yaw, primed:Boolean(tile.aim)})
    }
    const hero = clone(state.weapon, () => keeper(state.weapon))
    position(hero, state.hero, 'hero', .52)
    for (const foe of state.foes) {
      const lit = inTorchlight(state, foe)
      const cracked = foe.type === 'regent' && foe.hp * 2 <= foe.max
      const enemy = clone(foe.type + lit + cracked, () => effigy(foe.type, lit, cracked))
      position(enemy, foe, foe.id, .53 + Math.sign(state.hero.x - foe.x) * .35)
    }
    const piles = new Set()
    for (const prize of state.drops) {
      const index = prize.x + 9 * prize.z
      if (piles.has(index)) continue
      piles.add(index)
      const model = clone('loot-' + prize.item, () => relic(prize.item))
      model.position.set(prize.x, 0, prize.z)
      model.rotation.y = .46
    }
  }

  function move(state, time, age, hit) {
    let count = 0
    const step = Math.min(age / .21, 1)
    const easing = 1 - (1 - step) ** 3
    const kick = Math.sin(Math.PI * step)
    for (const [key, actor] of actors) {
      const {model, from, to, yaw, primed} = actor
      const moving = from.x !== to.x || from.z !== to.z
      const point = model.position
      point.x = from.x + (to.x - from.x) * easing
      point.z = from.z + (to.z - from.z) * easing
      const leap = key === 'hero' && moving && state.events[0]?.kind === 'cast'
      point.y = moving ? kick * (leap ? .62 : .14) : 0
      model.rotation.y = yaw
      model.rotation.z = hit?.id === key ? kick * .38 : 0
      model.rotation.x = primed ? -.1 + Math.sin(time * 5) * .06 : 0
      if (key === 'hero' && hit) {
        const casting = state.weapon === 'lance' || state.weapon === 'chain'
        const weight = state.weapon === 'bow' || casting ? .04 : .15
        point.x += (hit.x - to.x) * kick * weight
        point.z += (hit.z - to.z) * kick * weight
        model.rotation.y += kick * Math.atan2(hit.x - to.x, hit.z - to.z)
      }
      contact.setMatrixAt(count++, matrix.makeTranslation(point.x, .023, point.z))
    }
    const p = state.anchor ? flame(state) : actors.get('hero').model.position
    brand.visible = !state.out
    const brandX = state.wax ? 0 : state.anchor ? .47 * plantedSide : .47
    const brandZ = state.wax ? 0 : state.anchor ? -.46 * plantedSide : -.06
    brand.position.set(p.x + brandX, 0, p.z + brandZ)
    contact.count = count
    contact.instanceMatrix.needsUpdate = true
  }
  function keeperModel() {
    return actors.get('hero').model
  }
  return {assemble, move, brand, keeperModel}
}
