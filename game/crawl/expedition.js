import {spawn} from '../combat/monsters.js'
import {fault} from '../combat/hazards.js'
import {at,same,terrain,exits,chambers} from './rooms.js'
import {bridgeRoom, forge, crossing, seal} from './hidden-forge.js'

const packs=[
  [['husk',3,5],['brute',6,2],['husk',6,7]],
  [['sentinel',3,4],['husk',2,1]],
  [['husk',4,4],['husk',4,3],['archer',7,2]],
  [['snuffer',3,4],['husk',5,2]],
  [['archer',1,1],['brute',5,4],['husk',7,3]],
  [['archer',2,4],['husk',5,5],['sentinel',4,2]],
  [['archer',7,1],['archer',1,1],['brute',4,3],['husk',5,4]],
  [['snuffer',4,4],['archer',6,1],['brute',2,5]],
  [['snuffer',5,5],['brute',4,2],['husk',3,4],['archer',7,2]],
  [['sentinel',4,4],['snuffer',6,3],['husk',3,5]],
  [['snuffer',4,3],['husk',5,3],['husk',3,5],['archer',6,2]],
  [['archer',5,4],['snuffer',3,5],['snuffer',4,2]],
  [['brute',3,4],['archer',2,1],['snuffer',5,6],['brute',7,3]],
  [['sentinel',5,4],['archer',6,6],['brute',4,3],['husk',3,4]],
  [['archer',1,1],['archer',7,1],['snuffer',4,4],['sentinel',4,6]],
  [['husk',3,3],['husk',3,5],['snuffer',5,4],['archer',7,7]],
  [['brute',4,2],['archer',2,1],['snuffer',6,5],['husk',2,5],['husk',5,4]],
  [['sentinel',2,2],['sentinel',4,3],['archer',1,6],['snuffer',6,6]],
  [['regent',4,3],['archer',7,1],['snuffer',1,4],['brute',7,5]],
  [['snuffer',4,3],['archer',7,6],['sentinel',3,4],['snuffer',4,6]]
]
const prizes=['axe','bow','vial','bow','bow','plate','vial','plate',
  'chain','plate','vial','plate','maul','plate','vial','plate','lance','plate','vial','plate']
function populate(s,i){
  const mirror=x=>s.seed%2?8-x:x
  const foes=packs[i].map(([k,x,z],id)=>spawn(k,mirror(x),z,i*10+id,Math.floor(i/4)))
  const drops = [
    { x: mirror(i === 0 ? 1 : 2), z: 5, item: prizes[i] },
    { x: mirror(7), z: i===0 ? 4 : 5, item: 'vial' }
  ]
  for(const d of drops){
    while(foes.some(f=>same(f,d)))d.z--
  }
  const rocks=terrain(i,s.seed).filter(p=>!drops.some(d=>same(d,p))&&!foes.some(f=>same(f,p)))
  return {foes,drops,rocks}
}
export function enter(s,i,start){
  if(s.room>=0)s.visited[s.room]={foes:s.foes,drops:s.drops,rocks:s.rocks}
  const chamber=s.visited[i]??(i===forge?bridgeRoom():populate(s,i))
  s.room=i
  s.floor=i===forge?1:Math.floor(i/4)
  if(i%4===1)s.oaths[s.floor]='vault'
  if(i%4===3)s.oaths[s.floor]='shrine'
  const doors=i===forge?[{...seal,to:crossing,label:'Return'}]:exits(i,s.oaths[s.floor])
  if(i===crossing && s.bridge)doors.push({...seal,to:forge,label:'Forge'})
  Object.assign(s,chamber,{hero:start,anchor:null,doors})
  s.out=false
  delete s.wax
  delete s.moldSpent
  s.trap=fault(s)
  s.visited[i]=chamber
  s.visited[i].foes=s.foes
  s.events=[{kind:'enter'}]
  s.note=chambers[i]+' · Clear the gate'
}

export function begin(seed=2612){
  const s={seed,room:-1,turn:0,visited:{},hp:36,max:36,guard:0,weapon:'pike',weapons:['pike'],
    vials:2,salt:0,temper:0,kills:0,heart:false,result:null,oaths:{},relics:[]}
  enter(s,0,at(4,4))
  s.events=[]
  s.note='Break shadow armor with your torch'
  return s
}
