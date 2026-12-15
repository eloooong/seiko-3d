import { canvas } from '../ui/dom'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import * as T from 'three'
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 720
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.94
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(31, 1, 0.05, 110)
const gl = renderer.getContext()
const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
const software =
  !!debugInfo &&
  /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
  )
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const controls = new OrbitControls(camera, canvas)
controls.enablePan = false
controls.enableZoom = false
controls.enableDamping = !reduced
controls.dampingFactor = 0.23
controls.rotateSpeed = 0.63
controls.zoomSpeed = 0.92
controls.minDistance = 2.75
controls.maxDistance = Math.max(76, (innerHeight / innerWidth) * 33)
function offscreen(target: T.WebGLRenderTarget, eye: T.Camera, read?: () => void) {
  const previous = renderer.getRenderTarget()
  const updateShadow = renderer.shadowMap.needsUpdate
  renderer.setRenderTarget(target)
  renderer.shadowMap.needsUpdate = false
  try {
    renderer.render(scene, eye)
    read?.()
  } finally {
    renderer.shadowMap.needsUpdate = updateShadow
    renderer.setRenderTarget(previous)
  }
}
export { software, mobile, controls, camera, renderer, scene, reduced, offscreen }
