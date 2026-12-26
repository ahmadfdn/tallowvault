import {spawn} from '../combat/monsters.js'
import {at,same,terrain,exits,chambers} from './rooms.js'

const packs=[
  [['husk',3,5],['brute',6,2],['husk',6,7]],
  [['brute',3,4],['husk',2,1]],
  [['husk',4,4],['husk',4,3],['archer',7,2]],
  [['archer',1,1],['brute',5,4],['husk',7,3]],
  [['archer',2,4],['husk',5,5],['brute',4,2]],
  [['archer',7,1],['archer',1,1],['brute',4,3],['husk',5,4]],
  [['brute',4,2],['archer',2,1],['husk',6,5],['husk',2,5]],
  [['brute',2,2],['brute',4,3],['archer',1,6]],
  [['regent',4,3],['archer',7,1],['husk',1,4],['brute',7,5]]
]
const prizes=['axe','bow','vial','bow','plate','vial','axe','plate','vial']
function populate(s,i){
  const mirror=x=>s.seed%2?8-x:x
  const foes=packs[i].map(([k,x,z],id)=>spawn(k,mirror(x),z,i*10+id,Math.floor(i/3)))
  const drops = [
    { x: mirror(i === 0 ? 1 : 2), z: 5, item: prizes[i] },
    { x: mirror(7), z: 4, item: 'vial' }
  ]
  const rocks=terrain(i,s.seed).filter(p=>!drops.some(d=>same(d,p))&&!foes.some(f=>same(f,p)))
  return {foes,drops,rocks}
}
export function enter(s,i,start){
  if(s.room>=0)s.visited[s.room]={foes:s.foes,drops:s.drops,rocks:s.rocks}
  const chamber=s.visited[i]??populate(s,i)
  s.room=i
  s.floor=Math.floor(i/3)
  Object.assign(s,chamber,{hero:start,anchor:null,doors:exits(i)})
  s.visited[i]=chamber
  s.visited[i].foes=s.foes
  s.events=[{kind:'enter'}]
  s.note=chambers[i]+' · Clear the gate'
}

export function begin(seed=2612){
  const s={seed,room:-1,turn:0,visited:{},hp:36,max:36,guard:0,weapon:'pike',weapons:['pike'],
    vials:2,salt:0,temper:0,kills:0,heart:false,result:null}
  enter(s,0,at(4,4))
  s.events=[]
  s.note='Break shadow armor with your torch'
  return s
}
