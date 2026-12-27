import * as T from '../vendor/three.module.min.js'
import { chamber } from '../world/foundry.js'
import { gateAssembly } from '../world/portcullis.js'
import { disposeTree } from '../world/sculpt.js'
import { isometric } from './camera.js'
import { lighting } from './light.js'
import { effects } from './effects.js'
import { procession } from './actors.js'
import { pikeGuide } from './pike-aim.js'
import { weaponContact } from './weapon-contact.js'
import { casting } from './casting.js'
import { furnaceAir } from './furnace-air.js'

export function stage(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const lens = isometric()
  const env = new T.Group()
  const gates = new T.Group()
  scene.add(env, gates)
  scene.fog = new T.Fog(0x111934,20,37)
  const light = lighting(scene)
  const cast = procession(scene)
  const vfx = effects(scene)
  const aim = pikeGuide(scene)
  const contact = weaponContact(scene, lens.camera)
  const wax = casting(scene, lens.camera)
  const air = furnaceAir(scene)
  let state, roomKey, strike
  let stopped = false
  let changedAt = 0
  let lastRender = 0
  let dirtyShadow = true
  let gateKey = ''
  let previousAge = 1

  function draw(now) {
    if (!state) return
    const clock = stopped ? 0 : now / 1000
    const age = stopped ? 1 : Math.max(0, (now - changedAt) / 1000)
    cast.move(state, clock, age, strike)
    vfx.animate(state, cast.brand, clock, age, strike)
    contact.draw(cast.keeperModel(), age)
    wax.draw(state,clock,age)
    air(state,clock,cast.brand)
    // Refresh once more at foot contact so shadows do not stay on the origin tile.
    renderer.shadowMap.needsUpdate = dirtyShadow || (previousAge < .21 && age >= .21)
    dirtyShadow = false
    previousAge = age
    renderer.render(scene, lens.camera)
    lastRender = now
  }

  function resize() {
    lens.resize(innerWidth, innerHeight)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(innerWidth, innerHeight)
    draw(performance.now())
  }
  function settings(options) {
    stopped = options.reduced || options.paused || !!state.result
    if (stopped) vfx.cursor.visible = false
    draw(performance.now())
  }
  function advance(next, options) {
    const key = [next.seed,next.room,next.oaths[next.floor],next.bridge,next.brand?.name].join('/')
    const crossing = next.events.some(e=>e.kind==='enter') || !next.turn
    if (key !== roomKey) {
      disposeTree(env)
      env.add(chamber(next))
      roomKey = key
    }
    const unlocked = next.foes.length === 0
    const gateState = key + '/' + unlocked
    if (gateKey !== gateState) {
      disposeTree(gates)
      gates.add(gateAssembly(next.doors, unlocked))
      gateKey = gateState
    }
    state = next
    strike = next.events.find(event => event.kind === 'cut')
    cast.assemble(state, crossing)
    light(state)
    vfx.update(state)
    wax.place(state)
    contact.arm(state)
    aim(state, options.target)
    dirtyShadow = true
    changedAt = performance.now()
    settings(options)
  }
  function retarget(id, castingNow) {
    const changed = wax.preview(state, castingNow)
    if (state && (aim(state, castingNow ? null : id) || changed)) draw(performance.now())
  }
  function hover(tile) {
    const cursor = vfx.cursor
    const redraw = cursor.visible || tile
    cursor.visible = Boolean(tile)
    if (tile) cursor.position.set(tile.x, .061, tile.z)
    if (redraw && stopped) draw(performance.now())
  }
  function loop(now) {
    if (!document.hidden && !stopped && now - lastRender >= 30) draw(now)
    requestAnimationFrame(loop)
  }
  function report() {
    return {
      ...renderer.info.render, ...renderer.info.memory,
      programs:renderer.info.programs.length,
      pixelRatio:renderer.getPixelRatio()
    }
  }
  addEventListener('resize', resize)
  resize()
  requestAnimationFrame(loop)
  return {advance, settings, hover, retarget, report, ...lens}
}
