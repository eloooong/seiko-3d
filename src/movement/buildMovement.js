import * as T from 'three'
import { Vector3 as V } from 'three'
import { TAU, polar, PI, cos, sin } from '../core/math'
import { mobile } from '../core/renderer'

export function* buildMovement(kit) {
  const {
    spec,
    mm,
    unit,
    gmt,
    turtle,
    alpine,
    moon,
    leather,
    hasDay,
    faceScale,
    crownAngle,
    brush,
    alloy,
    steel,
    satin,
    silver,
    gun,
    black,
    gold,
    bright,
    brass,
    bronze,
    dark,
    ruby,
    blued,
    byId,
    group,
    watch,
    part,
    ring,
    disc,
    wire,
    shapeObj,
    poly,
    block,
    arc,
    spoke,
    tube,
    spiral,
    shade,
    slot,
    jewel,
    caseSteel,
    holder,
    edge,
    printed,
    brandMark,
  } = kit
  // Rear plates are viewed through the back along +Z. Relieve only the real work areas.
  const plate = part(
    'plate',
    'Mainplate',
    'Structure',
    'The plate supports the pivots and separates the winding train from the calendar. Each bearing has a stepped seat.',
    'Locates the wheel pivots',
    [0, 0, -0.206],
    [0, 0, -1.25],
    [0.62, 1.23, 0],
  )
  const B = [-0.813, 0.438],
    C = [0, 0],
    D = [0.504, 0.329],
    F = [0.915, -0.117],
    E = [0.671, -0.54]
  const balanceR = moon ? (0.836 * faceScale) / unit : 0.96
  const L = [-balanceR / Math.sqrt(5), (-2 * balanceR) / Math.sqrt(5)]
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
  const rearDeck = alloy(0xbbbdbe, 0.39, 0.83, { map: brush }),
    rotorFinish = alloy(0xd3d1cd, 0.34, 0.84, { map: brush })
  const relief = alloy(0x737678, 0.43, 0.88, { map: brush })
  function bored(g, m, r, h, z, holes) {
    const s = new T.Shape()
    s.absarc(0, 0, r, 0, TAU)
    for (const [x, y, d] of holes) {
      const cut = new T.Path()
      cut.absarc(x, y, d, 0, TAU, true)
      s.holes.push(cut)
    }
    return shapeObj(g, m, s, h, z, 0.003, 36)
  }
  const port = moon ? 0.476 : 0.562
  bored(plate, rearDeck, 1.596, 0.047, 0.019, [
    [...L, port],
    [...B, 0.092],
    [...D, 0.068],
    [...F, 0.064],
    [...E, 0.097],
    [0, 0, 0.073],
  ])
  ring(plate, satin, 1.592, 1.63, 0.42, 0.226, 0, 0, 0.009)
  ring(plate, steel, 1.547, 1.619, 0.034, -0.015)
  wire(plate, gun, 1.565, 0.006, -0.034)
  ring(plate, gun, port, port + 0.033, 0.031, 0.008, ...L, 0.003)
  for (const [x, y, r] of [
    [...B, 0.085],
    [...C, 0.071],
    [...D, 0.073],
    [...F, 0.073],
    [...E, 0.064],
  ]) {
    ring(plate, gun, r, r + 0.046, 0.031, 0.045, x, y)
    disc(plate, satin, r, 0.023, 0.045, x, y)
    jewel(plate, x, y, 0.063, r * 0.81)
  }
  yield
  // The dial-side support is pierced at the Presage aperture only.
  const frontPlate = group(plate, 0, 0, 0.437)
  const piercings = [
    [0, 0, 0.118],
    [...D, 0.09],
    [...F, 0.079],
    [...E, 0.067],
    [...B, 0.117],
  ]
  if (moon) piercings.push([...L, 0.47])
  bored(frontPlate, satin, 1.598, 0.025, 0, piercings)
  ring(frontPlate, gun, 1.523, 1.584, 0.022, 0.017)
  for (let j = 0; j < 8; j++) slot(frontPlate, ...polar(1.47, (j * PI) / 4), 0.019, 0.048, j * 0.77)
  const rear = group(plate)
  rear.rotation.x = PI
  const lx = L[0],
    ly = -L[1]
  if (!moon) {
    // Closed dial variants have a recessed floor behind the balance, with a central staff bearing.
    const well = group(plate, lx, L[1], 0.186)
    well.rotation.x = PI
    disc(well, relief, port + 0.006, 0.033, 0)
    for (const r of [0.193, 0.265, 0.43, 0.51]) wire(well, gun, r, 0.003, 0.018, 0, 0, 46)
    ring(well, steel, 0.068, 0.156, 0.014, 0.024)
    jewel(well, 0, 0, 0.037, 0.079)
    arc(well, satin, 0.36, 0.474, 0.09, 2.4, 0.017, 0.026, 0.003)
    for (const a of [0.34, 2.1]) slot(well, ...polar(0.409, a), 0.039, 0.037, a)
  }

  yield
  // Balance cock, index scale, regulator, stud and three-lobed shock spring.
  poly(
    rear,
    rearDeck,
    [
      [-1.44, 0.28],
      [-1.26, 0.192],
      [lx - 0.14, ly - 0.138],
      [lx + 0.019, ly - 0.15],
      [lx + 0.16, ly - 0.07],
      [lx + 0.149, ly + 0.09],
      [lx - 0.05, ly + 0.18],
      [-1.068, 0.87],
      [-1.242, 0.778],
    ],
    0.047,
    0.088,
    0.009,
  )
  for (const [x, y, r] of [
    [-1.17, 0.524, 0.08],
    [-1.349, 0.356, 0.049],
  ])
    slot(rear, x, y, 0.113, r, -0.76)
  ring(rear, gun, 0.116, 0.169, 0.021, 0.119, lx, ly)
  ring(rear, steel, 0.078, 0.126, 0.028, 0.132, lx, ly)
  jewel(rear, lx, ly, 0.134, 0.084)
  for (let i = 0; i < 3; i++) {
    let a = (TAU * i) / 3
    tube(
      rear,
      bright,
      [0.21, 0.55, 1.05, 1.55, 1.88].map(
        (v, j) =>
          new V(
            lx + cos(a + v) * (j === 2 ? 0.054 : 0.093),
            ly + sin(a + v) * (j === 2 ? 0.054 : 0.093),
            0.173,
          ),
      ),
      0.007,
      12,
    )
  }
  arc(rear, steel, 0.254, 0.357, 2.69, 3.8, 0.021, 0.123, 0.002, lx, ly)
  for (let i = 0; i < 11; i++)
    spoke(
      rear,
      black,
      2.78 + i * 0.093,
      0.279,
      i % 5 ? 0.311 : 0.34,
      0.009,
      0.006,
      0.138,
      0,
      lx,
      ly,
    )
  spoke(rear, steel, 3.12, 0.136, 0.407, 0.047, 0.021, 0.15, 0.003, lx, ly)
  spoke(rear, gun, 2.97, 0.141, 0.44, 0.052, 0.024, 0.14, 0.004, lx, ly)
  slot(rear, lx - 0.41, ly + 0.071, 0.155, 0.036)
  for (let [x, y] of [
    [0.504, -0.329],
    [0.915, 0.117],
    [0.671, 0.54],
  ]) {
    ring(rear, relief, 0.07, 0.129, 0.031, 0.038, x, y)
    jewel(rear, x, y, 0.051, 0.074)
  }
  poly(
    rear,
    satin,
    [
      [0.441, 0.216],
      [0.823, 0.25],
      [1.411, 0.054],
      [1.36, 0.457],
      [1.071, 0.73],
      [0.64, 0.704],
      [0.423, 0.497],
    ],
    0.041,
    0.035,
    0.008,
  )
  slot(rear, 1.203, 0.341, 0.061, 0.065)
  slot(rear, 0.56, 0.395, 0.061, 0.049)
  for (const [x, y] of [
    [1.376, -0.471],
    [-0.546, -1.362],
    [0.322, 1.411],
    [-1.459, -0.055],
  ])
    slot(rear, x, y, 0.018, 0.06)

  // Pitch radii set the axle distances. One continuous extruded tooth profile has discrete roots, flanks and tips.
  function gear(g, pitch, n, z, h, mat, spokes = 5, escape = false) {
    const tooth = TAU / n,
      module = (2 * pitch) / n,
      root = pitch - (escape ? module * 0.85 : module * 1.16)
    let pts = [],
      profile = escape
        ? [
            [0.01, root],
            [0.52, root],
            [0.86, pitch + 0.88 * module],
            [1, pitch + 0.66 * module],
          ]
        : [
            [0, root],
            [0.16, root],
            [0.26, pitch],
            [0.355, pitch + module * 0.91],
            [0.615, pitch + module * 0.91],
            [0.72, pitch],
            [0.82, root],
          ]
    for (let i = 0; i < n; i++)
      for (let [f, r] of profile) pts.push(new T.Vector2(...polar(r, (i + f - 0.49) * tooth)))
    const s = new T.Shape(pts),
      inner = root * (escape ? 0.78 : 0.85)
    if (spokes) {
      let hole = new T.Path()
      hole.absarc(0, 0, inner, 0, TAU, true)
      s.holes.push(hole)
    }
    shapeObj(g, mat, s, h, z, mobile && n >= 40 ? 0 : Math.min(0.0023, module * 0.057), 32)
    if (spokes) {
      ring(g, mat, inner * 0.975, inner * 1.06, h + 0.009, z, 0, 0, 0.003)
      wire(g, bright, inner * 1.052, 0.004, z + h * 0.5 + 0.003, 0, 0, 64)
      for (let i = 0; i < spokes; i++) {
        let k = group(g)
        k.rotation.z = (TAU * i) / spokes
        let a = inner,
          w = pitch * 0.045
        poly(
          k,
          mat,
          [
            [0.07 * a, -1.59 * w],
            [a * 0.4, -w],
            [a * 0.94, -w * 0.83],
            [a, -w * 1.48],
            [a * 1.015, w * 1.55],
            [a * 0.89, w * 0.8],
            [a * 0.35, w],
            [a * 0.07, w * 1.6],
          ],
          h * 0.83,
          z,
          0.003,
        )
      }
      disc(g, mat, pitch * 0.21, h + 0.016, z)
      ring(g, bright, pitch * 0.118, pitch * 0.183, h + 0.024, z)
    }
  }
  const rb = (dist(B, C) * 84) / 108,
    rc = (dist(C, D) * 72) / 81,
    rd = (dist(D, F) * 75) / 85,
    rf = (dist(F, E) * 72) / 78
  yield
  const barrel = part(
    'barrel',
    'Mainspring barrel',
    'Power supply',
    'The drum houses the mainspring for a reserve of about ' +
      spec.reserve +
      ' hours. As the spring unwinds it turns the drum, driving the center pinion.',
    'Stores and delivers torque',
    [...B, -0.109],
    [-0.31, 0.13, -0.48],
    [0.36, 0.46, 0.083],
  )
  gear(barrel, rb, 84, 0, 0.052, brass, 0)
  ring(barrel, bronze, 0.57, 0.664, 0.157, 0.025)
  ring(barrel, gold, 0.578, 0.651, 0.044, 0.112)
  ring(barrel, bright, 0.63, 0.658, 0.011, 0.139)
  disc(barrel, black, 0.591, 0.029, 0.044)
  disc(barrel, steel, 0.102, 0.191, 0.048)
  slot(barrel, 0, 0, 0.143, 0.081)
  for (let i = 0; i < 8; i++) {
    let a = (i * PI) / 4
    disc(barrel, bronze, 0.019, 0.004, 0.137, ...polar(0.609, a), 0.001, 14)
  }
  yield
  const spring = part(
    'spring',
    'Mainspring',
    'Power supply',
    'This long, flat spring stores energy from the rotor or crown. Its outer end bears against the barrel wall, feeding torque into the wheel train.',
    'Stores winding energy',
    [...B, -0.022],
    [-0.31, 0.13, 0.28],
    [-0.26, 0.18, 0.02],
  )
  // Rolled rectangular ribbon with a slipping bridle, rather than a wire spring.
  const ribbon = new T.Shape(),
    turnCount = alpine ? 16 : 11
  for (let j = 0; j < 2; j++)
    for (let i = 0; i <= turnCount * 32; i++) {
      const t = j ? 1 - i / (turnCount * 32) : i / (turnCount * 32),
        r = 0.117 + 0.44 * t + 0.012 * j
      ribbon.lineTo(...polar(r, TAU * turnCount * t))
    }
  ribbon.closePath()
  shapeObj(spring, satin, ribbon, 0.057, 0.034, 0)
  arc(spring, steel, 0.556, 0.575, 0, 2.46, 0.06, 0.034, 0.002)
  const lid = part(
    'lid',
    'Barrel cover',
    'Power supply',
    'A pressed metal cover seats on the rim of the barrel. Separating it exposes the rolled steel mainspring and slipping bridle.',
    'Retains the spring',
    [...B, 0.045],
    [-0.31, 0.13, 0.388],
    [0.338, 0.038, 0],
    0.18,
  )
  ring(lid, satin, 0.106, 0.585, 0.015, 0, 0, 0, 0.003)
  wire(lid, steel, 0.538, 0.006, 0.008)
  ring(barrel, gun, 0.096, 0.123, 0.025, 0.153)

  ring(spring, brass, 0.09, 0.128, 0.064, 0.036)
  yield
  const center = part(
    'center',
    'Center wheel',
    'Going train',
    'The barrel turns this wheel once per hour. The cannon pinion carries the minute hand, and its teeth drive the third wheel.',
    'One revolution per hour',
    [...C, 0.057],
    [0, 0, 0.49],
    [0.31, -0.27, 0],
  )
  const third = part(
    'third',
    'Third wheel',
    'Going train',
    'The third wheel reverses the direction of rotation. Its pinion takes power from the center wheel and its larger rim drives the fourth wheel.',
    'Steps up the speed',
    [...D, -0.066],
    [0.19, 0.25, -0.24],
    [0.09, 0.36, 0],
  )
  const fourth = part(
    'fourth',
    'Fourth wheel',
    'Going train',
    'The third wheel drives a pinion on this wheel. The arbor turns once a minute and drives both the escapement and a central seconds train.',
    'One revolution per minute',
    [...F, 0.09],
    [0.52, 0, 0.85],
    [0.26, -0.09, 0],
  )
  const escape = part(
    'escape',
    'Escape wheel',
    'Escapement',
    'Fifteen pointed teeth alternately lock against two pallet stones. Each beat releases half a tooth, giving this wheel one turn every 5 seconds.',
    'Releases six steps per second',
    [...E, -0.024],
    [0.39, -0.18, 0.08],
    [0.02, -0.17, 0.01],
  )
  const trains = [
    [center, rc, 72, dist(B, C) - rb, 24, -0.166],
    [third, rd, 75, dist(C, D) - rc, 9, 0.123],
    [fourth, rf, 72, dist(D, F) - rd, 10, -0.156],
    [escape, 0.249, 15, dist(F, E) - rf, 6, 0.114],
  ]
  for (const [g, r, n, pr, pn, pz] of trains) {
    gear(g, r, n, 0, 0.037, g === escape ? bright : gold, g === escape ? 4 : 6, g === escape)
    gear(g, pr, pn, pz, 0.061, g === center ? steel : satin, 0)
    disc(g, steel, g === escape ? 0.021 : 0.032, 0.375, -g.position.z - 0.008)
    ring(g, bright, 0.031, Math.min(0.09, r * 0.22), 0.054, 0.018)
    shade(plate, g.position.x, g.position.y, 0.052, r * 0.88)
  }
  yield
  // Concentric cannon pinion and seconds arbor pass through the dial opening.
  disc(center, satin, 0.071, 0.241, 0.2)
  ring(center, gold, 0.026, 0.056, 0.097, 0.318)
  disc(center, steel, 0.025, 0.182, 0.37)
  // Phases lock an outgoing tooth into the next pinion's valley.
  function align(a, b, teeth, leaves, base) {
    let t = Math.atan2(b[1] - a[1], b[0] - a[0])
    return t + PI - ((t - base) * teeth + PI) / leaves
  }
  const c0 = align(B, C, 84, 24, 0),
    d0 = align(C, D, 72, 9, c0),
    f0 = align(D, F, 75, 10, d0),
    e0 = align(F, E, 72, 6, f0)
  yield
  const pallet = part(
    'pallet',
    'Pallet fork',
    'Escapement',
    'Two ruby pallets take turns arresting the escape wheel. The opposite end of the lever gives the balance a brief impulse on each swing.',
    'Meters the flow of power',
    [0.255, -0.57, 0.101],
    [0.23, -0.34, 0.65],
    [0.084, 0.03, 0],
  )
  poly(
    pallet,
    steel,
    [
      [-0.53, -0.18],
      [-0.469, -0.16],
      [-0.395, -0.158],
      [-0.107, -0.035],
      [-0.027, 0.034],
      [0.109, 0.14],
      [0.232, 0.15],
      [0.223, 0.095],
      [0.134, 0.083],
      [0.056, 0.006],
      [0.21, -0.172],
      [0.325, -0.193],
      [0.302, -0.249],
      [0.192, -0.224],
      [0, -0.052],
      [-0.123, -0.09],
      [-0.375, -0.193],
      [-0.417, -0.252],
      [-0.48, -0.289],
      [-0.467, -0.22],
    ],
    0.032,
    0,
    0.006,
  )
  block(pallet, ruby, 0.087, 0.052, 0.05, 0.215, 0.115, 0.001, 0.005).rotation.z = 0.195
  block(pallet, ruby, 0.08, 0.056, 0.05, 0.3, -0.204, 0.001, 0.005).rotation.z = 0.425
  for (const [x, y] of [
    [0.215, 0.115],
    [0.3, -0.204],
  ])
    block(pallet, ruby, 0.045, 0.033, 0.135, x, y, -0.057, 0.004)
  jewel(pallet, 0, 0, 0.021, 0.049)
  const balance = part(
    'balance',
    'Balance wheel',
    'Regulation',
    'The weighted rim oscillates through three complete cycles per second. Together with the hairspring, it determines the rate of the movement.',
    'Oscillates at 3 Hz',
    [...L, moon ? 0.085 : -0.153],
    [-0.3, -0.39, 0.97],
    [0.2, -0.48, 0],
  )
  const balanceSize = moon ? 0.823 : 0.93
  balance.scale.set(balanceSize, balanceSize, 1)
  addBalanceStaff()
  function addBalanceStaff() {
    disc(balance, steel, 0.024, 0.36, moon ? -0.069 : 0.112)
    disc(balance, steel, 0.128, 0.019, moon ? -0.06 : 0.077)
    disc(balance, ruby, 0.022, 0.048, 0.058, 0.105, 0, 0.005)
  }
  ring(balance, gold, 0.483, 0.568, 0.086, 0, 0, 0, 0.013)
  ring(balance, bright, 0.531, 0.573, 0.021, 0.04)
  ring(balance, bronze, 0.492, 0.517, 0.023, 0.039)
  for (let i = 0; i < 4; i++)
    spoke(balance, bright, (i * PI) / 2, 0.03, 0.501, 0.048, 0.034, -0.02, 0.006)
  disc(balance, gold, 0.104, 0.11, 0.004)
  wire(balance, bright, 0.553, 0.007, -0.042)
  wire(balance, bronze, 0.492, 0.006, -0.04)
  const hair = part(
    'hair',
    'Hairspring',
    'Regulation',
    'The inner end turns with the balance staff while the outer end is fixed. The spiral breathes as it supplies the restoring torque for each swing.',
    'Returns the balance to center',
    [...L, moon ? 0.163 : -0.219],
    [-0.33, -0.42, 1.54],
    [-0.25, 0.11, 0.01],
  )
  hair.scale.set(balanceSize, balanceSize, 1)
  let hairCoil = spiral(hair, blued, 0.065, 0.431, 10.25, 0, 0.009)
  let hairGeo = hairCoil.geometry,
    hairPos = hairGeo.attributes.position,
    hairOrigin = hairPos.array.slice()
  hairPos.setUsage(T.DynamicDrawUsage)
  hairGeo.boundingSphere = new T.Sphere(new V(), 0.5)
  disc(hair, gold, 0.071, 0.039, 0)
  block(hair, steel, 0.09, 0.051, 0.041, 0, 0.427, 0, 0.008)
  yield
  const bridge = part(
    'bridge',
    'Train bridges',
    'Structure',
    'Machined bridges hold the upper pivots of the wheel train and balance. Their open profiles allow access to bearings and adjustment points.',
    'Supports the upper pivots',
    [0, 0, 0.177],
    [0, 0, 1.25],
    [1.18, 0.39, 0.01],
  )
  const bridgeShapes = [
    [
      [0.398, 0.362],
      [0.433, 0.24],
      [0.833, -0.225],
      [0.99, -0.251],
      [1.464, -0.091],
      [1.507, 0.131],
      [1.371, 0.318],
      [1.249, 0.19],
      [0.986, 0.086],
      [0.764, 0.404],
      [0.655, 0.891],
      [0.397, 0.877],
      [0.475, 0.56],
    ],
    [
      [-0.32, -0.856],
      [-0.399, -0.726],
      [-0.54, -0.731],
      [-1.038, -0.94],
      [-1.231, -0.87],
      [-1.081, -1.242],
      [-0.83, -1.357],
      [-0.672, -1.073],
      [-0.439, -0.925],
    ],
    [
      [0.617, -0.62],
      [0.72, -0.487],
      [1.166, -0.541],
      [1.415, -0.344],
      [1.324, -0.801],
      [1.034, -1.03],
      [1.018, -0.758],
    ],
    [
      [-1.493, 0.19],
      [-1.325, 0.323],
      [-0.78, 0.332],
      [-0.722, 0.494],
      [-0.952, 0.61],
      [-1.297, 0.612],
      [-1.41, 0.76],
    ],
  ]
  for (let pts of bridgeShapes) {
    poly(bridge, satin, pts, 0.05, 0.002, 0.013)
    poly(bridge, dark, pts, 0.014, 0.035, 0.002)
  }
  const jewels = part(
    'jewels',
    'Ruby bearings',
    'Bearings',
    'Hard synthetic ruby cups support the tiny polished pivots. A drop of oil stays in each recess to reduce friction and wear.',
    'Minimizes pivot friction',
    [0, 0, 0.232],
    [0, 0, 1.65],
    [...L, 0.027],
  )
  for (let a of [D, F, E, ...(moon ? [L] : []), B]) jewel(jewels, ...a, 0, a === L ? 0.1 : 0.073)
  const screws = part(
    'screws',
    'Bridge screws',
    'Fasteners',
    'Slotted steel screws clamp the bridges to the mainplate. The shoulders and locating pins maintain alignment during servicing.',
    'Fastens the bridges',
    [0, 0, 0.226],
    [0, 0, 2.04],
    [1.341, 0.052, 0.02],
  )
  for (let [x, y] of [
    [1.341, 0.052],
    [0.532, 0.736],
    [1.179, -0.68],
    [-0.935, -1.103],
    [-1.343, 0.486],
  ]) {
    disc(screws, gun, 0.032, 0.117, -0.06, x, y)
    slot(screws, x, y, 0, 0.058)
  }
  yield
  const wind = part(
    'wind',
    'Winding train',
    'Winding system',
    'Reduction wheels convert the rotor’s motion into slow, higher-torque turns at the barrel arbor. The ratchet retains the energy as the rotor reverses.',
    'Transfers winding torque',
    [0, 0, -0.128],
    [0, 0.31, -0.66],
    [0.07, 1.066, 0.031],
  )
  // The two teeth trains are mounted below the weight. The eccentric drives a
  // two-armed pawl. Rectify both strokes, independent of the sign of rotor travel.
  const live = (o) => {
    o.userData.live = true
    return o
  }
  const windingFace = group(wind)
  windingFace.rotation.x = PI
  const ratchet = live(group(wind, ...B, -0.137)),
    reverser = live(group(wind, -0.251, 0.804, -0.138))
  const centerGap = dist(B, [-0.251, 0.804])
  const wheelR = (centerGap * 48) / 68
  gear(ratchet, wheelR, 48, 0, 0.03, satin, 0)
  ring(ratchet, steel, 0.154, wheelR - 0.05, 0.017, -0.018)
  ring(ratchet, gun, 0.104, 0.153, 0.016, -0.02)
  for (let k = 0; k < 3; k++)
    disc(ratchet, gun, 0.042, 0.015, -0.027, ...polar(0.294, (k * TAU) / 3))
  gear(reverser, centerGap - wheelR, 20, 0, 0.03, steel, 0)
  gear(reverser, 0.343, 42, -0.037, 0.026, brass, 0)
  ring(reverser, bronze, 0.083, 0.264, 0.014, -0.056)
  const camDrive = live(group(wind, 0.196, 0.399, -0.148))
  gear(camDrive, 0.3, 36, 0, 0.035, satin, 4)
  disc(camDrive, steel, 0.074, 0.08, -0.021, 0.055, 0)
  for (const [x, y, z] of [
    [...B, 0.162],
    [-0.251, -0.804, 0.209],
    [0.196, -0.399, 0.196],
  ])
    slot(windingFace, x, y, z, 0.072, 0.77)
  yield
  const click = part(
    'click',
    'Click and spring',
    'Winding system',
    'A spring holds the tip against the ratchet. The tooth can advance during winding and cannot roll back under barrel torque.',
    'Retains the wind',
    [...B, -0.292],
    [-0.44, 0, -0.985],
    [-0.299, 0.388, 0],
  )
  arc(click, steel, 0.541, 0.569, 1.13, 3.39, 0.021, 0, 0.003)
  poly(
    click,
    gun,
    [
      [-0.548, -0.112],
      [-0.574, 0.013],
      [-0.513, 0.069],
      [-0.465, 0.018],
      [-0.512, -0.025],
    ],
    0.03,
    -0.004,
  )
  disc(click, silver, 0.044, 0.037, -0.018, ...polar(0.555, 1.14))
  const pawl = part(
    'pawl',
    'Magic Lever',
    'Winding system',
    'An eccentric moves two hooked arms. One pushes while the other pulls, winding the barrel in the same direction as the rotor swings both ways.',
    'Rectifies rotor motion',
    [0.196, 0.399, -0.341],
    [0.08, 0.12, -1.09],
    [-0.148, 0.242, 0],
  )
  const lever = live(group(pawl))
  ring(lever, satin, 0.069, 0.129, 0.031, 0)
  poly(
    lever,
    steel,
    [
      [0.056, 0.091],
      [-0.014, 0.441],
      [-0.163, 0.666],
      [-0.181, 0.663],
      [-0.155, 0.565],
      [-0.122, 0.611],
      [-0.058, 0.4],
      [0.006, 0.083],
    ],
    0.023,
    0,
  )
  poly(
    lever,
    satin,
    [
      [-0.092, -0.008],
      [-0.431, 0.016],
      [-0.672, 0.099],
      [-0.688, 0.161],
      [-0.614, 0.134],
      [-0.632, 0.115],
      [-0.396, 0.06],
      [-0.081, 0.039],
    ],
    0.023,
    0,
  )
  yield
  const autoBridge = part(
    'autoBridge',
    'Automatic train bridge',
    'Structure',
    'The plate carries the reduction wheels and the central weight bearing. Recesses leave space for the ratchet, pawl and balance.',
    'Supports the automatic train',
    [0, 0, -0.352],
    [0, 0, -2.27],
    [0.707, 0.402, 0],
  )
  const top = group(autoBridge)
  top.rotation.x = PI
  const arch = alpine ? 1.312 : 1.213
  const die = [
    [0.043, 0.264],
    [0.33, 0.093],
    [0.572, -0.124],
    [1.159, -0.209],
    [1.438, -0.43],
    [1.268, -0.82],
    [0.972, -1.142],
    [0.572, -arch],
    [0.184, -1.302],
    [-0.091, -1.168],
    [-0.176, -0.954],
    [0.143, -0.834],
    [0.343, -0.509],
    [0.19, -0.245],
    [-0.12, -0.234],
    [-0.352, -0.029],
    [-0.737, 0.072],
    [-0.856, 0.279],
    [-0.764, 0.387],
    [-0.331, 0.352],
  ]
  poly(top, rearDeck, die, 0.044, 0, 0.008)
  ring(top, satin, 0.155, 0.328, 0.055, 0)
  ring(top, gun, 0.112, 0.225, 0.061, 0)
  ring(top, steel, 0.11, 0.182, 0.088, 0)
  for (const [x, y, a] of [
    [1.196, -0.552, 1.22],
    [0.383, -1.109, -0.546],
    [-0.611, 0.214, 0.42],
  ]) {
    ring(top, relief, 0.078, 0.122, 0.022, 0.022, x, y)
    slot(top, x, y, 0.029, 0.081, a)
  }
  for (const [x, y] of [
    [0.417, -0.304],
    [0.824, -0.628],
  ]) {
    ring(top, steel, 0.073, 0.123, 0.019, 0.027, x, y)
    jewel(top, x, y, 0.028, 0.068)
  }
  for (const [x, y, r] of [
    [0.838, -0.952, 0.048],
    [1.02, -0.362, 0.042],
    [0.31, -0.681, 0.069],
    [-0.422, 0.129, 0.034],
  ]) {
    ring(top, steel, r, r + 0.014, 0.008, 0.027, x, y)
    disc(top, gun, r, 0.007, 0.028, x, y)
  }
  yield
  // An annular dial seat and a stepped movement holder join the works to the case.
  ring(holder, gun, edge - 0.083, edge + 0.012, 0.206, 0.139)
  ring(holder, steel, edge - 0.116, edge, 0.025, 0.226)
  if (!moon) ring(holder, satin, edge - 0.22, edge - 0.089, 0.032, 0.244)
  const keyless = part(
    'keyless',
    'Keyless works',
    'Setting',
    'The setting lever pivots as the crown moves out. Its yoke slides the clutch from winding to correction and hand setting.',
    'Selects the crown function',
    [0, 0, 0.101],
    [0, 0, 0.54],
    polar(1.179, crownAngle).concat(0),
  )
  keyless.rotation.z = crownAngle
  byId.keyless.at.set(1.2, 0.12, 0.02)
  const setting = live(group(keyless))
  poly(
    setting,
    satin,
    [
      [0.752, 0.133],
      [0.947, 0.076],
      [1.14, 0.151],
      [1.25, 0.081],
      [1.395, 0.128],
      [1.379, 0.286],
      [1.018, 0.325],
      [0.842, 0.243],
    ],
    0.032,
    0.002,
  )
  arc(setting, steel, 0.11, 0.156, 0.41, 3.7, 0.03, 0.028, 0.003, 1.066, 0.053)
  block(setting, gun, 0.188, 0.209, 0.058, 1.106, 0.014, -0.036, 0.011)
  slot(setting, 1.264, 0.194, 0.024, 0.059)
  tube(
    setting,
    steel,
    [
      new V(0.83, 0.236, 0.036),
      new V(0.763, 0.11, 0.036),
      new V(0.81, -0.22, 0.036),
      new V(1.307, -0.267, 0.036),
    ],
    0.014,
  )
  yield
  const motionWorks = part(
    'motionWorks',
    'Motion works',
    'Display',
    'The cannon pinion drives a compound minute wheel. A second reduction turns the hour pipe once for every twelve turns of the minute arbor.',
    '12 to 1 reduction',
    [0, 0, 0.195],
    [0, 0, 1.378],
    [0.316, 0.188, 0],
  )
  const minuteDrive = live(group(motionWorks, 0.38, 0, 0)),
    hourDrive = live(group(motionWorks))
  gear(minuteDrive, 0.285, 36, 0, 0.014, brass, 4)
  gear(minuteDrive, 0.076, 10, 0.029, 0.015, steel, 0)
  gear(hourDrive, 0.304, 40, 0.029, 0.016, satin, 5)
  ring(hourDrive, gold, 0.06, 0.109, 0.156, 0.095)
  // Match the pinion plane to the dial-side minute wheel after the calibre is seated.
  const pipe = live(group(motionWorks))
  gear(pipe, 0.095, 12, 0, 0.019, steel, 0)
  ring(pipe, satin, 0.044, 0.065, 0.179, -0.075)
  motionWorks.userData.pipe = pipe
  let dayDrive = null
  if (!moon) {
    const cal = part(
      'calendarWorks',
      hasDay ? 'Calendar drive' : gmt ? 'GMT calendar drive' : 'Date corrector',
      'Calendar',
      'A once-per-day wheel drives the calendar. A sprung jumper holds the ring between advances. ' +
        (hasDay
          ? 'A second finger indexes the weekday disk.'
          : gmt
            ? 'The 24-hour reduction also carries a second time indication.'
            : 'The date is independently correctable.'),
      'Advances at midnight',
      [0, 0, 0.222],
      [0, 0, 1.56],
      [0.62, 0.523, 0],
    )
    dayDrive = live(group(cal, 0.533, 0.39, 0))
    gear(dayDrive, 0.226, 30, 0, 0.022, steel, 0)
    block(dayDrive, brass, 0.27, 0.059, 0.018, 0.111, 0, 0.023)
    if (hasDay) gear(dayDrive, 0.136, 14, 0.051, 0.017, brass, 0)
    slot(cal, 0.533, 0.39, 0.036, 0.047)
    arc(cal, satin, 0.767, 0.801, 0.126, 0.721, 0.025, 0, 0.002)
    poly(
      cal,
      steel,
      [
        [0.623, 0.47],
        [0.793, 0.385],
        [0.828, 0.346],
        [0.783, 0.312],
        [0.774, 0.361],
        [0.614, 0.448],
      ],
      0.019,
      0.021,
    )
    slot(cal, 0.775, 0.085, 0.016, 0.046)
    if (gmt) {
      const driver = live(group(cal, -0.462, 0, 0))
      gear(driver, 0.158, 20, 0.002, 0.016, steel, 0)
      gear(driver, 0.084, 12, 0.048, 0.015, brass, 0)
      cal.userData.driver = driver
    }
  }

  yield
  const rotor = part(
    'rotor',
    'Automatic rotor',
    'Winding system',
    'An off-center mass swings as the wrist moves. A central bearing transmits that motion through the reduction wheels to replenish the mainspring.',
    'Converts motion into winding',
    [0, 0, -0.47],
    [0, 0, -3.12],
    [0, -1.256, 0],
  )
  // Stamped winding weight and its central ball race.
  arc(rotor, moon ? gold : caseSteel, 0.993, 1.58, PI + 0.057, TAU - 0.057, 0.098, 0, 0.013)
  arc(rotor, moon ? bright : steel, 1.452, 1.562, PI + 0.071, TAU - 0.071, 0.03, -0.055, 0.006)
  arc(rotor, moon ? gold : rotorFinish, 1.01, 1.436, PI + 0.071, TAU - 0.071, 0.024, -0.056, 0.006)
  for (const sign of [-1, 1]) {
    const outline = [
      [-0.065, 0.026],
      [0.072, 0.173],
      [0.24, 0.149],
      [0.384, 0.062],
      [1.354, -0.113],
      [1.285, -0.514],
      [0.924, -0.463],
      [0.605, -0.324],
      [0.294, -0.352],
      [0.219, -0.706],
      [0.562, -1.047],
      [0.335, -1.138],
      [-0.014, -1.042],
      [-0.01, -0.245],
    ]
    poly(
      rotor,
      moon ? gold : rotorFinish,
      outline.map(([x, y]) => [sign * x, y]),
      0.079,
      0,
      0.009,
    )
  }
  ring(rotor, steel, 0.102, 0.282, 0.119, 0)

  arc(rotor, steel, 0.983, 1.007, PI + 0.067, TAU - 0.067, 0.012, -0.069, 0.002)
  arc(rotor, silver, 1.432, 1.447, PI + 0.068, TAU - 0.068, 0.014, -0.066, 0.002)
  ring(rotor, silver, 0.244, 0.271, 0.023, -0.062)
  wire(rotor, silver, 0.226, 0.006, -0.074)
  ring(rotor, gun, 0.109, 0.235, 0.018, -0.063)
  for (let i = 0; i < 12; i++)
    disc(rotor, silver, 0.033, 0.026, -0.075, ...polar(0.175, (TAU * i) / 12), 0.009, 20)
  const hub = group(rotor)
  hub.rotation.y = PI
  slot(hub, 0, 0, 0.071, 0.103)
  wire(hub, silver, 0.094, 0.004, 0.092, 0, 0, 48)
  printed(
    hub,
    0.388,
    0.073,
    0,
    -0.851,
    0.059,
    (ctx, w, h) => brandMark(ctx, 'signature', 0, 0, w, h, '#191d22'),
    512,
  )
  printed(
    hub,
    2.88,
    1.402,
    0,
    -0.703,
    0.076,
    (ctx, w) => {
      ctx.translate(w / 2, 0)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#282923'
      ctx.font = 'bold ' + 0.026 * w + 'px Arial'
      const line =
        'TWENTY-FOUR JEWELS    ' + spec.cal + (moon || gmt ? 'A' : '') + '    SEIKO TIME CORP.'
      for (let index = 0; index < line.length; index++) {
        ctx.save()
        ctx.rotate(((line.length - 1) / 2 - index) * 0.056)
        ctx.fillText(line[index], 0, w * 0.425)
        ctx.restore()
      }
    },
    1536,
  )
  yield
  const movementMount = group(watch)
  movementMount.rotation.z = moon ? -Math.atan(2) : leather ? PI + 0.424 : turtle ? PI - 0.1 : PI
  const depthScale = mm(spec.height) / 0.814
  movementMount.scale.set(unit, unit, depthScale)
  movementMount.add(autoBridge, pawl, click, rotor, lid)
  rotor.position.z = byId.rotor.base.z = -0.448

  movementMount.add(
    plate,
    barrel,
    spring,
    center,
    third,
    fourth,
    escape,
    pallet,
    balance,
    hair,
    bridge,
    jewels,
    screws,
    wind,
  )
  return {
    center,
    third,
    fourth,
    escape,
    barrel,
    spring,
    balance,
    pallet,
    hairPos,
    hairOrigin,
    c0,
    d0,
    f0,
    e0,
    ratchet,
    rotor,
    reverser,
    hairCoil,
    movementMount,
    camDrive,
    lever,
    setting,
    minuteDrive,
    hourDrive,
    dayDrive,
  }
}
