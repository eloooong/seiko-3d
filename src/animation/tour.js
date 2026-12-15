import { distanceUI, speedUI, icon } from '../ui/toolbar'
import { display, playback, selection, layout, navigation, motion } from '../core/state'
import { separate } from './explosion'
import { controls, camera, reduced } from '../core/renderer'
import { position } from '../core/viewport'
import { lerp, PI, cos, sin, smooth, ease, TAU, clamp } from '../core/math'
import * as T from 'three'
import { makeTags } from '../ui/labels'
import { cancelMomentum } from '../interaction/orbit'
import { setNight } from '../materials/finishes'
import { closePanel, toggleViews } from '../interaction/inspect'
import { app, $ } from '../ui/dom'
// Continuous orbit and dolly. Time intervals leave each change of state visible before the next.
const chapters = [
  'Exterior',
  'Dial detail',
  'X-Ray',
  'In motion',
  'Exploded view',
  'Components',
  'Reassembly',
]
const times = [0, 6, 10, 13, 18, 34, 43, 50],
  duration = 50
let chapter = -1,
  lastPage = -1
const bar = $('#progress')

function readout() {
  const ratio = playback.time / duration
  $('#ring .elapsed').style.strokeDashoffset = 100 * (1 - ratio)
  for (let i = 0; i < chapters.length; i++) {
    const at = clamp((playback.time - times[i]) / (times[i + 1] - times[i]))
    bar.children[i].style.setProperty('--at', at * 100 + '%')
  }
}
function setMode(key, b) {
  if (motion[key] === b && $('#' + key).getAttribute('aria-pressed') === String(b)) return
  motion[key] = b
  let btn = $('#' + key)
  btn.setAttribute('aria-pressed', String(b))
  if (key === 'auto') {
    const label = b ? 'Pause tour' : 'Play tour'
    $('#tourIcon').innerHTML = icon(b ? 'pause' : 'play')
    $('#tourText').textContent = label
    btn.setAttribute('aria-label', label)
    btn.title = label + ' · Auto Play'
  }
  if (key === 'blue' && b && motion.night) setNight(false)
  if (key === 'blue') {
    app.classList.toggle('blue', b)
    display.dirty = true
  }
  if (key === 'labels') {
    app.classList.toggle('labelled', b)
    makeTags()
  }
}
function setAuto(value, blend = true) {
  navigation.labBlend = 0
  if (value) {
    cancelMomentum()
    display.openBack = false
    display.viewMode = ''
    toggleViews(false)
    if (blend && !reduced)
      playback.transition = {
        pos: camera.position.clone().sub(controls.target),
        origin: controls.target.clone(),
        f: display.spread,
        x: display.xlevel,
        t: 0,
      }
    else playback.transition = null
    playback.animation = playback.xmove = playback.cameraMove = null
    chapter = lastPage = -1
    closePanel()
    navigation.focusMove = null
    controls.target.set(0, 0, 0)
    setNight(false)
    setMode('blue', false)
    setMode('slow', false)
    speedUI()
  } else playback.transition = null
  setMode('auto', value)
  readout()
}
function manual(cancelCamera = false) {
  if (motion.auto) {
    setAuto(false)
    setMode('xray', display.xlevel > 0.47)
    setMode('explode', display.spread > 0.002)
    if (display.xlevel > 0 && display.xlevel < 1)
      playback.xmove = { from: display.xlevel, to: +motion.xray, t: 0 }
  }
  if (cancelCamera) {
    playback.cameraMove = null
    navigation.focusMove = null
    cancelMomentum()
  }
}
function wideDistance(f) {
  return lerp(layout.home, layout.home * (layout.narrow ? 2.79 : 1.76), f)
}

function runShow(dt = 0) {
  let t = playback.time,
    a = 0.405 - 0.74 * ease(t, 0, 7) + 0.39 * ease(t, 7, 13) + 0.26 * ease(t, 13, 18),
    e = -0.253 + 0.415 * ease(t, 0, 8) - 0.286 * ease(t, 8, 16)
  let f = ease(t, 18, 23) - ease(t, 43, 47),
    x = ease(t, 10, 12.6) - ease(t, 46.9, 49.6)
  let approach = ease(t, 5.3, 10) - ease(t, 17, 21)
  let zoom = layout.narrow ? 0.91 : 0.801
  let d = wideDistance(f) * (1 - (1 - zoom) * approach)
  if (!layout.narrow) d *= 1 + 0.11 * (ease(t, 31, 34) - ease(t, 42, 44))
  a +=
    0.858 * ease(t, 17, 23) +
    TAU * ease(t, 22, 34) -
    0.16 * ease(t, 34, 43) -
    0.608 * ease(t, 43, 49.9)
  e +=
    -0.405 * ease(t, 17, 23) +
    0.92 * ease(t, 23, 30) -
    0.674 * ease(t, 29, 36) +
    0.03 * ease(t, 36, 43)
  const j = times.findIndex((v) => v > t) - 1
  if (j !== chapter) {
    chapter = j
    setMode('sim', selection.active.spec.openHeart || (j >= 3 && j < 6))
    setMode('labels', j === 5)
    setMode('xray', j >= 2 && j < 6)
    setMode('explode', j === 4 || j === 5)
  }
  if (j === 6) setMode('xray', x > 0.5)
  if (j === 5) {
    let page = Math.floor(((t - 34) * display.pageCount) / 9)
    if (page !== lastPage) {
      lastPage = page
      display.tagPage = page
      makeTags()
    }
  }
  if (playback.transition) {
    playback.transition.t += dt
    let k = smooth(playback.transition.t / 1.17)
    let sp = new T.Spherical().setFromVector3(playback.transition.pos)
    let diff = Math.atan2(sin(a - sp.theta), cos(a - sp.theta))
    a = sp.theta + diff * k
    e = lerp(PI / 2 - sp.phi, e, k)
    d = lerp(sp.radius, d, k)
    controls.target.copy(playback.transition.origin).multiplyScalar(1 - k)
    f = lerp(playback.transition.f, f, k)
    x = lerp(playback.transition.x, x, k)
    if (k >= 1) playback.transition = null
  }
  position(a, e, d)
  camera.position.add(controls.target)
  separate(f)
  display.xlevel = x
  readout()
  distanceUI()
}
export function initAnimationTour() {
  chapters.forEach((s, i) => {
    let b = document.createElement('button')
    b.dataset.title = s
    b.style.flex = times[i + 1] - times[i]
    b.setAttribute('aria-label', 'Play ' + s)
    bar.append(b)
    b.onclick = () => {
      closePanel()
      setAuto(true, false)
      playback.time = times[i] + 0.02
      runShow()
    }
  })
}
export { setAuto, manual, setMode, readout, wideDistance, runShow, duration }
