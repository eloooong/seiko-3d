import { listen } from '../core/events'
import { nextWatch, requestWatch } from '../animation/watchSwitch'
import {
  navigation,
  selection,
  display,
  interaction,
  playback,
  layout,
  mechanism,
} from '../core/state'
import { showSpecs, resetRotation, pointers } from './collection'
import { $, collection, lab, app, canvas, story, cover } from './dom'
import { clamp, PI } from '../core/math'
import { inspect, closePanel, toggleViews } from '../interaction/inspect'
import { lookup, catalogue } from '../watches/catalogue'
import { size } from '../core/viewport'
import { controls, camera, reduced, mobile } from '../core/renderer'
import { setMode, readout } from '../animation/tour'
import { setNight } from '../materials/finishes'
import { adjustments, immersion, distanceUI, speedUI } from './toolbar'
import { setHover } from '../interaction/picking'
import { cancelMomentum, dragPoints } from '../interaction/orbit'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { aimAt } from '../animation/transitions'
import { separate } from '../animation/explosion'
import { lookAtFrame, stories } from './story'

function updateLength() {
  const progress =
    navigation.scrollUnit > 1
      ? navigation.scrollPosition / navigation.scrollUnit
      : navigation.screen
  navigation.scrollUnit = Math.max(1, layout.H)
  const storyHeight = 8 * navigation.scrollUnit
  document.body.style.height =
    mobile && CSS.supports('height', '100lvh')
      ? 'calc(' + storyHeight + 'px + 100lvh)'
      : storyHeight + layout.H + 'px'
  navigation.scrollPosition = progress * navigation.scrollUnit
  if (!selection.inLab && Math.abs(scrollY - navigation.scrollPosition) > 1)
    window.scrollTo(0, navigation.scrollPosition)
}
function travel(to, instant = false) {
  const top = to * navigation.scrollUnit
  if (reduced || instant) navigation.scrollPosition = top
  window.scrollTo({ top, behavior: reduced || instant ? 'instant' : 'smooth' })
}
function historyRef(id) {
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
}
function gotoCollection() {
  selection.waitingLab = false
  showSpecs(false)
  if (selection.inLab) leaveLab(false)
  historyRef(catalogue[selection.selected].ref)
  travel(1)
}
function goHome() {
  selection.waitingLab = false
  if (selection.inLab) leaveLab(false)
  if (location.hash) history.pushState(null, '', location.pathname + location.search)
  resetRotation()
  travel(0)
}
function gotoStory(i) {
  selection.waitingLab = false
  if (selection.inLab) leaveLab(false)
  historyRef('story-' + (i + 1) + '-' + catalogue[selection.selected].ref)
  travel(i + 2)
}

