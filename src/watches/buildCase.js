import * as T from 'three'
import { Vector3 as V } from 'three'
import { software } from '../core/renderer'
import { PI, TAU, sin, cos } from '../core/math'

export function* buildCase(kit) {
  const {
    spec,
    turtle,
    leather,
    crownAngle,
    brush,
    steel,
    satin,
    silver,
    gun,
    group,
    part,
    turned,
    ring,
    disc,
    shapeObj,
    poly,
    block,
    tube,
  } = kit
  // The dial lies in XY. One scene unit represents ten millimetres.
  const caseSteel = new T.MeshPhysicalMaterial({
    color: 0xb3b9c0,
    roughness: 0.355,
    metalness: 0.97,
    map: brush,
    roughnessMap: brush,
    anisotropy: software ? 0 : 0.54,
    anisotropyRotation: PI / 2,
  })
  const insert = new T.MeshPhysicalMaterial({
    color: 0x101215,
    roughness: 0.36,
    metalness: 0.36,
    specularIntensity: 0.21,
  })
  const body = part(
    'case',
    'Steel case',
    'Exterior',
    'The ' +
      spec.diameter +
      ' mm steel case locates the movement and carries the lugs. The original watch is rated to ' +
      spec.water +
      '.',
    spec.diameter + ' mm stainless steel',
    [0, 0, 0],
    [0, 0, -1.95],
    [1.99, 0.5, 0.04],
    0.055,
  )
  if (turtle) {
    const cushion = new T.Shape()
    cushion.moveTo(0, 2.04)
    for (let i = 1; i <= 160; i++) {
      const a = (TAU * i) / 160
      const radius =
        2.125 /
        Math.pow(Math.pow(Math.abs(sin(a)), 2.76) + Math.pow(Math.abs(cos(a)), 2.76), 1 / 2.76)
      cushion.lineTo(radius * sin(a), radius * 0.965 * cos(a))
    }
    cushion.closePath()
    const hole = new T.Path()
    hole.absarc(0, 0, 1.688, 0, TAU, true)
    cushion.holes.push(hole)
    shapeObj(body, caseSteel, cushion, 0.39, -0.027, 0.12, 48)
    shapeObj(body, steel, cushion, 0.18, -0.24, 0.081, 48)
    ring(body, steel, 1.59, 2.02, 0.102, 0.244)
    for (const side of [-1, 1])
      for (const end of [-1, 1])
        block(body, caseSteel, 0.39, 0.66, 0.42, side * 1.27, end * 1.88, -0.117, 0.09)
  } else if (leather) {
    turned(body, steel, [
      [1.79, -0.42],
      [1.98, -0.42],
      [2.097, -0.29],
      [2.11, 0.122],
      [2.03, 0.247],
      [1.79, 0.247],
      [1.79, -0.42],
    ])
    ring(body, caseSteel, 1.89, 2.117, 0.23, -0.003, 0, 0, 0.012)
    for (const sign of [-1, 1])
      for (const end of [-1, 1]) {
        const path = [
          [1.06, 1.61],
          [1.68, 1.194],
          [1.46, 1.87],
          [1.293, 2.46],
          [1.073, 2.5],
        ]
        const lug = poly(
          body,
          steel,
          path.map(([x, y]) => [x * sign, y * end]),
          0.302,
          -0.06,
          0.038,
        )
        const positions = lug.geometry.attributes.position
        for (let i = 0; i < positions.count; i++) {
          const d = Math.abs(positions.getY(i)) - 1.65
          positions.setZ(i, positions.getZ(i) - 0.43 * Math.max(d, 0))
        }
        lug.geometry.computeVertexNormals()
        tube(
          body,
          silver,
          [
            new V(sign * 1.68, 1.25 * end, 0.093),
            new V(sign * 1.448, 1.905 * end, -0.006),
            new V(sign * 1.293, 2.45 * end, -0.245),
          ],
          0.016,
          16,
        )
      }
  } else {
    turned(body, steel, [
      [1.74, -0.415],
      [1.93, -0.415],
      [2.065, -0.323],
      [2.116, -0.198],
      [2.125, 0.13],
      [2.092, 0.185],
      [2.024, 0.24],
      [1.74, 0.24],
      [1.74, -0.415],
    ])
    ring(body, satin, 1.766, 2.124, 0.226, 0.004, 0, 0, 0.015)
    ring(body, gun, 1.66, 2.025, 0.048, 0.245)
    ring(body, steel, 1.58, 2.049, 0.046, 0.267)
    for (const end of [0, PI]) {
      const pair = group(body)
      pair.rotation.z = end
      for (const sign of [-1, 1]) {
        const outline = [
          [1.121, 1.5],
          [1.992, 0.63],
          [1.868, 1.065],
          [1.614, 1.7],
          [1.408, 2.116],
          [1.328, 2.194],
          [1.121, 2.29],
        ]
        const lug = poly(
          pair,
          caseSteel,
          outline.map(([x, y]) => [x * sign, y]),
          0.48,
          -0.034,
          0.025,
        )
        const pos = lug.geometry.attributes.position
        function rise(y) {
          return -0.37 * Math.pow(Math.max(0, y - 1.45), 1.7)
        }
        for (let j = 0; j < pos.count; j++) pos.setZ(j, pos.getZ(j) + rise(pos.getY(j)))
        lug.geometry.computeVertexNormals()
        const edge = outline.slice(1).map(([x, y]) => new V(sign * x, y, 0.207 + rise(y)))
        tube(pair, silver, edge, 0.017, 22)
        const pinHole = disc(pair, gun, 0.039, 0.014, -0.228, 1.47 * sign, 2.061, 0.003, 24)
        pinHole.rotation.y = (sign * PI) / 2
      }
    }
    const guards = group(body)
    guards.rotation.z = crownAngle
    for (const sign of [-1, 1]) {
      const side = [
        [1.952, 0.356],
        [2.395, 0.356],
        [2.314, 0.473],
        [2.166, 0.58],
        [2.003, 0.818],
        [1.892, 0.843],
      ]
      poly(
        guards,
        caseSteel,
        side.map(([x, y]) => [x, y * sign]),
        0.493,
        -0.022,
        0.035,
      )
    }
  }
  yield
  return { caseSteel, insert }
}
