import { listen } from '../core/events'
import { size } from '../core/viewport'
import { app, $ } from './dom'
import { layout, motion, display, playback, selection, mechanism, navigation } from '../core/state'
import { setAuto, manual, setMode, readout } from '../animation/tour'
import { closePanel, toggleViews } from '../interaction/inspect'
import { changeSpread, cameraTo } from '../animation/transitions'
import { tick } from '../movement/simulation'
import { setHover } from '../interaction/picking'
import { setNight } from '../materials/finishes'
import { clearSettings } from '../watches/collection'
import { cancelMomentum } from '../interaction/orbit'
import { PI } from '../core/math'
import { controls, camera } from '../core/renderer'
import * as T from 'three'
const icons = {
  pause: '<path d="M5 3h5v18H5zm9 0h5v18h-5z"/>',
  play: '<path d="M5 2 22 12 5 22Z"/>',
  full: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  exit: '<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
  xray: '<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4m0 8v4a1 1 0 0 1-1 1h-4m-8 0H4a1 1 0 0 1-1-1v-4M2 12h20"/><circle cx="12" cy="12" r="5.6"/>',
  explode: '<path d="M2 7 12 2 22 7 12 12zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  sim: '<path d="M2 12h4l4-9 4 18 4-9h4"/>',
  slow: '<circle cx="12" cy="12" r="9" stroke-dasharray="2 3"/><path d="M12 6v6l4 2"/>',
  blue: '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12l9-5M3 7l9 5"/><path d="M12 2v10M3 17l9-5 9 5" stroke-dasharray="2 2"/>',
  labels: '<path d="M8 7h13m-9 5h9m-9 5h9M2 5v5h5V5z"/>',
  reset: '<path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.6 7"/>',
  orbit:
    '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-23 12 12)"/><path d="M7 7a7 7 0 1 1-2 6"/>',
  zoom: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
  pick: '<path d="m4 3 16 9-7 1 4 7-3 1.5-4-7L5 20z"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
}
const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[k] + '</svg>'
const modes = {
  xray: 'X-Ray',
  explode: 'Explode',
  blue: 'Blueprint',
  labels: 'Labels',
  sim: 'Simulation',
  slow: 'Slow mo',
  reset: 'Reset',
}

function adjustments(open) {
  $('#adjust').setAttribute('aria-expanded', String(open))
  $('#ranges').hidden = !open
}

function distanceUI() {
  let r = $('#distance')
  r.value = Math.round(display.spread * 100)
  r.style.setProperty('--p', r.value + '%')
  r.nextElementSibling.textContent = r.value + '%'
}
function speedUI() {
  let r = $('#speed')
  mechanism.rate = +r.value / 100
  r.style.setProperty('--p', ((r.value - 5) / 295) * 100 + '%')
  r.nextElementSibling.textContent = +(mechanism.rate * (motion.slow ? 0.1 : 1)).toFixed(3) + '×'
}

function toggle(key) {
  const model = selection.active
  navigation.labBlend = 0
  manual()
  cancelMomentum()
  if (['explode', 'reset'].includes(key)) {
    navigation.initialPose = null
    navigation.focusMove = null
  }
  if (key === 'reset') {
    display.openBack = false
    display.viewMode = ''
    toggleViews(false)
    clearSettings()
    setNight(false)
    mechanism.bezelTarget = model.bezel.rotation.z = 0
    Object.assign(model.calendar, { day: 0, dayStep: 0, date: 5, dateStep: 5 })
    closePanel()
    setHover(null)
    for (let s of ['slow', 'blue', 'labels', 'sim', 'xray', 'explode']) setMode(s, false)
    playback.animation = { from: display.spread, to: 0, t: 0 }
    cameraTo(0.405, -0.253, layout.home, 1.45)
    playback.xmove = { from: display.xlevel, to: 0, t: 0 }
    mechanism.elapsed = mechanism.rotorAngle = model.ratchet.rotation.z = 0
    tick(0)
    playback.time = display.tagPage = 0
    readout()
    $('#speed').value = 100
    speedUI()
    return
  }
  if (key === 'explode') {
    closePanel()
    changeSpread(motion.explode ? 0 : 1)
    return
  }
  if (key === 'labels') {
    display.returnLabels = false
    closePanel()
    display.tagPage = 0
  }
  setMode(key, !motion[key])
  if (key === 'slow') {
    if (motion.slow) setMode('sim', true)
    speedUI()
  }
  if (key === 'xray') playback.xmove = { from: display.xlevel, to: +motion.xray, t: 0 }
}

function fullscreenIcon() {
  let active =
    !!(document.fullscreenElement || document.webkitFullscreenElement) ||
    app.classList.contains('immersive')
  let b = $('#full')
  b.title = active ? 'Exit fullscreen' : 'Enter fullscreen'
  b.setAttribute('aria-label', b.title)
  b.innerHTML = icon(active ? 'exit' : 'full')
}

function immersion() {
  let b = app.classList.toggle('immersive')
  $('#foot').style.display = b ? 'none' : ''
  $('#intro').style.display = b ? 'none' : ''
  if (b) {
    layout.floor = layout.H
    app.style.setProperty('--bottom', '10px')
  } else size()
}

export function initUiToolbar() {
  for (const [key, name] of Object.entries(modes)) {
    if (key === 'reset') continue
    const button = document.createElement('button')
    button.className = 'mode'
    button.id = key
    button.title = key === 'slow' ? 'Slow motion (0.1×)' : name
    button.innerHTML = icon(key) + name
    if (key === 'sim' || key === 'slow') $('#adjust').before(button)
    else $('#tools').append(button)
  }
  $('#reset').innerHTML = icon('reset')
  $('#tourIcon').innerHTML = icon('pause')
  $('#adjust').onclick = () => adjustments($('#ranges').hidden)
  listen(document, 'pointerdown', (e) => {
    if (!e.target.closest('#ranges,#adjust')) adjustments(false)
  })
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && !$('#ranges').hidden) {
      e.stopPropagation()
      adjustments(false)
    }
  })
  for (const k of ['full', 'close', 'prev', 'next', 'backpage', 'nextpage'])
    $('#' + k).innerHTML = icon({ backpage: 'prev', nextpage: 'next' }[k] || k)
  $('#distance').onpointerdown = () => {
    manual(true)
    let s = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    playback.slideStart = {
      origin: controls.target.clone(),
      az: s.theta,
      el: PI / 2 - s.phi,
      dist: s.radius,
      f: display.spread,
    }
    playback.animation = null
  }
  $('#distance').oninput = (e) => {
    manual(true)
    changeSpread(+e.target.value / 100, true)
  }
  $('#distance').onchange = () => (playback.slideStart = null)
  $('#speed').oninput = () => {
    manual()
    setMode('sim', true)
    speedUI()
  }
  for (let k of Object.keys(modes)) $('#' + k).onclick = () => toggle(k)
  $('#auto').onclick = () => {
    if (motion.auto) manual()
    else setAuto(true)
  }
  $('#full').onclick = async () => {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement)
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      else if (app.requestFullscreen || app.webkitRequestFullscreen)
        await (app.requestFullscreen || app.webkitRequestFullscreen).call(app)
      else immersion()
    } catch {
      immersion()
    }
    fullscreenIcon()
  }
  listen(document, 'fullscreenchange', fullscreenIcon)
  listen(document, 'webkitfullscreenchange', fullscreenIcon)
}
export { distanceUI, speedUI, icon, toggle, fullscreenIcon, immersion, adjustments }
