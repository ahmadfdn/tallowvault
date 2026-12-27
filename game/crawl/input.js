import { steps, shift, same, inside } from './rooms.js'

const commands = {
  f:'plant', c:'cast', e:'next', ' ':'attack', q:'swap',
  h:'vial', t:'temper', b:'bind', x:'wait', escape:'pause',
  r:'restart', n:'new', v:'mute', m:'motion'
}
const arrows = ['arrowup','arrowright','arrowdown','arrowleft']

function keyAction(event, state) {
  const key = event.key.toLowerCase()
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.target.tagName === 'INPUT' && arrows.includes(key)) return
  if (event.target.tagName === 'BUTTON' && key === ' ') return
  if (/^[1-6]$/.test(key)) return 'gear-' + (state.weapons[Number(key)-1] || '')
  const axis = arrows.includes(key) ? arrows.indexOf(key) : ['w','d','s','a'].indexOf(key)
  if (axis !== -1) return shift(state.hero, steps[axis])
  return commands[key]
}

function pick(event, state, view) {
  const label = event.target.closest('[data-id]')
  if (label) return {attack:Number(label.dataset.id)}
  const tile = view.tile(event.clientX, event.clientY)
  let candidate
  let minimum = innerHeight * .044
  for (const foe of state.foes) {
    const [x,y] = view.screen(foe, .79)
    const offset = Math.hypot(event.clientX - x, .72 * (event.clientY - y))
    if (offset < minimum) {
      candidate = foe
      minimum = offset
    }
  }
  candidate ??= state.foes.find(foe => same(foe, tile))
  return candidate ? {attack:candidate.id} : tile
}

export function controls(read, view, options, act, preview) {
  const playing = () => !options.paused && !read().result
  const held = new Set()
  addEventListener('keydown', event => {
    const command = keyAction(event, read())
    if (!command) return
    event.preventDefault()
    if (event.repeat || held.has(event.code)) return
    held.add(event.code)
    view.hover(null)
    act(command)
  })
  addEventListener('keyup', event => held.delete(event.code))
  addEventListener('blur', () => {
    held.clear()
    if (playing() && options.casting) act('cast')
    if (playing()) act('pause')
  })
  addEventListener('click', event => {
    const button = event.target.closest('[data-action]')
    if (button) {
      if (event.detail > 0) button.blur()
      act(button.dataset.action)
    } else if (playing()) {
      const command = options.casting ? view.tile(event.clientX,event.clientY) : pick(event, read(), view)
      act(command)
    }
  })
  addEventListener('pointermove', event => {
    if (!playing() || event.target.closest('button')) {
      view.hover(null)
      return
    }
    const action = pick(event, read(), view)
    view.hover(inside(action) ? action : null)
    if (action.attack !== undefined) preview(action.attack)
  })
  addEventListener('input', event => {
    if (event.target.type === 'range') options.volume = Number(event.target.value)
  })
}
