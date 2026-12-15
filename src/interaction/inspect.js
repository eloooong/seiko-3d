import { listen } from '../core/events'
import { toggle, fullscreenIcon, immersion, adjustments, distanceUI } from '../ui/toolbar'
import { pageBy } from '../ui/labels'
import { motion, display, selection, layout, navigation, playback } from '../core/state'
import { app, $ } from '../ui/dom'
import { leaveLab } from '../ui/navigation'
import { setMode, manual } from '../animation/tour'
import { restorePose, aimAt, changeSpread } from '../animation/transitions'
import { partControls } from '../ui/settings'
import { pad, clamp } from '../core/math'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { rearIds } from '../watches/caseback'
import { controls, camera } from '../core/renderer'
import { setHover } from './picking'
import { separate } from '../animation/explosion'
function toggleBack() {
  if (display.spread > 0.001 || playback.animation) return
  manual(true)
  display.openBack = !display.openBack
  if (display.picked) {
    partControls(display.picked)
    $('#info').scrollTop = 0
  }
  $('#remove').textContent = display.openBack ? 'Refit caseback' : 'Remove caseback'
  display.viewMode = 'service'
  const base = selection.active.watch.localToWorld(new V(0, 0, -0.53))
  aimAt(
    base.clone().add(new V(0.15, -0.08, -0.99).normalize().multiplyScalar(layout.home * 0.91)),
    base,
  )
  display.dirty = true
}
function preset(id) {
  const model = selection.active
  manual(true)
  navigation.labBlend = 0
  adjustments(false)
  toggleViews(false)
  if (display.picked) {
    display.returnLabels = false
    navigation.initialPose = null
    closePanel()
  }
  setMode('labels', false)
  if (id === 'remove') {
    if (motion.xray) toggle('xray')
    if (motion.blue) setMode('blue', false)
    toggleBack()
    return
  }
  if ((id === 'rear' || id === 'front' || id === 'macro') && motion.blue) setMode('blue', false)
  display.viewMode = id
  if (
    id !== 'escape' &&
    !(id === 'balance' && model.spec.solid && !display.openBack) &&
    motion.xray
  )
    toggle('xray')
  if (id === 'balance' || id === 'escape' || id === 'crown') {
    // Macro inspection of parts concealed in the complete watch uses an explicitly labelled cutaway.
    if (id === 'escape' || (id === 'balance' && model.spec.solid && !display.openBack)) {
      if (!motion.xray) toggle('xray')
    }
    inspect(model.byId[id])
    return
  }
  const rear = id === 'rear' || id === 'macro'
  if (id === 'macro' && model.spec.solid && !display.openBack) {
    if (display.spread > 0.001 || playback.animation) {
      playback.animation = null
      separate(0)
      model.watch.position.z = 0
      setMode('explode', false)
      distanceUI()
    }
    toggleBack()
    return
  }
  if (playback.animation) playback.animation = null
  if (display.spread > 0.001) changeSpread(0)
  playback.cameraMove = null
  if (motion.xray) toggle('xray')
  if (id === 'front') display.openBack = false
  const axis =
    id === 'left'
      ? new V(-1, -0.035, 0.048)
      : id === 'right'
        ? new V(1, -0.035, 0.048)
        : rear
          ? new V(-0.058, 0.097, -1)
          : new V(0, 0, 1)
  const target = new V(0, 0, rear ? -0.51 : 0)
  const distance =
    layout.home * (id === 'macro' ? 0.627 : rear ? (layout.narrow ? 0.926 : 0.842) : 1)
  aimAt(target.clone().addScaledVector(axis.normalize(), distance), target)
  display.dirty = true
}
function toggleViews(b) {
  $('#views').hidden = !b
  $('#viewBtn').setAttribute('aria-expanded', String(b))
  if (!b) return
  adjustments(false)
  $('#remove').disabled = display.spread > 0.001 || !!playback.animation
  $('#remove').textContent = $('#remove').disabled
    ? 'Reassemble to remove caseback'
    : display.openBack
      ? 'Refit caseback'
      : 'Remove caseback'
}

