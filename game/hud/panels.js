import {minimap} from './map.js'
import {inventory} from './inventory.js'
import {labels} from './labels.js'
import {chambers,floors} from '../crawl/rooms.js'
import {forecast} from '../combat/strike.js'
import {incoming} from '../combat/monsters.js'

const el=id=>document.getElementById(id)
function action(id,key,name,primary=false){
  return '<button data-action="'+id+'" class="'+(primary?'primary':'')+'"><kbd>'+key+'</kbd>'+name+'</button>'
}
export function paint(s,opts,view){
  el('vital').innerHTML='<div class="meter"><i style="width:'+100*s.hp/s.max+'%"></i></div>♥ '+s.hp+' / '+s.max
  el('objective').innerHTML='<small>'+floors[s.floor]+'</small><h2>'+chambers[s.room]+'</h2><p>'+
    (s.result==='won'?'Heart recovered':s.room===8?'Slay the Tithe King':s.foes.length?'Clear the room to open gates':'Step on an open gate')+'</p>'
  el('map').innerHTML=minimap(s)
  el('pack').innerHTML=inventory(s)
  el('labels').innerHTML=labels(s,view,opts.target)
  const target=s.foes.find(f=>f.id===opts.target)
  const p=target&&forecast(s,target)
  const risk=incoming(s)
  const title=s.anchor?'Planted · 4 tiles':'Carry · 2 tiles'
  const cue=s.anchor?'Recall to move the light':'Plant to light 4 tiles'
  el('options').innerHTML='<small>Torchlight</small><h2>'+title+'</h2><p>'+cue+' · 1 turn</p>'+
    '<div class="line"></div><div class="row gold">✦ LIT <b>+50% DMG</b></div><div class="row steel">⬟ SHADOW ARMOR <b>½</b></div>'+
    (target?'<div class="line"></div><p>'+target.name+' · '+target.hp+' HP</p><p class="'+(risk?'risk':'gold')+'">'+(p.reach?'Hit for '+p.damage+(p.lethal?' · Lethal':''):'Out of reach')+(risk?' · Risk '+risk:'')+'</p>':'')
  el('toast').textContent=opts.message||(risk?'⚠ Step off red · '+risk+' HP at risk   /   ':'')+s.note
  el('toast').style.color=risk?'#ffb09b':''
  el('belt').innerHTML=action('help','WASD','Move')+action('plant','F',s.anchor?'Recall':'Plant torch',true)+
    action('attack','Space','Strike')+action('swap','Q','Swap')+action('vial','H','Heal')+
    action('temper','T','Forge')+action('pause','Esc','Menu')
  const menu=el('overlay')
  menu.hidden=!(opts.paused||s.result)
  if(menu.hidden){menu.innerHTML='';return}
  const end=s.result
  const body=end?'<p>'+s.cause+'</p><p>'+s.kills+' slain · '+Object.keys(s.visited).length+' rooms · '+s.turn+' turns</p>':
    '<p>Claim the furnace heart on floor 3. Clear each chamber, then step onto a gate. Visit an armory for optional gear.</p>'+
    '<p>Move with WASD or click an adjacent tile. Click foes to hit. Cycle with E, strike with Space. Attacks ignore pillars. Move off red tiles before the next turn.</p>'+
    '<p>F plants or recalls your light. Walk over loot. Q swaps weapons. T spends 3 salt for +2 power. H restores 12 HP. Each takes a turn. X waits.</p>'+
    action('motion','M',opts.reduced?'Still':'Motion')+action('mute','V',opts.muted?'Muted':'Sound')+
    '<input aria-label="Volume" type="range" min="0" max="100" value="'+opts.volume+'"><br>'+action('resume','Esc','Resume',true)
  menu.innerHTML='<div class="modal"><small>Tallowvault · Seed '+s.seed+'</small><h2>'+
    (end==='won'?'Heart reclaimed':end==='lost'?'Wick extinguished':'Expedition paused')+'</h2>'+
    body+action('restart','R','Retry',!!end)+action('new','N','New path')+'</div>'
}
