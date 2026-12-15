import { layout, display, selection, navigation, motion } from './state'
import { camera, reduced, controls, renderer, software, mobile } from './renderer'
import { cos, sin, lerp, clamp, smooth, PI } from './math'
import { $, app } from '../ui/dom'
import { updateLength } from '../ui/navigation'
import { makeTags } from '../ui/labels'
import { wideDistance } from '../animation/tour'

let bufferWidth = 0,
  bufferHeight = 0,
  bufferRatio = 0,
  resizedAt = 0

function size() {
  const width = app.clientWidth,
    height = app.clientHeight
  if (!width || !height) return
  const widthChanged = width !== layout.W
  const resized = widthChanged || height !== layout.H
  display.dirty = true
  const old = layout.home ? wideDistance(display.spread) : 0
  layout.W = width
  layout.H = height
  layout.short = layout.H <= 650 && layout.W > layout.H
  layout.narrow = !layout.short && (layout.W <= 800 || layout.W <= layout.H)
  layout.floor = selection.inLab ? $('#foot').getBoundingClientRect().top : layout.H - 70
  app.style.setProperty('--bottom', layout.H - layout.floor + 'px')
  layout.maxDpr = Math.min(
    devicePixelRatio,
    mobile ? 1.65 : 2,
    Math.sqrt((software ? 580000 : mobile ? 1100000 : 2750000) / (layout.W * layout.H)),
  )
  if (resized) resizedAt = performance.now()
  const diam = Math.max(
    1,
    layout.narrow
      ? Math.min(layout.W * 0.782, (layout.floor - 96) * 0.71)
      : Math.min(layout.W * 0.443, layout.H * (layout.short ? 0.64 : 0.672)),
  )
  layout.home = (2.108 * layout.H) / diam / Math.tan((camera.fov * PI) / 360) + 0.35
  layout.shift = layout.narrow ? -0.014 : 0.082
  layout.up = layout.narrow
    ? 0.5 - ((layout.floor + Math.min(0.081 * layout.H, 90)) * 0.5) / layout.H
    : 0.052
  camera.aspect = layout.W / layout.H
  framing(0)
  if (selection.inLab && old && !motion.auto) {
    const ratio = wideDistance(display.spread) / old
    camera.position.sub(controls.target).multiplyScalar(ratio).add(controls.target)
    if (navigation.initialPose)
      navigation.initialPose.camera
        .sub(navigation.initialPose.target)
        .multiplyScalar(ratio)
        .add(navigation.initialPose.target)
  }
  if (display.tagSlots.length) makeTags()
  // URL-bar movement changes the visible height during a scroll. Keep the story's
  // scroll coordinates fixed until a width change or an orientation change.
  if (navigation.scrollUnit <= 1 || widthChanged || (!mobile && resized)) updateLength()
}

function syncDrawingBuffer(now) {
  const { W, H, quality, maxDpr } = layout
  if (!W || !H) return false
  const ratio = maxDpr * quality
  if (W === bufferWidth && H === bufferHeight && ratio === bufferRatio) return false
  // Keep presenting into the existing buffer while the mobile browser chrome moves.
  // CSS scales that buffer while the projection follows the current viewport.
  if (mobile && W === bufferWidth && H !== bufferHeight && now - resizedAt < 180) return false
  renderer.setDrawingBufferSize(W, H, ratio)
  bufferWidth = W
  bufferHeight = H
  bufferRatio = layout.dpr = ratio
  return true
}

function framing(f) {
  const approach = smooth((0.93 - camera.position.length() / layout.home) / 0.13)
  const horiz = layout.shift * (1 - smooth(f * 2)) * (1 - approach),
    vert = layout.up - (layout.narrow ? 0.028 : 0) * smooth(f)
  const panel = selection.inLab && display.picked ? $('#info').getBoundingClientRect() : null
  const sheet = panel && panel.width > 0.72 * layout.W
  const px = panel && !sheet ? clamp(((panel.right + 12) / layout.W) * 0.5, 0, 0.255) : 0
  const py = panel && sheet ? clamp((layout.H - panel.top - 54) / (2 * layout.H), 0.05, 0.315) : 0
  const dx = panel ? px : display.viewMode ? 0 : horiz
  const dy = panel ? (sheet ? py : 0.025) : display.viewMode ? 0.027 : vert
  const mix = reduced || !camera.view ? 1 : 1 - Math.exp(-16 * layout.frameDt)
  const ox = camera.view ? -camera.view.offsetX / layout.W : dx,
    oy = camera.view ? camera.view.offsetY / layout.H : dy
  layout.framingActive = Math.abs(ox - dx) * layout.W + Math.abs(oy - dy) * layout.H > 0.09
  frameOffset(
    layout.framingActive ? lerp(ox, dx, mix) : dx,
    layout.framingActive ? lerp(oy, dy, mix) : dy,
  )
}
function position(a, e, d) {
  camera.position.set(d * cos(e) * sin(a), d * sin(e), d * cos(e) * cos(a))
  camera.lookAt(0, 0, 0)
}

function frameOffset(x, y) {
  layout.viewX = x
  layout.viewY = y
  camera.setViewOffset(layout.W, layout.H, -layout.W * x, layout.H * y, layout.W, layout.H)
}
export { size, position, frameOffset, framing, syncDrawingBuffer }
