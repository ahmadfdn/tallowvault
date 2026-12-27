import {forge,anvils,crossing,seal} from '../crawl/hidden-forge.js'

export function minimap(s){
  const cell=(p,c,r=8)=>'<rect x="'+(p.x*10+5-r/2)+'" y="'+(p.z*10+5-r/2)+'" width="'+r+'" height="'+r+'" fill="'+c+'"/>'
  let svg=''
  for(let i=0;i<81;i++)svg+=cell({x:i%9,z:Math.floor(i/9)},'#234746')
  for(const p of s.rocks)svg+=cell(p,'#081317')
  if(s.room===forge && !s.brand)for(const a of anvils)svg+=cell(a,a.color)
  if(s.room===crossing && !s.bridge)svg+=cell(seal,'#ffb04c')
  for(const p of s.doors)svg+=cell(p,s.foes.length?'#bca67f':'#66fce4')
  for(const p of s.drops)svg+=cell(p,'#ffcc4a',5)
  for(const p of s.foes)svg+=cell(p,'#ff6148',7)
  if(s.anchor)svg+=cell(s.anchor,'#ff8e00')
  const count=s.foes.length===1?'1 foe':s.foes.length+' foes'
  return '<small>Floor 0'+(s.floor+1)+' / 05</small><svg viewBox="0 0 90 90">'+svg+cell(s.hero,'#fffdeb')+'</svg><p>Turn '+s.turn.toLocaleString('en-US')+' · '+count+'</p>'
}
