import { adjustWatch, tick } from '../movement/simulation'
import { clock, layout, navigation, selection, display } from '../core/state'
import { frameOffset, position } from '../core/viewport'
import { camera, reduced } from '../core/renderer'
import { lerp, PI, cos, sin, smooth, ease, TAU, clamp } from '../core/math'
import { separate } from '../animation/explosion'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { enterLab } from './navigation'
import { switchFrame } from '../animation/watchSwitch'
import { $, app, story, collection, cover } from './dom'
import { showSpecs } from './collection'
import { gsap } from 'gsap'
// Native page travel is measured in screens. The collection has a short resting interval.
const widePhone = matchMedia('(orientation:portrait),(max-width:740px) and (min-height:611px)')
const stories = [
  [
    'Beneath the dial.',
    'Each release of the escapement advances the seconds hand by one sixth of a second. Scroll to follow the energy through the movement.',
    null,
  ],
  [
    'Power storage',
    'A coiled strip of steel inside the barrel stores the energy supplied by the crown and rotor.',
    'spring',
  ],
  [
    'The gear train',
    'As the barrel unwinds, three wheels trade torque for speed. The center wheel completes one turn an hour. The fourth turns once a minute.',
    'third',
  ],
  [
    'Escapement',
    'Two ruby pallets lock and release the escape wheel in turn, passing a small impulse to the balance at each beat.',
    'escape',
  ],
  [
    'Time regulation',
    'A fine spiral draws the balance back toward center. Three full oscillations divide each second into six beats.',
    'balance',
  ],
  [
    'Automatic winding',
    'An off-center weight follows the wrist. Its motion winds the mainspring through the reduction gears.',
    'rotor',
  ],
  [
    'Back together.',
    'Every wheel returns to its bearings. The dial and hands translate the movement into hours, minutes and seconds.',
    null,
  ],
]
const gsapEase = gsap.parseEase('power2.inOut')
function layer(element, opacity, enabled) {
  element.style.opacity = opacity.toFixed(3)
  element.style.visibility = opacity > 0.002 ? 'visible' : 'hidden'
  if (element.inert === enabled) element.inert = !enabled
}
const lookAtFrame = new V()
function sequence(dt) {
  const phone = widePhone.matches
  const factor = reduced ? 1 : 1 - Math.exp(-dt * 14)
  const target = clamp(navigation.scrollPosition / navigation.scrollUnit, 0, 8)
  navigation.screen = reduced ? target : lerp(navigation.screen, target, factor)
  if (Math.abs(navigation.screen - target) < 0.002) navigation.screen = target
  const intro = reduced
    ? 1
    : Math.max(smooth(navigation.sceneAge / 1.62), smooth(navigation.screen / 0.54))
  const toCollection = ease(navigation.screen, 0.025, 0.976),
    toStory = ease(navigation.screen, 1.36, 2)
  const heroFade = (1 - ease(navigation.screen, 0.14, 0.63)) * smooth((intro - 0.06) / 0.94)
  const catalogueFade =
    ease(navigation.screen, 0.38, 0.79) * (1 - ease(navigation.screen, 1.36, 1.84))
  const inStory = navigation.screen > 1.48
  const next = navigation.screen < 0.5 ? 0 : navigation.screen < 1.63 ? 1 : 2
  if (next !== navigation.section || navigation.priorActive === null) {
    navigation.section = next
    navigation.priorActive = next
    app.classList.toggle('choosing', next === 1)
    $('#toCollection').classList.toggle('active', next === 1)
    if (next === 1) $('#toCollection').setAttribute('aria-current', 'location')
    else $('#toCollection').removeAttribute('aria-current')
    if (next !== 1) showSpecs(false)
  }
  layer(cover, heroFade, next === 0)
  layer(collection, catalogueFade, next === 1)
  layer(story, ease(navigation.screen, 1.53, 1.96), next === 2)
  app.classList.toggle('storyDetail', navigation.screen > 2.36 && navigation.screen < 7.62)
  $('#headline').style.transform = 'translateY(' + (-50 - 26 * (1 - heroFade)) + '%)'
  if (intro < 1 || layout.studioIntro < 1) {
    $('#headline p').style.opacity = ease(intro, 0.18, 0.87)
    $('#explore').style.opacity = ease(intro, 0.38, 0.98)
    $('#explore').style.translate = '0 ' + (1 - ease(intro, 0.38, 0.98)) * 7 + 'px'
  }
  $('#nav').style.opacity = clamp(intro * 1.8)
  app.style.setProperty('--edge', String(1 - 0.68 * toCollection))
  if (inStory) {
    const item = clamp(Math.round(navigation.screen) - 2, 0, 6)
    if (item !== navigation.storyIndex) {
      navigation.storyIndex = item
      const [title, copy, id] = stories[item]
      $('#storyKicker').textContent =
        selection.active.spec.ref + '   /   ' + selection.active.spec.cal
      $('#chapter').textContent = title
      $('#explain').textContent = copy
      if (item === 1)
        $('#explain').textContent +=
          ' A full wind lasts about ' + selection.active.spec.reserve + ' hours.'
      if (item === 6)
        $('#explain').textContent =
          'This interactive study of six Seiko watches traces the path from winding to timekeeping. The ' +
          selection.active.spec.cal +
          ' mechanism is a simplified reconstruction.'
      for (const [j, step] of [...$('#steps').children].entries())
        step.setAttribute('aria-current', String(j === item))
      selection.storyFocus = selection.active.byId[id] || null
      display.dirty = true
    }
    const last = ease(navigation.screen, 7.4, 7.85)
    $('#about').classList.toggle('active', last > 0.5)
    if (last > 0.5) {
      if (!$('#about').hasAttribute('aria-current'))
        $('#about').setAttribute('aria-current', 'location')
    } else $('#about').removeAttribute('aria-current')
    layer($('#credits'), last, last > 0.55 && next === 2)
    layer($('#steps'), 1 - last, last < 0.55 && next === 2)
    const opacity =
      1 -
      0.71 *
        ease(Math.abs(navigation.screen - 2 - item), 0.32, 0.5) *
        clamp(Math.abs(navigation.screen - target) * 8)
    $('#narrative').style.opacity = String(opacity)
    $('#narrative').style.marginTop = (item + 2 - navigation.screen) * 32 + 'px'
  } else if (navigation.storyIndex !== -1) {
    navigation.storyIndex = -1
    selection.storyFocus = null
    display.dirty = true
    $('#about').classList.remove('active')
    $('#about').removeAttribute('aria-current')
  }
  const change = switchFrame(dt)
  if (selection.waitingLab && !selection.swap) {
    selection.waitingLab = false
    enterLab(false)
    return
  }
  const amount = Math.abs(change)
  navigation.rotation = lerp(navigation.rotation, navigation.userAngle, factor)
  navigation.tilt = lerp(navigation.tilt, navigation.userTilt, factor)
  navigation.zoom = lerp(navigation.zoom, navigation.zoomTarget, factor)
  navigation.driftX = lerp(navigation.driftX, navigation.panX, factor * 0.55)
  navigation.driftY = lerp(navigation.driftY, navigation.panY, factor * 0.55)
  const drift = reduced ? 0 : sin(navigation.sceneAge * 0.34) * 0.065 + navigation.driftX * 0.088
  const heroDiameter = phone
    ? Math.min(0.785 * layout.W, 0.36 * layout.H)
    : Math.min(layout.W * 0.428, layout.H * 0.69)
  const collectionDiameter = phone
    ? Math.min(layout.W * 0.72, layout.H * 0.332)
    : Math.min(layout.W * 0.384, layout.H * 0.521)
  const distanceFor = (diameter) =>
    (2.108 * layout.H) / diameter / Math.tan((camera.fov * PI) / 360) + 0.37
  const f =
    (ease(navigation.screen, 1.35, 2.13) - ease(navigation.screen, 2.16, 2.82)) * 0.93 +
    (ease(navigation.screen, 2.16, 2.82) - ease(navigation.screen, 6.99, 7.57)) * 0.52 +
    (ease(navigation.screen, 6.99, 7.57) - ease(navigation.screen, 7.57, 8)) * 0.93
  separate(f)
  display.xlevel = ease(navigation.screen, 1.58, 2.19) * (1 - ease(navigation.screen, 7.37, 7.94))
  selection.active.watch.position.set(0, 0, 1.65 * f)
  const openPose = lerp(1.04, 0.41, intro) + drift,
    midPose = 0.28 + navigation.rotation
  let a = openPose + Math.atan2(sin(midPose - openPose), cos(midPose - openPose)) * toCollection
  let e = lerp(
    -0.306 - (reduced ? 0 : navigation.driftY * 0.11),
    -0.137 + navigation.tilt,
    toCollection,
  )
  let distance = lerp(
    distanceFor(heroDiameter) * (1.17 - 0.17 * intro),
    distanceFor(collectionDiameter) / navigation.zoom,
    toCollection,
  )
  distance *= 1 - 0.04 * sin(PI * toCollection) + amount * 0.16
  const centered = phone ? -0.01 : 0.058 - 0.044 * amount
  let shiftX = lerp(phone ? -0.022 : 0.16, centered, toCollection)
  let shiftY = lerp(phone ? -0.076 : -0.012, phone ? 0.053 : 0.003, toCollection)
  let roll = lerp(-0.391, -0.13, toCollection)
  const look = lookAtFrame.set(0, 0, 0)
  if (toStory) {
    const nodes = [null, 'spring', 'third', 'escape', 'balance', 'rotor', null]
    const t = clamp(navigation.screen - 2, 0, 6),
      i = Math.min(Math.floor(t), 5),
      k = gsapEase(t - i)
    const blend = (values) => lerp(values[i], values[i + 1], k)
    const azimuth = blend([1.03, 0.16, -0.178, -0.37, 0.15, PI - 0.37, TAU + 0.365])
    const elevation = blend([-0.36, 0.13, 0.051, -0.16, 0.122, -0.295, -0.184])
    a += Math.atan2(sin(azimuth - a), cos(azimuth - a)) * toStory
    e = lerp(e, elevation, toStory)
    roll = lerp(roll, -0.211, toStory)
    const scale =
      blend([phone ? 2.84 : 2.29, 0.775, 0.672, 0.61, 0.647, 1.14, phone ? 1.24 : 1.24]) +
      0.87 * (ease(t, 5.09, 5.59) - ease(t, 5.59, 6))
    distance = lerp(
      distance,
      distanceFor(
        phone
          ? Math.min(layout.W * 0.808, layout.H * 0.457)
          : Math.min(layout.W * 0.425, layout.H * 0.659),
      ) * scale,
      toStory,
    )
    shiftX = lerp(shiftX, phone ? 0 : 0.181, toStory)
    shiftY = lerp(shiftY, phone ? -0.125 : 0.02, toStory)
    selection.active.watch.rotation.z = roll
    selection.active.watch.updateMatrixWorld(true)
    function point(id) {
      if (!id) return new V()
      return selection.active.byId[id].g.getWorldPosition(new V())
    }
    look
      .copy(point(nodes[i]))
      .lerp(point(nodes[i + 1]), k)
      .multiplyScalar(toStory)
  }
  selection.active.watch.rotation.z = roll
  if (navigation.labBlend > 0) {
    navigation.labBlend = reduced ? 0 : Math.max(0, navigation.labBlend - dt * 1.4)
    const b = smooth(navigation.labBlend)
    const before = new T.Spherical().setFromVector3(navigation.returnView.eye)
    a += Math.atan2(sin(before.theta - a), cos(before.theta - a)) * b
    look.lerp(navigation.returnView.target, b)
    e = lerp(e, PI / 2 - before.phi, b)
    distance = lerp(distance, before.radius, b)
    shiftX = lerp(shiftX, navigation.returnView.x, b)
    shiftY = lerp(shiftY, navigation.returnView.y, b)
    separate(lerp(f, navigation.returnView.f, b))
    display.xlevel = lerp(display.xlevel, navigation.returnView.level, b)
    selection.active.watch.position.z = 1.65 * display.spread
    selection.active.watch.rotation.z = lerp(roll, navigation.returnView.roll, b)
  }
  position(a, e, distance)
  camera.position.add(look)
  camera.lookAt(look)
  frameOffset(shiftX, shiftY)
  layout.studioIntro = intro
  tick(clock.simulationDt)
  adjustWatch(dt)
}
export { lookAtFrame, stories, sequence }
