export const floors=['The Waxworks','Brine Galleries','Heart Foundry']
export const chambers=[
  'Dipping Hall','Candle Store','The Spillway',
  'Salt Crossing','Miners’ Chapel','Needle Shaft',
  'Votive Court','Bellows Vault','Crucible Throne'
]
export const at=(x,z)=>({x,z})
export const same=(a,b)=>a.x===b.x && a.z===b.z
export const inside=({x,z})=>Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<9&&z<9
export const steps=[at(0,-1),at(1,0),at(0,1),at(-1,0)]
export const shift=(p,d)=>at(p.x+d.x,p.z+d.z)
export const blocked=(s,p)=> !inside(p)||s.rocks.some(r=>same(r,p))
export const free=(s,p)=>!blocked(s,p)&&!same(s.hero,p)&&!s.foes.some(f=>same(f,p))

const layouts=[
  [[1,2],[7,6],[2,7],[6,1]],
  [[3,2],[5,2],[3,6],[5,6]],
  [[2,3],[2,4],[6,4],[6,5]],
  [[2,2],[3,3],[5,5],[6,6],[2,6]],
  [[1,3],[3,1],[5,1],[7,3],[3,6],[5,6]],
  [[2,2],[2,3],[2,5],[2,6],[6,2],[6,3],[6,5],[6,6]],
  [[1,1],[3,3],[5,3],[3,5],[5,5],[7,7]],
  [[1,5],[2,5],[3,5],[5,3],[6,3],[7,3]],
  [[2,2],[6,2],[2,6],[6,6]]
]
export function terrain(room,seed){
  return layouts[room].map(([x,z])=>at(seed%2?8-x:x,z))
}

export function exits(i) {
  const out=[]
  if(i%3===0)out.push({...at(0,4),to:i+1,label:'Armory'})
  if(i%3===1)out.push({...at(8,4),to:i-1,label:'Return'})
  if(i%3===2)out.push({...at(4,8),to:i-2,label:'Return'})
  if(i%3!==1&&i<8)out.push({...at(4,0),to:i+(i%3===0?2:1),label:i%3===0?'Gate':'Descend'})
  return out
}
