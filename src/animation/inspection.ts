import {
  layout,
  display,
  selection,
  navigation,
  motion,
  mechanism,
  clock,
  playback,
} from '../core/state'
import { controls, camera, reduced } from '../core/renderer'
import { app } from '../ui/dom'
import { casePose } from '../watches/caseback'
import { orbitFrame } from '../interaction/orbit'
import { separate } from './explosion'
import { lerp, smooth } from '../core/math'
import { frameOffset, framing } from '../core/viewport'
import { adjustWatch, tick } from '../movement/simulation'
import { manualFrame } from './transitions'
import { runShow, duration } from './tour'
import { interpolateView } from './camera'
function studioFrame(dt: number) {
  const model = selection.active
  if (!model) return

  if (motion.auto) {
    playback.time = (playback.time + dt) % duration
    runShow(dt)
  } else manualFrame(reduced ? 2 : dt)
  if (navigation.focusMove && !motion.auto) {
    const move = navigation.focusMove
    move.t += dt
    const k = reduced ? 1 : smooth(move.t / move.duration)
    interpolateView(move, k, camera.position, controls.target)
    if (k === 1) navigation.focusMove = null
  }
  if (motion.sim) tick(clock.simulationDt * mechanism.rate * (motion.slow ? 0.1 : 1))
  adjustWatch(dt)
  model.watch.position.z = 1.65 * display.spread
  framing(display.spread)
  if (navigation.labBlend > 0 && navigation.entryView) {
    navigation.labBlend = reduced ? 0 : Math.max(0, navigation.labBlend - dt / 0.86)
    const k = smooth(navigation.labBlend)
    const endX = layout.shift * (1 - smooth((0.93 - camera.position.length() / layout.home) / 0.13))
    frameOffset(lerp(endX, navigation.entryView.x, k), lerp(layout.up, navigation.entryView.y, k))
    model.watch.rotation.z = lerp(-0.285, navigation.entryView.roll, k)
    separate(navigation.entryView.f * k)
    display.xlevel = navigation.entryView.level * k
    model.watch.position.z = 1.65 * display.spread
  }
  orbitFrame(dt)
  if (
    display.picked &&
    display.spread < 0.01 &&
    !display.openBack &&
    display.picked.id !== 'clasp'
  ) {
    const range = camera.position.distanceTo(controls.target)
    const radius = controls.target.distanceTo(model.watch.position)
    const outside = Math.min(5.9, radius + 2.52)
    if (range < outside && range > 1e-4)
      camera.position.sub(controls.target).setLength(outside).add(controls.target)
  }
  controls.update()
  casePose(dt)
  app.classList.toggle('detail', !!display.viewMode)
  app.classList.toggle(
    'zoomed',
    display.spread > 0.08 || camera.position.distanceTo(controls.target) < layout.home * 0.925,
  )
}
export { studioFrame }
