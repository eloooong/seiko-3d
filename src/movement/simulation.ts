import { selection, mechanism, display } from '../core/state'
import { TAU, cos, sin, PI, clamp, smooth, lerp } from '../core/math'
import { controls, camera } from '../core/renderer'
import { Vector3 } from 'three'
import { phaseFor } from '../animation/layers'
import { trainAt } from './train'
const eyeVector = new Vector3()
const initialSeconds = 10 * 3600 + 8 * 60 + 42

function settle(current: number, target: number, dt: number) {
  if (Math.abs(current - target) < 0.0002) return target
  return lerp(current, target, 1 - Math.exp(-14 * dt))
}
function adjustWatch(dt: number) {
  const model = selection.active
  if (!model) return
  model.calendar.dayStep = settle(model.calendar.dayStep, model.calendar.day, dt)
  model.calendar.dateStep = settle(model.calendar.dateStep, model.calendar.date, dt)
  const dayOffset = Math.floor((mechanism.elapsed + mechanism.timeTrim + initialSeconds) / 86400)
  const phase = (mechanism.elapsed + mechanism.timeTrim + initialSeconds) % 86400
  const dateIndex = dayOffset + smooth(clamp((phase - 85740) / 660))
  const dayIndex = dayOffset - (dayOffset > 0 ? 1 - smooth(clamp(phase / 2100)) : 0)
  if (model.weekDisk) model.weekDisk.rotation.z = ((model.calendar.dayStep + dayIndex) * TAU) / 7
  if (model.dateRing) model.dateRing.rotation.z = ((model.calendar.dateStep + dateIndex) * TAU) / 31
  model.bezel.rotation.z = settle(model.bezel.rotation.z, mechanism.bezelTarget, dt)
  mechanism.gmtOffset = settle(mechanism.gmtOffset, mechanism.gmtTarget, dt)
  if (model.byId.gmt) {
    model.byId.gmt.g.rotation.z =
      -TAU *
      ((initialSeconds + mechanism.elapsed + mechanism.timeTrim) / 86400 + mechanism.gmtOffset / 24)
    model.byId.transfer.g.rotation.z = model.byId.gmt.g.rotation.z
  }
  if (model.byId.compass) {
    const ring = model.byId.compass.g
    ring.rotation.z = settle(ring.rotation.z, mechanism.compassTarget, dt)
    model.byId.aux.g.rotation.x = ring.rotation.z * 3
  }
  mechanism.windAngle = settle(
    mechanism.windAngle,
    mechanism.turns - (mechanism.unscrewed ? TAU * 1.75 : 0),
    dt,
  )
  model.knob.rotation.x = mechanism.windAngle
  const base = model.byId.crown.base
  const distance = settle(
    model.crown.userData.out || 0,
    (mechanism.unscrewed ? 0.19 : 0) + mechanism.stemStop * 0.083,
    dt,
  )
  model.byId.stem.g.position
    .copy(model.byId.stem.base)
    .addScaledVector(model.byId.stem.travel, phaseFor('stem', display.spread))
  model.byId.stem.g.position.x += distance * cos(model.crown.rotation.z)
  model.byId.stem.g.position.y += distance * sin(model.crown.rotation.z)
  model.crown.userData.out = distance
  model.crown.position
    .copy(base)
    .addScaledVector(model.byId.crown.travel, phaseFor('crown', display.spread))
  model.crown.position.x += distance * cos(model.crown.rotation.z)
  model.crown.position.y += distance * sin(model.crown.rotation.z)
}
let lastRoll = 0,
  previousWind = 0

