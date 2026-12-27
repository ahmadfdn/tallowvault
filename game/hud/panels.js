import {minimap} from './map.js'
import {inventory} from './inventory.js'
import {labels} from './labels.js'
import { objective, routeMap, finish } from './journal.js'
import { forecastPanel, guidance } from './forecast.js'
import {incoming} from '../combat/monsters.js'
import {pacts} from '../crawl/oaths.js'
import {forge,station} from '../crawl/hidden-forge.js'

const el=id=>document.getElementById(id)
function action(id,key,name,primary=false){
  return '<button data-action="'+id+'" class="'+(primary?'primary':'')+'"><kbd>'+key+'</kbd>'+name+'</button>'
}
export function paint(s,opts,view){
  el('vital').innerHTML='<div class="meter"><i style="width:'+100*s.hp/s.max+'%"></i></div>HP '+s.hp+' / '+s.max
  el('objective').innerHTML = objective(s)
  el('map').innerHTML=minimap(s)
  el('pack').innerHTML=inventory(s)
  el('options').innerHTML = forecastPanel(s, opts.target, opts.casting)
  el('options').classList.toggle('charged',!!s.wax)
  el('labels').innerHTML = labels(s, view, opts.target, opts.casting)
  el('toast').textContent = guidance(s, opts)
  el('toast').classList.toggle('danger', incoming(s) > 0)
  el('toast').classList.toggle('casting', !!s.wax || opts.casting)
  const torchKeys = s.wax ? '' : action('plant','F',s.out?'Relight':s.anchor?'Recall':'Plant',true)+
    action('cast','C',opts.casting?'Cancel':'Double')
  el('belt').innerHTML=action('help','WASD','Move')+torchKeys+
    action('attack','Space','Strike')+action('swap','Q','Swap')+action('vial','H','Heal')+
    action('temper','T','Temper')+action('pause','Esc','Menu')
  if(s.room===forge){
    el('belt').innerHTML=action('help','WASD','Move')+action('swap','Q','Swap')+
      (s.brand?'':action('bind','B','Bind',!!station(s)))+action('pause','Esc','Menu')
  }
  const menu=el('overlay')
  menu.hidden=!(opts.paused||s.result)
  el('interface').classList.toggle('reading',!menu.hidden)
  if(menu.hidden){menu.innerHTML='';return}
  const end=s.result
  const body=end ? finish(s) : routeMap(s) +
    '<p>Claim the heart on floor 5. After each hall, choose a vault for armor, a cursed shrine for a relic, or skip both. Take the gate to advance. On the map, follow the white dot. Gold diamonds mark leftover gear or vials. A cross means a sealed branch.</p>'+
    s.relics.map(i=>'<div class="steel">✧ '+pacts[i].join(' · ')+'</div>').join('')+
    '<p>Move with WASD or click an adjacent tile. Click foes to hit. Cycle with E, strike with Space. Attacks ignore pillars. Move off red tiles before the next turn.</p>'+
    '<p>Once per room, carry light onto a red attack. Press C and a direction to leap two tiles. Your wax double catches those attacks, plus heat from the vent beneath it (12 max). C shatters it for twice its heat against each lit foe. F melts it for health. Both return your torch. Snuffers can destroy it.</p>'+
    '<p>F plants, recalls or relights. Planted light seals vents. Walk over loot. Q or 1–6 swaps gear. T spends 3 salt for +2 power per level, up to level 5. H heals 12. X waits. Each costs one turn.</p>'+
    '<p>Shatter near the seal in Salt Crossing. At the forge, B binds one weapon on an anvil. Equip it to charge Blaze on Shatter or interrupt non-royal aim on Melt.</p>'+
    action('motion','M',opts.reduced?'Still':'Motion')+action('mute','V',opts.muted?'Muted':'Sound')+
    '<input aria-label="Volume" type="range" min="0" max="100" value="'+opts.volume+'"><br>'+action('resume','Esc','Resume',true)
  menu.classList.toggle('ending', Boolean(end))
  menu.innerHTML='<div class="modal"><small>Tallowvault · Seed '+s.seed+'</small><h2>'+
    (end==='won'?'Heart reclaimed':end==='lost'?'Wick extinguished':'Expedition paused')+'</h2>'+
    body+action('restart','R','Retry',!!end)+action('new','N','New path')+'</div>'
}
