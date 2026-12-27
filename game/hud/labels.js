import {forecast} from '../combat/strike.js'
import {landings} from '../combat/wax-double.js'
import {forge,anvils,crossing,seal,canBreakSeal} from '../crawl/hidden-forge.js'

export function labels(s,view,target,casting){
  const occupied = []
  const bodies = [s.hero, ...s.foes].map(actor => view.screen(actor, 1))
  if (s.wax) {
    bodies.push(view.screen(s.anchor, 1.25))
    bodies.push(view.screen(s.hero, 1.38))
  }
  const markup = []
  const unit = innerWidth / 1280
  const lower = innerHeight * .84
  const avoid = ['objective', 'map', 'options', 'pack'].map(id =>
    document.getElementById(id).getBoundingClientRect())

  function available(x, y, width, height) {
    if (x < width || x > innerWidth - width || y > lower || y < height + 5) return false
    if (avoid.some(rect => x + width > rect.left && x - width < rect.right &&
        y > rect.top && y - height < rect.bottom)) return false
    if (occupied.some(rect => Math.abs(rect.x - x) < rect.width + width &&
        y > rect.top && y - height < rect.bottom)) return false
    return !bodies.some(([a,b]) => Math.abs(a - x) < width + 23 * unit &&
      Math.abs(b - y + height / 2) < innerHeight * .068)
  }

  function place(point, elevation, classes, caption, width, attributes = '') {
    const [cx, cy] = view.screen(point, elevation)
    const gap = unit * 39
    const half = unit * width / 2
    const direction = cx > innerWidth / 2 ? 1 : -1
    let location
    const selected = classes.includes('target')
    const crowded = s.wax && selected && !available(cx,cy,half,gap)
    if (crowded) {
      const below = view.screen(point,-.94)[1]
      if (available(cx,below,half,gap)) location = {x:cx,y:below}
    }
    for (const row of [0, -1, 1, -2, 2, -3]) {
      if (location) break
      const y = Math.min(lower, Math.max(gap + 4, cy + gap * row))
      for (const column of [0, 1, -1, 2, -2]) {
        const x = cx + direction * column * (half + unit * 32)
        if (!available(x, y, half, gap)) continue
        location = {x, y}
        break
      }
      if (location) break
    }
    const x = Math.max(half+13,Math.min(innerWidth-half-13,location?.x ?? cx))
    const y = Math.max(gap+13,Math.min(location?.y ?? cy,lower))
    occupied.push({x, width:half, top:y - gap, bottom:y + 2})
    const style = 'left:' + x + 'px;top:' + y + 'px'
    markup.push('<span ' + attributes + ' class="' + classes + '" style="' + style + '">' + caption + '</span>')
  }

  if (s.wax) place(s.anchor,2.58,'door wax','Wax double · '+s.wax,155)
  if (casting) {
    for (const tile of landings(s)) {
      const key = tile.x>s.hero.x?'D':tile.x<s.hero.x?'A':tile.z>s.hero.z?'S':'W'
      const [x,y] = view.screen(tile,.09)
      const value = key+(tile.risk?' −'+tile.risk:'')
      markup.push('<span class="door leap" style="left:'+x+'px;top:'+y+'px">'+value+'</span>')
    }
  }
  for (const enemy of s.foes) {
    const {lit, reach, damage} = forecast(s, enemy)
    const badge = lit ? '✦ LIT +50%' : '⬟ SHADOW'
    const threat = enemy.snuff ? 'SNUFF! ' : enemy.aim ? '! ' : ''
    const impact = s.events.find(event => ['cut','scald'].includes(event.kind) && event.id === enemy.id)
    const amount = reach ? ' · ' + damage : ''
    const loss = impact ? '<b class="wound">−' + impact.dealt + '</b>' : ''
    const bar = '<div class="bar"><i style="width:' + (100 * enemy.hp / enemy.max) + '%"></i></div>'
    const elevation = enemy.type === 'regent' ? 4.1 : ['brute','sentinel'].includes(enemy.type) ? 2.22 : 1.85
    const style = 'tag' + (lit ? ' lit' : '') + (target === enemy.id ? ' target' : '')
    const width = impact ? 188 : reach ? 126 : 100
    place(enemy, elevation, style, loss + threat + badge + amount + bar, width+(enemy.snuff?64:0), 'data-id="' + enemy.id + '"')
  }
  for (const event of s.events) {
    if(!['cut','scald'].includes(event.kind)||!event.killed)continue
    place(event,1.2,'fallen','−'+event.dealt+' ✦',84)
  }
  if(s.room===forge && !s.brand){
    for(const a of anvils)place(a,.57,'door anvil '+a.name,a.name,152)
  }
  if(s.room===crossing && !s.bridge && s.foes.length && (!s.moldSpent || s.wax)){
    place(seal,.34,'door '+(canBreakSeal(s)?'open':''),'Seal',80)
  }
  for (const door of s.doors) {
    const open = s.foes.length === 0
    const marker = open ? '↗ ' : '× '
    place(door, door.x===8 ? .08 : .32, open ? 'door open' : 'door', marker + door.label, 104)
  }
  return markup.join('')
}
