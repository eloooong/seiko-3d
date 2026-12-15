import { listen } from '../core/events'
import { rail, canvas } from '../ui/dom'
import { nextWatch } from '../animation/watchSwitch'
import { pointers, showSpecs } from '../ui/collection'
import { layout, navigation, selection } from '../core/state'
import { clamp } from '../core/math'
let pinchStart = 0,
  startZoom = 1
function gap() {
  const [a, b] = [...pointers.values()]
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function lift(e) {
  const p = pointers.get(e.pointerId)
  if (e.type === 'pointerup' && p?.swipe && Math.abs(p.x - p.sx) > 42)
    nextWatch(p.x > p.sx ? -1 : 1)
  pointers.delete(e.pointerId)
}

let swipeStart = null,
  ignoreClick = false

export function initInteractionCollection() {
  listen(canvas, 'pointerdown', (e) => {
    if (selection.inLab || navigation.section !== 1 || e.button !== 0) return
    showSpecs(false)
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      swipe:
        e.pointerType === 'touch' && (e.clientY > 0.66 * layout.H || e.clientY < 0.26 * layout.H),
    })
    if (pointers.size === 2) {
      pinchStart = gap()
      startZoom = navigation.zoomTarget
      for (const p of pointers.values()) p.swipe = false
    }
  })
  listen(window, 'pointermove', (e) => {
    if (selection.inLab) return
    if (e.pointerType === 'mouse') {
      navigation.panX = e.clientX / layout.W - 0.5
      navigation.panY = e.clientY / layout.H - 0.5
    }
    const p = pointers.get(e.pointerId)
    if (!p) return
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (pointers.size === 2)
      navigation.zoomTarget = clamp((startZoom * gap()) / Math.max(1, pinchStart), 0.68, 1.52)
    else if (!p.swipe) {
      navigation.userAngle -= (dx * 5) / Math.min(layout.W, layout.H)
      navigation.userTilt = clamp(navigation.userTilt + (dy * 4) / layout.H, -1.15, 1.4)
    }
  })
  listen(window, 'pointerup', lift)
  listen(window, 'pointercancel', lift)
  rail.style.touchAction = 'pan-y'
  listen(
    rail,
    'touchstart',
    (e) => {
      swipeStart = e.touches[0].clientX
      ignoreClick = false
    },
    { passive: true },
  )
  listen(rail, 'touchend', (e) => {
    const delta = e.changedTouches[0].clientX - swipeStart
    if (Math.abs(delta) > 32) {
      ignoreClick = true
      nextWatch(delta < 0 ? 1 : -1)
    }
  })
  listen(
    rail,
    'click',
    (e) => {
      if (ignoreClick && e.detail) {
        e.stopPropagation()
        ignoreClick = false
      }
    },
    true,
  )
}
