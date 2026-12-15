import { Vector3, Spherical } from 'three'
import { lerp, PI } from '../core/math'

interface CameraMove {
  from: Vector3
  origin: Vector3
  destination: Vector3
  target: Vector3
}
const a = new Spherical(),
  b = new Spherical(),
  delta = new Vector3()

/** Travel around the case instead of passing through the dial on a half turn. */
export function interpolateView(move: CameraMove, k: number, position: Vector3, target: Vector3) {
  a.setFromVector3(delta.subVectors(move.from, move.origin))
  b.setFromVector3(delta.subVectors(move.destination, move.target))
  const yaw = Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta))
  target.lerpVectors(move.origin, move.target, k)
  const arc = Math.sin(PI * k) * Math.abs(yaw) * 0.52
  position
    .setFromSphericalCoords(
      lerp(a.radius, b.radius, k) + arc,
      lerp(a.phi, b.phi, k),
      a.theta + yaw * k,
    )
    .add(target)
}
