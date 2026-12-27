// Low foreground, full silhouettes only beyond the north and west walls.
const brass=0xcf9646, pitch=0x14242a, bone=0xe6c586

function brazier(k,x,z,y){
  k.rod(x,y,z,.33,.23,.32,brass,8)
  k.rod(x,y+.17,z,.35,.36,.06,pitch)
  for(let i=-2;i<=2;i++){
    k.gem(x+i*.096,y+.47,z,.18,.96-Math.abs(i)*.25,.25,'!#ff7617',-i*.15)
  }
  k.gem(x,y+.49,z+.09,.29,.65,.31,'!#fff48e')
}

export function landmark(k,s,side,u,x,z,y){
  const {box,rod,gem}=k
  const lean=side===0
  function panel(dx,dy,dz,w,h,d,color){
    if(lean)box(x+dx,dy,z+dz,w,h,d,color)
    else box(x+dz,dy,z+dx,d,h,w,color)
  }
  if([2,6].includes(u)){
    if(s.floor===1){
      for(let i=-2;i<=2;i++){
        const h=1.8-.33*Math.abs(i)
        gem(x+.19*i,y+h*.34,z,.32,h,.44,i%2?0x33b6cc:'!#84f6fa',-.28*i)
      }
    }else brazier(k,x,z,y+.19)
    return
  }
  if(![0,1,7,8].includes(u))return
  if(s.floor===0){
    // Dipping racks with uneven hanging tapers and a bronze lintel.
    panel(0,2.55,-.3,1.1,.12,.18,brass)
    panel(-.46,2,-.3,.09,1.3,.16,pitch)
    for(let i=-1;i<=1;i++){
      const h=.45+.2*((u+i+2)%3)
      panel(i*.27,2.32,-.3,.02,.44,.02,0x312120)
      panel(i*.27,2.18-h*.29,-.3,.112,h,.125,bone)
      panel(i*.27,1.29,.53,.059,.54+.06*i,.04,0xede3b3)
      panel(i*.27,1.51,.545,.168,.18,.092,0xd9af6d)
    }
    panel(0,.83,.52,.89,.078,.12,brass)
    panel(0,.63,.52,.68,.33,.045,pitch)
    panel(0,.63,.55,.39,.04,.04,brass)
  }else if(s.floor===1){
    panel(0,1.14,.53,.79,1.8,.16,pitch)
    for(const n of [-1,1])panel(.43*n,1,.61,.12,2.4,.19,0x855233)
    for(let j=0;j<5;j++)panel(0,.34+j*.33,.63,.7,.055,.08,'!#6accef')
    panel(0,2.15,.45,1.09,.16,.7,brass)
  }else if(s.floor===2){
    panel(0,1.28,.5,.94,2.4,.22,0x19182d)
    for(let j=0;j<4;j++){
      for(let i=-2;i<=2;i++){
        const books=[0x894d27,0x463b70,0x20455b,0xaa764a]
        panel(i*.17,.46+j*.55,.62,.142,.4-.04*(i%2),.22,books[(i+j+u+4)%4])
      }
      panel(0,.21+j*.55,.66,1,.08,.32,brass)
    }
  }else if(s.floor===3){
    rod(x,2,z,.43,.45,2.8,pitch,10)
    for(let i=0;i<5;i++)rod(x,2+i*.29,z,.46,.47,.078,i%2?brass:'!#ff7526',10)
    rod(x,3.48,z,.5,.51,.15,brass)
    rod(x,3.56,z,.4,.42,.08,'!#ff9623')
  }else{
    panel(0,1.96,0,.88,3.2,.72,0x322535)
    panel(0,1.91,.4,.62,2.83,.14,0x9a1317)
    for(const n of [-1,1])panel(n*.31,1.91,.51,.043,2.84,.055,brass)
    for(let i=0;i<3;i++)panel(0,1.15+i*.67,.51,.13,.46,.04,'!#ffb82c')
    rod(x,3.83,z,.01,.58,.99,brass,4)
  }
}

export function paving(k,floor,x,z){
  const {box,rod}=k
  if(floor===4 && (x===0||z===0||x===8||z===8)){
    for(const side of [-1,1]){
      const horizontal=z===0||z===8
      box(x+(horizontal?0:side*.32),.012,z+(horizontal?side*.32:0),
        horizontal?.76:.054,.016,horizontal?.054:.76,'!#ff551b')
    }
  }
  if(floor===0 && (x+z*3)%5===1){
    for(let j=0;j<5;j++){
      const d=.059+.04*Math.sin(x+z+j)
      rod(x+.27*Math.sin(j),.006,z+.28*Math.cos(j*.52),d,d+.02,.012,0xd8b781,7)
    }
  }
  if(floor===1 && (x===2||x===6)){
    for(const n of [-1,1])box(x+n*.27,.013,z,.045,.02,1,0xb6a885)
    box(x,.007,z,.82,.014,.11,0x533d31)
  }else if(floor===2 && (x===2||x===6||z===4)){
    box(x,.004,z,.94,.013,.94,0x164a6d)
    for(let i=-2;i<=2;i++)box(x,.017,z+.18*i,.79,.01,.024,i%2?0x699bca:'!#499ebf')
  }else if(floor===3 && (x+z)%2===0){
    for(let i=-2;i<=2;i++)box(x+i*.16,.012,z,.057,.016,.67,0x1a1111)
    for(const n of [-1,1])box(x,.015,z+n*.4,.83,.026,.04,brass)
  }else if(floor===4 && (x===4||z===4)){
    box(x,.009,z,.97,.018,.97,0x961719)
    for(const n of [-1,1])box(x,.023,z,.94,.012,.043,brass,0,n*.78)
    rod(x,.027,z,.13,.16,.014,0xe5ac56,6)
  }
}
