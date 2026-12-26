import {weapons,reachOf} from '../combat/strike.js'
import {pacts} from '../crawl/oaths.js'
const icons={
  pike:'M6 29L21 14M18 11L29 3L24 16ZM14 13L21 20',
  axe:'M6 29L24 7M9 6Q16 1 24 8L29 17L22 23Q22 13 9 6',
  bow:'M6 3Q28 15 6 29ZM4 16H29M23 12L29 16L23 20',
  chain:'M5 28L13 13Q18 4 25 9L27 13M22 15L27 13L30 19L25 23L20 20Z',
  maul:'M7 29L19 15M8 9L15 2L30 16L23 23Z',
  lance:'M4 28L27 5M9 12L10 22L21 23M9 12L18 3M21 23L30 14'
}
export function inventory(s){
  const w=weapons[s.weapon]
  const rack=s.weapons.map((key,i)=>'<button aria-label="'+weapons[key].name+'" class="'+(key===s.weapon?'chosen':'')+
    '" data-action="gear-'+key+'">'+(i+1)+'<svg viewBox="0 0 32 32"><path d="'+icons[key]+'" stroke="currentColor" stroke-width="2.6" fill="none"/></svg></button>').join('')
  const charms=s.relics.map(i=>'✧ '+pacts[i][0]).join('  ')
  return '<small>Inventory</small><h2><svg viewBox="0 0 32 32"><path d="'+icons[s.weapon]+'" stroke="#ffcf69" stroke-width="2.3" fill="none"/></svg>'+w.name+' +'+s.temper+'</h2>'+
    '<p>'+w.trait+' · Range '+reachOf(s)+'</p>'+
    (s.weapons.length>1?'<div class="rack">'+rack+'</div>':'')+
    (charms?'<p class="charms">'+charms+'</p>':'')+'<div class="line"></div>'+
    '<div class="row"><span class="gold">◆ Salt '+s.salt+'</span><span>Guard '+s.guard+'</span><span>Vials '+s.vials+'</span></div>'
}
