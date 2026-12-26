import { attackPreview, torchPreview } from '../combat/intent.js'

function damageLine(hit) {
  if (!hit.reach) return 'Out of reach'
  const suffix = hit.kills ? ' · ' + hit.kills + ' lethal' : ''
  const trade = hit.exposure ? ' · Risk ' + hit.exposure : ''
  return 'Hit for ' + hit.damage + suffix + trade
}

export function forecastPanel(state, id) {
  const target = state.foes.find(foe => foe.id === id)
  const hit = attackPreview(state, target)
  const mode = state.out ? 'Flame out' : state.anchor ? 'Planted · 4 tiles' : 'Carry · 2 tiles'
  const change = state.out ? 'Relight' : state.anchor ? 'Recall' : 'Plant'
  const radius = state.anchor || state.out ? 2 : 4
  const light = torchPreview(state)
  let content = '<small>Torchlight</small><h2>' + mode + '</h2>'
  content += '<p>' + change + ' · ' + radius + ' tiles · 1 turn</p>'
  if (state.foes.length) content += '<p class="gold">'+ light.before+' lit → '+light.after+' lit'+(light.cost?' · Risk '+light.cost:'')+'</p>'
  content += '<div class="line"></div>'
  content += '<div class="row gold">✦ LIT <b>+50% DMG</b></div>'
  content += '<div class="row steel">⬟ SHADOW ARMOR <b>½</b></div>'
  if (!hit) return content + (state.result ? '' : '<p>Walk over loot to collect.</p>')
  content += '<div class="line"></div>'
  content += '<p>' + hit.name + ' · ' + hit.hp + ' HP</p>'
  content += '<p class="gold">' + damageLine(hit) + '</p>'
  if (target.snuff) content += '<p>Recall or lose your flame</p>'
  return content
}

export function guidance(state, options) {
  if (options.message) return options.message
  const torch = torchPreview(state)
  const strikes = state.events.filter(event=>event.kind==='cut')
  const combo = strikes.length>1 ? '✦ '+strikes.length+' struck · '+strikes.reduce((n,e)=>n+e.dealt,0)+' damage' : ''
  const risk = torch.risk ? '⚠ Step off red · ' + torch.risk + ' HP at risk' : ''
  const snuff = state.foes.some(f=>f.snuff) ? 'Snuffer primed · F recall or kill it' : ''
  const warn = state.out ? 'Flame out · F relight' : snuff
  if (risk || warn || combo) return [combo,risk,warn].filter(Boolean).join('    /    ')
  if (!state.turn) {
    return 'Carry · ' + torch.before + ' lit      /      Plant · ' + torch.after + ' lit'
  }
  return state.note
}
