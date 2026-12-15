import { ModelCache } from '../core/resources'
import { selection, initialHash, mechanism } from '../core/state'
import { construct } from './factory'
import { renderer, scene } from '../core/renderer'
import { canvas, app } from '../ui/dom'

const cache = new ModelCache(2),
  pending = new Map()
function complete(iterator) {
  let result = iterator.next()
  while (!result.done) result = iterator.next()
  return result.value
}
function activate(model) {
  selection.active?.watch.removeFromParent()
  selection.active = model
  selection.current = model.index

  scene.add(selection.active.watch)
  cache.retain(selection.current, model)
  app.style.setProperty('--haze', selection.active.spec.color)
  canvas.setAttribute(
    'aria-label',
    'Seiko ' +
      selection.active.spec.name +
      ' ' +
      selection.active.spec.ref +
      '. Drag to orbit. In the mechanism view, select a part for details.',
  )
  renderer.shadowMap.needsUpdate = true
}
function clearSettings() {
  const model = selection.active
  mechanism.gmtTarget = mechanism.gmtOffset = -5
  mechanism.compassTarget = mechanism.bezelTarget = mechanism.turns = mechanism.windAngle = 0
  mechanism.unscrewed = false
  mechanism.stemStop = mechanism.timeTrim = 0
  model.crown.position.copy(model.byId.crown.base)
  model.knob.rotation.x = 0
  model.bezel.rotation.z = 0
  if (model.byId.compass) model.byId.compass.g.rotation.z = 0
  if (model.byId.aux) model.byId.aux.g.rotation.x = 0
  Object.assign(model.calendar, { day: 0, date: 5, dayStep: 0, dateStep: 5 })
}

export function initWatchesCollection() {
  selection.selected = Math.max(0, initialHash())
  activate(complete(construct(selection.selected)))
}
export { clearSettings, activate, cache, pending }
