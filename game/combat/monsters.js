import {distance} from './torch.js'
import {at,same,free,steps,shift} from '../crawl/rooms.js'

const traits={
  husk:['Wax husk',12,3,1.5],
  brute:['Moldbreaker',21,6,1.5],
  archer:['Salt seer',10,4,5],
  regent:['The Tithe King',52,9,2.5]
}
export function spawn(type,x,z,id,floor){
  const [name,hp,power,reach]=traits[type]
  const max=hp+floor*3
  return {type,name,hp:max,max,power:power+floor,reach,x,z,id,aim:null}
}

function pursue(s,f){
  const queue=[{p:s.hero}],seen=new Set()
  for(const {p} of queue){
    if(distance(f,p)===1 && free(s,p))return p
    for(const step of steps){
      const q=shift(p,step), key=q.x+9*q.z
      if(free(s,q)&&!seen.has(key)){
        seen.add(key)
        queue.push({p:q})
      }
    }
  }
}

function danger(f,h){
  if(f.type==='regent'){
    const tiles=[at(h.x,h.z),...steps.map(d=>shift(h,d))]
    if(f.hp<=f.max/2)for(let i=-1;i<=1;i++)for(let j of [-1,1])if(i)tiles.push(at(h.x+i,h.z+j))
    return tiles
  }
  return [at(h.x,h.z)]
}

export function enemyTurn(s) {
  for(const f of s.foes){
    if(f.aim){
      if(f.aim.some(p=>same(p,s.hero))){
        const damage=Math.max(1,f.power-s.guard)
        s.hp=Math.max(0,s.hp-damage)
        s.events.push({kind:'hurt',damage,id:f.id,...s.hero})
        if(!s.hp){s.result='lost';s.cause=f.name+' hit for '+damage;break}
      }else s.events.push({kind:'dodge',id:f.id})
      f.aim=null
    }else if(distance(f,s.hero)<=f.reach){
      f.aim=danger(f,s.hero)
    }else{
      const dest=pursue(s,f)
      if(dest)Object.assign(f,dest)
    }
  }
}
export function incoming(s,tile=s.hero) {
  return s.foes.reduce((sum,f)=>sum+(f.aim?.some(p=>same(p,tile))?Math.max(1,f.power-s.guard):0),0)
}
