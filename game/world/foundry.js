import {sculpt,rng} from './sculpt.js'
import {landmark,paving} from './landmarks.js'
import {forge,crossing,anvils} from '../crawl/hidden-forge.js'
import {undercroft} from './undercroft.js'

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
  if(s.room===forge)return suspendedForge(s)
  const random=rng(s.room*269+s.seed)
  const k=sculpt(true),{box,rod,gem}=k
  const tile=[0x626482,0x838699,0x667789,0x54647a,0x60667f]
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
  if(s.room===crossing && !s.bridge){
    rod(4,.024,8,.46,.46,.042,iron,8)
    rod(4,.054,8,.39,.39,.025,'!#ffb446',8)
    rod(4,.071,8,.33,.33,.022,iron,8)
    gem(4,.14,8,.35,.31,.35,'!#ffe494')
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
        for(let j=0;j<19;j++){
          const y=front?-.025-j*.105:-.025+j*.064
          block(i,y,j*.28,1.19,.18,.29,0x827070)
          block(i,y+.089,j*.28,1.14,.015,.045,j<8?'!#e29643':0xb87242)
          if(j%4===0)for(const sign of [-1,1]){
            block(i+.67*sign,y+.2,j*.28,.19,.69,.22,iron)
            block(i+.67*sign,y+.57,j*.28,.17,.12,.16,'!#ffb649')
          }
        }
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
      for(const u of [3.26,4.74]){
        block(u,2.14,0,.59,.16,1,trim)
        block(u,2.39,0,.24,.42,.24,vein)
      }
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
  undercroft(k,s)
  return k.build()
}

