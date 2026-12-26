let ctx
export function sound(s,opts){
  if(opts.muted||!opts.volume)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume()
  const hit=s.events.some(e=>e.kind==='cut'),hurt=s.events.some(e=>e.kind==='hurt')
  const notes=s.result==='won'?[330,494,659,988]:hurt?[122,78]:hit?[210,116]:
    s.events.length?[440,660]:s.note.startsWith('Torch')?[370,554]:[155]
  for(const [i,hz] of notes.entries()){
    const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+i*.085
    osc.type=hit?'triangle':'sine'
    osc.frequency.setValueAtTime(hz,t)
    osc.frequency.exponentialRampToValueAtTime(hz*(hit?.4:.985),t+.17)
    vol.gain.setValueAtTime(.0001,t)
    vol.gain.exponentialRampToValueAtTime(opts.volume*.0015,t+.01)
    vol.gain.exponentialRampToValueAtTime(.0001,t+.245)
    osc.connect(vol).connect(ctx.destination)
    osc.start(t)
    osc.stop(t+.25)
  }
}
