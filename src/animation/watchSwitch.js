import { selection, display, layout, navigation, clock } from '../core/state'
import { smooth, PI, sin, ease, clamp } from '../core/math'
import { camera, reduced, scene, renderer } from '../core/renderer'
import { rail, app, $, canvas } from '../ui/dom'
import { tick } from '../movement/simulation'
import { clearSettings, activate, cache, pending } from '../watches/collection'
import { resetCase } from '../watches/caseback'
import { present, thumbCamera, showSpecs } from '../ui/collection'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { catalogue } from '../watches/catalogue'
import { construct } from '../watches/factory'
import { travel, historyRef, leaveLab } from '../ui/navigation'
// Keep the displayed watch alive until the next set of meshes and textures is ready.
// A second click can replace construction, or queue one destination during a glide.
function requestWatch(n, history = true) {
  const request = n
  n = (n + catalogue.length) % catalogue.length
  if (history) selection.waitingLab = false
  if (selection.inLab) leaveLab(false)
  if (history) historyRef(catalogue[n].ref)
  showSpecs(false)
  selection.selected = n
  if (navigation.screen < 0.83 || navigation.screen > 1.46) travel(1)
  for (const [i, button] of [...rail.children].entries())
    button.toggleAttribute('data-pending', n !== selection.current && i === n)
  if (selection.swap?.incoming) return
  if (selection.swap?.prepared && !cache.has(selection.swap.index))
    selection.swap.prepared.dispose()
  for (const it of pending.values()) it.return()
  pending.clear()
  selection.swap = null
  if (n === selection.current) return
  if (!cache.has(n)) pending.set(n, construct(n))
  const sign =
    request < 0
      ? -1
      : request >= catalogue.length
        ? 1
        : (n - selection.current + catalogue.length) % catalogue.length <= catalogue.length / 2
          ? 1
          : -1
  selection.swap = {
    time: 0,
    sign,
    index: n,
    prepared: null,
    incoming: null,
    warm: false,
    settleUntil: 0,
  }
}
function nextWatch(d) {
  requestWatch(selection.selected + d)
}
function prepareSwitch(job) {
  if (job.prepared) return
  const build = pending.get(job.index)
  if (build) {
    // A reduced-motion swap has no glide to hide preparation behind.
    const end = performance.now() + (reduced ? 32 : clock.prevFrameSlow ? 8 : 4.2)
    do {
      const step = build.next()
      if (step.done) {
        job.prepared = step.value
        pending.delete(job.index)
        break
      }
    } while (performance.now() < end)
  } else job.prepared = cache.get(job.index)
  if (!job.prepared) return
  const m = job.prepared
  if (!reduced && !cache.has(job.index)) {
    // The catalogue reuses the current shader programs. Avoid blocking the render
    // thread on WebGL program-status polling when a model is selected.
    job.upload = []
    m.watch.traverse((o) => {
      if (o.isMesh && o.visible) {
        job.upload.push(o)
        o.visible = false
      }
    })
  }
  job.warm = true
}
const travelAxis = new V(),
  tiltAxis = new V(0, 1, 0),
  travelTurn = new T.Quaternion()
