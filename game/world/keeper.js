import {sculpt} from './sculpt.js'
const brass=0xe4ab48,iron=0x263536,cream=0xffe9c0,red=0xd32912
export function keeper(weapon){
  const {box,gem,rod,build}=sculpt()
  for(const i of [-1,1]){
    box(i*.15,.14,i*.05,.19,.24,.28,iron)
    box(i*.15,.23,i*.05,.2,.06,.24,brass)
  }
  rod(0,.53,0,.245,.34,.53,0x6b1511,9)
  rod(0,.55,0,.27,.295,.11,iron,10)
  box(0,.55,.291,.12,.1,.06,brass)
  gem(0,.77,0,.64,.55,.53,red)
  for(let i=-2;i<=2;i++){
    box(i*.121,.55,-.224,.18,.75,.15,i%2?red:0x9b1612,i*.083,0,.25)
  }
  for(const i of [-1,1]){
    gem(i*.304,.78,0,.33,.29,.43,brass)
    box(i*.36,.64,.085,.155,.34,.17,iron,i*.36)
    gem(i*.41,.62,.22,.23,.21,.21,brass)
  }
  rod(0,.92,0,.32,.35,.138,red,9)
  gem(0,1.19,-.04,.8,.82,.73,cream)
  rod(0,1.48,-.105,.019,.286,.32,cream,8,0,0,-.47)
  gem(0,1.145,.211,.612,.575,.225,brass)
  gem(0,1.145,.238,.53,.51,.226,0x191816)
  for(const i of [-1,1])box(i*.092,1.163,.344,.047,.085,.029,'!#fff7af')
  box(0,1.367,.294,.116,.116,.058,brass,.785)
  if(weapon==='pike'){
    rod(-.495,.72,.26,.033,.035,1.46,0x804729,9,.165)
    rod(-.612,1.49,.26,.095,.11,.12,brass,8,.165)
    gem(-.653,1.712,.26,.279,.685,.13,cream,.165)
    box(-.66,1.71,.33,.025,.365,.026,brass,.165)
  }else if(weapon==='axe'){
    rod(-.46,.7,.24,.046,.048,1.2,iron)
    box(-.5,1.19,.23,.62,.28,.14,brass)
    for(let i of [-1,1])gem(-.5+i*.28,1.19,.23,.26,.62,.24,cream)
  }else if(weapon==='lance'){
    rod(-.49,.83,.23,.042,.046,1.74,brass,8)
    box(-.49,1.35,.23,.52,.064,.075,brass)
    for(let t=-1;t<=1;t++){
      gem(-.49+.205*t,1.59,.23,.136,t?.57:.95,.16,'!#fff59c',-.12*t)
    }
  }else if(weapon==='maul'){
    rod(-.54,.71,.21,.048,.064,1.39,iron,8)
    rod(-.54,1.29,.21,.21,.38,.45,brass,8)
    rod(-.54,1.1,.21,.38,.4,.065,'!#ff924b',8)
    gem(-.54,.98,.21,.19,.19,.19,cream)
  }else if(weapon==='chain'){
    rod(-.49,.75,.25,.047,.049,.98,brass)
    for(let n=0;n<6;n++)gem(-.49-.09*n,1.27+.12*Math.sin(n*.77),.25,.14,.14,.13,cream)
    gem(-.98,1.04,.25,.44,.44,.44,iron)
    for(let i=-1;i<2;i++)gem(-.98+i*.18,.99,.25,.1,.53,.115,'!#73fcff',i*.7)
  }else{
    for(let i of [-1,1])box(-.51,.67+i*.3,.23,.069,.68,.085,cream,i*.36)
    box(-.63,.67,.23,.017,1.18,.017,brass)
  }
  return build()
}

export function torch(planted=false){
  const {rod,gem,build}=sculpt()
  if(planted){
    rod(0,.065,0,.19,.255,.13,iron,8)
    rod(0,.13,0,.2,.21,.03,brass,8)
    rod(0,.21,0,.075,.16,.14,iron,8)
  }
  rod(0,.72,0,.042,.069,1.42,iron)
  for(const h of [.13,.82,1.22,1.42])rod(0,h,0,.083,.08,.075,brass)
  rod(0,1.39,0,.166,.086,.26,brass,7)
  gem(0,1.71,0,.34,.63,.34,'!#ff9416')
  gem(.035,1.805,.077,.19,.48,.24,'!#fffbc1',-.19)
  return build()
}
