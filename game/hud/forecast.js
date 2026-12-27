import { attackPreview, torchPreview } from '../combat/intent.js'
import {castError, storeHeat, waxChoices, landings} from '../combat/wax-double.js'
import {moldPanel} from './mold.js'
import {forge, station, canBreakSeal} from '../crawl/hidden-forge.js'
import {weapons} from '../combat/strike.js'

function damageLine(hit) {
  if (!hit.reach) return 'Out of reach'
  const suffix = hit.kills ? ' · ' + hit.kills + ' lethal' : ''
  const trade = hit.exposure ? ' · Risk ' + hit.exposure : ''
  return 'Hit for ' + hit.damage + suffix + trade
}

export function forecastPanel(state, id, casting) {
  if(state.room===forge){
    const weapon=weapons[state.brand?.weapon ?? state.weapon].name
    const title=state.brand ? state.brand.name+' bound' : 'One binding'
    return '<small>'+title+'</small><h2>'+weapon+'</h2>'+
      '<p class="gold">Blaze · Shatter</p><p>Next strike +6 power</p>'+
      '<div class="line"></div><p class="steel">Stillwater · Melt</p>'+
      '<p>Cancel non-royal aim</p>'
  }
  const target = state.foes.find(foe => foe.id === id)
  const hit = attackPreview(state, target)
  const mode = state.out ? 'Flame out' : state.anchor ? 'Planted · 4 tiles' : 'Carry · 2 tiles'
  const change = state.out ? 'Relight' : state.anchor ? 'Recall' : 'Plant'
  const light = torchPreview(state)
  let content = ''
  if (!state.wax) {
    content = '<small>Torch · '+ mode + '</small>'
    if (state.foes.length) content += '<p class="gold">'+ change+' · '+light.before+' → '+light.after+' lit'+(light.cost?' · Risk '+light.cost:'')+'</p>'
  }
  content += moldPanel(state, casting)
  if(!state.wax) content += '<p class="steel">LIT +50% · Shadow armor ½</p>'
  if (!hit) return content + (state.result ? '' : '<p>Walk over loot to collect.</p>')
  if(!state.wax || hit.reach)content += '<p>' + hit.name + ' · ' + hit.hp + ' HP</p>'
  if(!state.wax || hit.reach)content += '<p class="gold">' + damageLine(hit) + '</p>'
  if (target.snuff) content += '<p>Spend or recall before snuff</p>'
  return content
}

export function guidance(state, options) {
  if (options.message) return options.message
  if(state.room===forge){
    if(state.brand)return state.brand.name+' bound to '+weapons[state.brand.weapon].name+' · Return to Salt Crossing'
    const anvil=station(state)
    return anvil ? 'B · Bind '+anvil.name+' to '+weapons[state.weapon].name+' for this run'
      : 'Cross to an anvil  /  Q swap weapon  /  B bind once'
  }
  if (options.casting) return 'WASD or click a landing  ·  Leap 2 tiles  /  C cancel'
  const torch = torchPreview(state)
  if (state.wax && !state.result) {
    const {hits,total,heal} = waxChoices(state)
    if(canBreakSeal(state)) return 'Shatter · '+total+' damage + break seal    /    Melt · +'+heal+' HP'
    if (state.foes.some(f=>f.snuff)) return hits.length ? 'Snuffer primed · Shatter or melt now' : 'Snuffer primed · Melt now'
    if (!hits.length) return 'Draw foes into light or melt for +'+heal+' HP'
    if (torch.risk) return '⚠ '+torch.risk+' HP at risk · Shatter, melt or step off red'
    return 'Shatter '+hits.length+(hits.length===1?' foe':' foes')+' for '+total+'     /     Melt for +'+heal+' HP'
  }
  if (!castError(state) && landings(state).length) {
    return '⚠ '+torch.risk+' HP at risk · C Catch '+storeHeat(state).heat+' heat or step off red'
  }
  const splash = state.events.filter(e=>e.kind==='scald')
  if(state.events.some(e=>e.kind==='unseal'))return 'Seal broken · Hidden Forge revealed · '+splash.length+' struck'
  if (splash.length) {
    const sum = splash.reduce((n,e)=>n+e.dealt,0)
    return 'Wax shattered · '+splash.length+' struck · '+sum+' damage'+(state.charged?' · Blaze +6':'')+(torch.risk?' / Risk '+torch.risk+' HP':'')
  }
  const strikes = state.events.filter(event=>event.kind==='cut')
  const combo = strikes.length>1 ? '✦ '+strikes.length+' struck · '+strikes.reduce((n,e)=>n+e.dealt,0)+' damage' : ''
  const risk = torch.risk ? '⚠ Step off red · ' + torch.risk + ' HP at risk' : ''
  const snuff = state.foes.some(f=>f.snuff) ? 'Snuffer primed · F recall or kill it' : ''
  const warn = state.out ? 'Flame out · F relight' : snuff
  if (risk || warn || combo) return [combo,risk,warn].filter(Boolean).join('    /    ')
  const cancelled = state.events.filter(e=>e.kind==='stilled').length
  if (cancelled) return state.note+' · Stillwater stopped '+cancelled
  if (!state.turn) {
    return 'Carry · ' + torch.before + ' lit      /      Plant · ' + torch.after + ' lit'
  }
  return state.note
}
