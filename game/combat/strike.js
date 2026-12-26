import {distance, inTorchlight} from './torch.js'

export function forecast(s, foe) {
  const kit = weapons[s.weapon]
  const lit = inTorchlight(s,foe)
  const power = kit.base + 2*s.temper
  const damage = lit ? power*1.5 : power/2
  const reach = distance(s.hero,foe) <= kit.reach
  return {lit,power,damage,reach, lethal:damage >= foe.hp}
}

export const weapons = {
  pike: {name:'Wick pike',base:6,reach:3,trait:'Pierce in a line'},
  axe: {name:'Mold axe',base:10,reach:1.5,trait:'Cleave adjacent'},
  bow: {name:'Salt bow',base:4,reach:6,trait:'Push one tile'}
}

export function strike(s, foe, free) {
  const {x,z} = s.hero
  const dx = foe.x-x, dz = foe.z-z
  const hits = s.foes.filter(other=>{
    if(other===foe)return true
    if(s.weapon==='axe')return forecast(s,other).reach
    if(s.weapon!=='pike')return false
    const a=other.x-x,b=other.z-z
    return a*dz===b*dx && a*dx+b*dz>0 && Math.hypot(a,b)<=4
  })
  for(const victim of hits) {
    const {damage,lit}=forecast(s,victim)
    victim.hp=Math.max(0,victim.hp-damage)
    s.events.push({kind:'cut',x:victim.x,z:victim.z,damage,lit,id:victim.id})
  }
  if(s.weapon==='bow' && foe.type!=='regent'){
    const end={x:foe.x+Math.sign(dx),z:foe.z+Math.sign(dz)}
    if(free(s,end))Object.assign(foe,end)
  }
  for(const f of s.foes.filter(f=>!f.hp)){
    s.kills++
    if(f.type==='regent')s.heart=true
    else s.drops.push({x:f.x,z:f.z,item:'salt'})
  }
  s.foes=s.foes.filter(f=>f.hp)
  const h=s.events[0]
  return (hits.length>1?'Multi-hit · ':'')+(h.lit?'LIT +50%':'Shadow armor')+' · '+h.damage+' damage'
}
