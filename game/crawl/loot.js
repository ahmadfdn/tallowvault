import {weapons} from '../combat/strike.js'
import {same} from './rooms.js'

export function takeLoot(s){
  const drops=s.drops.filter(d=>same(s.hero,d))
  for(const {item} of drops){
    if(item==='salt'||s.weapons.includes(item))s.salt++
    else if(item==='plate')s.guard++
    else if(item==='vial')s.vials++
    else {s.weapons.push(item);s.weapon=item}
    s.events.push({kind:'loot',item})
  }
  s.drops=s.drops.filter(d=>!same(s.hero,d))
  if(!drops.length)return ''
  return drops.map(d=>weapons[d.item]?.name||'+1 '+d.item).join(' · ')
}

export function drink(s){
  const delta=Math.min(12,s.max-s.hp)
  s.vials--
  s.hp+=delta
  return 'Vial · +'+delta+' HP'
}
export function sharpen(s){
  s.salt-=3
  s.temper++
  return 'Salt tempered · +2 base'
}
