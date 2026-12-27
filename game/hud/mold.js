import {castError, storeHeat, waxChoices, landings} from '../combat/wax-double.js'
import {canBreakSeal,marked} from '../crawl/hidden-forge.js'

function heatGauge(value) {
  let bars = ''
  for (let j=0;j<12;j++) bars += j<value ? '<i></i>' : '<i class="empty"></i>'
  return '<div class="heat">'+bars+'</div>'
}

function cost(loss) {
  return loss ? '<strong>−'+loss+' HP risk</strong>' : ''
}

export function moldPanel(s, casting) {
  if (s.result) return ''
  if (s.wax) {
    const {hits,total,heal,burstRisk,meltRisk} = waxChoices(s)
    const caught = s.events.find(e=>e.kind==='cast')
    const disabled = hits.length || canBreakSeal(s) ? '' : ' disabled'
    const detail = marked(s,'Blaze') ? 'Shatter · +6 next strike'
      : marked(s,'Stillwater') ? 'Melt · stop non-royal aim' : 'Both recall · 1 turn'
    const note = caught ? 'Caught '+caught.sources.length+(caught.sources.length===1?' hit':' hits') : 'Planted'
    return '<div class="mold">'+
      '<small class="row">Wax double <b>'+s.wax+' heat</b></small>'+
      heatGauge(s.wax)+
      '<p>'+note+' · '+hits.length+' lit · 4 tiles</p>'+
      '<button class="pick" data-action="cast"'+disabled+'><kbd>C</kbd>Shatter <b>'+total+' DMG</b></button>'+
      cost(burstRisk)+
      '<button class="pick" data-action="plant"><kbd>F</kbd>Melt <b>+'+heal+' HP</b></button>'+
      cost(meltRisk)+
      (s.brand?'<p>'+detail+'</p>':'')+'</div>'
  }
  if (!s.foes.length) return ''
  if (s.moldSpent) return '<p>Mold spent · next room</p>'
  if (s.out || s.anchor) return ''
  if (castError(s)) return '<p class="steel">C · Cast a double on red</p>'
  const {heat,vent} = storeHeat(s)
  const choices = landings(s)
  if (!choices.length) return '<p>No landing · step off red</p>'
  return '<div class="ready"><small>Wax double · '+heat+' heat</small>'+
    '<p>'+(casting?'WASD · Leap 2 tiles':'C · Leave wax, leap 2 tiles')+'</p>'+
    (vent?'<p>Includes +'+vent+' vent heat</p>':'')+
    '<p>Then shatter or melt to heal</p></div>'
}
