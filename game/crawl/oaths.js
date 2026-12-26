// Only a cleared side chamber can seal a pact. Effects last until the next run.
export const pacts = [
  ['Twin wick','Planted strikes gain 2 power'],
  ['Blood salt','Lit kills restore 3 HP'],
  ['Glass eye','Ranged weapons gain 1 tile'],
  ['Cinder veil','Ignore vent damage'],
  ['Death knell','Double power against the king']
]

export function claim(s) {
  if (s.room % 4 === 1) {
    s.guard++
    s.salt += 3
    return 'Vault secured · +1 guard · +3 salt'
  }
  if (s.room % 4 !== 3) return ''
  s.max -= 4
  s.hp = Math.min(s.hp,s.max)
  s.relics.push(s.floor)
  return pacts[s.floor][0] + ' · −4 max HP · ' + pacts[s.floor][1]
}
