import {same} from '../crawl/rooms.js'
import {inTorchlight} from './torch.js'

// Stamped tiles pulse when the player finishes the turn. A planted torch seals
// nearby vents while it stays alight. The first hall has no environmental tax.
const seams = [
  ['Wax flood', 2, [[2,4],[3,4],[5,4],[6,4]]],
  ['Salt rift', 3, [[3,2],[3,3],[3,4],[5,4],[5,5],[5,6]]],
  ['Black tide', 3, [[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4]]],
  ['Kiln jets', 4, [[2,2],[4,2],[6,2],[3,4],[5,4],[2,6],[4,6],[6,6]]],
  ['Heartfire', 5, [[3,3],[3,4],[3,5],[4,3],[4,5],[5,3],[5,4],[5,5]]]
]

export function fault(s) {
  const [name, damage, path] = seams[s.floor]
  const tiles = s.room === 0 ? [] : path.map(([x,z]) => ({x:s.seed%2 ? 8-x : x,z}))
    .filter(p=>!s.rocks.some(r=>same(r,p)))
  return {name,damage,tiles}
}

export function trapDamage(s, p) {
  if (!s.foes.length || !s.trap?.tiles.some(cell => same(cell,p))) return 0
  if (s.relics.includes(3) || (s.anchor && inTorchlight(s,p))) return 0
  return s.trap.damage
}
