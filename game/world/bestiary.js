import {sculpt} from './sculpt.js'
export function effigy(type,lit){
  const {box,rod,gem,build}=sculpt()
  const boss=type==='regent',seer=type==='archer',heavy=type==='brute'||boss
  const bone=lit?0xffcc85:0xabcfc2
  const shell=lit?0x914226:0x175765
  const rune=lit?'!#ff9814':'!#7efff4'
  const pitch=0x10212a
  const size=boss?1.45:heavy?1.19:1
  for(const i of [-1,1]){
    box(i*.17,.24,0,.145,.42,.14,pitch,.15*i)
    gem(i*.19,.11,.054,.31,.24,.43,shell)
  }
  if(seer)rod(0,.41,0,.21,.46,.7,shell,7)
  rod(0,.61,0,.34,.21,.55,pitch,8)
  for(let i=0;i<3;i++)rod(0,.48+i*.115,0,.262+i*.04,.265+i*.04,.057,bone,7)
  gem(0,.825,.25,.115,.27,.13,rune)
  for(const i of [-1,1]){
    const shoulder=heavy?.54:.36
    gem(i*.355,.844,0,shoulder,.37,shoulder,shell)
    rod(i*.396,.63,.055,.094,.08,.44,pitch,7,i*.25)
    gem(i*.45,.443,.16,.245,.29,.24,bone)
    if(heavy){
      rod(i*.46,1.1,.002,0,.12,.5,bone,5,-i*.49)
      gem(i*.545,.871,.08,.21,.2,.2,rune)
    }
  }
  if(seer){
    rod(0,1.3,0,.015,.46,.84,shell,8)
    box(.46,.72,.255,.079,1.45,.065,rune)
    for(let i of [-1,1])box(.58,.72+i*.3,.255,.065,.663,.079,bone,i*.37)
  }
  gem(0,1.13,.075,.7,.68,.59,bone)
  box(0,.958,.259,.38,.252,.24,bone)
  for(let i=-1;i<2;i++)box(i*.084,.941,.386,.034,.129,.024,pitch)
  for(const i of [-1,1]){
    gem(i*.126,1.145,.325,.235,.216,.109,pitch,i*.23)
    box(i*.129,1.14,.391,.095,.045,.03,'!#ff4729',i*.22)
    if(!seer){
      rod(i*.32,1.36,.02,.074,.119,.41,shell,6,-i*1.03)
      rod(i*.477,1.554,.02,.002,.082,.372,bone,6,-i*.12)
    }
  }
  if(boss){
    rod(0,1.455,0,.393,.32,.151,0xe8a53b,8)
    for(let i=0;i<8;i++)rod(.33*Math.sin(i*.785),1.67,.33*Math.cos(i*.785),0,.105,.38,0xffbb44,5)
  }
  if(!lit&&!seer){
    rod(.32,.64,.424,.33,.33,.131,shell,6,0,0,Math.PI/2)
    rod(.32,.64,.504,.262,.262,.023,pitch,6,0,0,Math.PI/2)
    box(.32,.64,.526,.208,.208,.032,rune,.785)
  }
  const group=build()
  group.scale.setScalar(size)
  return group
}
