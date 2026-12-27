import {plantOrRecall,distance} from '../combat/torch.js'
import {castError, castDouble, releaseWax, waxChoices} from '../combat/wax-double.js'
import {canBreakSeal, station, bindWeapon, forge} from './hidden-forge.js'
import {forecast,strike,weapons} from '../combat/strike.js'
import {enemyTurn} from '../combat/monsters.js'
import {free,same,at} from './rooms.js'
import {enter} from './expedition.js'
import {takeLoot,drink,sharpen} from './loot.js'
import {claim} from './oaths.js'

export function refusal(state, action) {
  if (state.result) return 'Run ended'
  if (action?.cast) return castError(state, action.cast)
  switch (action) {
    case 'shatter':
      if (!state.wax) return 'No wax double'
      return waxChoices(state).hits.length || canBreakSeal(state) ? '' : 'Draw a foe into the light first'
    case 'bind': return station(state) ? '' : 'Stand on an unused anvil'
    case 'plant':
    case 'wait': return ''
    case 'vial':
      if (!state.vials) return 'Out of vials'
      return state.hp >= state.max ? 'Already at full health' : ''
    case 'temper': return state.temper >= 5 ? 'Forge at maximum' : state.salt < 3 ? 'Forge needs 3 salt' : ''
    case 'swap': return state.weapons.length < 2 ? 'Find gear in a chest' : ''
  }
  if (typeof action === 'string' && action.startsWith('gear-')) {
    const key = action.slice(5)
    if (!state.weapons.includes(key)) return 'Weapon not found'
    return key === state.weapon ? 'Already equipped' : ''
  }
  if (action?.attack !== undefined) {
    const enemy = state.foes.find(f => f.id === action.attack)
    if (!enemy) return 'No target'
    if (!forecast(state, enemy).reach) return 'Out of reach · move closer'
    return ''
  }
  if (!action || !Number.isInteger(action.x) || !Number.isInteger(action.z) ||
      distance(state.hero, action) !== 1) return 'Move one tile with WASD'
  if (state.wax && same(state.anchor, action)) return 'Solid wax · F melt or C shatter'
  if (!free(state, action)) return 'Blocked tile'
  const locked = state.foes.length && state.doors.some(d => same(d, action))
  return locked ? 'Defeat the monsters to open gates' : ''
}

function crossThreshold(state, door) {
  const arrival = door.to === forge || state.room === forge ? at(4,7)
    : door.x === 0 ? at(7,4) : door.x === 8 ? at(1,4)
    : door.z === 8 ? at(4,1) : at(4,7)
  enter(state, door.to, arrival)
  const prize = takeLoot(state)
  if (prize) state.note = 'Arrival · ' + prize
  else if (state.room === forge) state.note = 'Cross the span · choose one anvil'
  else if (!state.foes.length) state.note = 'Room cleared · choose a gate'
}

function resolveAction(state, action) {
  if (typeof action === 'string' && action.startsWith('gear-')) {
    state.weapon = action.slice(5)
    return 'Equipped ' + weapons[state.weapon].name
  }
  switch (action) {
    case 'shatter': return releaseWax(state, true)
    case 'bind': return bindWeapon(state)
    case 'plant': return state.wax ? releaseWax(state, false) : plantOrRecall(state)
    case 'vial': return drink(state)
    case 'temper': return sharpen(state)
    case 'wait': return 'Held position'
    case 'swap': {
      const index = state.weapons.indexOf(state.weapon)
      state.weapon = state.weapons[(index + 1) % state.weapons.length]
      return 'Equipped ' + state.weapon
    }
  }
  if (action.cast) {
    const note = castDouble(state, action.cast)
    const loot = takeLoot(state)
    return loot ? note + ' · ' + loot : note
  }
  if (action.attack !== undefined) {
    const enemy = state.foes.find(f => f.id === action.attack)
    return strike(state, enemy, free)
  }
  state.hero = at(action.x, action.z)
  return takeLoot(state) || (state.anchor ? 'Torch remains planted' : 'Carrying torch')
}

export function turn(state, action) {
  if (refusal(state, action)) return false
  state.events = []
  state.turn += 1
  const door = state.doors.find(d => same(d, action))
  if (door) {
    crossThreshold(state, door)
    return true
  }
  const fighting = state.foes.length > 0
  state.note = resolveAction(state, action)
  if (fighting && !state.foes.length) state.note = claim(state) || state.note
  if (!state.foes.length && state.heart) {
    state.result = 'won'
    state.cause = 'Tithe King and guards slain · Heart recovered'
  } else {
    enemyTurn(state)
    const damage = state.events.filter(e => e.kind === 'hurt').reduce((n, e) => n + e.damage, 0)
    if (damage) state.note += ' · Lost ' + damage + ' HP'
  }
  return true
}
