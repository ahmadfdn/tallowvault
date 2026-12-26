import { inTorchlight } from './torch.js'
import { incoming } from './monsters.js'
import { forecast, targetsInArc } from './strike.js'

// Threats belong to tiles. Killing the attacker cancels its pending strike.
export function attackPreview(state, target) {
  if (!target) return null
  const forecastHit = forecast(state, target)
  const victims = targetsInArc(state, target)
  const killed = victims.filter(foe => forecast(state, foe).lethal)
  const survivors = state.foes.filter(foe => !killed.includes(foe)).map(foe =>
    state.weapon === 'maul' && foe === target && foe.type !== 'regent' ? {...foe,aim:null} : foe)
  const loss = incoming({...state, foes: survivors})
  return {
    ...forecastHit,
    count: victims.length,
    kills: killed.length,
    exposure: loss,
    name: target.name,
    hp: target.hp,
    target: target.id
  }
}

export function torchPreview(state) {
  const anchor = state.anchor ? null : {...state.hero}
  const projected = {...state, anchor: state.out ? null : anchor, out:false}
  let before = 0
  let after = 0
  for (const foe of state.foes) {
    if (inTorchlight(state, foe)) before++
    if (inTorchlight(projected, foe)) after++
  }
  return {before, after, risk: incoming(state), cost:incoming(projected)}
}
