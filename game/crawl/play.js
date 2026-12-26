import {turn,refusal} from './turns.js'
import {begin} from './expedition.js'
import {forecast} from '../combat/strike.js'
import {bind} from './input.js'
import {stage} from '../view/stage.js'
import {paint} from '../hud/panels.js'
import {sound} from '../view/chimes.js'

const seed=Number(new URLSearchParams(location.search).get('seed'))===1709?1709:2612
let s=begin(seed)
const view=stage(document.querySelector('canvas'))
const opts={paused:false,muted:false,volume:50,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
function select(){
  opts.target=(s.foes.find(f=>forecast(s,f).reach)||s.foes[0])?.id
}
function refresh(){
  view.update(s,opts)
  paint(s,opts,view)
}
function handle(a){
  opts.message=''
  if((opts.paused||s.result)&&(a==='restart'||a==='new')){
    s=begin(a==='restart'?s.seed:s.seed===1709?2612:1709)
    opts.paused=false
    select()
  }else if(s.result)return
  else if(a==='motion')opts.reduced=!opts.reduced
  else if(a==='mute')opts.muted=!opts.muted
  else if(['pause','help','resume'].includes(a))opts.paused=!opts.paused
  else if(opts.paused)return
  else if(a==='next'&&s.foes.length){
    const i=s.foes.findIndex(f=>f.id===opts.target)
    opts.target=s.foes[(i+1)%s.foes.length].id
  }else{
    if(a==='attack')a={attack:opts.target??-1}
    if(!turn(s,a)){
      opts.message=refusal(s,a)
      if(a.attack>=0)opts.target=a.attack
      paint(s,opts,view)
      return
    }
    sound(s,opts)
    select()
  }
  refresh()
}
select()
bind(()=>s,view,handle,opts)
addEventListener('resize',()=>paint(s,opts,view))
refresh()
window.vaultReport=()=>({state:structuredClone(s),metrics:view.report(),options:{...opts}})
