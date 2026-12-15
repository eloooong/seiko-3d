import { ResolutionController } from './quality'
import { route } from '../ui/navigation'
import { finishes, lightBlend } from '../materials/finishes'
import { controls, renderer, camera } from './renderer'
import {
  layout,
  display,
  interaction,
  navigation,
  selection,
  playback,
  motion,
  clock,
} from './state'
import { position, size } from './viewport'
import { distanceUI, speedUI, fullscreenIcon } from '../ui/toolbar'
import { present, pointers, previews } from '../ui/collection'
import { canvas, $, app } from '../ui/dom'
import { setMode } from '../animation/tour'
import { dragPoints } from '../interaction/orbit'
import { studioAnnotations } from '../interaction/picking'
import { draw, updateShadows, updateVisibility } from './renderPasses'
import { sameControls } from '../movement/simulation'
import { clamp, smooth } from './math'
import { tickSound } from '../ui/sound'
import { studioShadow } from '../materials/lighting'
import { choreograph } from '../animation/watchSwitch'
import { resetCase, casePose } from '../watches/caseback'
import { sequence } from '../ui/story'
import { studioFrame } from '../animation/inspection'
import { Vector3 as V } from 'three'
const quality = new ResolutionController()
let resolutionPending = false
let prev = 0,
  frames = 0,
  sample = 0,
  started = false
const lastEye = new V()
let settled = false
let requestedFrame = 0
function frame(now: number) {
  if (document.hidden) return
  const delta = prev ? Math.min(0.12, Math.max(0, (now - prev) / 1000)) : 0
  const dt = (layout.frameDt = Math.min(0.05, delta))
  clock.simulationDt = delta
  clock.prevFrameSlow = delta > 0.038
  prev = now
  navigation.sceneAge += dt
  if (started && navigation.sceneAge > 0.12 && !document.hidden) previews()
  if (selection.inLab) studioFrame(dt)
  else {
    sequence(dt)
    if (!selection.inLab && (navigation.section === 1 || display.liftBack || display.openBack))
      casePose(dt)
    else if (!selection.inLab && display.openBand) resetCase()
  }
  if (selection.swap?.incoming && !selection.inLab && selection.active)
    choreograph(selection.active.watch.rotation.z)
  if (
    selection.inLab &&
    !resolutionPending &&
    display.dimming === +motion.night &&
    display.blueMix === +motion.blue &&
    display.liftBack === +display.openBack &&
    !motion.sim &&
    !motion.auto &&
    !playback.animation &&
    !playback.xmove &&
    !playback.cameraMove &&
    !navigation.focusMove &&
    !display.dirty &&
    !interaction.queue &&
    !navigation.labBlend &&
    settled &&
    !layout.framingActive &&
    lastEye.equals(camera.position) &&
    sameControls() &&
    !interaction.zoomLog
  ) {
    requestedFrame = requestAnimationFrame(frame)
    return
  }
  settled =
    sameControls() &&
    !playback.animation &&
    !playback.xmove &&
    !playback.cameraMove &&
    !navigation.focusMove
  lastEye.copy(camera.position)
  updateVisibility()
  lightBlend(dt)
  studioShadow.value =
    (1 - smooth(display.spread * 3.3)) * (1 - display.xlevel) * (1 - display.dimming * 0.8)
  updateShadows()
  finishes()
  tickSound()
  // Keep depth precision as the camera moves from a macro view to the complete stack.
  const clip = clamp(camera.position.distanceTo(controls.target) * 0.026, 0.045, 0.52)
  if (Math.abs(camera.near - clip) > 0.012) {
    camera.near = clip
    camera.far = Math.max(80, controls.maxDistance + 27)
    camera.updateProjectionMatrix()
  }
  if (resolutionPending) {
    layout.dpr = layout.quality * layout.maxDpr
    renderer.setPixelRatio(layout.dpr)
    resolutionPending = false
  }
  draw()
  if (selection.inLab) studioAnnotations(now)
  if (!started) {
    started = true
    canvas.classList.add('on')
    $('#loading').hidden = true
    app.classList.add('ready')
    navigation.sceneAge = 0
  }
  frames++
  sample += delta
  if (sample > 2.4) {
    const hz = frames / sample
    const next = quality.sample(hz, layout.quality)
    if (next !== layout.quality && !selection.swap && !navigation.focusMove) {
      layout.quality = next
      resolutionPending = true
      display.dirty = true
    }
    sample = 0
    frames = 0
  }
  requestedFrame = requestAnimationFrame(frame)
}

export function initCoreEngine() {
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(requestedFrame)
    prev = sample = frames = 0
    dragPoints.clear()
    pointers.clear()
    interaction.down = interaction.queue = null
    if (!document.hidden) {
      display.dirty = true
      requestedFrame = requestAnimationFrame(frame)
    }
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    cancelAnimationFrame(requestedFrame)
    $('#loading').hidden = false
    $('#loading').textContent = 'Restoring 3D graphics…'
  })
  canvas.addEventListener('webglcontextrestored', () => location.reload())
  for (const key of ['xray', 'explode', 'slow', 'blue', 'labels', 'auto']) setMode(key, false)
  controls.enabled = false
  canvas.style.touchAction = 'pan-y'
  canvas.tabIndex = -1
  size()
  let resizeId = 0
  window.addEventListener('resize', () => {
    if (!resizeId)
      resizeId = requestAnimationFrame(() => {
        resizeId = 0
        size()
      })
  })
  fullscreenIcon()
  present()
  speedUI()
  distanceUI()
  position(0.405, -0.253, layout.home)
  controls.update()
  finishes()
  route()
  requestedFrame = requestAnimationFrame(frame)
}
export { sameControls }

export function stop() {
  cancelAnimationFrame(requestedFrame)
}
