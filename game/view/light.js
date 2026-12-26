import * as T from '../vendor/three.module.min.js'
import {flame,radius} from '../combat/torch.js'
export function lighting(scene){
  const sky=new T.HemisphereLight(0x8adfe4,0x29203c,.62)
  const rim=new T.DirectionalLight(0x36edff,1.22)
  rim.position.set(-5,7,-4)
  const key=new T.PointLight(0xff9227,46,6,1.65)
  key.castShadow=true
  key.shadow.mapSize.set(512,512)
  key.shadow.camera.near=.1
  key.shadow.normalBias=.032
  key.shadow.bias=-.002
  const bounce=new T.DirectionalLight(0xffd19b,.49)
  bounce.position.set(6,9,6)
  scene.add(sky,rim,key,bounce)
  const accents=[[2,-1],[-1,6],[9,2],[6,9]].map(([x,z])=>{
    const point=new T.PointLight(0xff8125,8,3.9)
    point.position.set(x,2,z)
    scene.add(point)
    return point
  })
  return s=>{
    const p=flame(s)
    key.position.set(p.x+.18,2.28,p.z+.06)
    key.distance=radius(s)+2.5
    key.intensity=s.out?0:s.anchor?85:56
    sky.color.set([0x71c5d5,0x86d5ff,0x939def,0xf39978,0x948bd1][s.floor])
    for(const point of accents){
      point.color.set([0xff961f,0x48fffa,0x638aff,0xff6526,0xff3311][s.floor])
      point.intensity=s.floor===4?25:15
    }
  }
}