function inspect(p) {
  const model = selection.active
  navigation.labBlend = 0
  manual(true)
  setHover(null)
  toggleViews(false)
  adjustments(false)
  if (!p) {
    closePanel()
    return
  }
  if (playback.animation) {
    playback.animation = null
    setMode('explode', display.spread > 0.001)
  }
  if (!navigation.initialPose)
    navigation.initialPose = { camera: camera.position.clone(), target: controls.target.clone() }
  const fromRear =
    rearIds.has(p.id) && !(model.spec.openHeart && ['balance', 'hair'].includes(p.id))
  const boxed = new T.Box3().setFromObject(p.g)
  const extent = boxed.getSize(new V())
  const target = boxed.getCenter(new V())
  if (['day', 'date'].includes(p.id) && display.spread < 0.05)
    target.copy(model.watch.localToWorld(new V(p.at.x, 0, 0.31)))
  if (p.id === 'rotor') target.copy(p.g.getWorldPosition(new V()))
  if (
    ['back', 'window'].includes(p.id) &&
    display.spread < 0.05 &&
    !display.openBack &&
    motion.xray
  )
    toggle('xray')
  if (p.id === 'strap') target.copy(p.g.localToWorld(new V(0.09, 2.7, -0.46)))
  if (p.id === 'clasp' && display.openBand > 0.001)
    target.copy(
      model.watch.localToWorld(
        model.byId.clasp.base.clone().addScaledVector(model.byId.clasp.travel, display.spread),
      ),
    )
  if (
    ['balance', 'hair', 'pawl', 'escape', 'spring', 'barrel', 'center', 'third', 'fourth'].includes(
      p.id,
    )
  )
    target.copy(p.g.getWorldPosition(new V()))
  const size = Math.max(extent.x, extent.y)
  const diameter = clamp(size * 1.05, 1.38, 4.3)
  const small = [
    'balance',
    'hair',
    'escape',
    'pallet',
    'pawl',
    'crown',
    'aux',
    'day',
    'date',
    'click',
    'spring',
    'barrel',
  ].includes(p.id)
  let distance = Math.max(3.35, layout.home * clamp(diameter / 4.4, small ? 0.38 : 0.55, 0.97))
  if (p.id === 'strap') distance = layout.home
  if (['window', 'back', 'rotor'].includes(p.id)) {
    distance = Math.max(
      distance,
      layout.home * (layout.narrow ? 0.864 : layout.W < 1040 ? 0.9 : 0.795),
    )
  }
  if (['window', 'back'].includes(p.id) && display.openBack) distance = layout.home
  const view = new V(fromRear ? -0.09 : 0.17, 0.116, fromRear ? -1 : 1)
  if (display.spread > 0.08 && !['back', 'window', 'clasp', 'rotor'].includes(p.id))
    view.set(1.09, -0.37, fromRear ? -0.66 : 0.66)
  if (p.id === 'crown' || p.id === 'aux') view.set(1, -0.48, 0.37)
  if (p.id === 'escape' || p.id === 'pallet') view.set(0.045, 0.013, 1)
  if (p.id === 'case') view.set(-0.75, -0.25, 0.74)
  if (p.id === 'strap') view.set(0.85, 0.33, 0.65)
  aimAt(target.clone().addScaledVector(view.normalize(), distance), target)
  if (!display.picked) display.returnLabels = motion.labels
  setMode('labels', false)
  display.picked = p
  display.dirty = true
  app.classList.add('inspect')
  $('#category').textContent = p.category
  $('#info h2').textContent = p.name
  $('#info p').textContent = p.desc
  $('#info .pager span').textContent =
    pad(model.order.indexOf(p) + 1) + '  /  ' + pad(model.order.length)
  partControls(p)
  $('#info').scrollTop = 0
}

function closePanel() {
  if (!display.picked) return
  restorePose()
  display.picked = null
  display.dirty = true
  app.classList.remove('inspect')
  if (display.returnLabels) {
    display.returnLabels = false
    setMode('labels', true)
  }
}

function nextPart(delta) {
  inspect(
    selection.active.order[
      (selection.active.order.indexOf(display.picked) + delta + selection.active.order.length) %
        selection.active.order.length
    ],
  )
}

export function initInteractionInspect() {
  $('#viewBtn').onclick = () => toggleViews($('#views').hidden)
  $('#views').onclick = (e) => {
    const btn = e.target.closest('button')
    if (btn) preset(btn.dataset.view)
  }
  listen(document, 'pointerdown', (e) => {
    if (!e.target.closest('#views,#viewBtn')) toggleViews(false)
  })
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && !$('#views').hidden) {
      e.stopPropagation()
      toggleViews(false)
      $('#viewBtn').focus()
    }
  })
  $('#close').onclick = closePanel
  $('#prev').onclick = () => nextPart(-1)
  $('#next').onclick = () => nextPart(1)
  listen(window, 'keydown', (e) => {
    if (!selection.inLab) return
    if (
      e.key === 'Escape' &&
      !display.picked &&
      $('#ranges').hidden &&
      !app.classList.contains('immersive')
    ) {
      leaveLab()
      return
    }
    if (e.key === 'Escape') {
      closePanel()
      if (app.classList.contains('immersive')) {
        immersion()
        fullscreenIcon()
      }
    }
    if (e.target.matches('input,button')) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      let n = e.key === 'ArrowRight' ? 1 : -1
      if (display.picked) nextPart(n)
      else if (motion.labels) pageBy(n)
    }
    if (e.key === ' ') {
      e.preventDefault()
      toggle('sim')
    }
  })
}
export { closePanel, toggleViews, inspect, preset, toggleBack }
