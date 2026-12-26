import {steps,shift,same,inside} from './rooms.js'
const keys={f:'plant',e:'next',' ':'attack',q:'swap',h:'vial',t:'temper',x:'wait',
  escape:'pause',r:'restart',n:'new',v:'mute',m:'motion'}
const cardinal=['w','d','s','a']
export function bind(get,view,act,options){
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    const k=e.key.toLowerCase(),i=cardinal.indexOf(k)
    if(k===' '&&e.target.tagName==='BUTTON')return
    if(i<0&&!keys[k])return
    e.preventDefault()
    act(i>=0?shift(get().hero,steps[i]):keys[k])
  })
  function point(e){
    const s=get()
    const p=view.tile(e.clientX,e.clientY)
    const label=e.target.closest('[data-id]')
    if(label)return {attack:Number(label.dataset.id)}
    const foe=s.foes.find(f=>{
      const [x,y]=view.screen(f,.79)
      return Math.hypot(x-e.clientX,(y-e.clientY)*.72)<innerHeight*.044
    })||s.foes.find(f=>same(f,p))
    return foe?{attack:foe.id}:p
  }
  addEventListener('click',e=>{
    const button=e.target.closest('[data-action]')
    if(button)act(button.dataset.action)
    else if(!options.paused&&!get().result)act(point(e))
  })
  addEventListener('pointermove',e=>{
    const a=point(e)
    view.hover(!options.paused&&!get().result&&inside(a)&&!e.target.closest('button')?a:null)
  })
  addEventListener('input',e=>{if(e.target.type==='range')options.volume=Number(e.target.value)})
  addEventListener('blur',()=>{if(!options.paused&&!get().result)act('pause')})
}
