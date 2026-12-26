export function flame(s) {
  return s.anchor || s.hero
}

export function radius(s) {
  return s.anchor ? 4 : 2
}

export function distance(a,b) {
  return Math.hypot(a.x-b.x, a.z-b.z)
}

export function inTorchlight(s, tile) {
  return distance(flame(s), tile) <= radius(s)
}

export function plantOrRecall(s) {
  s.anchor = s.anchor ? null : {x:s.hero.x, z:s.hero.z}
  return s.anchor ? 'Torch planted · radius 4' : 'Torch recalled · radius 2'
}
