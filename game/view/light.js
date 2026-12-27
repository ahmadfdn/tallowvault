import * as T from '../vendor/three.module.min.js'
import {flame,radius} from '../combat/torch.js'
import {forge} from '../crawl/hidden-forge.js'
export function lighting(scene){
  const sky=new T.HemisphereLight(0x7983d9,0x3d264d,.41)
  const rim=new T.DirectionalLight(0x75beff,1.34)
  rim.position.set(-6,5,9)
  rim.target.position.set(4,0,4)
  rim.castShadow=true
  rim.shadow.mapSize.set(1024,1024)
  Object.assign(rim.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.4,far:25})
  rim.shadow.camera.updateProjectionMatrix()
  rim.shadow.normalBias=.019
  rim.shadow.bias=-.0003
  scene.add(rim.target)
  const key=new T.PointLight(0xff9227,46,6,1.65)
  key.castShadow=true
  key.shadow.mapSize.set(512,512)
  key.shadow.camera.near=.1
  key.shadow.normalBias=.032
  key.shadow.bias=-.002
  const bounce=new T.DirectionalLight(0xffcba9,.36)
  bounce.position.set(6,9,6)
  scene.add(sky,rim,key,bounce)
  const sockets=[[2,-.35],[-.35,6],[-.35,2],[6,-.35]]
  const wick=new T.PointLight(0x23ffed,0,3.4)
  scene.add(wick)
  const accents=sockets.map(([x,z])=>{
    const point=new T.PointLight(0xff8125,8,3.9)
    point.position.set(x,2,z)
    scene.add(point)
    return point
  })
  return s=>{
    const p=flame(s)
    key.position.set(p.x+.47,1.94,p.z+.34)
    key.distance=radius(s)+1.8
    key.intensity=s.out?0:s.anchor?74:52
    wick.position.set(p.x-.47,1.25,p.z-.28)
    wick.intensity=s.wax?23:0
    sky.color.set([0x7780dc,0x86beff,0x8971ef,0xf39978,0x948bd1][s.floor])
    for(const [i,point] of accents.entries()){
      if(s.room===forge){
        point.position.set(i%2?8.3:-.3,i<2?1.62:-1.18,i<2?3.6:6)
        point.color.set(i===1?0x13edff:0xff6425)
        point.intensity=s.brand?10:28
        continue
      }
      const [x,z]=sockets[i]
      point.position.set(x,2.08,z)
      point.color.set([0xff801e,0x48fffa,0xff963a,0xff6526,0xff3311][s.floor])
      point.intensity=s.floor===4?34:22
    }
  }
}
