import {weapons} from '../combat/strike.js'
const icons={
  pike:'M6 29L21 14M18 11L29 3L24 16ZM14 13L21 20',
  axe:'M6 29L24 7M9 6Q16 1 24 8L29 17L22 23Q22 13 9 6',
  bow:'M6 3Q28 15 6 29ZM4 16H29M23 12L29 16L23 20'
}
export function inventory(s){
  const w=weapons[s.weapon]
  return '<small>Inventory</small><h2><svg viewBox="0 0 32 32"><path d="'+icons[s.weapon]+'" stroke="#ffcf69" stroke-width="2.3" fill="none"/></svg>'+w.name+' +'+s.temper+'</h2>'+
    '<p>'+w.trait+' · Range '+w.reach+'</p><div class="line"></div>'+
    '<div class="row"><span class="gold">◆ Salt '+s.salt+'</span><span>Guard '+s.guard+'</span><span>Vials '+s.vials+'</span></div>'
}