// Bronze links sag between pins, with a second set of chains supporting
// the two crucibles from the unseen ceiling of the salt mine.
function suspendedForge(s){
  const k=sculpt(true), {rod,box,gem}=k
  const iron=0x26353e, gold=0xda944c, brass=0x896344
  const random=rng(1164)
  const link=(x,y,z,a)=>{
    for(const side of [-1,1]){
      box(x+.075*side*Math.cos(a),y,z-.075*side*Math.sin(a),.042,.25,.052,brass,0,a)
      box(x,y+side*.113,z,.15,.041,.052,gold,0,a)
    }
  }
  // Glowing flow under the deck, broken by clinker and ribbed masonry piers.
  for(let i=0;i<80;i++){
    const x=random()*16-4,z=random()*18-5
    gem(x,-2.15,z,.6+random(),.23+random()*.39,.8,iron)
  }
  for(const x of [-3,0,2,4,6,8,11]){
    const z=x===4?-2.4:-1.8
    const h=x===4?3.8:1.2+random()*1.9
    rod(x,h/2-1.5,z,.78,.86,h+3,iron,8)
    for(let j=0;j<6;j++)rod(x,h-.61*j,z,.826,.84,.105,brass,8)
    rod(x,h+.1,z,.98,.92,.2,gold,8)
    rod(x,h+.22,z,.8,.8,.06,'!#fe8729',12)
    cluster(k,x,h+.25,z,random,8)
    for(let j=-1;j<=1;j++){
      const u=x+j*.27
      const length=h+1.9-random()*.9
      box(u,h-length/2,z+.84,.17,length,.13,'!#ff832a')
      box(u-.04,h-length/2,z+.91,.05,length,.02,'!#ffe178')
      for(let j=0;j<5;j++){
        gem(u,h-length-j*.26,z+.84,.083,.21,.083,'!#ffb329')
      }
    }
    for(const side of [-1,1]){
      box(x+side*.63,h*.45-1,z+.72,.16,h+2.2,.22,iron)
    }
  }
  for(const x of [-2.6,10.6]){
    for(let i=0;i<8;i++){
      const z=i*1.68-2
      rod(x,-1.55,z,.76,1.01,3.7,iron,8)
      rod(x,.32,z,.9,.86,.18,brass,8)
      salts(k,x,.43,z,random,0x40bfae)
    }
  }
  for(const [x,z,r] of [[.5,4,1.22],[7.5,4,1.22],[4,7.5,1.18],[4,4,.66]]){
    rod(x,-1.42,z,r*.74,r,2.72,iron,10)
    for(let j=0;j<4;j++){
      rod(x,-.25-j*.58,z,r*.85,r*.84,.14,j%2?brass:gold,10)
    }
  }
  for(let x=0;x<9;x++)for(let z=0;z<9;z++){
    if(s.rocks.some(p=>p.x===x&&p.z===z))continue
    const plank=(z===4&&x>1&&x<7)||(x===4&&z>4&&z<7)
    box(x,-.24,z,.996,.32,.996,iron)
    for(let i=-1;i<=1;i++){
      const along=z===4
      const dx=along?.32*i:0,dz=along?0:.32*i
      box(x+dx,-.05,z+dz,along?.29:.976,.1,along?.976:.29,
        plank?i===0?0xc58854:0x895037:0x57727a)
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      rod(x+a*.39,.014,z+b*.39,.045,.052,.04,gold,6)
    }
  }
  // Three suspended spans leading to the central turning plate.
  for(const [x,z,dx,dz] of [[1.5,4,1,0],[4.5,4,1,0],[4,4.5,0,1]]){
    for(const side of [-1,1]){
      const u=x+dz*.48*side,v=z+dx*.48*side
      for(const end of [0,2]){
        rod(u+end*dx,.26,v+end*dz,.064,.119,.58,iron,8)
        rod(u+end*dx,.53,v+end*dz,.102,.102,.08,gold,8)
      }
      for(let j=0;j<15;j++){
        const t=j/7
        const y=.51-.31*t*(2-t)
        box(u+t*dx,y,v+t*dz,.18,.048,.074,j%2?gold:iron,
          .61*(t-1),dz?-1.571:0)
      }
    }
  }
  for(const [radius,y,c] of [[.61,.016,brass],[.52,.028,iron],[.36,.043,gold],[.3,.055,iron]]){
    rod(4,y,4,radius,radius,.018,c,12)
  }
  for(const a of anvils){
    const side=a.x===1?-1:1
    const x=a.x+side*1.57,z=3.18
    const tint=s.brand?brass:'!'+a.color
    for(const [h,r,c] of [[.025,.48,gold],[.044,.41,tint],[.064,.32,iron]]){
      rod(a.x,h,4,r,r,.028,c,8)
    }
    box(a.x,.092,4,.36,.024,.36,tint,0,.785)
    rod(x,-.64,z,1.14,.57,1.86,iron,12)
    for(let j=0;j<3;j++)rod(x,.25-j*.43,z,1.19-.13*j,1.16-.13*j,.125,gold,12)
    rod(x,.33,z,1.06,1,.1,tint,16)
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6
      const u=x+.95*Math.sin(angle),v=z+.95*Math.cos(angle)
      box(u,-.24,v,.136,1.17,.25,brass,0,angle,-.29)
      if(i%4===0){
        for(let j=0;j<28;j++)link(u,.44+j*.19,v,j%2?1.57:0)
      }
      if(!s.brand){
        const height=.69+random()*1.86
        const hue = side<0 ? [0xf37d15,'!#ffcc5e','!#fff0a3'] : [0x138daf,'!#7ffff5','!#e1ffff']
        gem(x+(u-x)*.69,.32+height*.4,z+(v-z)*.69,.41,height,.41,hue[i%3],.22*side)
        gem(x+(u-x)*.78,.87+height*.83,z+(v-z)*.78,.07,.2,.07,tint)
      }
    }
    // The forge hammers hang above their pools.
    rod(x,1.85,z,.091,.135,2.53,gold,10,side*.44)
    box(x-side*.48,2.79,z,1.36,.62,.6,iron,side*.44)
    for(const j of [-1,0,1]){
      box(x-side*.48+j*.48,2.79+side*j*.226,z,.14,.73,.68,j?tint:gold,side*.44)
    }
  }
  return k.build()
}
