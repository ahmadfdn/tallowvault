import { distance, quench } from './torch.js'
import { trapDamage } from './hazards.js'
import { same, free, steps, shift, inside } from '../crawl/rooms.js'

const roster = {
  husk: {name:'Wax husk', health:12, hit:3, range:1.5},
  brute: {name:'Moldbreaker', health:21, hit:6, range:1.5},
  archer: {name:'Salt seer', health:10, hit:4, range:5},
  snuffer: {name:'Wick snuffer', health:13, hit:4, range:2},
  sentinel: {name:'Vault elite', health:28, hit:7, range:2},
  regent: {name:'The Tithe King', health:104, hit:9, range:5}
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

export function attackPattern(enemy, hero) {
  const danger = [{x:hero.x, z:hero.z}]
  if (enemy.type === 'sentinel') {
    for (let i = 1; i <= 2; i++) {
      danger.push(shift(hero,{x:i,z:0}),shift(hero,{x:-i,z:0}))
    }
  } else if (enemy.type === 'regent') {
    // Phase I sweeps a row. The broken crown sends two diagonal fault lines instead.
    for (let x=0; x<9; x++) {
      if (x === hero.x) continue
      const dz = x - hero.x
      if (enemy.hp * 2 > enemy.max) danger.push({x,z:hero.z})
      else danger.push({x,z:hero.z+dz},{x,z:hero.z-dz})
    }
  }
  return danger.filter(inside)
}

function threatenedDamage(enemy, guard, destination) {
  if (!enemy.aim?.some(tile => same(tile, destination))) return 0
  return Math.max(1, enemy.power - guard)
}

export function incoming(state, destination = state.hero) {
  let total = trapDamage(state, destination)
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
  const burn = trapDamage(state, state.hero)
  if (burn) {
    state.hp = Math.max(0, state.hp - burn)
    state.events.push({kind:'hurt',damage:burn,origin:state.hero,destination:state.hero})
    if (!state.hp) {
      state.result = 'lost'
      state.cause = state.trap.name + ' hit for ' + burn
      return
    }
  }
  const caught = state.events.find(e => e.kind === 'cast')
  for (const enemy of state.foes) {
    if (state.events.some(e=>e.kind==='stilled' && e.id===enemy.id)) continue
    if (caught?.sources.includes(enemy.id)) {
      enemy.aim = null
      continue
    }
    if (enemy.type === 'snuffer' && !enemy.aim && quench(state, enemy)) continue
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
