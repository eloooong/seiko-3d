import * as T from 'three'
import { display, layout, selection, motion } from '../core/state'
import { smooth, lerp, clamp } from '../core/math'
import { lineHot, lineMat, keyLight, studioShadow } from './lighting'
import { renderer, reduced } from '../core/renderer'
import { $, app } from '../ui/dom'
import { rearIds } from '../watches/caseback'
const inspectCut = new Set([
  'escape',
  'pallet',
  'center',
  'third',
  'fourth',
  'barrel',
  'spring',
  'lid',
  'bridge',
  'jewels',
  'screws',
])
const exposed = new Set([...inspectCut, 'balance', 'hair'])
const veils = new Set([
  'plate',
  'bridge',
  'transfer',
  'calendarWorks',
  'motionWorks',
  'keyless',
  'hours',
  'minutes',
  'seconds',
  'gmt',
  'lid',
  'screws',
])
let lastX = -1,
  lastSpread = -1
function finishes() {
  const model = selection.active
  if (!display.dirty && lastX === display.xlevel && lastSpread === display.spread) return
  lastX = display.xlevel
  lastSpread = display.spread
  display.dirty = false
  for (let { p, base, hi, opacity, transparent, depthWrite } of model.materials.values()) {
    let visibleShell = lerp(p.fade, 1, smooth(display.spread * 1.2))
    let fade = lerp(1, visibleShell, display.xlevel)
    const assembled = 1 - smooth(display.spread * 3)
    // A section through the going train must also cut the dial-side bearing plate and motion works.
    const cutting = display.picked && inspectCut.has(display.picked.id)
    const focus = cutting ? display.picked : selection.storyFocus
    const xray = focus && inspectCut.has(focus.id) ? 1 : display.xlevel
    if (xray && p !== focus && p !== display.picked) {
      if (veils.has(p.id)) fade *= 1 - 0.954 * xray * assembled
      if (cutting && !exposed.has(p.id)) fade *= 1 - 0.95 * assembled
      if (
        cutting &&
        display.picked.id === 'escape' &&
        ['balance', 'hair', 'center', 'third', 'fourth', 'barrel', 'spring'].includes(p.id)
      )
        fade *= 1 - 0.925 * assembled
    }
    if (
      display.picked &&
      ['keyless', 'calendarWorks', 'motionWorks', 'transfer', 'stem'].includes(display.picked.id) &&
      p !== display.picked &&
      display.spread < 0.08 &&
      [
        'dial',
        'chapter',
        'indices',
        'hours',
        'minutes',
        'seconds',
        'gmt',
        'glass',
        'day',
        'date',
        'case',
      ].includes(p.id)
    )
      fade *= 0.038
    if (
      display.picked &&
      p !== display.picked &&
      p.fade < 1 &&
      display.picked.fade >= 1 &&
      !rearIds.has(display.picked.id) &&
      display.spread < 0.085 &&
      p.id !== 'back' &&
      p.id !== 'window'
    )
      fade *= 0.105
    if (
      display.picked &&
      p !== display.picked &&
      display.spread < 0.08 &&
      rearIds.has(display.picked.id)
    ) {
      if (p.id === 'rotor' && !['back', 'window', 'clasp'].includes(display.picked.id))
        fade *= 0.055
      if (['wind', 'pawl', 'click'].includes(display.picked.id) && p.id === 'autoBridge')
        fade *= 0.12
      // A solid caseback stays opaque. Use the explicit Remove or X-Ray controls for the diver.
    }
    if (
      display.picked &&
      (p.id === 'back' || p.id === 'window') &&
      ['back', 'window'].includes(display.picked.id)
    )
      fade = 1
    if (
      display.picked &&
      display.spread < 0.065 &&
      display.picked.id === 'spring' &&
      p.id === 'lid'
    )
      fade *= 0.06
    if (
      display.picked &&
      display.spread < 0.065 &&
      ['balance', 'hair'].includes(display.picked.id) &&
      p.id === 'plate' &&
      model.spec.openHeart
    )
      fade *= 0.52
    if (selection.storyFocus && p !== selection.storyFocus) {
      if (['strap', 'clasp', 'case', 'back', 'crown', 'aux', 'stem', 'bezel'].includes(p.id))
        fade *= 0.012
      else if (p.fade < 1) fade *= 0.037
      else if (p.id === 'plate' || p.id === 'bridge' || p.id === 'rotor') fade *= 0.094
      else fade *= 0.62
    }

    if (base.map?.name === 'contact') fade *= 1 - smooth(display.spread * 4)
    for (let m of [base, hi]) {
      let transparentNow =
        transparent || fade < 0.999 || (display.blueMix > 0 && display.blueMix < 1)
      m.opacity = opacity * fade * (display.renderWire ? 1 : 1 - smooth(display.blueMix))
      if ((p.g === model.glass || p.id === 'window') && m.isShaderMaterial)
        m.uniforms.glare.value =
          (1 - smooth(display.blueMix)) * (1 - display.dimming) * fade * (m === hi ? 1.36 : 1)
      if (m === hi && p.fade < 1)
        m.opacity = Math.max(m.opacity, opacity * 0.62 * (1 - smooth(display.blueMix)))
      if (m.transparent !== transparentNow) {
        m.transparent = transparentNow
        m.needsUpdate = true
      }
      m.depthWrite = depthWrite && fade > 0.99
    }
  }
  for (let p of model.components)
    for (let o of p.meshes) {
      const { base, hi, original } = o.userData.finish,
        hot = p === display.hover || p === display.picked || p === selection.storyFocus
      if (!motion.night && display.dimming === 0 && base.color && original.color)
        base.color
          .copy(original.color)
          .multiplyScalar(
            display.picked && p !== display.picked && !rearIds.has(display.picked.id) ? 0.8 : 1,
          )
      if (o.userData.solid) {
        o.castShadow = base.opacity > 0.8
        o.receiveShadow = base.opacity > 0.66 && studioShadow.value > 0.002
      }
      if (o === model.sheen) {
        o.visible = !display.renderWire
        o.material = hot ? hi : base
        continue
      }
      o.visible = display.renderWire
        ? !o.userData.finish.transparent &&
          (!display.xlevel || p.fade > 0.35 || display.spread > 0.4 || hot)
        : base.opacity > 0.0001
      o.material = display.renderWire ? (hot ? lineHot : lineMat) : hot ? hi : base
    }
}

