import {inTorchlight} from '../combat/torch.js'
import {same, at} from './rooms.js'

export const forge = 20
export const crossing = 4
export const seal = at(4,8)
export const anvils = [
  {x:1,z:4,name:'Blaze',color:'#ffb04c'},
  {x:7,z:4,name:'Stillwater',color:'#73ffef'}
]

export function canBreakSeal(s) {
  return s.room === crossing && !s.bridge && s.wax && inTorchlight(s,seal)
}

export function breakSeal(s) {
  if (!canBreakSeal(s)) return
  s.bridge = true
  // Salt dropped on the seal before it opened must not become unreachable.
  s.drops = s.drops.filter(drop=>{
    if (!same(drop,seal) || drop.item!=='salt') return true
    s.salt++
    return false
  })
  s.doors.push({...seal,to:forge,label:'Forge'})
  s.events.push({kind:'unseal',...seal})
}

// Only the crossbeam, the hanging span and the two stone abutments are solid.
export function bridgeRoom() {
  const rocks = []
  for (let x=0;x<9;x++) for (let z=0;z<9;z++) {
    if (z===4 || (x===4 && z>=4)) continue
    if ((x<=1 || x>=7) && z>=3 && z<=5) continue
    if (x>=3 && x<=5 && z>=7) continue
    rocks.push(at(x,z))
  }
  return {rocks,foes:[],drops:[]}
}

export function station(s) {
  if (s.room===forge && !s.brand) return anvils.find(a=>same(a,s.hero))
}

export function bindWeapon(s) {
  const anvil = station(s)
  s.brand = {weapon:s.weapon,name:anvil.name}
  s.events.push({kind:'bind',...anvil})
  return anvil.name+' bound · both anvils cooled'
}

export function marked(s,name) {
  return s.brand?.name===name && s.weapon===s.brand.weapon
}

export function blazeBonus(s) {
  return s.charged && marked(s,'Blaze') ? 6 : 0
}
