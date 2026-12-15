import { listen } from '../core/events'
import {
  layout,
  display,
  clock,
  motion,
  interaction,
  navigation,
  playback,
  selection,
} from '../core/state'
import { tmp, projectAnchor, layoutTags, tooltip } from '../ui/labels'
import { $, canvas } from '../ui/dom'
import { dolly } from './orbit'
import { manual } from '../animation/tour'
import { inspect } from './inspect'
import * as T from 'three'
import { camera } from '../core/renderer'
const ray = new T.Raycaster(),
  cursor = new T.Vector2()
function hit(x, y) {
  const model = selection.active
  cursor.set((2 * x) / layout.W - 1, 1 - (2 * y) / layout.H)
  ray.setFromCamera(cursor, camera)
  const hits = ray.intersectObjects(
    model.pickables.filter(
      (o) => o.visible && o.parent.visible && o.parent.parent?.visible !== false,
    ),
    false,
  )
  for (let h of hits) {
    let p = h.object.userData.finish.p
    let valid = true
    for (let o = h.object; o; o = o.parent)
      if (!o.visible) {
        valid = false
        break
      }
    if (
      !valid ||
      h.object.userData.finish.base.opacity < 0.001 ||
      (display.xlevel > 0.52 && p.fade < 0.5 && display.spread < 0.44)
    )
      continue
    if (
      p.id === 'window' &&
      display.spread < 0.1 &&
      !display.openBack &&
      (!h.object.userData.optic ||
        h.point.clone().applyMatrix4(new T.Matrix4().copy(p.g.matrixWorld).invert()).length() <
          p.g.userData.pass)
    )
      continue
    if (
      (display.picked || display.xlevel > 0.52) &&
      p !== display.picked &&
      h.object.userData.finish.base.opacity < 0.18 &&
      !['window', 'back'].includes(p.id)
    )
      continue
    return p
  }
  if (display.spread > 0.18 && !motion.blue && ray.intersectObject(model.dome, false).length)
    return model.byId.glass
  return null
}
function setHover(p, x, y) {
  if (p !== display.hover) {
    display.hover = p
    display.dirty = true
  }
  canvas.style.cursor = p ? 'pointer' : 'grab'
  tooltip.style.display =
    p && x !== undefined && !motion.labels && p !== display.picked ? 'block' : 'none'
  if (p && x !== undefined) {
    tooltip.textContent = p.name
    tooltip.style.left = Math.min(x + 16, layout.W - 164) + 'px'
    tooltip.style.top = Math.max(y - 37, 4) + 'px'
  }
}
let lastHit = 0

function studioAnnotations(now) {
  if (interaction.queue && now - lastHit > 30) {
    lastHit = now
    const { x, y } = interaction.queue
    setHover(hit(x, y), x, y)
    interaction.queue = null
  }
  if (motion.labels && now - clock.tagTime > 15) {
    layoutTags()
    clock.tagTime = now
  }
  const spot = $('#spot')
  if (display.picked) {
    projectAnchor(display.picked)
    spot.style.display = tmp.z < 1 && tmp.z > -1 ? 'block' : 'none'
    spot.style.transform =
      'translate(' +
      (((tmp.x + 1) * layout.W) / 2 - 9) +
      'px,' +
      (((1 - tmp.y) * layout.H) / 2 - 9) +
      'px)'
  } else spot.style.display = 'none'
}
export function initInteractionPicking() {
  listen(canvas, 'pointerdown', (e) => {
    if (!selection.inLab) return
    navigation.labBlend = 0
    manual(true)
    setHover(null)
    interaction.queue = null
    if (interaction.down) {
      interaction.down.drag = true
      return
    }
    interaction.down = { x: e.clientX, y: e.clientY, drag: false }
  })
  listen(canvas, 'pointermove', (e) => {
    if (!selection.inLab) return
    if (interaction.down) {
      if (Math.hypot(e.clientX - interaction.down.x, e.clientY - interaction.down.y) > 5)
        interaction.down.drag = true
    } else if (e.pointerType === 'mouse') interaction.queue = { x: e.clientX, y: e.clientY }
  })
  listen(canvas, 'pointerup', (e) => {
    if (selection.inLab && interaction.down && !interaction.down.drag && e.button === 0)
      inspect(hit(e.clientX, e.clientY))
    interaction.down = null
  })
  listen(canvas, 'pointercancel', () => (interaction.down = null))
  listen(canvas, 'pointerleave', () => {
    setHover(null)
    interaction.queue = null
  })
  listen(
    canvas,
    'wheel',
    (e) => {
      if (!selection.inLab) return
      navigation.labBlend = 0
      manual()
      playback.cameraMove = navigation.focusMove = null
      setHover(null)
      dolly(e)
    },
    { passive: false },
  )
}
export { setHover, studioAnnotations }
