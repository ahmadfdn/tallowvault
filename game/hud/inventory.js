import {weapons,reachOf} from '../combat/strike.js'
import {pacts} from '../crawl/oaths.js'
const icons={
  pike:'M6 29L21 14M18 11L29 3L24 16ZM14 13L21 20',
  axe:'M6 29L24 7M9 6Q16 1 24 8L29 17L22 23Q22 13 9 6',
  bow:'M6 3Q28 15 6 29ZM4 16H29M23 12L29 16L23 20',
  chain:'M5 28L13 13Q18 4 25 9L27 13M22 15L27 13L30 19L25 23L20 20Z',
  maul:'M7 29L19 15M8 9L15 2L30 16L23 23Z',
  lance:'M4 28L27 5M9 12L10 22L21 23M9 12L18 3M21 23L30 14'
}
const lock = '<svg aria-hidden="true" viewBox="0 0 24 24">' +
  '<path d="M6.5 11V8a5.5 5.5 0 0 1 11 0v3" stroke="currentColor" fill="none" stroke-width="2.4"/>' +
  '<rect x="4" y="10" width="16" height="12" rx="2" fill="currentColor"/>' +
  '<path d="M12 14v4" stroke="#102424" stroke-width="2.5" stroke-linecap="round"/></svg>'

function silhouette(weapon) {
  const outline = icons[weapon]
  return '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="' + outline +
    '" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" fill="none"/></svg>'
}

// Slots follow pickup order, so the printed hotkey always equips the item shown.
function weaponRack(state) {
  const capacity = Object.keys(weapons).length
  const cells = []
  for (let i = 0; i < capacity; i++) {
    const key = state.weapons[i]
    const number = i + 1
    if (!key) {
      cells.push('<button disabled aria-label="Slot ' + number + ' locked">' + lock + '</button>')
      continue
    }
    const equipped = key === state.weapon
    const label = number + ' · ' + weapons[key].name
    const attributes = [
      'aria-label="' + label + '"',
      'aria-pressed="' + equipped + '"',
      'title="' + label + '"',
      'data-action="gear-' + key + '"'
    ]
    cells.push('<button ' + attributes.join(' ') + '>' +
      '<span>' + number + '</span>' + silhouette(key) + '</button>')
  }
  return '<div class="rack" role="group" aria-label="Weapon slots">' + cells.join('') + '</div>'
}

export function inventory(state) {
  const item = weapons[state.weapon]
  const count = state.weapons.length + ' / ' + Object.keys(weapons).length
  const names = state.relics.map(index => '✧ ' + pacts[index][0])
  const brand = state.brand
  if(brand) names.unshift(brand.name+' · '+weapons[brand.weapon].name+(state.charged?' +6':''))
  return [
    '<small class="row">Inventory<span>' + count + '</span></small>',
    '<h2>' + silhouette(state.weapon) + item.name + ' +' + state.temper + '</h2>',
    '<p>' + item.trait + ' · Range ' + reachOf(state) + '</p>',
    weaponRack(state),
    names.length ? '<p class="charms">' + names.join('  ') + '</p>' : '',
    '<div class="line"></div>',
    '<div class="row"><span class="gold">◆ Salt ' + state.salt + '</span>',
    '<span>Guard ' + state.guard + '</span><span>Vials ' + state.vials + '</span></div>'
  ].join('')
}