function setNight(active) {
  motion.night = active
  app.classList.toggle('night', active)
  $('#lume').setAttribute('aria-pressed', String(active))
  display.dirty = true
}
function lightBlend(dt) {
  const goal = motion.night ? 1 : 0,
    wire = motion.blue ? 1 : 0
  const diff = Math.abs(display.dimming - goal) + Math.abs(display.blueMix - wire)
  if (diff > 0) {
    display.dimming = reduced
      ? goal
      : display.dimming + clamp(goal - display.dimming, -dt * 1.48, dt * 1.48)
    display.blueMix = reduced
      ? wire
      : display.blueMix + clamp(wire - display.blueMix, -dt * 2.15, dt * 2.15)
    display.dirty = true
    const level = smooth(display.dimming)
    $('#nightField').style.opacity = level
    $('#printField').style.opacity = smooth(display.blueMix)
    for (const { mat, glows, color, emission, strength } of selection.active.nightMaterials) {
      mat.color.copy(color)
      if (!glows) mat.color.multiplyScalar(lerp(1, mat.isMeshBasicMaterial ? 0.097 : 0.148, level))
      if (emission && glows) {
        mat.emissive.copy(emission).lerp(nightColor, level)
        mat.emissiveIntensity = lerp(strength, 5.9, level * level)
      }
    }
    for (const patch of selection.active.glowPatches) {
      patch.visible = level > 0.002
      patch.material.opacity = level
    }
  }
  const level = smooth(display.dimming)
  const expo = selection.inLab ? 1 : layout.studioIntro
  renderer.toneMappingExposure = (0.18 + 0.72 * expo) * Math.exp(-2.18 * level)
  keyLight.intensity = 1.66 + 0.52 * (1 - expo)
  display.renderWire = display.blueMix >= 1
  lineMat.opacity = 0.39 * smooth(display.blueMix)
  lineHot.opacity = 0.89 * smooth(display.blueMix)
}
const nightColor = new T.Color(0x2bf8b2)
export { setNight, finishes, lightBlend }
