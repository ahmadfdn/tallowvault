import { distance } from './torch.js'
import { same, free, steps, shift, inside } from '../crawl/rooms.js'

const roster = {
  husk: {name:'Wax husk', health:12, hit:3, range:1.5},
  brute: {name:'Moldbreaker', health:21, hit:6, range:1.5},
  archer: {name:'Salt seer', health:10, hit:4, range:5},
  regent: {name:'The Tithe King', health:52, hit:9, range:2.5}
}

export function spawn(type, x, z, id, floor) {
  const archetype = roster[type]
  const max = archetype.health + floor * 3
  return {
    id, type, name:archetype.name,
    x, z, max, hp:max,
    power: archetype.hit + floor,
    reach: archetype.range,
    aim: null
  }
}

// Flood out from the player, preserving the compass order at equal distance.
// An enemy moves to the nearest open neighbor on a shortest path.
function approach(state, actor) {
  const frontier = [state.hero]
  const visited = new Set()
  for (const tile of frontier) {
    if (tile !== state.hero && distance(actor, tile) === 1) return tile
    for (const direction of steps) {
      const candidate = shift(tile, direction)
      if (!free(state, candidate)) continue
      const index = candidate.z * 9 + candidate.x
      if (visited.has(index)) continue
      visited.add(index)
      frontier.push(candidate)
    }
  }
  return null
}

function attackPattern(enemy, hero) {
  const danger = [{x:hero.x, z:hero.z}]
  if (enemy.type !== 'regent') return danger
  for (const step of steps) danger.push(shift(hero, step))
  // In the second phase the crown slam also reaches the four corners.
  if (enemy.hp * 2 <= enemy.max) {
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) danger.push(shift(hero, {x,z}))
    }
  }
  return danger.filter(inside)
}

function threatenedDamage(enemy, guard, destination) {
  if (!enemy.aim?.some(tile => same(tile, destination))) return 0
  return Math.max(1, enemy.power - guard)
}

export function incoming(state, destination = state.hero) {
  let total = 0
  for (const foe of state.foes) total += threatenedDamage(foe, state.guard, destination)
  return total
}

function releaseAttack(state, enemy) {
  const damage = threatenedDamage(enemy, state.guard, state.hero)
  const origin = {x:enemy.x, z:enemy.z}
  const destination = enemy.aim[0]
  enemy.aim = null
  const kind = damage > 0 ? 'hurt' : 'dodge'
  state.events.push({kind, damage, id:enemy.id, origin, destination})
  state.hp = Math.max(0, state.hp - damage)
  if (state.hp === 0) {
    state.result = 'lost'
    state.cause = enemy.name + ' hit for ' + damage
  }
}

export function enemyTurn(state) {
  for (const enemy of state.foes) {
    if (enemy.aim) {
      releaseAttack(state, enemy)
      if (state.result) return
    } else if (distance(enemy, state.hero) <= enemy.reach) {
      enemy.aim = attackPattern(enemy, state.hero)
      state.events.push({kind:'aim', id:enemy.id})
    } else {
      const next = approach(state, enemy)
      if (next) Object.assign(enemy, next)
    }
  }
}
