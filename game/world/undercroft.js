// Two ribbed galleries descend into the shaft beyond the cutaway walls.
export function undercroft({box,rod,gem},s){
  const iron=0x303856,brass=0x9a6847
  for(const side of [0,1]){
    function piece(u,y,d,w,h,l,c,angle=0){
      if(side)box(d,y,u,l,h,w,c,0,0,-angle)
      else box(u,y,d,w,h,l,c,angle)
    }
    for(const d of [-4.4,11.25]){
      const y=d<0?-1.3:-3.1
      piece(4,y,d,25,.45,1.63,iron)
      for(const edge of [-.78,.78]){
        piece(4,y+.48,d+edge,25,.14,.1,brass)
        piece(4,y+.27,d+edge,25,.042,.12,'!#78533e')
      }
      for(let j=-2;j<6;j++){
        const u=j*3.25
        piece(u,y-1.6,d,.65,7,.93,iron)
        for(let t=0;t<8;t++){
          const a=(t+.5)*Math.PI/8
          piece(u+1.625+1.57*Math.cos(a),y-2+1.49*Math.sin(a),d,.34,.59,1.13,0x686183,a)
        }
        for(const h of [-2,.68,1.9])piece(u,y+h,d,.89,.17,1.17,brass)
        piece(u,y+1.28,d+.49,.13,.65,.08,s.floor===4?'!#ff5615':'!#418696')
        for(let i=1;i<6;i++)piece(u+i*.54,y+.38,d+.76,.08,.44,.1,brass)
      }
    }
    for(const sign of [-1,1]){
      if(!s.doors.some(p=>(side?p.x:p.z)===4+4*sign))continue
      const rear=sign<0
      const d=rear?-1.22:11.78
      const h=rear?.19:-1.05
      for(const u of [3.14,4.86]){
        piece(u,h+.59,d,.33,1.65,.71,iron)
        piece(u,h+1.33,d,.44,.13,.82,brass)
      }
      for(let i=0;i<9;i++){
        const a=(i+.5)*Math.PI/9
        const u=4+.86*Math.cos(a),y=h+1.36+.89*Math.sin(a)
        piece(u,y,d,.37,.32,.66,brass,a)
        piece(u,y,d+.34,.058,.26,.026,'!#ffac44',a)
      }
      if(rear){
        piece(4,1.08,d+.25,1.34,1.88,.032,'!#b84110')
        piece(4,1.09,d+.27,.89,1.72,.032,'!#ff972c')
        piece(4,.93,d+.29,.42,1.42,.032,'!#ffdc74')
      }
    }
  }
  for(const u of [-2,10]){
    for(let i=0;i<5;i++){
      const v=i*2.76-1.52
      const x=u<0?u:v,z=u<0?v:u
      rod(x,-3.3,z,.42,.66,5.8,iron,8)
      rod(x,-.38,z,.59,.61,.22,brass,8)
      gem(x,-.21,z,.19,.46,.19,'!#ffa036')
    }
  }
}
