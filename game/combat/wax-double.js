import {inTorchlight} from './torch.js'
import {breakSeal, marked} from '../crawl/hidden-forge.js'
import {crownLimit, dealHit} from './strike.js'
import {incoming} from './monsters.js'
import {free, same, steps} from '../crawl/rooms.js'

// Casting spends a room's mold. Only blows aimed at the abandoned tile
// feed the wax. A different archer's volley can still hit the landing.
export function aimedBlows(s) {
  return s.foes.filter(enemy => enemy.aim?.some(tile => same(tile, s.hero)))
}

export function castError(s, destination) {
  if (s.result || !s.foes.length) return 'No active fight'
  if (s.moldSpent) return 'Mold spent · renews next room'
  if (s.out) return 'Relight with F first'
  if (s.anchor) return 'Recall with F before casting'
  if (!aimedBlows(s).length) return 'Cast when a red attack targets you'
  if (!destination) return ''
  const dx = Math.abs(destination.x - s.hero.x)
  const dz = Math.abs(destination.z - s.hero.z)
  if (dx + dz !== 2 || dx * dz !== 0) return 'Leap two tiles along one axis'
  if (!free(s, destination) || s.doors.some(d => same(d, destination))) {
    return 'Landing blocked · choose another direction'
  }
  return ''
}

export function storeHeat(s) {
  const blows = aimedBlows(s)
  const power = blows.reduce((sum, f) => sum + f.power, 0)
  // Pouring wax over a live vent traps its heat, including under Cinder veil.
  const vent = s.trap.tiles.some(tile => same(tile, s.hero)) ? s.trap.damage : 0
  return {heat:Math.min(12, power + vent), vent, sources:blows.map(f => f.id)}
}

export function landings(s) {
  if (castError(s)) return []
  const {sources} = storeHeat(s)
  const foes = s.foes.filter(f => !sources.includes(f.id))
  const options = []
  for (const step of steps) {
    const x = s.hero.x + 2 * step.x
    const z = s.hero.z + 2 * step.z
    if (castError(s, {x,z})) continue
    const risk = incoming({...s, anchor:s.hero, foes}, {x,z})
    options.push({x,z,risk})
  }
  return options
}

export function castDouble(s, destination) {
  const {heat, vent, sources} = storeHeat(s)
  s.anchor = {...s.hero}
  s.hero = {x:destination.x, z:destination.z}
  s.wax = heat
  s.moldSpent = true
  s.events.push({kind:'cast', ...s.anchor, heat, vent, sources})
  return 'Wax caught ' + sources.length + ' · ' + heat + ' heat'
}

// Preview the same crown limit, overkill, cancelled intents and exposed
// vents that the normal enemy turn will resolve after the torch returns.
export function waxChoices(s) {
  if (!s.wax) return null
  const hits = []
  let total = 0
  const survivors = []
  for (const foe of s.foes) {
    if (!inTorchlight(s, foe)) {
      survivors.push(foe)
      continue
    }
    const damage = crownLimit(foe, 2 * s.wax)
    const dealt = Math.min(foe.hp, damage)
    hits.push({foe, damage, dealt})
    total += dealt
    if (foe.hp > damage) survivors.push(foe)
  }
  const returned = {...s, anchor:null}
  return {
    heal:Math.min(s.wax, s.max - s.hp),
    meltRisk:incoming(marked(s,'Stillwater') ?
      {...returned,foes:s.foes.map(f=>f.type==='regent'?f:{...f,aim:null})} : returned),
    burstRisk:incoming({...returned, foes:survivors}),
    hits, total
  }
}

export function releaseWax(s, shatter) {
  const {hits, total, heal} = waxChoices(s)
  const kind = shatter ? 'shatter' : 'melt'
  s.events.push({kind, ...s.anchor, heat:s.wax})
  if (shatter) {
    breakSeal(s)
    if (marked(s,'Blaze')) s.charged = true
    for (const {foe, damage} of hits) dealHit(s, foe, damage, true, 'scald')
    s.foes = s.foes.filter(f => f.hp > 0)
  } else {
    s.hp += heal
    if (marked(s,'Stillwater')) {
      for (const foe of s.foes) {
        if (foe.type==='regent' || !foe.aim) continue
        foe.aim = null
        s.events.push({kind:'stilled',id:foe.id})
      }
    }
  }
  delete s.wax
  s.anchor = null
  return shatter ? 'Shattered · ' + total + ' damage' : 'Melted · +' + heal + ' HP'
}
