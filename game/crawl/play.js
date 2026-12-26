import { turn, refusal } from './turns.js'
import { begin } from './expedition.js'
import { forecast } from '../combat/strike.js'
import { controls } from './input.js'
import { stage } from '../view/stage.js'
import { paint } from '../hud/panels.js'
import { sound } from '../view/chimes.js'

const query = new URLSearchParams(location.search)
const initialSeed = query.get('seed') === '1709' ? 1709 : 2612
const media = matchMedia('(prefers-reduced-motion: reduce)')
const view = stage(document.querySelector('#crypt'))
const options = {
  paused:false, muted:false, volume:50, reduced:media.matches,
  target:null, message:''
}
let state = begin(initialSeed)

function closestTarget() {
  const firstLegal = state.foes.find(foe => forecast(state, foe).reach)
  return (firstLegal ?? state.foes[0])?.id
}

function refreshHud() {
  view.retarget(options.target)
  const focused = document.activeElement?.dataset.action
  paint(state, options, view)
  if (focused) document.querySelector('[data-action="' + focused + '"]')?.focus()
}

function inspectEnemy(id) {
  if (options.target === id || state.result || options.paused) return
  options.target = id
  options.message = ''
  refreshHud()
}

function restart(alternate) {
  const nextSeed = state.seed === 2612 ? 1709 : 2612
  state = begin(alternate ? nextSeed : state.seed)
  options.paused = false
  options.target = closestTarget()
  view.hover(null)
}

function resolveInput(input) {
  if (input === 'next') {
    if (!state.foes.length) return
    const index = state.foes.findIndex(foe => foe.id === options.target)
    inspectEnemy(state.foes[(index + 1) % state.foes.length].id)
    return
  }
  const action = input === 'attack' ? {attack:options.target ?? -1} : input
  if (turn(state, action)) {
    options.target = closestTarget()
    view.advance(state, options)
    sound(state, options)
  } else {
    options.message = refusal(state, action)
    if (action.attack >= 0) options.target = action.attack
  }
}

function handle(input) {
  options.message = ''
  if ((input === 'restart' || input === 'new') && (options.paused || state.result)) {
    restart(input === 'new')
    view.advance(state, options)
  } else if (state.result) {
    return
  } else if (input === 'motion') {
    options.reduced = !options.reduced
    view.settings(options)
  } else if (input === 'mute') {
    options.muted = !options.muted
  } else if (['pause','help','resume'].includes(input)) {
    options.paused = !options.paused
    view.settings(options)
  } else if (!options.paused) {
    resolveInput(input)
  }
  refreshHud()
}

options.target = closestTarget()
controls(() => state, view, options, handle, inspectEnemy)
addEventListener('resize', refreshHud)
media.addEventListener('change', event => {
  options.reduced = event.matches
  view.settings(options)
  refreshHud()
})
view.advance(state, options)
refreshHud()

// Read-only measurements for local replays. Never accept snapshots as input.
window.vaultReport = () => ({
  state:structuredClone(state),
  metrics:view.report(),
  options:{...options}
})
