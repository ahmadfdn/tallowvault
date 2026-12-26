import {sculpt,rng} from './sculpt.js'
import {landmark,paving} from './landmarks.js'

function cluster(k,x,y,z,random,count=5){
  for(let i=0;i<count;i++){
    const a=x+random()*.55-.27,b=z+random()*.55-.27,h=.11+random()*.34
    k.rod(a,y+h/2,b,.055,.082,h,0xe5b878,8)
    k.gem(a,y+h+.05,b,.067,.18,.067,'!#fff5ac')
    k.rod(a,y+.012,b,.12,.13,.024,0xd9994b,8)
  }
}
function salts(k,x,y,z,random,hue){
  for(let i=0;i<6;i++){
    const a=x+random()*.55-.275,b=z+random()*.55-.275,h=.32+random()*.65
    const c=(a-x)*1.6
    k.rod(a,y+h*.45,b,.105,.13,h,hue,5,-c)
    k.rod(a+Math.sin(c)*h*.54,y+h*.96,b,0,.11,.21,0xb1fff1,5,-c)
  }
}
export function chamber(s){
  const random=rng(s.room*269+s.seed)
  const k=sculpt(),{box,rod,gem}=k
  const tile=[0x708585,0x879899,0x788889,0x62797a,0x6a807f]
  const trim=0xba8849,iron=0x223837,dark=0x102122
  const vein=['!#6eb3a2','!#8cf7ec','!#89aeff','!#ff9723','!#ff7447'][s.floor]
  box(4,-.61,4,9.15,1,9.15,0x192727)
  for(let x=0;x<9;x++)for(let z=0;z<9;z++){
    const pick=Math.floor(random()*tile.length)
    const c=s.floor<2?tile[pick]:[0x474d74,0x775648,0x51434c][s.floor-2]
    box(x,-.13,z,.976,.206,.976,0x3b5150)
    box(x,-.057,z,.941,.11,.94,c,0,(random()-.5)*.023)
    paving(k,s.floor,x,z)
    for(let j=0;j<5;j++){
      const a=x+random()*.83-.415,b=z+random()*.8-.4
      box(a,.001,b,.02+random()*.11,.004,.018,j%2?0x516662:0x8c9991,0,random()*3)
    }
    if(x===4||z===4){
      box(x,.004,z,.18,.008,.18,0x405554,0,.785)
      box(x,.009,z,.085,.005,.085,trim,0,.785)
    }
    if(x===0||z===0||x===8||z===8){
      box(x,.008,z,.7,.012,.026,trim,0,x===0||x===8?1.57:0)
    }
  }
  // Coursed masonry, recessed gates, and cut-away parapets at the front.
  for(let side=0;side<4;side++){
    const front=side>1,along=side%2===0
    function block(u,y,v,w,h,d,c){
      const depth=front?9+v:-1-v
      if(along)box(u,y,depth,w,h,d,c)
      else box(depth,y,u,d,h,w,c)
    }
    for(let i=-1;i<=9;i++){
      const gate=i===4 && s.doors.some(door=>along
        ? door.z === (front ? 8 : 0)
        : door.x === (front ? 8 : 0))
      const pillar=[-1,2,6,9].includes(i)
      const height=front?.24:pillar?2.18:1.39
      block(i,-.65,0,.995,1.16,.97,dark)
      if(gate) {
        for(let j=0;j<4;j++)block(i,-.03+j*.06,j*.28,.99,.12,.29,0x718079)
        continue
      }
      const count=front?1:pillar?6:4
      for(let j=0;j<count;j++){
        block(i,height*(j+.5)/count-.03,0,.982,height/count-.024,.96+random()*.07,tile[Math.floor(random()*4)])
      }
      block(i,height,0,1.016,.105,1.06,iron)
      block(i,height+.08,0,.99,.058,1.02,0x918567)
      if(pillar){
        block(i,height-.12,0,1.04,.055,1.06,trim)
        block(i,.12,0,1.035,.13,1.055,iron)
        if(!front){
          block(i,height*.54,-.51,.49,1.48,.09,iron)
          block(i,height*.54,-.575,.06,1.26,.035,trim)
          block(i,height*.56,-.62,.24,.24,.08,vein)
        }
      }
      const x=along?i:front?9:-1,z=along?front?9:-1:i
      if(!front)landmark(k,s,side,i,x,z,height+.11)
      if((i+side)%3===0||pillar){
        if(s.floor===1)salts(k,x,height+.1,z,random,0x50b3af)
        else cluster(k,x,height+.1,z,random,pillar?8:3)
      }
      if(!front){
        block(i,-.3,1.5,1,1,2,dark)
        block(i,0,1.1,.78,random()*3+1,.86,iron)
        if(i%2===0)block(i,1.3,1.14,.12,2,.11,0x9e7246)
      }
    }
    const canEnter = s.doors.some(door => along ? door.z === 0 : door.x === 0)
    if (!front && canEnter) {
      for(const u of [3.26,4.74]){
        block(u,1,0,.4,2.24,.92,dark)
        block(u,1,-.49,.21,2.15,.06,trim)
      }
      block(4,2.22,0,2.11,.29,1.08,iron)
      block(4,2.37,0,2.3,.09,1.12,trim)
      block(4,2.25,-.56,.42,.44,.12,trim)
      block(4,2.25,-.64,.21,.22,.06,vein)
    }
  }
  for(const {x,z} of s.rocks){
    rod(x,.09,z,.46,.51,.2,iron,8)
    rod(x,.23,z,.42,.43,.07,trim,8)
    if(s.floor===1)salts(k,x,.3,z,random,0x48bfbb)
    else if(s.floor===2){
      for(let j=0;j<5;j++)box(x,.31+j*.115,z,.62,.1,.45,j%2?0x77573f:0x433178,0,j*.24)
      gem(x,1,z,.19,.47,.2,'!#85beff')
    }
    else if(s.floor===3){
      rod(x,.71,z,.2,.45,.74,0xb77336,10)
      rod(x,.43,z,.45,.47,.08,'!#ff982e',10)
      rod(x,1.11,z,.1,.14,.15,trim)
    }
    else if(s.floor===4){
      gem(x,.72,z,.66,1.36,.62,0xab2120)
      gem(x,.8,z+.2,.23,.95,.24,'!#ff8035')
    }
    else{
      rod(x,.55,z,.38,.42,.64,0x496564,8)
      rod(x,.86,z,.44,.44,.095,iron,8)
      rod(x,.94,z,.42,.43,.067,trim,8)
      rod(x,.98,z,.38,.39,.05,0xf4c57a,8)
      cluster(k,x,1,z,random,6)
      for(let i=0;i<12;i++){
        const t=i*Math.PI/6, h=random()*.48+.1
        rod(x+.392*Math.cos(t),1-h/2,z+.392*Math.sin(t),.062,.04,h,0xf1bd76,7)
      }
    }
  }
  // Old chain lifts disappearing into the mine.
  for(let i=0;i<28;i++){
    const a=random()*16-4,b=i%2?10+random()*3:-2-random()*3
    rod(a,-3,b,.39,.83,4+random()*3,iron,7)
    gem(a,-.6,b,.42,1.5,.48,0x416663)
  }
  return k.build()
}
