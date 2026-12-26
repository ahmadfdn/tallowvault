import { sculpt } from './sculpt.js'

// Every usable threshold has a physical set of teeth and a paired signal lamp.
export function gateAssembly(doors, unlocked) {
  const mesh = sculpt()
  const iron = 0x213031
  const brass = 0xc08b43
  const signal = unlocked ? '!#8cffe1' : '!#ff8350'
  for (const door of doors) {
    const horizontal = door.z === 0 || door.z === 8
    const sign = door.z === 0 || door.x === 0 ? -1 : 1
    const near = sign > 0
    const depth = near ? .57 : .7
    function position(offset, extension = depth) {
      const x = horizontal ? door.x + offset : door.x + sign * extension
      const z = horizontal ? door.z + sign * extension : door.z + offset
      return {x,z}
    }
    for (const side of [-1, 1]) {
      const post = position(.54 * side)
      const height = near ? .34 : .86
      mesh.rod(post.x, height / 2, post.z, .11, .16, height, iron, 8)
      mesh.rod(post.x, height, post.z, .145, .14, .09, brass, 8)
      mesh.gem(post.x, height + .145, post.z, .16, .31, .16, signal)
    }
    if (unlocked) {
      for (const stride of [-.28, 0, .28]) {
        const mark = position(0, stride)
        mesh.box(mark.x, .023, mark.z, .135, .018, .135, signal, 0, Math.PI / 4)
      }
      continue
    }
    const length = near ? .35 : 1.73
    for (let i = -2; i <= 2; i++) {
      const tooth = position(i * .189)
      mesh.rod(tooth.x, length / 2, tooth.z, .039, .052, length, iron, 6)
      mesh.rod(tooth.x, length * .66, tooth.z, .061, .061, .12, brass, 6)
    }
    const center = position(0)
    mesh.box(center.x, length * .51, center.z, horizontal ? 1 : .1,
      .096, horizontal ? .1 : 1, brass)
    mesh.gem(center.x, length * .51, center.z, .22, .27, .22, signal)
  }
  return mesh.build()
}
