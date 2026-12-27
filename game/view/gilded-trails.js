import * as T from '../vendor/three.module.min.js'

// All strokes in one dynamic buffer. Across each stroke, a hot white core
// gives way to a gold edge and a wide transparent falloff. The low camera
// angle would make a horizontal floor ribbon disappear when seen edge-on.
const sections = 24
const stride = (sections + 1) * 2
const capacity = 24

export function gildedTrails(scene, camera, verdigris = false) {
  const positions = new T.BufferAttribute(new Float32Array(capacity * stride * 3), 3)
  positions.setUsage(T.DynamicDrawUsage)
  const uv = new T.BufferAttribute(new Float32Array(capacity * stride * 2), 2)
  const triangles = []
  for (let row = 0; row < capacity; row++) {
    for (let i = 0; i <= sections; i++) {
      const n = row * stride + 2 * i
      uv.setXY(n, i / sections, 0)
      uv.setXY(n+1, i / sections, 1)
      if (i < sections) triangles.push(n,n+1,n+2, n+1,n+3,n+2)
    }
  }
  const surface = new T.BufferGeometry()
  surface.setAttribute('position', positions)
  surface.setAttribute('uv', uv)
  surface.setIndex(triangles)
  const strength = { value:0 }
  const metal = new T.ShaderMaterial({
    uniforms: { strength, verdigris:{value:verdigris} },
    transparent:true,
    depthTest:true,
    depthWrite:false,
    side:T.DoubleSide,
    vertexShader: `
      varying vec2 seam;
      void main() {
        seam = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 seam;
      uniform float strength;
      uniform bool verdigris;
      void main() {
        float radial = abs(seam.y * 2.0 - 1.0);
        float ember = 1.0 - smoothstep(0.16, 0.94, radial);
        float wire = 1.0 - smoothstep(0.21, 0.46, radial);
        float heart = 1.0 - smoothstep(0.09, 0.21, radial);
        vec3 tint = mix(vec3(0.84,0.13,0.006), vec3(1.0,0.57,0.02), wire);
        if (verdigris) tint = mix(vec3(.003,.32,.25),vec3(.04,.98,.76),wire);
        tint = mix(tint,vec3(1.0,1.0,0.72),heart);
        float opacity = max(wire, 0.58 * ember) * strength;
        gl_FragColor = vec4(tint, opacity);
        #include <colorspace_fragment>
      }
    `
  })
  metal.forceSinglePass = true
  const cloth = new T.Mesh(surface,metal)
  cloth.frustumCulled = false
  cloth.visible = false
  scene.add(cloth)
  const across = new T.Vector3()
  const center = new T.Vector3()
  const tangent = new T.Vector3()
  const view = new T.Vector3()
  camera.getWorldDirection(view)
  let count = 0

  function begin(intensity) {
    count = 0
    strength.value = intensity
    cloth.visible = false
  }

  // A quadratic spine with locked endpoints. Bend is the displacement at
  // halfway, so side branches can converge exactly on a victim's contact.
  function sweep(start, end, bend, width, progress = 1) {
    if (count >= capacity) return
    const base = count++ * stride
    for (let i = 0; i <= sections; i++) {
      const t = i / sections
      const u = t * progress
      center.lerpVectors(start,end,u).addScaledVector(bend,4*u*(1-u))
      tangent.subVectors(end,start).addScaledVector(bend,4-8*u)
      across.crossVectors(view,tangent)
      if (across.lengthSq() < .000001) across.set(0,1,0)
      const envelope = .18 + .82 * Math.sin(t * Math.PI)
      across.setLength(width * envelope)
      const n = base + 2*i
      positions.setXYZ(n,center.x+across.x,center.y+across.y,center.z+across.z)
      positions.setXYZ(n+1,center.x-across.x,center.y-across.y,center.z-across.z)
    }
  }

  function finish() {
    surface.setDrawRange(0, count * sections * 6)
    cloth.visible = count > 0
    positions.needsUpdate = true
  }

  return {begin, sweep, finish}
}
