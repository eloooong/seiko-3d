import { selection, display, layout, mechanism, motion, playback } from './state'
import { renderer, scene, camera } from './renderer'
import {
  lineMat,
  depth,
  backLight,
  keyLight,
  useRearShadow,
  studioShadow,
} from '../materials/lighting'
import { sameControls } from '../movement/simulation'
import { Vector3 as V } from 'three'
// Render small frontal studies with the same camera optics, materials and lighting as the main view.
// Never cull casework by camera position. The sealed dial alone can occlude this group
// on the landing view. Inspection, side views and all transitions keep it resident.
function updateVisibility() {
  const model = selection.active
  const direction = camera.getWorldDirection(sight).negate()
  model.watch.updateWorldMatrix(true, false)
  const normal = axisZ.set(0, 0, 1).transformDirection(model.watch.matrixWorld)
  // Hide the closed movement only on the dial side. The rear window and
  // the open-heart dial always have a complete movement behind them.
  if (selection.swap?.incoming) {
    const m = selection.swap.incoming
    m.watch.updateWorldMatrix(true, false)
    const covered =
      !m.spec.openHeart &&
      direction.dot(incomingAxis.set(0, 0, 1).transformDirection(m.watch.matrixWorld)) > 0.48
    m.movementMount.visible = m.rotor.visible = !covered
  }
  const obscured =
    !model.spec.openHeart &&
    !display.spread &&
    !display.xlevel &&
    !display.liftBack &&
    !display.openBack &&
    !display.picked &&
    !selection.storyFocus &&
    !motion.labels &&
    !motion.blue &&
    direction.dot(normal) > 0.48
  model.movementMount.visible = !obscured
  model.rotor.visible = !obscured
}
const sight = new V(),
  axisZ = new V(),
  incomingAxis = new V()
// Key and rear light have separate depth maps. Animate only a map that can
// contribute, and only when its casters move. A change of pose invalidates both.
let frontDirty = true,
  rearDirty = true,
  prevSpread = -1,
  oldRoll = 0,
  oldBeat = -1,
  oldNight = 0
function updateShadows() {
  const model = selection.active
  const facing = sight.dot(axisZ)
  const beat = Math.floor(mechanism.elapsed * 6)
  const changed =
    layout.shadowPoseChanged ||
    display.dirty ||
    selection.swap?.incoming ||
    playback.animation ||
    playback.xmove ||
    display.spread !== prevSpread ||
    oldRoll !== model.watch.rotation.z ||
    oldNight !== display.dimming
  if (changed) frontDirty = rearDirty = true
  if (beat !== oldBeat || !sameControls() || (model.spec.openHeart && motion.sim)) frontDirty = true
  if (motion.sim || Math.abs(mechanism.rotorVelocity) > 0.001) rearDirty = true
  prevSpread = display.spread
  oldBeat = beat
  oldRoll = model.watch.rotation.z
  oldNight = display.dimming
  layout.shadowPoseChanged = false
  const front = frontDirty && facing > -0.46,
    back = useRearShadow && rearDirty && facing < 0.46
  if (display.renderWire || studioShadow.value < 0.001) {
    renderer.shadowMap.needsUpdate = false
    frontDirty = rearDirty = true
    return
  }
  // Initialize both samplers before the first draw.
  keyLight.shadow.needsUpdate = front || !keyLight.shadow.map
  backLight.shadow.needsUpdate = useRearShadow && (back || !backLight.shadow.map)
  renderer.shadowMap.needsUpdate = keyLight.shadow.needsUpdate || backLight.shadow.needsUpdate
  if (front) frontDirty = false
  if (back) rearDirty = false
}
function draw() {
  const model = selection.active
  if (!display.renderWire) renderer.render(scene, camera)
  if (display.blueMix <= 0) return
  renderer.autoClear = false
  if (display.renderWire) renderer.clear()
  else renderer.clearDepth()
  // Suppress transparent decal planes for the wire depth and edge passes.
  if (!display.renderWire) {
    for (const p of model.components)
      for (const o of p.meshes) {
        o.userData.wasVisible = o.visible
        o.visible =
          o.userData.solid &&
          (!display.xlevel || p.fade > 0.35 || display.spread > 0.4 || p === display.picked)
      }
    for (const o of model.glowPatches) o.visible = false
  }
  scene.overrideMaterial = depth
  renderer.render(scene, camera)
  scene.overrideMaterial = display.renderWire ? null : lineMat
  renderer.render(scene, camera)
  scene.overrideMaterial = null
  renderer.autoClear = true
  if (!display.renderWire)
    for (const p of model.components) for (const o of p.meshes) o.visible = o.userData.wasVisible
}

export { draw, updateShadows, updateVisibility }
