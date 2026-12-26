import { chambers, floors } from '../crawl/rooms.js'

export function objective(state) {
  const level = floors[state.floor]
  const room = chambers[state.room]
  let goal = 'Clear the room to open gates'
  if (state.result === 'won') goal = 'Heart recovered'
  else if (state.result === 'lost') goal = 'Expedition ended'
  else if (state.heart) goal = 'Finish the royal guard'
  else if (state.room === 8) goal = 'Slay the Tithe King'
  else if (state.foes.length === 0) goal = 'Step on an open gate'
  return '<small>' + level + '</small><h2>' + room + '</h2><p>' + goal + '</p>'
}

export function routeMap(state) {
  const rows = floors.map((title, floor) => {
    const cells = [0, 1, 2].map(offset => {
      const index = floor * 3 + offset
      const explored = state.visited[index]
      const here = state.room === index
      const label = here ? '◆' : explored ? '✓' : '·'
      const css = here ? 'gold' : explored ? 'steel' : ''
      const name = explored ? chambers[index] : ['Hall', 'Armory', 'Gate'][offset]
      return '<span class="' + css + '">' + label + ' ' + name + '</span>'
    })
    return '<div class="route">' + cells.join('') + '</div>'
  })
  return '<div class="routes">' + rows.join('') + '</div>'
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
