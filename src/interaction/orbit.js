import { listen } from '../core/events'
import { interaction, display, motion, playback, navigation, selection } from '../core/state'
import { controls, camera, reduced } from '../core/renderer'
import { clamp } from '../core/math'
import { canvas } from '../ui/dom'
import * as T from 'three'
import { Vector3 as V } from 'three'
const dragPoints = new Map(),
  orbitAngles = new T.Spherical(),
  orbitVector = new V()
let priorGap = 0
function cancelMomentum() {
  interaction.zoomLog = 0
  if (controls?.enableDamping) {
    // Drain the residual spherical delta without changing the current pose.
    const pos = camera.position.clone()
    controls.enableDamping = false
    controls.update()
    camera.position.copy(pos)
    camera.lookAt(controls.target)
    controls.enableDamping = true
  }
}
function dolly(e) {
  e.preventDefault()
  interaction.zoomLog = clamp(
    interaction.zoomLog + clamp(e.deltaY * (e.deltaMode ? 16 : 1), -220, 220) * 0.00118,
    -1.25,
    1.25,
  )
}
function fingerDistance() {
  const [a, b] = dragPoints.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function orbitFrame(dt) {
  if (controls.enableDamping) controls.dampingFactor = 1 - Math.exp(-Math.max(0.001, dt) * 19)
  if (!navigation.focusMove && !playback.cameraMove && !motion.auto && interaction.zoomLog) {
    const f = reduced ? 1 : 1 - Math.exp(-dt * 21)
    orbitAngles.setFromVector3(orbitVector.subVectors(camera.position, controls.target))

    const near = display.spread > 0.05 && !display.picked ? 2.76 + display.spread * 4.6 : 2.76
    orbitAngles.radius = clamp(
      orbitAngles.radius * Math.exp(interaction.zoomLog * f),
      near,
      controls.maxDistance,
    )
    camera.position.setFromSpherical(orbitAngles).add(controls.target)
    interaction.zoomLog *= 1 - f
    if (Math.abs(interaction.zoomLog) < 0.0001) interaction.zoomLog = 0
  }
}

export function initInteractionOrbit() {
  listen(canvas, 'pointerdown', (e) => {
    if (!selection.inLab) return
    canvas.setPointerCapture(e.pointerId)
    dragPoints.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dragPoints.size === 2) {
      priorGap = fingerDistance()
      if (interaction.down) interaction.down.drag = true
    }
  })
  listen(canvas, 'pointermove', (e) => {
    const p = dragPoints.get(e.pointerId)
    if (!selection.inLab || !p) return
    p.x = e.clientX
    p.y = e.clientY
    if (dragPoints.size === 2) {
      const d = fingerDistance()
      if (priorGap > 0 && d > 0)
        interaction.zoomLog = clamp(interaction.zoomLog + Math.log(priorGap / d), -1.25, 1.25)
      priorGap = d
    }
  })
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    listen(canvas, ev, (e) => dragPoints.delete(e.pointerId))
}
export { cancelMomentum, dolly, dragPoints, orbitFrame }
