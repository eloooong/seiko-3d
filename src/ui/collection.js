import { clock, selection, navigation } from '../core/state'
import { construct } from '../watches/factory'
import { mobile, renderer, scene, offscreen } from '../core/renderer'
import { rail, $ } from './dom'
import * as T from 'three'
import { requestWatch } from '../animation/watchSwitch'
import { catalogue } from '../watches/catalogue'
import { pad } from '../core/math'

let previewTask = null
const pointers = new Map(),
  thumbs = []
function present(spec = selection.active.spec, current = selection.active.index) {
  $('#name').textContent = spec.name
  $('#series').textContent = spec.series
  $('#reference').textContent = spec.ref
  $('#description').textContent = spec.text
  $('#number').textContent = pad(current + 1)
  $('#counter').style.setProperty('--pos', (100 * (current + 1)) / catalogue.length + '%')
  $('#signatureText span').textContent = spec.name
  $('#signatureText small').textContent = spec.ref
  $('#labName').textContent = spec.name
  $('#labRef').textContent = spec.ref
  $('#labCal').textContent = spec.cal + ' automatic � ' + spec.reserve + ' hours\n'
  $('#special').textContent = spec.feature + '  ?'
  $('#lume').hidden = spec.openHeart
  const specs = [
    ['Caliber', spec.cal + ' � 24 jewels'],
    ['Case', spec.diameter + ' x ' + spec.thickness + ' mm'],
    ['Lugs', spec.lugs + ' mm' + (spec.length ? ' � ' + spec.length + ' mm long' : '')],
    ['Caseback', spec.back],
    ['Power reserve', '� ' + spec.reserve + ' h'],
    ['Water resistance', spec.water],
    ['Crystal', spec.glass],
  ]
  $('#data').innerHTML = specs
    .map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>')
    .join('')
  document.title = 'Seiko ' + spec.name + ' � ' + spec.ref + ' - The Art of Time'
  for (const [i, button] of [...rail.children].entries())
    button.setAttribute('aria-pressed', String(i === current))
}
function showSpecs(value) {
  $('#product').classList.toggle('expanded', value)
  $('#specs').setAttribute('aria-expanded', String(value))
  $('#specs span').textContent = value ? '-' : '+'
}

function resetRotation() {
  navigation.zoomTarget = 1
  navigation.userAngle = navigation.userTilt = 0
}

const thumbCamera = new T.PerspectiveCamera(31, 0.75, 0.1, 50)
const thumbWidth = mobile ? 96 : 138,
  thumbHeight = mobile ? 128 : 184
const thumbTarget = new T.WebGLRenderTarget(thumbWidth, thumbHeight)
thumbTarget.texture.colorSpace = T.SRGBColorSpace
const thumbPixels = new Uint8Array(thumbWidth * thumbHeight * 4)

function thumbnailFor(model) {
  const node = thumbs[model.index],
    ctx = node.getContext('2d')
  const source = model.watch,
    angle = source.rotation.z,
    oldPos = source.position.clone()
  const oldGMT = model.byId.gmt?.g.rotation.z
  const oldAngles = [model.hours, model.minutes, model.seconds].map((g) => g.rotation.z)
  const oldMount = model.movementMount?.visible,
    oldRotor = model.rotor?.visible
  selection.active.watch.visible = false
  source.visible = true
  source.position.set(0, 0, 0)
  source.rotation.z = 0
  model.hours.rotation.z = 0.96
  model.minutes.rotation.z = -0.91
  model.seconds.rotation.z = 1.99
  if (model.byId.gmt) model.byId.gmt.g.rotation.z = -2.1
  if (model !== selection.active) scene.add(source)
  if (!model.spec.openHeart && model.movementMount && model.rotor)
    model.movementMount.visible = model.rotor.visible = false
  offscreen(thumbTarget, thumbCamera, () => {
    renderer.readRenderTargetPixels(thumbTarget, 0, 0, thumbWidth, thumbHeight, thumbPixels)
  })
  const image = ctx.createImageData(thumbWidth, thumbHeight)
  const stride = thumbWidth * 4
  for (let row = 0; row < thumbHeight; row++) {
    const start = (thumbHeight - 1 - row) * stride
    image.data.set(thumbPixels.subarray(start, start + stride), row * stride)
  }
  ctx.putImageData(image, 0, 0)
  if (model.movementMount) model.movementMount.visible = oldMount
  if (model.rotor) model.rotor.visible = oldRotor
  source.rotation.z = angle
  source.position.copy(oldPos)
  ;[model.hours, model.minutes, model.seconds].forEach((g, i) => (g.rotation.z = oldAngles[i]))
  if (model.byId.gmt) model.byId.gmt.g.rotation.z = oldGMT
  if (model !== selection.active) source.removeFromParent()
  selection.active.watch.visible = true
  node.dataset.ready = 'true'
}
function previews() {
  if (selection.inLab || selection.swap || navigation.screen > 1.7) return
  if (mobile && Math.abs(navigation.screen - 1) > 0.28) return
  if (!previewTask) {
    const i = thumbs.findIndex((t) => !t.dataset.ready)
    if (i < 0) return
    if (selection.current === i) {
      thumbnailFor(selection.active)
      return
    }
    previewTask = construct(i, true)
  }
  const end = performance.now() + (clock.prevFrameSlow ? 1.7 : 3.25)
  do {
    const step = previewTask.next()
    if (step.done) {
      thumbnailFor(step.value)
      step.value.dispose()
      previewTask = null
      break
    }
  } while (performance.now() < end)
}
export function initUiCollection() {
  $('#specs').onclick = () => showSpecs(!$('#product').classList.contains('expanded'))
  for (const [i, item] of catalogue.entries()) {
    const button = document.createElement('button')
    button.setAttribute('aria-label', item.name + ' ' + item.ref)
    const thumbnail = document.createElement('canvas')
    thumbnail.width = thumbWidth
    thumbnail.height = thumbHeight
    const ref = document.createElement('em')
    ref.textContent = item.ref
    button.append(thumbnail, ref)
    thumbs.push(thumbnail)
    rail.append(button)
    button.onclick = () => requestWatch(i)
  }
  thumbCamera.position.set(0.01, 0, 11.77)
  thumbCamera.lookAt(0, 0, 0)
}
function disposePreviews() {
  previewTask?.return()
  thumbTarget.dispose()
}
export { showSpecs, resetRotation, pointers, present, thumbCamera, previews, disposePreviews }
