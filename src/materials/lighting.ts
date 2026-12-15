import * as T from 'three'
import { mobile, software, renderer, scene } from '../core/renderer'
import { TAU, cos, smooth, sin, PI } from '../core/math'
import contactShader from '../shaders/contact.glsl?raw'
// A floating point studio environment. The long softboxes also draw fine streaks on every polished chamfer.
function studio() {
  // Linear HDR radiance. Feather the long edges of the diffusion panels, but
  // keep a pair of narrow strips to make polished edges readable in profile.
  const w = 1024,
    h = 512,
    data = new Float32Array(w * h * 4)
  const panels = [
    [-2.75, 0.24, 0.116, 1.19, 4.05, -0.08, 0.28],
    [-2.47, 0.32, 0.027, 0.93, 4.7, 0.04, 0.48],
    [-1.68, 0.75, 1.09, 0.36, 2.86, 0.08, 0.66],
    [-1.32, -0.77, 0.93, 0.21, 1.5, -0.02, 0.54],
    [-0.86, 0.05, 0.107, 1.02, 3.84, -0.085, 0.45],
    [-0.38, 0.38, 0.035, 0.85, 4.9, -0.064, 0.35],
    [0.2, -0.44, 0.14, 0.64, 3.15, 0.076, 0.5],
    [0.62, 0.36, 0.31, 1.16, 2.21, 0.05, 0.65],
    [1.32, 0.93, 1.19, 0.22, 3.06, -0.01, 0.74],
    [1.94, -0.48, 0.66, 0.16, 1.84, 0.05, 0.65],
    [2.31, 0.26, 0.21, 0.86, 4.45, -0.045, 0.41],
    [2.68, 0.18, 0.04, 0.84, 3.5, -0.04, 0.33],
    [3.05, -0.21, 0.087, 1.06, 2.65, 0.085, 0.41],
  ]
  const row = new Float32Array(w)
  for (let y = 0, i = 0; y < h; y++) {
    const v = (y / h - 0.5) * PI
    row.fill(0.054 + 0.085 * (1 + sin(v)) + 0.17 * Math.exp(-Math.pow((v - 0.51) / 0.61, 2)))
    for (const [a, b, c, d, r, lean, softness] of panels) {
      const t = Math.abs(v - b) / d
      if (t >= 1) continue
      const k = (1 - smooth((t - 0.65) / 0.35)) * r * (1 - 0.23 * t),
        mid = (0.5 + (a + lean * v) / TAU) * w,
        half = (c * w) / TAU
      for (let x = Math.floor(mid - half); x <= mid + half; x++) {
        const u = Math.abs(x - mid) / half
        row[(x + w) % w] += k * (1 - smooth((u - 1 + softness) / softness)) * (1 - 0.27 * u)
      }
    }
    for (let x = 0; x < w; x++) {
      const k = row[x],
        warm = 0.047 * cos((x / w) * TAU * 3) - 0.012
      data[i++] = k * (1 + warm)
      data[i++] = k
      data[i++] = k * (1.024 - warm)
      data[i++] = 1
    }
  }
  const t = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  t.mapping = T.EquirectangularReflectionMapping
  t.needsUpdate = true
  const pm = new T.PMREMGenerator(renderer)
  scene.environment = pm.fromEquirectangular(t).texture
  pm.dispose()
  t.dispose()
}
studio()
function soft(color: number, intensity: number, x: number, y: number, z: number) {
  const l = new T.DirectionalLight(color, intensity)
  l.position.set(x, y, z)
  scene.add(l)
  return l
}
const keyLight = soft(0xfff3e2, 1.73, -3.65, 4.8, 7.6)
const backLight = soft(0xfff6e9, 1.85, 3.6, 4.1, -8)
soft(0xd5e6ff, 0.64, 4, -1, 4)
soft(0xd9eaff, 0.86, -5, 3, -3)
scene.add(new T.HemisphereLight(0xfffdf8, 0x938978, 0.42))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const useRearShadow = !software && renderer.capabilities.maxTextures >= 12
for (const light of [keyLight, backLight]) {
  if (light === backLight && !useRearShadow) continue
  light.castShadow = true
  const shadow = light.shadow
  Object.assign(shadow.camera, {
    left: -3.72,
    right: 3.72,
    top: 3.72,
    bottom: -3.72,
    near: 0.6,
    far: 19,
  })
  shadow.camera.updateProjectionMatrix()
  shadow.mapSize.setScalar(software ? 512 : mobile ? 1024 : light === keyLight ? 1792 : 1280)
  shadow.bias = -0.00018
  shadow.normalBias = mobile ? 0.009 : 0.005
  shadow.autoUpdate = false
  shadow.needsUpdate = true
}

const lineMat = new T.MeshBasicMaterial({
    wireframe: true,
    color: 0xa2ddff,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  }),
  lineHot = new T.MeshBasicMaterial({
    wireframe: true,
    color: 0xffedb7,
    transparent: true,
    depthWrite: false,
  }),
  depth = new T.MeshBasicMaterial({
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1.5,
    polygonOffsetUnits: 2,
  })
const studioShadow = { value: 1 }
// A soft occlusion term on the indirect studio lighting keeps stacked parts legible.
function interiorLight(shader: { uniforms: Record<string, T.IUniform>; fragmentShader: string }) {
  shader.uniforms.uContact = studioShadow
  // Modulate environment fill with the facing light’s filtered occlusion.
  shader.fragmentShader =
    'uniform float uContact;\n' +
    shader.fragmentShader.replace('#include <aomap_fragment>', contactShader)
}
export { interiorLight, lineHot, lineMat, keyLight, studioShadow, depth, backLight, useRearShadow }
