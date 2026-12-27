import {forge} from '../crawl/hidden-forge.js'
import {chambers,throne} from '../crawl/rooms.js'

const marks=[
  'M-6 0L0-6L6 0L0 6Z',
  'M-7-4H7V5H-7ZM-7 0H7M0-1V3',
  'M-6-4L0 2L6-4M-6 1L0 7L6 1',
  'M0-7L5 1L0 7L-5 1ZM0-2V3',
  'M-5 6Q-9 0-2-3L-2 0L2-7Q10 2 3 6Z',
  'M-7-4L-3 0L0-6L3 0L7-4L5 5H-5Z'
]

export function minimap(s){
  const base=s.floor*4
  const oath=s.oaths[s.floor]
  const rooms=[
    [base,64,47,'#ffda9c'],
    [base+1,17,55,'#ffcf58',oath==='shrine'],
    [base+2,72,13,'#ff7866'],
    [base+3,111,39,'#59ffdd',oath==='vault']
  ]
  if(s.floor===1 && s.bridge)rooms.push([forge,55,82,'#ff822e'])
  let paths='',nodes=''
  const hints=[]
  for(const [i,[id,x,y,hue,sealed]] of rooms.entries()){
    const active=id===s.room,seen=!!s.visited[id]
    const color=sealed?'#566476':hue
    // The active room is live. Previous rooms keep the drops saved on exit.
    const drops=active?s.drops:s.visited[id]?.drops
    const treasure=drops?.find(d=>d.item!=='salt')
    const status=sealed?'sealed':active?'here':seen?'explored':'unseen'
    hints.push((seen?chambers[id]:['Hall','Vault','Exit','Shrine','Forge'][i])+' '+status+
      (treasure && !active?' with loot':''))
    if(i){
      const d=i===1||i===3?'H'+(i===1?39:89)+'V'+y+'H'+x:'V'+(i===2?29:65)+'H'+x+'V'+y
      paths+='<path d="M64 47'+d+'" fill="none" stroke="'+(seen?color:'#455568')+'" stroke-width="5"/>'+
        '<path d="M64 47'+d+'" fill="none" stroke="#111828" stroke-width="1.5"/>'
    }
    const size=active?13:10
    const icon=sealed?'M-4-4L4 4M4-4L-4 4':marks[id===throne?5:i]
    const box='<rect x="-'+size+'" y="-'+size+'" width="'+2*size+'" height="'+2*size+'" rx="2"'
    nodes+='<g transform="translate('+x+' '+y+')"><title>'+hints.at(-1)+'</title>'+
      (active?box+' fill="none" stroke="'+color+'" stroke-width="6" opacity=".3"/>':'')+
      box+' fill="'+(active?'#445365':seen?'#253443':'#070b18')+'" stroke="'+
      (seen?color:'#495363')+'" stroke-width="'+(active?2.6:1.5)+'"/>'+
      '<path d="'+icon+'" stroke="'+color+'" stroke-width="2" fill="none" opacity="'+(seen?1:.75)+'"/>'
    if(treasure && !active){
      nodes+='<path d="M9 4L13 9L9 14L5 9Z" stroke="#211827" fill="#ffc352"/>'
    }
    if(active){
      nodes+='<circle cx="'+(s.hero.x-4)*2.35+'" cy="'+(s.hero.z-4)*2.35+'" r="3.7" fill="white" stroke="#091326" stroke-width="1.4"/>'
    }
    nodes+='</g>'
  }
  const count=s.foes.length===1?'1 foe':s.foes.length+' foes'
  return '<small>Floor 0'+(s.floor+1)+' / 05</small>'+
    '<svg aria-label="'+hints.join(', ')+'" viewBox="0 -5 128 '+(rooms.length===5?105:78)+'">'+paths+nodes+'</svg>'+
    '<p>Turn '+s.turn.toLocaleString('en-US')+' · '+count+'</p>'
}
