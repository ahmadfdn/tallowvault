export const floors=['The Waxworks','Brine Galleries','Drowned Archive','The Bell Kilns','Heart Foundry']
export const chambers=[
  'Dipping Hall','Candle Store','The Spillway','Wick Shrine',
  'Salt Crossing','Miners’ Cache','Needle Shaft','Brine Chapel',
  'Sunken Stacks','Pearl Treasury','Lockwater','Ink Altar',
  'Casting Line','Graven Gold','Hammer Choir','Chime Sanctum',
  'Votive Court','Bellows Vault','Crucible Throne','Last Offering',
  'The Hidden Forge'
]
export const throne=18
export const at=(x,z)=>({x,z})
export const same=(a,b)=>a.x===b.x && a.z===b.z
export const inside=({x,z})=>Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<9&&z<9
export const steps=[at(0,-1),at(1,0),at(0,1),at(-1,0)]
export const shift=(p,d)=>at(p.x+d.x,p.z+d.z)
export const blocked=(s,p)=> !inside(p)||s.rocks.some(r=>same(r,p))
export function free(s,p) {
  if (s.wax && same(s.anchor,p)) return false
  return !blocked(s,p) && !same(s.hero,p) && !s.foes.some(f=>same(f,p))
}

const layouts=[
  [[1,2],[7,6],[2,7],[6,1]],
  [[3,2],[5,2],[3,6],[5,6]],
  [[2,3],[2,4],[6,4],[6,5]],
  [[4,2],[4,6],[6,3],[6,5]],
  [[2,2],[3,3],[5,5],[6,6],[2,6]],
  [[1,3],[3,1],[5,1],[7,3],[3,6],[5,6]],
  [[2,2],[2,3],[2,5],[2,6],[6,2],[6,3],[6,5],[6,6]],
  [[1,2],[2,2],[3,2],[5,6],[6,6],[7,6]],
  [[2,1],[2,3],[2,5],[2,7],[6,1],[6,3],[6,5],[6,7]],
  [[3,1],[3,2],[3,3],[5,5],[5,6],[5,7]],
  [[1,3],[2,3],[3,3],[5,5],[6,5],[7,5]],
  [[1,1],[2,2],[3,3],[5,3],[6,2],[7,1]],
  [[1,2],[3,2],[5,2],[7,2],[2,5],[6,5]],
  [[2,1],[2,3],[2,5],[2,7],[5,2],[5,6]],
  [[1,5],[3,5],[5,5],[7,5],[3,3],[5,3]],
  [[2,2],[2,6],[4,3],[4,5],[6,2],[6,6]],
  [[1,1],[3,3],[5,3],[3,5],[5,5],[7,7]],
  [[1,5],[2,5],[3,5],[5,3],[6,3],[7,3]],
  [[2,2],[6,2],[2,6],[6,6]],
  [[3,1],[4,1],[5,1],[3,7],[4,7],[5,7]]
]
export function terrain(room,seed){
  return layouts[room].map(([x,z])=>at(seed%2?8-x:x,z))
}

export function exits(i, oath) {
  const out=[]
  if(i%4===0){
    if(oath!=='shrine')out.push({...at(0,4),to:i+1,label:'Vault'})
    if(oath!=='vault')out.push({...at(8,4),to:i+3,label:'Shrine'})
    out.push({...at(4,0),to:i+2,label:'Gate'})
  }
  if(i%4===1)out.push({...at(8,4),to:i-1,label:'Return'})
  if(i%4===3)out.push({...at(0,4),to:i-3,label:'Return'})
  if(i%4===2){
    out.push({...at(4,8),to:i-2,label:'Return'})
    if(i!==throne)out.push({...at(4,0),to:i+2,label:'Descend'})
  }
  return out
}
