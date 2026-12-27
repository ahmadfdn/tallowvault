import * as T from '../vendor/three.module.min.js'

// A four-slab repeat in world units. One mineral bed drives color,
// displacement and specular breakup, so highlights follow the chipped edges.
const size = 512
const span = size / 4

function paintLayer(layer) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')
  context.putImageData(layer,0,0)
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

function grain(x,y) {
  let h = Math.imul(x,0x51a17) ^ Math.imul(y,0x97157)
  h = Math.imul(h ^ (h >>> 13),0x45d9f3b)
  return ((h ^ (h >>> 15)) & 65535)/65535
}

function vein(x,y,step) {
  const a = Math.floor(x/step), b = Math.floor(y/step)
  const u = x/step-a, v = y/step-b
  const s = u*u*(3-2*u), t = v*v*(3-2*v)
  const mask = size/step-1
  const right = (a+1)&mask, next = (b+1)&mask
  const top = grain(a&mask,b&mask)*(1-s)+grain(right,b&mask)*s
  const bottom = grain(a&mask,next)*(1-s)+grain(right,next)*s
  return top*(1-t)+bottom*t
}

function minerals(paved) {
  const albedo = new ImageData(size,size)
  const relief = new ImageData(size,size)
  const polish = new ImageData(size,size)
  for (let y=0;y<size;y++) {
    for (let x=0;x<size;x++) {
      const i = (x+size*y)*4
      const fleck = grain(x,y)
      const grit = vein(x,y,4)
      const stain = vein(x,y,32)
      const strata = vein(x+stain*37,y+stain*26,64)
      const split = Math.abs(strata+.06*vein(x,y,8)+grit*.015-.51)
      const fissure = Math.max(0,1-36*split)
      const salt = Math.max(0,stain+grit*.32-.87)
      const ux = Math.abs(x%span-span/2), uy = Math.abs(y%span-span/2)
      const edge = Math.max(ux,uy)+grit*3+fleck
      const bevel = paved ? Math.max(0,Math.min(1,(edge-56)/7)) : 0
      const rim = paved && Math.abs(edge-55)<.9 ? .8 : 0
      const corner = paved && Math.abs(ux+uy-94)<1.3 && edge<54 ? 1 : 0
      const moss = paved ? Math.max(0,grit*.32+stain+.18*bevel-.86)*200 : 0
      const patina = (strata-.5)*91+(grit-.5)*68+(fleck-.5)*91
      const color = 207+patina+salt*78-fissure*143-bevel*112+rim*62
      const height = 134+patina*.68+salt*63-fissure*72-bevel*98+rim*38
      const rough = 204+grit*46-stain*100+fissure*64+bevel*50
      albedo.data[i] = color+corner*49-moss
      albedo.data[i+1] = color+salt*35+corner*13+moss*.42
      albedo.data[i+2] = color+salt*22-corner*65-moss*.5
      for (let c=0;c<3;c++) {
        relief.data[i+c] = height-corner*45
        polish.data[i+c] = rough-corner*59
      }
      albedo.data[i+3] = relief.data[i+3] = polish.data[i+3] = 255
    }
  }
  return {
    map:paintLayer(albedo), bumpMap:paintLayer(relief),
    roughnessMap:paintLayer(polish)
  }
}

const materials = new Map()

// Seamless bands of slow cooling wax. Warped noise gathers into bright
// filaments at the edges of dark rafts moving down the channel.
export function waxFlow() {
  const pixels = new ImageData(size,size)
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u = x + 85*vein(x,y,128) + 19*vein(x,y,32)
    const v = y + 54*vein(x,y,64)
    const folds = vein(2*u,v,64)*.76 + vein(4*u,v,32)*.24
    const line = 1 - Math.min(1,Math.abs(folds-.49)*24)
    const heat = Math.min(1,Math.max(0,1.9*folds-.47)) + .38*line
    const i = 4*(y*size+x)
    pixels.data[i] = 77+heat*226
    pixels.data[i+1] = 20+heat*heat*120
    pixels.data[i+2] = 31+line*31
    pixels.data[i+3] = 255
  }
  const map = paintLayer(pixels)
  map.colorSpace = T.SRGBColorSpace
  map.repeat.set(2,2)
  return map
}

export function carvedSurface(masonry) {
  if (!materials.has(masonry)) {
    materials.set(masonry, new T.MeshStandardMaterial({
      ...minerals(masonry),vertexColors:true,flatShading:true,
      roughness:masonry ? .92 : .98,metalness:masonry ? .12 : .07,
      bumpScale:masonry ? .083 : .026
    }))
  }
  return materials.get(masonry)
}

// Non-indexed, merged faces retain planar UVs on the dominant axis.
// Paving receives a continuous pattern. Small props use a finer grain.
export function unwrap(geometry,masonry) {
  const {position:p,normal:n} = geometry.attributes
  const uv = new T.BufferAttribute(new Float32Array(2*p.count),2)
  const scale = masonry ? .25 : .65
  for (let i=0;i<p.count;i+=3) {
    const x = Math.abs(n.getX(i))
    const y = Math.abs(n.getY(i))
    const z = Math.abs(n.getZ(i))
    const flat = y>=x && y>=z
    for (let j=i;j<i+3;j++) {
      const u = flat || z>=x ? p.getX(j) : p.getZ(j)
      const v = flat ? p.getZ(j) : p.getY(j)
      uv.setXY(j,(u+.5)*scale,(v+.5)*scale)
    }
  }
  geometry.setAttribute('uv',uv)
}
