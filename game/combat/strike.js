import {distance, inTorchlight} from './torch.js'
import {blazeBonus} from '../crawl/hidden-forge.js'

// Both weapons and molten wax must break the crown before they can kill the king.
export function crownLimit(monster, raw) {
  const middle = monster.max / 2
  if (monster.type !== 'regent' || monster.hp <= middle) return raw
  return Math.min(raw, monster.hp - middle)
}

export function forecast(state, monster) {
  const weapon = weapons[state.weapon]
  const wick = state.anchor && state.relics.includes(0) ? 2 : 0
  const regicide = monster.type === 'regent' && state.relics.includes(4)
  const power = (weapon.base + state.temper * 2 + wick + blazeBonus(state)) * (regicide ? 2 : 1)
  const lit = inTorchlight(state, monster)
  const raw = power * (lit ? 1.5 : 0.5)
  const damage = crownLimit(monster, raw)
  const reach = distance(state.hero, monster) <= reachOf(state)
  return {power, lit, damage, reach, lethal: damage >= monster.hp}
}

export function reachOf(state) {
  const base = weapons[state.weapon].reach
  return base + (base >= 3 && state.relics.includes(2) ? 1 : 0)
}

export function targetsInArc(state, target) {
  const origin = state.hero
  const dx = target.x - origin.x
  const dz = target.z - origin.z
  const additional = state.foes.filter(candidate => {
    if (candidate.id === target.id) return false
    if (state.weapon === 'axe') return forecast(state, candidate).reach
    if (state.weapon === 'chain') return distance(target,candidate) <= 1.5
    if (state.weapon === 'lance') return state.anchor && inTorchlight(state,candidate)
    if (state.weapon !== 'pike') return false
    const x = candidate.x - origin.x
    const z = candidate.z - origin.z
    const ahead = dx * x + dz * z > 0
    const aligned = dx * z === dz * x
    return ahead && aligned && distance(origin, candidate) <= reachOf(state) + 1
  })
  return [target, ...additional]
}

export const weapons = {
  pike: {name:'Wick pike',base:6,reach:3,trait:'Pierce in a line'},
  axe: {name:'Mold axe',base:10,reach:1.5,trait:'Cleave adjacent'},
  bow: {name:'Salt bow',base:4,reach:6,trait:'Push one tile'},
  chain: {name:'Tide flail',base:8,reach:3,trait:'Splash 1 tile'},
  maul: {name:'Bell maul',base:12,reach:2,trait:'Break lesser aim'},
  lance: {name:'Sun fork',base:6,reach:4,trait:'Fan to planted light'}
}

export function dealHit(s, victim, damage, lit, kind) {
  const {x, z, id, hp} = victim
  victim.hp = Math.max(0, hp - damage)
  s.events.push({kind, x, z, damage, lit, id, dealt: hp - victim.hp, killed: !victim.hp})
  if (victim.hp) return
  if (lit && s.relics.includes(1)) s.hp = Math.min(s.max, s.hp + 3)
  s.kills += 1
  if (victim.type === 'regent') {
    s.heart = true
  } else if (s.doors.some(d => d.x === x && d.z === z)) {
    // Salt on an exit would otherwise be lost on the room transition.
    s.salt += 1
  } else {
    s.drops.push({x, z, item:'salt'})
  }
}

export function strike(s, foe, free) {
  const hits = targetsInArc(s, foe)
  for (const victim of hits) {
    const {damage, lit} = forecast(s, victim)
    if (s.weapon === 'maul' && victim.type !== 'regent') victim.aim = null
    dealHit(s, victim, damage, lit, 'cut')
  }
  if (s.weapon === 'bow' && foe.hp && foe.type !== 'regent') {
    const destination = {
      x: foe.x + Math.sign(foe.x - s.hero.x),
      z: foe.z + Math.sign(foe.z - s.hero.z)
    }
    if (free(s, destination)) Object.assign(foe, destination)
  }
  s.foes = s.foes.filter(enemy => enemy.hp > 0)
  if (blazeBonus(s)) delete s.charged
  const impact = s.events[0]
  const message = impact.lit ? 'LIT +50%' : 'Shadow armor'
  const extra = hits.length > 1 ? ' · ' + hits.length + ' struck' : ''
  return message + ' · ' + impact.damage + ' damage' + extra
}
