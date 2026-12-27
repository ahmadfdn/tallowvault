import { chambers, floors, throne } from '../crawl/rooms.js'
import { pacts } from '../crawl/oaths.js'
import {forge, crossing} from '../crawl/hidden-forge.js'

export function objective(state) {
  const level = floors[state.floor]
  const room = chambers[state.room]
  let goal = 'Clear the room to open gates'
  if (state.result === 'won') goal = 'Heart recovered'
  else if (state.result === 'lost') goal = 'Expedition ended'
  else if (state.room===forge) goal=state.brand?'Return across the bridge':'Bind one weapon for this run'
  else if (state.room===crossing && state.foes.length && !state.bridge && (!state.moldSpent || state.wax)) {
    goal='Shatter with the seal in light'
  }
  else if (state.heart) goal = 'Finish the royal guard'
  else if (state.room === throne) {
    const king = state.foes.find(f=>f.type==='regent')
    goal = king.hp * 2 > king.max ? 'I · Dodge the royal sweep' : 'II · Escape the broken crown'
    goal += '<div class="royal">Tithe King · '+king.hp+' / '+king.max+'</div>'
  }
  else if (!state.foes.length && state.room%4===0 && !state.oaths[state.floor]) {
    goal = 'Choose one or skip both<div class="paths"><b>Vault</b> · Elite / +1 guard / 3 salt<br><b>Shrine</b> · −4 max HP<br>✧ '+pacts[state.floor].join('<br>')+'</div>'
  }
  else if (state.foes.length === 0) goal = 'Step on an open gate'
  else if (state.room%4===3) goal='Clear for '+pacts[state.floor][0]+' · −4 max HP'
  else if (state.room%4===1) goal='Slay the elite for guard + salt'
  const trap=state.trap
  const warning=state.foes.length && trap.tiles.length && !state.relics.includes(3)
    ? '<p class="fault">'+trap.name+' · '+trap.damage+' HP<br>Plant to seal vents in light</p>' : ''
  return '<small>' + level + '</small><h2>' + room + '</h2><div class="goal">' + goal + '</div>'+warning
}

export function routeMap(state) {
  const rows = floors.map((title, floor) => {
    const cells = [0, 1, 3, 2].map(offset => {
      const index = floor * 4 + offset
      const explored = state.visited[index]
      const here = state.room === index
      const label = here ? '◆' : explored ? '✓' : '·'
      const css = here ? 'gold' : explored ? 'steel' : ''
      const name = explored ? chambers[index] : ['Hall', 'Vault', 'Gate','Shrine'][offset]
      return '<span class="' + css + '">' + label + ' ' + name + '</span>'
    })
    return '<div class="route">' + cells.join('') + '</div>'
  })
  const secret=state.visited[forge]?'<p class="steel">Hidden Forge · '+(state.brand?.name??'Unbound')+'</p>':''
  return '<div class="routes">' + rows.join('') + '</div>'+secret
}

export function finish(state) {
  const victory = state.result === 'won'
  const cause = victory ? 'The Tithe King fell. You recovered the furnace heart.' : state.cause
  const icon = victory ? '♛' : '†'
  const count = Object.keys(state.visited).length
  const track = count + ' rooms · ' + state.kills + ' slain · ' + state.turn.toLocaleString('en-US') + ' turns'
  return '<div class="crest">' + icon + '</div><p>' + cause + '</p>' +
    '<p class="gold">' + track + '</p>' + routeMap(state)
}
