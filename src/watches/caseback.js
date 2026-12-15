import { $ } from '../ui/dom'
import { display, selection, layout } from '../core/state'
import { phaseFor } from '../animation/explosion'
import { settle } from '../movement/simulation'
import { reduced, controls, camera } from '../core/renderer'
import { smooth, TAU, clamp } from '../core/math'
import { Vector3 as V } from 'three'
const rearIds = new Set([
  'back',
  'window',
  'clasp',
  'rotor',
  'autoBridge',
  'plate',
  'wind',
  'click',
  'pawl',
  'holder',
  'balance',
  'hair',
])

const hingeAxis = new V(1, 0, 0),
  tmpClasp = new V(),
  eyeVector = new V()
function casePose(dt) {
  const model = selection.active
  const open = display.openBack ? 1 : 0
  const old = display.liftBack
  display.liftBack = reduced
    ? open
    : display.liftBack + clamp(open - display.liftBack, -dt * 0.63, dt * 0.63)
  if (old !== display.liftBack) display.dirty = true
  const turn = smooth(clamp(display.liftBack / 0.55)),
    lift = smooth(clamp((display.liftBack - 0.41) / 0.59))

  for (const id of ['back', 'window']) {
    const p = model.byId[id]
    if (!p) continue
    p.g.position.copy(p.base).addScaledVector(p.travel, phaseFor(p.id, display.spread))
    // The rear observer looks along +Z. Counter-clockwise from that side is negative here.
    p.g.rotation.z = -turn * TAU * 2.5
    p.g.position.z -= turn * 0.16 + lift * 1.72
    p.g.position.x += lift * 4.12
  }
  // Open the two strap halves before the line of sight crosses the case.
  const eye = eyeVector.subVectors(camera.position, controls.target).normalize()
  const rear = smooth((0.255 - eye.z) / 0.56)
  const want =
    display.picked?.id === 'clasp'
      ? 0
      : Math.max(rear, smooth(display.spread * 4), display.liftBack)
  const was = display.openBand
  display.openBand = reduced ? want : settle(display.openBand, want, dt)
  if (was !== display.openBand) display.dirty = true
  const angle = display.openBand * 1.27
  for (const { sign, hinge } of model.wings) hinge.rotation.x = sign * angle
  const c = model.byId.clasp,
    arm = model.wings.find((x) => x.sign === 1)
  tmpClasp.copy(c.base).sub(arm.pivot).applyAxisAngle(hingeAxis, angle).add(arm.pivot)
  c.g.position.copy(tmpClasp).addScaledVector(c.travel, phaseFor('clasp', display.spread))
  c.g.rotation.x = angle
  if (old !== display.liftBack || was !== display.openBand) layout.shadowPoseChanged = true
}
function resetCase() {
  const model = selection.active
  display.openBack = false
  display.liftBack = display.openBand = 0
  display.viewMode = ''
  if (selection.active) {
    for (const { hinge } of model.wings) hinge.rotation.x = 0
    for (const k of ['back', 'window', 'clasp'])
      if (model.byId[k]) {
        const p = model.byId[k]
        p.g.rotation.set(0, 0, 0)
        p.g.position.copy(p.base).addScaledVector(p.travel, display.spread)
      }
  }
  $('#views').hidden = true
  $('#viewBtn').setAttribute('aria-expanded', 'false')
}
export { rearIds, eyeVector, resetCase, casePose }
