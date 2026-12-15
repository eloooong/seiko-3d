import { $ } from './dom'
import { display, layout, selection, motion } from '../core/state'
import { manual } from '../animation/tour'
import { reduced, camera } from '../core/renderer'
import { lerp, sin, cos, pad, clamp } from '../core/math'
import { setHover } from '../interaction/picking'
import { inspect } from '../interaction/inspect'
import { Vector3 as V } from 'three'
// Project part anchors to two margin columns. Each column is packed independently in screen space.

const overlay = $('#callouts'),
  svg = $('#lines'),
  tooltip = $('#tooltip'),
  tmp = new V()
function makeTags() {
  display.dirty = true
  overlay.replaceChildren()
  svg.replaceChildren()
  display.tagSlots = []
  if (!motion.labels) return
  const room = Math.max(108, layout.floor - (layout.narrow ? 118 : layout.short ? 97 : 150))
  let rows = clamp(
    Math.floor((room - (layout.short ? 43 : 84)) / (layout.narrow ? 44 : layout.short ? 41 : 58)),
    2,
    layout.narrow ? 5 : 6,
  )
  let per = layout.narrow ? (layout.W < 350 ? 6 : 8) : rows * 2
  display.pageCount = Math.ceil(selection.active.order.length / per)
  display.tagPage = (display.tagPage + display.pageCount) % display.pageCount
  $('#pages span').textContent = pad(display.tagPage + 1) + ' / ' + pad(display.pageCount)
  // Distribute callouts over the depth of the assembly on each page.
  const layers = selection.active.order.slice().sort((a, b) => b.travel.z - a.travel.z)
  const subset = layers.filter((_, i) => i % display.pageCount === display.tagPage)
  for (let p of subset) {
    let btn = document.createElement('button')
    btn.className = 'call'
    btn.textContent = p.name
    if (!layout.short && (!layout.narrow || layout.H >= 730)) {
      let sub = document.createElement('small')
      sub.textContent = p.tag
      btn.append(sub)
    }
    btn.onclick = () => inspect(p)
    btn.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') setHover(p)
    }
    btn.onpointerleave = () => setHover(null)
    overlay.append(btn)
    const line = document.createElementNS(svg.namespaceURI, 'path'),
      dot = document.createElementNS(svg.namespaceURI, 'circle')
    dot.setAttribute('r', 3.6)
    svg.append(line, dot)
    display.tagSlots.push({ p, btn, line, dot, w: btn.offsetWidth, h: btn.offsetHeight })
  }
}
function projectAnchor(part) {
  tmp.copy(part.at)
  if (part.g === selection.active.weekDisk || part.g === selection.active.dateRing) {
    // The aperture stays at three while the printing travels beneath it.
    const r = part.at.x
    const offset = part === display.picked && display.spread < 0.1 ? -0.172 : 0
    const a = part.g.rotation.z
    tmp.set(r * cos(a) + offset * sin(a), offset * cos(a) - r * sin(a), 0.02)
  }
  return tmp.applyMatrix4(part.g.matrixWorld).project(camera)
}
// Preserve side assignment while orbiting. Anchors continue to follow the part.
function labelOrder(axis) {
  for (const tag of display.tagSlots) if (tag.locked === undefined) tag.locked = tag[axis]
  return display.tagSlots.slice().sort((a, b) => a.locked - b.locked)
}
function phoneTags() {
  // Short top and bottom rows leave the center of the handset clear.
  const topSpace = Math.max(107, layout.H * 0.137),
    bottomSpace = layout.floor - 38
  const sorted = labelOrder('y')
  let split = Math.ceil(sorted.length / 2)
  for (let side of [0, 1]) {
    let items = (side ? sorted.slice(split) : sorted.slice(0, split)).sort(
      (a, b) => (a.row ??= a.x) - (b.row ??= b.x),
    )
    if (!items.length) continue
    if (items.length === 4) {
      const routing = side ? [1, 2, 0, 3] : [0, 3, 1, 2]
      items = routing.map((i) => items[i])
    } else if (items.length === 3) items = (side ? [1, 2, 0] : [0, 2, 1]).map((i) => items[i])
    let cols = Math.min(items.length, 2),
      rows = Math.ceil(items.length / cols),
      dy = layout.H >= 730 ? 49 : 37
    let base = side ? bottomSpace - rows * dy : topSpace
    items.forEach((q, i) => {
      let { x, y, p, w, h, btn, line, dot } = q
      let row = Math.floor(i / cols),
        col = i % cols
      let count = Math.min(cols, items.length - row * cols)
      let cx = ((col + 0.5) * layout.W) / count,
        py = base + row * dy,
        ay = py + (!side ? h : 0)
      btn.style.transform = 'translate(' + Math.round(cx - w / 2) + 'px,' + Math.round(py) + 'px)'
      btn.classList.toggle('current', p === display.hover)
      line.style.display = dot.style.display = q.valid ? '' : 'none'
      let ey = (side ? base - 12 : base + rows * dy + 6) + (side ? -1 : 1) * col * 4
      let bend =
        rows === 2 && ((!side && row === 0) || (side && row === 1))
          ? layout.W * (col === 0 ? 0.08 : 0.92)
          : cx
      line.setAttribute('d', 'M' + cx + ' ' + ay + 'H' + bend + 'V' + ey + 'L' + x + ' ' + y)
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
    })
  }
}
function layoutTags() {
  if (!display.tagSlots.length) return
  for (let q of display.tagSlots) {
    projectAnchor(q.p)
    q.x = ((tmp.x + 1) * layout.W) / 2
    q.y = ((1 - tmp.y) * layout.H) / 2
    q.valid = tmp.z < 1 && tmp.z > -1 && q.x > 0 && q.x < layout.W && q.y > 0 && q.y < layout.floor
  }
  if (layout.narrow) return phoneTags()
  const sorted = labelOrder('x')
  let top = layout.short ? 85 : Math.max(135, layout.H * 0.047 + 98),
    low = layout.floor - (layout.short ? 46 : 92),
    margin = layout.W * (layout.narrow ? 0.024 : 0.043)
  for (let l = 0; l < 2; l++) {
    let split = Math.ceil(sorted.length / 2)
    let s = (l ? sorted.slice(split) : sorted.slice(0, split)).sort(
      (a, b) => (a.row ??= a.y) - (b.row ??= b.y),
    )
    let cursor = top
    let gap = Math.min(
      14,
      Math.max(2, (low - top - s.reduce((a, q) => a + q.h, 0)) / Math.max(1, s.length - 1)),
    )
    for (let q of s) {
      q.aim = lerp(q.aim ?? q.y, q.y, reduced ? 1 : 0.39)
      q.pos = Math.max(cursor, q.aim - q.h / 2)
      cursor = q.pos + q.h + gap
    }
    cursor = low
    for (let q of s.reverse()) {
      let { btn, line, dot, w, h, x, y, p } = q,
        py = Math.min(cursor - h, q.pos),
        px = l ? layout.W - w - margin : margin
      cursor = py - gap
      let ax = px + (l ? 0 : w),
        ay = py + h / 2,
        elbow = ax + (l ? -1 : 1) * Math.min(28, Math.abs(x - ax) * 0.4)
      btn.style.transform = 'translate(' + Math.round(px) + 'px,' + Math.round(py) + 'px)'
      btn.classList.toggle('current', p === display.hover)
      line.style.display = dot.style.display = q.valid ? '' : 'none'
      line.setAttribute('d', 'M' + ax + ' ' + ay + 'H' + elbow + 'L' + x + ' ' + y)
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
    }
  }
}
function pageBy(dir) {
  manual()
  display.tagPage += dir
  makeTags()
}

export function initUiLabels() {
  $('#backpage').onclick = () => pageBy(-1)
  $('#nextpage').onclick = () => pageBy(1)
}
export { makeTags, pageBy, tmp, projectAnchor, layoutTags, tooltip }
