import { navigation, playback, display } from '../core/state'
import { controls, camera } from '../core/renderer'
import { cancelMomentum } from '../interaction/orbit'
import { lerp, smooth, cos, sin, PI, clamp } from '../core/math'
import { position } from '../core/viewport'
import { distanceUI } from '../ui/toolbar'
import { separate } from './explosion'
import * as T from 'three'
import { wideDistance, setMode } from './tour'
import { closePanel } from '../interaction/inspect'
function changeSpread(to, direct = false) {
  display.openBack = false
  display.viewMode = ''
  if (display.picked) {
    navigation.initialPose = navigation.focusMove = null
    closePanel()
  }
  const from = display.spread
  display.dirty = true
  setMode('explode', to > 0)
  let endDist = wideDistance(to)
  let p = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  let az = to > 0 ? (p.theta >= 0 ? 1 : -1) * 1.118 : 0.405,
    el = to > 0 ? -0.48 : -0.253
  if (direct) {
    let z = (to - from) / (to >= from ? 1 - from || 1 : from || 1)
    let mix = Math.abs(z)
    if (playback.slideStart) {
      let d = playback.slideStart
      az = d.az
      el = d.el
      endDist = lerp(
        d.dist,
        wideDistance(to),
        Math.abs(to - d.f) / (to >= d.f ? 1 - d.f || 1 : d.f || 1),
      )
      let k = to >= d.f ? (to - d.f) / (1 - d.f || 1) : (d.f - to) / (d.f || 1)
      az += Math.atan2(sin((to >= d.f ? 1.1 : 0.405) - az), cos((to >= d.f ? 1.1 : 0.405) - az)) * k
      controls.target.copy(d.origin).multiplyScalar(1 - k)
      el = lerp(el, to >= d.f ? -0.48 : -0.253, k)
    } else {
      controls.target.multiplyScalar(1 - mix)
      az = lerp(p.theta, az, mix)
      el = lerp(PI / 2 - p.phi, el, mix)
    }
    playback.animation = playback.cameraMove = null
    position(az, el, clamp(endDist, 3.4, controls.maxDistance))
    camera.position.add(controls.target)
    separate(to)
  } else {
    playback.animation = { from, to, t: 0 }
    cameraTo(az, el, endDist, 1.45)
  }
  distanceUI()
}
function cameraTo(a, e, r, duration) {
  let p = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  playback.cameraMove = {
    origin: controls.target.clone(),
    a: p.theta,
    e: PI / 2 - p.phi,
    r: p.radius,
    da: Math.atan2(sin(a - p.theta), cos(a - p.theta)),
    de: e,
    dr: r,
    duration,
    t: 0,
  }
}
function manualFrame(dt) {
  if (playback.animation) {
    let s = playback.animation
    s.t += dt
    let k = smooth(s.t / 1.45)
    separate(lerp(s.from, s.to, k))
    distanceUI()
    if (k === 1) playback.animation = null
  }
  if (playback.cameraMove) {
    let c = playback.cameraMove
    c.t += dt
    let k = smooth(c.t / c.duration)
    controls.target.copy(c.origin).multiplyScalar(1 - k)
    position(c.a + c.da * k, lerp(c.e, c.de, k), lerp(c.r, c.dr, k))
    camera.position.add(controls.target)
    if (k === 1) playback.cameraMove = null
  }
  if (playback.xmove) {
    let v = playback.xmove
    v.t += dt
    let k = smooth(v.t / 0.76)
    display.xlevel = lerp(v.from, v.to, k)
    if (k === 1) playback.xmove = null
  }
}

function aimAt(destination, target, duration = 0.84) {
  cancelMomentum()
  navigation.focusMove = {
    from: camera.position.clone(),
    origin: controls.target.clone(),
    destination,
    target,
    t: 0,
    duration,
  }
  playback.cameraMove = null
}
function restorePose() {
  if (navigation.initialPose) aimAt(navigation.initialPose.camera, navigation.initialPose.target)
  navigation.initialPose = null
}
export { changeSpread, cameraTo, restorePose, aimAt, manualFrame }
