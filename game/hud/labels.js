import {forecast} from '../combat/strike.js'
import {incoming} from '../combat/monsters.js'

export function labels(s,view,target){
  const placed=[]
  const bodies=[s.hero,...s.foes].map(f=>view.screen(f,1))
  let html=''
  function label(p,h,c,text,attr=''){
    let [x,y]=view.screen(p,h)
    const w=innerWidth*.092
    const conflict=()=>placed.some(([a,b])=>Math.abs(a-x)<w&&Math.abs(b-y)<w*.285)||
      bodies.some(([a,b])=>Math.abs(a-x)<w*.66&&Math.abs(b-y+12)<innerHeight*.069)
    let tries=0
    while(conflict()&&tries++<12){
      if(tries%2===1)x+=x>innerWidth/2?w*.62:-w*.62
      else y-=w*.29
    }
    y=Math.max(34,y)
    placed.push([x,y])
    html+='<span '+attr+' class="'+c+'" style="left:'+x+'px;top:'+y+'px">'+text+'</span>'
  }
  for(const f of s.foes){
    const {lit,reach,damage}=forecast(s,f)
    const name=(f.aim?'! ':'')+(lit?'✦ LIT +50%':'⬟ SHADOW')+(reach?' · '+damage:'')
    label(f,f.type==='regent'?2.89:f.type==='brute'?2.19:1.82,'tag'+(lit?' lit':'')+(target===f.id?' target':''),
      name+'<div class="bar"><i style="width:'+100*f.hp/f.max+'%"></i></div>','data-id="'+f.id+'"')
  }
  for(const d of s.doors)label(d,.32,'door'+(!s.foes.length?' open':''),(s.foes.length?'× ':'↗ ')+d.label)
  for(const e of s.events)if(e.kind==='cut')label(e,1.33,'door hit','−'+e.damage)
  return html
}
