import * as T from '../vendor/three.module.min.js'

const stock=new Map()
function shape(key,make){
  if(!stock.has(key)){
    const g=make()
    stock.set(key,g.index?g.toNonIndexed():g)
  }
  return stock.get(key)
}
const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,flatShading:true})
stone.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n stonePos=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 stonePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 coord=stonePos*vec3(83.,57.,83.);
    float grain=fract(52.982*fract(dot(floor(coord),vec3(.0671,.0058,.0337))));
    float bands=sin(coord.x*.13+cos(coord.z*.06)*3.+coord.y*.1);
    diffuseColor.rgb*=.81+.32*grain+.09*bands;
    if(abs(stonePos.y)<.02){
      vec2 brick=abs(fract(stonePos.xz+.5)-.5);
      diffuseColor.rgb*=1.-.44*smoothstep(.36,.48,max(brick.x,brick.y));
    }
  `)
}
const hot=new T.MeshBasicMaterial({vertexColors:true})
const v=new T.Vector3(),q=new T.Quaternion(),mat=new T.Matrix4(),tint=new T.Color()
export function sculpt(){
  const parts=[{p:[],c:[]},{p:[],c:[]}]
  function piece(g,x,y,z,w,h,d,color,rz=0,ry=0,rx=0){
    const src=g.attributes.position
    const glow=typeof color==='string'&&color.startsWith('!')
    const dst=parts[+glow]
    tint.set(glow?color.slice(1):color)
    q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    mat.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d))
    for(let i=0;i<src.count;i++){
      v.fromBufferAttribute(src,i).applyMatrix4(mat)
      dst.p.push(v.x,v.y,v.z)
      dst.c.push(tint.r,tint.g,tint.b)
    }
  }
  function box(...a){piece(shape('b',()=>new T.BoxGeometry()),...a)}
  function gem(...a){piece(shape('g',()=>new T.IcosahedronGeometry(.58)),...a)}
  function rod(x,y,z,top,base,h,color,n=10,...rot){
    const g=shape('c'+[n,top,base],()=>new T.CylinderGeometry(top,base,1,n))
    piece(g,x,y,z,1,h,1,color,...rot)
  }
  function build(){
    const group=new T.Group()
    parts.forEach(({p,c},i)=>{
      if(!p.length)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(c,3))
      g.computeVertexNormals()
      const m=new T.Mesh(g,i?hot:stone)
      m.castShadow=m.receiveShadow=!i
      group.add(m)
    })
    return group
  }
  return {box,gem,rod,build}
}
export function rng(seed){
  return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
}
export function disposeTree(tree){
  tree.traverse(node=>{
    if(node.isMesh)node.geometry.dispose()
  })
  tree.clear()
}
