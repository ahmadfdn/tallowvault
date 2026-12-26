import {plantOrRecall,distance} from '../combat/torch.js'
import {forecast,strike} from '../combat/strike.js'
import {enemyTurn} from '../combat/monsters.js'
import {free,same,at} from './rooms.js'
import {enter} from './expedition.js'
import {takeLoot,drink,sharpen} from './loot.js'

export function refusal(s,a){
  if(s.result)return 'Run ended'
  if(a==='plant'||a==='wait')return ''
  if(a==='vial')return !s.vials?'No vials':s.hp>=s.max?'Health full':''
  if(a==='temper')return s.salt<3?'Need 3 salt':''
  if(a==='swap')return s.weapons.length<2?'Collect another weapon':''
  if(a?.attack!==undefined){
    const f=s.foes.find(f=>f.id===a.attack)
    return !f?'No target':forecast(s,f).reach?'':'Out of reach'
  }
  if(!a||distance(s.hero,a)!==1)return 'Choose a neighboring tile'
  if(!free(s,a))return 'Blocked'
  if(s.doors.some(d=>same(d,a))&&s.foes.length)return 'Clear the room first'
  return ''
}

export function turn(s,a){
  const err=refusal(s,a)
  if(err)return false
  s.events=[]
  s.turn++
  if(a==='plant')s.note=plantOrRecall(s)
  else if(a==='vial')s.note=drink(s)
  else if(a==='temper')s.note=sharpen(s)
  else if(a==='swap'){
    s.weapon=s.weapons[(s.weapons.indexOf(s.weapon)+1)%s.weapons.length]
    s.note='Equipped '+s.weapon
  }else if(a==='wait')s.note='Held position'
  else if(a.attack!==undefined){
    s.note=strike(s,s.foes.find(f=>f.id===a.attack),free)
    if(!s.foes.length&&s.heart){s.result='won';s.cause='Tithe King defeated · Heart recovered';return true}
  }else{
    const door=s.doors.find(d=>same(d,a))
    if(door){
      enter(s,door.to,door.x===0?at(7,4):door.x===8?at(1,4):door.z===8?at(4,1):at(4,7))
      return true
    }
    s.hero=at(a.x,a.z)
    s.note=takeLoot(s)||'Moved one tile'
  }
  enemyTurn(s)
  return true
}
