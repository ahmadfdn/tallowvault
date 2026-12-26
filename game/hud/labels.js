import {forecast} from '../combat/strike.js'

export function labels(s,view,target){
  const occupied = []
  const bodies = [s.hero, ...s.foes].map(actor => view.screen(actor, 1))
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
    for (const row of [0, -1, 1, -2, 2, -3]) {
      const y = Math.min(lower, Math.max(gap + 4, cy + gap * row))
      for (const column of [0, 1, -1, 2, -2]) {
        const x = cx + direction * column * (half + unit * 32)
        if (!available(x, y, half, gap)) continue
        location = {x, y}
        break
      }
      if (location) break
    }
    const {x,y} = location || {x:cx, y:Math.max(gap, Math.min(cy, lower))}
    occupied.push({x, width:half, top:y - gap, bottom:y + 2})
    const style = 'left:' + x + 'px;top:' + y + 'px'
    markup.push('<span ' + attributes + ' class="' + classes + '" style="' + style + '">' + caption + '</span>')
  }

  for (const enemy of s.foes) {
    const {lit, reach, damage} = forecast(s, enemy)
    const badge = lit ? '✦ LIT +50%' : '⬟ SHADOW'
    const threat = enemy.snuff ? 'SNUFF! ' : enemy.aim ? '! ' : ''
    const impact = s.events.find(event => event.kind === 'cut' && event.id === enemy.id)
    const amount = reach ? ' · ' + damage : ''
    const loss = impact ? '<b class="wound">−' + impact.dealt + '</b>' : ''
    const bar = '<div class="bar"><i style="width:' + (100 * enemy.hp / enemy.max) + '%"></i></div>'
    const elevation = enemy.type === 'regent' ? 4.1 : ['brute','sentinel'].includes(enemy.type) ? 2.22 : 1.85
    const style = 'tag' + (lit ? ' lit' : '') + (target === enemy.id ? ' target' : '')
    place(enemy, elevation, style, loss + threat + badge + amount + bar, (impact ? 188 : 140)+(enemy.snuff?64:0), 'data-id="' + enemy.id + '"')
  }
  for (const event of s.events) {
    if(event.kind!=='cut'||!event.killed)continue
    place(event,1.2,'fallen','−'+event.dealt+' ✦',84)
  }
  for (const door of s.doors) {
    const open = s.foes.length === 0
    const marker = open ? '↗ ' : '× '
    place(door, .32, open ? 'door open' : 'door', marker + door.label, 104)
  }
  return markup.join('')
}