function enterLab(history = true) {
  const model = selection.active
  if (selection.swap) {
    selection.waitingLab = true
    if (history) historyRef('mechanism-' + catalogue[selection.selected].ref)
    return
  }
  if (selection.inLab) return
  if (history) historyRef('mechanism-' + model.spec.ref)
  pointers.clear()
  showSpecs(false)
  navigation.entryView = {
    eye: camera.position.clone(),
    target: lookAtFrame.clone(),
    x: layout.viewX,
    y: layout.viewY,
    roll: model.watch.rotation.z,
    f: display.spread,
    level: display.xlevel,
  }
  canvas.style.opacity = '1'
  canvas.style.filter = ''
  $('#nav').style.opacity = ''
  selection.inLab = true
  navigation.labBlend = 1
  selection.storyFocus = null
  document.body.style.overflow = 'hidden'
  app.classList.add('studio')
  lab.inert = false
  for (const element of [cover, collection, story]) element.inert = true
  $('#nav').inert = true
  controls.enabled = true
  canvas.style.touchAction = 'none'
  canvas.tabIndex = 0
  controls.target.set(0, 0, 0)
  const origin = navigation.entryView.eye
  size()
  separate(0)
  display.xlevel = 0
  display.dirty = true
  model.watch.rotation.z = -0.285
  for (const k of ['blue', 'auto', 'labels', 'explode', 'xray', 'slow']) setMode(k, false)
  setMode('sim', true)
  playback.time = 0
  readout()
  speedUI()
  distanceUI()
  setNight(false)
  camera.position.copy(origin)
  controls.target.copy(navigation.entryView.target)
  const offset = origin.clone().sub(navigation.entryView.target)
  const start = new T.Spherical().setFromVector3(offset)
  const az = navigation.section === 1 ? start.theta : 0.405,
    el = navigation.section === 1 ? start.phi : PI / 2 + 0.253
  const radius =
    navigation.section === 1 ? Math.min(layout.home * 1.03, start.radius * 0.943) : layout.home
  aimAt(new V().setFromSphericalCoords(radius, el, az), new V(), 0.86)
  canvas.focus({ preventScroll: true })
}
function leaveLab(history = true) {
  if (!selection.inLab) return
  dragPoints.clear()
  mechanism.stemStop = 0
  display.openBack = false
  display.viewMode = ''
  toggleViews(false)
  app.classList.remove('detail')
  cancelMomentum()
  if (history) historyRef(selection.active.spec.ref)
  if (document.fullscreenElement || document.webkitFullscreenElement)
    (document.exitFullscreen || document.webkitExitFullscreen).call(document)
  if (app.classList.contains('immersive')) immersion()
  navigation.returnView = {
    target: controls.target.clone(),
    eye: camera.position.clone().sub(controls.target),
    x: -camera.view.offsetX / layout.W,
    y: camera.view.offsetY / layout.H,
    f: display.spread,
    level: display.xlevel,
    roll: selection.active.watch.rotation.z,
  }
  navigation.labBlend = 1
  navigation.initialPose = null
  closePanel()
  setHover(null)
  adjustments(false)
  setNight(false)
  for (const k of ['auto', 'blue', 'labels', 'slow', 'explode', 'xray']) setMode(k, false)
  playback.animation =
    playback.xmove =
    playback.cameraMove =
    playback.transition =
    navigation.focusMove =
      null
  interaction.down = interaction.queue = null
  selection.storyFocus = null
  controls.target.set(0, 0, 0)
  controls.enabled = false
  canvas.style.touchAction = 'pan-y'
  canvas.tabIndex = -1
  canvas.style.cursor = ''
  app.classList.remove('studio', 'zoomed')
  document.body.style.overflow = ''
  lab.inert = true
  $('#nav').inert = false
  selection.inLab = false
  navigation.section = -1
  navigation.screen = 1
  size()
  travel(1, true)
  display.dirty = true
  collection.inert = false
  collection.style.visibility = 'visible'
  $('#enter').focus({ preventScroll: true })
}

function route() {
  const hash = location.hash.slice(1)
  const i = lookup(hash)
  selection.waitingLab = false
  if (selection.inLab) leaveLab(false)
  if (i < 0) {
    travel(0, true)
    navigation.screen = 0
    return
  }
  if (i !== selection.current || selection.swap) requestWatch(i, false)
  const at = hash.startsWith('story-') ? clamp(parseInt(hash.split('-')[1]) || 1, 1, 7) + 1 : 1
  travel(at, true)
  navigation.screen = at
  if (hash.startsWith('mechanism-')) enterLab(false)
}

export function initUiNavigation() {
  listen(window, 'scroll', () => (navigation.scrollPosition = scrollY), { passive: true })
  history.scrollRestoration = 'manual'
  for (let i = 0; i < stories.length; i++) {
    const b = document.createElement('button')
    b.setAttribute('aria-label', stories[i][0])
    b.onclick = () => gotoStory(i)
    $('#steps').append(b)
  }
  listen(window, 'hashchange', route)
  $('#explore').onclick = $('#toCollection').onclick = $('#scroll').onclick = gotoCollection
  $('#return').onclick = () => leaveLab()
  $('#top').onclick = $('.brand').onclick = goHome
  $('.brand').onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      goHome()
    }
  }
  $('#about').onclick = () => gotoStory(6)
  $('#toStory').onclick = () => gotoStory(0)
  $('#enter').onclick = $('#toLab').onclick = () => enterLab()
  $('#special').onclick = () => inspect(selection.active.byId[selection.active.spec.target])
  $('#prior').onclick = () => nextWatch(-1)
  $('#after').onclick = () => nextWatch(1)
  $('#less').onclick = () =>
    (navigation.zoomTarget = clamp(navigation.zoomTarget / 1.18, 0.68, 1.52))
  $('#more').onclick = () =>
    (navigation.zoomTarget = clamp(navigation.zoomTarget * 1.18, 0.68, 1.52))
  $('#normal').onclick = resetRotation
  listen(document, 'keydown', (e) => {
    if (selection.inLab || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') showSpecs(false)
    if (navigation.section !== 1) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      nextWatch(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
}
export { updateLength, leaveLab, enterLab, travel, historyRef, route }
