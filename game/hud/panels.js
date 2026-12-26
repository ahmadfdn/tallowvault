import {minimap} from './map.js'
import {inventory} from './inventory.js'
import {labels} from './labels.js'
import { objective, routeMap, finish } from './journal.js'
import { forecastPanel, guidance } from './forecast.js'
import {incoming} from '../combat/monsters.js'

const el=id=>document.getElementById(id)
function action(id,key,name,primary=false){
  return '<button data-action="'+id+'" class="'+(primary?'primary':'')+'"><kbd>'+key+'</kbd>'+name+'</button>'
}
export function paint(s,opts,view){
  el('vital').innerHTML='<div class="meter"><i style="width:'+100*s.hp/s.max+'%"></i></div>♥ '+s.hp+' / '+s.max
  el('objective').innerHTML = objective(s)
  el('map').innerHTML=minimap(s)
  el('pack').innerHTML=inventory(s)
  el('options').innerHTML = forecastPanel(s, opts.target)
  el('labels').innerHTML = labels(s, view, opts.target)
  el('toast').textContent = guidance(s, opts)
  el('toast').classList.toggle('danger', incoming(s) > 0)
  el('belt').innerHTML=action('help','WASD','Move')+action('plant','F',s.anchor?'Recall':'Plant torch',true)+
    action('attack','Space','Strike')+action('swap','Q','Swap')+action('vial','H','Heal')+
    action('temper','T','Forge')+action('pause','Esc','Menu')
  const menu=el('overlay')
  menu.hidden=!(opts.paused||s.result)
  if(menu.hidden){menu.innerHTML='';return}
  const end=s.result
  const body=end ? finish(s) : routeMap(s) +
    '<p>Claim the furnace heart on floor 3. Clear each chamber, then step onto a gate. Visit an armory for optional gear.</p>'+
    '<p>Move with WASD or click an adjacent tile. Click foes to hit. Cycle with E, strike with Space. Attacks ignore pillars. Move off red tiles before the next turn.</p>'+
    '<p>F plants or recalls your light. Take gear and salt by walking over loot. Q swaps gear, T spends 3 salt for +2 power, H restores up to 12 HP. X waits. Each costs one turn.</p>'+
    action('motion','M',opts.reduced?'Still':'Motion')+action('mute','V',opts.muted?'Muted':'Sound')+
    '<input aria-label="Volume" type="range" min="0" max="100" value="'+opts.volume+'"><br>'+action('resume','Esc','Resume',true)
  menu.classList.toggle('ending', Boolean(end))
  menu.innerHTML='<div class="modal"><small>Tallowvault · Seed '+s.seed+'</small><h2>'+
    (end==='won'?'Heart reclaimed':end==='lost'?'Wick extinguished':'Expedition paused')+'</h2>'+
    body+action('restart','R','Retry',!!end)+action('new','N','New path')+'</div>'
}