function winding(dt: number) {
  const model = selection.active
  if (!model) return
  // Pendulum in the movement's own plane. A wrist turn accelerates the eccentric mass.
  // Project gravity onto the local winding plane. Edge-on tilts reduce the torque.
  const parentAngle = model.movementMount.rotation.z + model.watch.rotation.z
  const gravity = selection.inLab
    ? Math.sqrt(
        Math.max(0, 1 - eyeVector.subVectors(camera.position, controls.target).normalize().y ** 2),
      )
    : 1
  const roll = selection.inLab
    ? Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z)
    : model.watch.rotation.z
  if (!dt) {
    lastRoll = roll
    mechanism.rotorVelocity = 0
    previousWind = mechanism.windAngle
  }
  const change = Math.atan2(sin(roll - lastRoll), cos(roll - lastRoll))
  lastRoll = roll
  mechanism.rotorVelocity -= clamp(change, -0.47, 0.47) * 2.5
  let travel = 0,
    remaining = dt
  while (remaining > 0) {
    const h = Math.min(remaining, 1 / 120)
    remaining -= h
    const torque = -29 * gravity * sin(mechanism.rotorAngle + parentAngle)
    mechanism.rotorVelocity = clamp(
      (mechanism.rotorVelocity + torque * h) * Math.exp(-h * 2.58),
      -12,
      12,
    )
    mechanism.rotorAngle += mechanism.rotorVelocity * h
    travel += Math.abs(mechanism.rotorVelocity * h)
  }
  model.rotor.rotation.z = mechanism.rotorAngle
  model.camDrive.rotation.z = -mechanism.rotorAngle * 1.75
  model.lever.position.set(
    0.043 * cos(model.camDrive.rotation.z),
    0.043 * sin(model.camDrive.rotation.z),
    0,
  )
  model.lever.rotation.z = 0.083 * sin(model.camDrive.rotation.z)
  model.ratchet.rotation.z +=
    travel * 0.088 +
    (mechanism.stemStop === 0 ? Math.abs(mechanism.windAngle - previousWind) * 0.094 : 0)
  previousWind = mechanism.windAngle
  model.reverser.rotation.z = -model.ratchet.rotation.z * 2.4
  model.byId.motionWorks.g.userData.pipe.rotation.z = model.minutes.rotation.z
  model.minuteDrive.rotation.z = -(model.minutes.rotation.z / 3) + PI / 36
  model.hourDrive.rotation.z = model.hours.rotation.z
  if (model.dayDrive) model.dayDrive.rotation.z = model.hours.rotation.z * 0.5
  if (model.byId.calendarWorks?.g.userData.driver)
    model.byId.calendarWorks.g.userData.driver.rotation.z = -model.hours.rotation.z * 2
  model.setting.position.x = mechanism.stemStop * 0.052
}
function tick(dt: number) {
  const model = selection.active
  if (!model) return
  const windingTime = dt
  if (mechanism.stemStop === 2) dt = 0
  mechanism.elapsed += dt
  const { step, theta, swing, barrel, third, fourth, escape } = trainAt(
    mechanism.elapsed,
    model.spec.beats,
  )

  model.center.rotation.z = model.c0 - theta
  model.barrel.rotation.z = model.spring.rotation.z = barrel
  model.third.rotation.z = model.d0 + third
  model.fourth.rotation.z = model.f0 + fourth
  model.escape.rotation.z = model.e0 + escape

  model.balance.rotation.z = swing * 4.22
  model.pallet.rotation.z = -0.116 * Math.tanh(6 * swing)
  if (model.byId.click)
    model.byId.click.g.rotation.z = 0.013 * Math.sin(48 * model.ratchet.rotation.z)
  // The outer stud stays fixed while the inner collet follows the moving staff.
  for (let i = 0, j = 0; i < model.hairPos.count; i++, j += 3) {
    const f = Math.floor(i / 7) / (model.hairPos.count / 7 - 1),
      a = model.balance.rotation.z * (1 - f),
      k = 1 - 0.054 * swing * sin(PI * f)
    const x = model.hairOrigin[j],
      y = model.hairOrigin[j + 1]
    model.hairPos.setXY(i, (x * cos(a) - y * sin(a)) * k, (x * sin(a) + y * cos(a)) * k)
  }
  model.hairPos.needsUpdate = true
  const base = initialSeconds + mechanism.timeTrim
  model.hours.rotation.z = (-TAU * (base + step)) / 43200
  model.minutes.rotation.z = (-TAU * (base + step)) / 3600
  model.seconds.rotation.z = (-TAU * (base + step)) / 60
  if (model.byId.gmt) {
    model.byId.gmt.g.rotation.z = -TAU * ((base + step) / 86400 + mechanism.gmtOffset / 24)
    model.byId.transfer.g.rotation.z = model.byId.gmt.g.rotation.z
  }
  winding(windingTime)
}

export function initMovementSimulation() {
  tick(0)
}
export { tick, settle, adjustWatch }

export function sameControls() {
  const model = selection.active
  if (!model) return false
  return (
    mechanism.bezelTarget === model.bezel.rotation.z &&
    model.calendar.day === model.calendar.dayStep &&
    model.calendar.date === model.calendar.dateStep &&
    mechanism.gmtOffset === mechanism.gmtTarget &&
    (!model.byId.compass || model.byId.compass.g.rotation.z === mechanism.compassTarget) &&
    mechanism.windAngle === mechanism.turns - (mechanism.unscrewed ? TAU * 1.75 : 0) &&
    model.crown.userData.out === (mechanism.unscrewed ? 0.19 : 0) + mechanism.stemStop * 0.083
  )
}
