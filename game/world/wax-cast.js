import {sculpt} from './sculpt.js'

// The keeper's empty hood cast in ivory. Broken flutes open like a mold
// around the lit core. The bronze face is left dark against warm stone.
export function waxCast() {
  const {rod,box,gem,build} = sculpt()
  const copper = 0xa56425
  const rind = 0xffd994
  const fresh = '!#fff1bb'
  const fire = '!#ffae39'
  const enamel = 0x123f42
  const mint = '!#75fff1'
  rod(0,.09,0,.48,.53,.16,enamel,8)
  rod(0,.18,0,.47,.48,.045,mint,8)
  rod(0,.27,0,.32,.46,.16,copper,8)
  rod(0,.64,0,.26,.39,.87,rind,9)
  for (let i=0;i<10;i++) {
    const angle = i * Math.PI / 5
    const x = Math.sin(angle), z = Math.cos(angle)
    const h = .36 + .26 * (i % 3)
    rod(x*.34,.25+h/2,z*.34,.044,.089,h,i%2 ? fresh : rind,6)
  }
  gem(0,1.11,0,1.06,.63,.72,rind)
  rod(0,1.26,0,.29,.4,.145,enamel,8)
  rod(0,1.33,0,.26,.35,.055,fire,8)
  gem(0,1.58,-.03,.86,.87,.76,fresh)
  gem(0,1.56,.19,.64,.69,.55,enamel)
  box(0,1.58,.429,.38,.054,.044,mint)
  box(0,1.48,.439,.068,.23,.036,fire)
  gem(0,1.09,.387,.36,.45,.2,enamel)
  gem(0,1.09,.465,.21,.28,.115,mint)
  for (const side of [-1,1]) {
    box(side*.31,1.52,.21,.114,.55,.2,rind,side*.19)
    box(side*.43,1.05,.07,.24,.57,.32,copper,side*.71)
    rod(side*.56,1.14,.18,.106,.154,.43,rind,7,side*-.38)
    rod(side*.63,1.365,.18,.132,.07,.092,enamel,7)
    gem(side*.63,1.49,.18,.15,.35,.14,mint)
    box(side*.19,1.89,.03,.086,.34,.108,copper,side*-.43)
  }
  rod(0,1.93,0,.073,.14,.13,copper,7)
  gem(0,2.14,0,.29,.57,.23,fire,-.12)
  gem(0,2.11,.07,.14,.34,.15,'!#fffde6')
  const body = build()
  body.rotation.y = .65
  return body
}
