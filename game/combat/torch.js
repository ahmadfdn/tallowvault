export function flame(s) {
  return s.anchor || s.hero
}

export function radius(s) {
  if (s.out) return 0
  return s.anchor ? 4 : 2
}

export function distance(a,b) {
  return Math.hypot(a.x-b.x, a.z-b.z)
}

export function inTorchlight(s, tile) {
  return !s.out && distance(flame(s), tile) <= radius(s)
}

export function plantOrRecall(s) {
  if (s.out) {
    s.out = false
    return 'Wick relit · radius 2'
  }
  s.anchor = s.anchor ? null : {x:s.hero.x, z:s.hero.z}
  return s.anchor ? 'Torch planted · radius 4' : 'Torch recalled · radius 2'
}

// The snuffer winds up against a specific planted wick. Recalling it wastes its attack.
export function quench(s, enemy) {
  if (enemy.snuff) {
    enemy.snuff = false
    if (s.anchor) {
      s.anchor = null
      delete s.wax
      s.out = true
      s.events.push({kind:'snuffed'})
    }
    return true
  }
  if (s.anchor && inTorchlight(s, enemy)) {
    enemy.snuff = true
    return true
  }
  return false
}
