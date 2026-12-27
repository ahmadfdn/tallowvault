import {weapons,reachOf} from '../combat/strike.js'
import {pacts} from '../crawl/oaths.js'
const icons={
  mold:'M16 2L27 12L25 23L16 30L7 23L5 12ZM16 10Q6 22 16 22Q26 22 16 10Z',
  vial:'M11 3H21M13 4V11A10 10 0 1 0 19 11V4M6 19H26M14 23H18',
  salt:'M4 17L11 10L16 24L22 6L28 14L21 27H10Z',
  pike:'M6 29L21 14M18 11L29 3L24 16ZM14 13L21 20',
  axe:'M6 29L24 7M9 6Q16 1 24 8L29 17L22 23Q22 13 9 6',
  bow:'M6 3Q28 15 6 29ZM4 16H29M23 12L29 16L23 20',
  chain:'M5 28L13 13Q18 4 25 9L27 13M22 15L27 13L30 19L25 23L20 20Z',
  maul:'M7 29L19 15M8 9L15 2L30 16L23 23Z',
  lance:'M4 28L27 5M9 12L10 22L21 23M9 12L18 3M21 23L30 14'
}

function silhouette(weapon) {
  const outline = icons[weapon]
  return '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="' + outline +
    '" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" fill="none"/></svg>'
}

// Slots follow pickup order, so the printed hotkey always equips the item shown.
function weaponRack(state) {
  const cells = []
  for (let i = 0; i < state.weapons.length; i++) {
    const key = state.weapons[i]
    const number = i + 1
    const equipped = key === state.weapon
    const label = number + ' · ' + weapons[key].name + ' · ' + weapons[key].trait
    const attributes = [
      'aria-label="' + label + '"',
      'aria-pressed="' + equipped + '"',
      'title="' + label + '"',
      'data-action="gear-' + key + '"'
    ]
    cells.push('<button ' + attributes.join(' ') + '>' +
      '<span>' + number + '</span>' + silhouette(key) + '</button>')
  }
  return '<div class="rack" role="group" aria-label="Gear">' + cells.join('') +
    '<span class="ward" title="Tallow mold · one double per room" aria-label="Tallow mold">'+silhouette('mold')+
    (cells.length<5?(cells.length<3?'Tallow mold · ':'')+(state.wax?'Active':state.moldSpent?'Spent':'Ready'):'')+'</span></div>'
}

export function inventory(state) {
  const item = weapons[state.weapon]
  const count = state.weapons.length + ' / ' + Object.keys(weapons).length
  const names = state.relics.map(index => '✧ ' + pacts[index][0])
  const brand = state.brand
  if(brand) names.unshift(brand.name+' · '+weapons[brand.weapon].name+(state.charged?' +6':''))
  return [
    '<small class="row">Inventory<span>' + count + '</span></small>',
    '<h2 class="row">' + item.name + ' +' + state.temper + '<span>Range ' + reachOf(state) + '</span></h2>',
    weaponRack(state),
    names.length ? '<p class="charms">' + names.join('  ') + '</p>' : '',
    '<div class="row stores"><span>'+silhouette('salt')+'Salt ' + state.salt + '</span>',
    '<span>Guard ' + state.guard + '</span><span>'+silhouette('vial')+'Vials ' + state.vials + '</span></div>'
  ].join('')
}
