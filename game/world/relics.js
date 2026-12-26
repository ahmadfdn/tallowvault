import {sculpt} from './sculpt.js'
export function relic(item){
  const {box,rod,gem,build}=sculpt()
  const gold=0xfacd64,pale='!#fff3bd'
  rod(0,.034,0,.31,.348,.065,0x553711,8)
  rod(0,.086,0,.285,.309,.057,gold,8)
  if(item==='vial'){
    gem(0,.304,0,.45,.49,.45,'!#fa3951')
    rod(0,.502,0,.094,.099,.216,gold)
    rod(0,.564,0,.115,.118,.066,pale)
    gem(.113,.38,.121,.083,.15,.099,pale)
  }else if(item==='salt'){
    for(let i=-1;i<=1;i++)gem(i*.126,.291,0,.18,.55-Math.abs(i)*.17,.206,'!#a3fff2',-i*.46)
  }else{
    box(0,.27,0,.676,.364,.445,0x934512)
    box(0,.47,0,.699,.066,.47,gold)
    box(0,.623,-.211,.694,.415,.135,0x864322,-.03,0,-.46)
    for(let i of [-1,1])box(.26*i,.357,0,.085,.515,.484,gold)
    box(0,.48,0,.521,.117,.332,pale)
    box(0,.29,.236,.126,.157,.042,gold)
    for(let i=0;i<5;i++)gem(.2*Math.sin(23*i),.52+i*.1,0,.063,.115,.066,pale)
  }
  return build()
}
