import * as T from '../vendor/three.module.min.js'
export function isometric(){
  const camera=new T.OrthographicCamera(-9,9,5,-5,.1,90)
  camera.position.set(14,14.55,17)
  camera.lookAt(4,.38,4)
  camera.updateMatrixWorld()
  const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0),0)
  const v=new T.Vector3()
  function resize(w,h){
    const height=Math.max(10.36,13.6*h/w)
    camera.top=height/2
    camera.bottom=-height/2
    camera.left=-height*w/h/2
    camera.right=-camera.left
    camera.updateProjectionMatrix()
  }
  function tile(x,y){
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
    ray.ray.intersectPlane(plane,v)
    return {x:Math.round(v.x),z:Math.round(v.z)}
  }
  function screen(p,y=0){
    v.set(p.x,y,p.z).project(camera)
    return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
  }
  return {camera,resize,tile,screen}
}
