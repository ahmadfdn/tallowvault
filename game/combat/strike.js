import {distance, inTorchlight} from './torch.js'

export function forecast(state, monster) {
  const weapon = weapons[state.weapon]
  const power = weapon.base + state.temper * 2
  const lit = inTorchlight(state, monster)
  const damage = power * (lit ? 1.5 : 0.5)
  const reach = distance(state.hero, monster) <= weapon.reach
  return {power, lit, damage, reach, lethal: damage >= monster.hp}
}

export function targetsInArc(state, target) {
  const origin = state.hero
  const dx = target.x - origin.x
  const dz = target.z - origin.z
  const additional = state.foes.filter(candidate => {
    if (candidate.id === target.id) return false
    if (state.weapon === 'axe') return forecast(state, candidate).reach
    if (state.weapon !== 'pike') return false
    const x = candidate.x - origin.x
    const z = candidate.z - origin.z
    const ahead = dx * x + dz * z > 0
    const aligned = dx * z === dz * x
    return ahead && aligned && distance(origin, candidate) <= 4
  })
  return [target, ...additional]
}

export const weapons = {
  pike: {name:'Wick pike',base:6,reach:3,trait:'Pierce in a line'},
  axe: {name:'Mold axe',base:10,reach:1.5,trait:'Cleave adjacent'},
  bow: {name:'Salt bow',base:4,reach:6,trait:'Push one tile'}
}

export function strike(s, foe, free) {
  const hits = targetsInArc(s, foe)
  for (const victim of hits) {
    const {damage, lit} = forecast(s, victim)
    const {x, z, id, hp} = victim
    victim.hp = Math.max(0, hp - damage)
    s.events.push({
      kind:'cut', x, z, damage, lit, id,
      dealt: hp - victim.hp, killed: victim.hp === 0
    })
    if (victim.hp > 0) continue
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
  if (s.weapon === 'bow' && foe.hp && foe.type !== 'regent') {
    const destination = {
      x: foe.x + Math.sign(foe.x - s.hero.x),
      z: foe.z + Math.sign(foe.z - s.hero.z)
    }
    if (free(s, destination)) Object.assign(foe, destination)
  }
  s.foes = s.foes.filter(enemy => enemy.hp > 0)
  const impact = s.events[0]
  const message = impact.lit ? 'LIT +50%' : 'Shadow armor'
  const extra = hits.length > 1 ? ' · ' + hits.length + ' struck' : ''
  return message + ' · ' + impact.damage + ' damage' + extra
}