function switchFrame(dt) {
  if (!selection.swap) return 0
  const job = selection.swap
  if (!job.incoming) {
    prepareSwitch(job)
    if (job.upload?.length) {
      // Upload a handful of meshes into a tiny scissored area before the full
      // scene clears it. This exercises the same lights, shader keys and output.
      const source = job.prepared.watch
      const ready = [],
        shadow = renderer.shadowMap.needsUpdate
      let vertices = 0
      do {
        const o = job.upload.pop()
        o.visible = true
        ready.push(o)
        vertices += o.geometry.attributes.position.count
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
        if (o.material.map?.image?.width >= 768) break
      } while (job.upload.length && vertices < 37000 && ready.length < 15)
      selection.active.watch.visible = false
      scene.add(source)
      renderer.shadowMap.needsUpdate = false
      renderer.setScissor(0, 0, 1, 1)
      renderer.setScissorTest(true)
      renderer.render(scene, thumbCamera)
      renderer.setScissorTest(false)
      renderer.shadowMap.needsUpdate = shadow
      source.removeFromParent()
      selection.active.watch.visible = true
      for (const o of ready) o.visible = false
      if (!job.upload.length) {
        for (const p of job.prepared.components) for (const o of p.meshes) o.visible = true
        // Give submitted uploads time to finish before moving either watch.
        job.settleUntil = performance.now() + (reduced ? 0 : 35)
      }
      return 0
    }
    if (
      !job.warm ||
      navigation.labBlend ||
      display.liftBack ||
      display.blueMix ||
      display.dimming ||
      performance.now() < job.settleUntil
    )
      return 0
    job.incoming = job.prepared
    const m = job.incoming
    scene.add(m.watch)
    m.watch.visible = true
    m.movementMount.visible = m.rotor.visible = true
    for (const p of m.components) {
      p.g.position.copy(p.base)
      for (const o of p.meshes) if (o.morphTargetInfluences) o.morphTargetInfluences[0] = 0
    }
    for (const k of ['hours', 'minutes', 'seconds'])
      m[k].rotation.z = selection.active[k].rotation.z
    job.from = new T.Color(selection.active.spec.color)
    job.to = new T.Color(m.spec.color)
    job.tint = new T.Color()
    app.classList.add('changing')
  }
  job.time = clamp(job.time + (reduced ? 1 : dt / 0.95))
  const t = job.time,
    k = smooth(t)
  if (!job.changed && t >= 0.5) {
    job.changed = true
    const next = job.incoming.spec
    present(next, job.index)
  }
  canvas.style.setProperty('--end-alpha', String(1 - ease(t, 0, 0.27) + ease(t, 0.73, 1)))
  const dim = 1 - ease(t, 0.09, 0.47) + ease(t, 0.52, 0.91)
  $('#titleBlock').style.opacity = $('#details').style.opacity = String(dim)
  $('#titleBlock').style.translate = '0 ' + job.sign * (t < 0.5 ? -1 : 1) * (1 - dim) * 9 + 'px'
  app.style.setProperty('--haze', job.tint.lerpColors(job.from, job.to, k).getStyle())
  if (t === 1) {
    const destination = selection.selected,
      from = selection.active.watch
    from.rotation.set(0, 0, -0.13)
    from.position.set(0, 0, 0)
    resetCase()
    job.incoming.watch.rotation.set(0, 0, -0.13)
    activate(job.incoming)
    clearSettings()
    tick(0)
    display.dirty = true
    navigation.storyIndex = -1
    selection.storyFocus = null
    selection.swap = null
    app.classList.remove('changing')
    if (destination !== selection.current) requestWatch(destination, false)
    else for (const button of rail.children) button.removeAttribute('data-pending')
    return 0
  }
  return sin(PI * k)
}
function choreograph(roll) {
  const model = selection.active
  if (!selection.swap?.incoming) return
  const k = smooth(selection.swap.time),
    dir = selection.swap.sign,
    m = selection.swap.incoming
  travelAxis.set(1, 0, 0).applyQuaternion(camera.quaternion)
  const width =
    (2 * camera.position.length() * Math.tan((camera.fov * PI) / 360) * layout.W) / layout.H
  // Constant screen-space clearance in the middle. The ends travel beyond the frustum.
  const gap = Math.max(5.1, width * 0.39)
  const out = gap * k + (width * 0.76 + 4 - gap) * smooth(Math.max(0, (k - 0.52) / 0.48))
  const into = gap * (1 - k) + (width * 0.76 + 4 - gap) * smooth(Math.max(0, (0.48 - k) / 0.48))
  const place = (obj, x, yaw) => {
    obj.position.copy(travelAxis).multiplyScalar(x)
    obj.rotation.set(0, 0, roll + 0.12 * yaw)
    obj.quaternion.premultiply(travelTurn.setFromAxisAngle(tiltAxis, yaw))
  }
  place(model.watch, -dir * out, -dir * k * 0.8)
  place(m.watch, dir * into, dir * (1 - k) * 0.8)
  for (const id of ['hours', 'minutes', 'seconds'])
    m[id].rotation.z = selection.active[id].rotation.z
  for (const { hinge, sign } of m.wings) hinge.rotation.x = sign * display.openBand * 1.27
  m.byId.clasp.g.position.copy(model.byId.clasp.g.position)
  m.byId.clasp.g.rotation.x = model.byId.clasp.g.rotation.x
}

export { switchFrame, requestWatch, nextWatch, choreograph }
