import { paint, random } from '../materials/textures'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { TAU, polar, PI, cos, sin } from '../core/math'

export function* buildCaseback(kit) {
  const {
    spec,
    movementRadius,
    rearBore,
    backOuter,
    turtle,
    alpine,
    ownMap,
    crownAngle,
    alloy,
    steel,
    satin,
    silver,
    gun,
    black,
    ebony,
    dark,
    group,
    part,
    mesh,
    seg,
    turned,
    ring,
    disc,
    wire,
    block,
    arc,
    spoke,
    tube,
    slot,
    caseSteel,
    glass,
    sheen,
    printed,
  } = kit
  const back = part(
    'back',
    turtle ? 'Solid caseback' : 'Exhibition caseback',
    'Exterior',
    turtle
      ? 'A threaded steel cover and gasket seal the movement for diving.'
      : 'The screw-in back protects the winding system. Its central window reveals the rotor and the oscillating balance.',
    'Encloses the rotor',
    [0, 0, -0.561],
    [0, 0, -4.14],
    [-1.48, -0.85, 0],
    0.09,
  )
  // The section runs from the re-entrant lip across the flat engraving land to the shoulder.
  const bore = rearBore - 0.051,
    ro = backOuter
  const circular = ownMap(
    paint(128, 256, (ctx, w, h) => {
      for (let y = 0; y < h; y++) {
        const l = 205 + random() * 48
        ctx.fillStyle = 'rgb(' + l + ',' + l + ',' + l + ')'
        ctx.fillRect(0, y, w, 1)
      }
    }),
  )
  circular.wrapT = T.RepeatWrapping
  circular.repeat.y = 6
  const brushedRim = alloy(0xc6c7c7, 0.33, 0.92, { map: circular })
  turned(back, brushedRim, [
    [bore, -0.091],
    [bore + 0.034, -0.118],
    [ro - 0.143, -0.118],
    [ro - 0.107, -0.102],
    [ro - 0.01, -0.023],
    [ro, 0.012],
    [ro, 0.046],
    [ro - 0.094, 0.092],
    [ro - 0.094, 0.159],
    [ro - 0.169, 0.159],
    [ro - 0.169, 0.048],
    [bore + 0.057, 0.048],
    [bore + 0.057, -0.006],
    [bore, -0.006],
    [bore, -0.091],
  ])
  wire(back, silver, bore + 0.046, 0.008, -0.116, 0, 0, seg)
  wire(back, silver, ro - 0.145, 0.008, -0.116, 0, 0, seg)
  wire(back, gun, bore + 0.095, 0.004, -0.119, 0, 0, seg)
  ring(back, ebony, bore - 0.036, bore + 0.015, 0.044, -0.063)
  wire(back, gun, bore - 0.03, 0.009, -0.084, 0, 0, seg)
  ring(back, black, ro - 0.089, ro - 0.05, 0.028, 0.114)
  wire(back, ebony, ro - 0.055, 0.018, 0.131, 0, 0, seg)
  const threads = []
  for (let i = 0; i <= seg * 3; i++) {
    let a = (i * TAU) / seg
    threads.push(new V(...polar(ro - 0.093, a), 0.091 + (0.021 * i) / seg))
  }
  tube(back, satin, threads, 0.008, seg * 3)
  if (turtle) {
    disc(back, caseSteel, bore + 0.018, 0.128, -0.047)
  } else {
    const optic = part(
      'window',
      'Rear crystal',
      'Exterior',
      'The mineral window seats inside the steel lip. Its central area passes the pointer through to the rotor and bridges. Select the edge to inspect the glass.',
      'Sealed observation window',
      [0, 0, -0.61],
      [0, 0, -3.67],
      [bore - 0.115, 0, 0],
      0.065,
    )
    const lensMat = new T.MeshPhysicalMaterial({
      color: 0xd4e3ef,
      metalness: 0,
      roughness: 0.064,
      clearcoat: 0.4,
      ior: 1.52,
      transparent: true,
      depthWrite: false,
      opacity: 0.078,
    })
    const lens = disc(optic, lensMat, bore - 0.022, 0.073, 0, 0, 0, 0.014)
    lens.renderOrder = 6
    lens.userData.optic = true
    optic.userData.pass = bore - 0.174
    wire(
      optic,
      alloy(0xa3bfd0, 0.18, 0.5, { transparent: true, opacity: 0.44, depthWrite: false }),
      bore - 0.051,
      0.007,
      -0.036,
      0,
      0,
      seg,
    )
    const highlight = mesh(
      optic,
      new T.CircleGeometry(bore - 0.036, seg),
      sheen.material.clone(),
      0,
      0,
      -0.039,
    )
    highlight.material.uniforms.optics.value.set(1.52, 0.5, 0.042)
    highlight.rotation.y = PI
    highlight.renderOrder = 7
  }
  const holder = part(
    'holder',
    'Casing ring',
    'Structure',
    'A fitted spacer locates the caliber inside the case. The shoulder supports the dial and the relief at the crown admits the winding stem.',
    'Centers the movement',
    [0, 0, 0],
    [0, 0, -1.62],
    [1.51, 0.16, -0.36],
    0.22,
  )
  const edge = movementRadius + 0.012
  arc(holder, dark, edge, 1.777, crownAngle + 0.105, crownAngle + TAU - 0.105, 0.578, -0.06, 0.014)
  ring(holder, gun, edge, 1.765, 0.065, -0.392, 0, 0, 0.011)
  ring(holder, black, edge + 0.024, 1.73, 0.049, -0.437)
  ring(holder, satin, edge - 0.014, edge + 0.061, 0.027, -0.444)
  ring(holder, satin, edge, 1.725, 0.052, 0.253)
  for (let j = 0; j < 12; j++) {
    const a = crownAngle + ((j + 0.5) * PI) / 6
    spoke(holder, gun, a, edge + 0.032, 1.704, 0.069, 0.032, 0.282, 0.005)
    if (j % 3 === 1) {
      const foot = group(holder, ...polar((edge + 1.72) / 2, a), -0.465)
      foot.rotation.x = PI
      block(foot, steel, 0.198, 0.093, 0.022, 0, 0, 0.004)
      slot(foot, 0, 0, 0.016, 0.038, a)
    }
  }
  let underside = group(back)
  underside.rotation.y = PI
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8
    spoke(underside, gun, a, ro - 0.172, ro - 0.105, 0.144, 0.013, 0.115, 0.003)
    spoke(underside, dark, a, ro - 0.166, ro - 0.119, 0.118, 0.009, 0.123, 0.003)
  }

  yield
  printed(
    underside,
    3.85,
    3.85,
    0,
    0,
    0.12,
    (c, w) => {
      c.translate(w / 2, w / 2)
      c.scale(w / 3.85, w / 3.85)
      let text = [
        'SEIKO',
        spec.cal,
        '24 JEWELS',
        turtle ? 'DIVER’S 200 m' : spec.water.toUpperCase(),
        'STAINLESS STEEL',
        'WATER RESISTANT',
        'AUTOMATIC',
        spec.series.split(' ·')[0].toUpperCase().replace('SEIKO ', ''),
      ]
      for (let i = 0; i < 8; i++) {
        let s = text[i]
        for (let j = 0; j < s.length; j++) {
          c.save()
          c.rotate(((i + 0.5) * PI) / 4 + (j - (s.length - 1) / 2) * 0.038)
          c.font = 'bold .075px Arial'
          c.textBaseline = 'middle'
          c.textAlign = 'center'
          const y = -(rearBore + backOuter) * 0.5
          c.fillStyle = '#ffffff80'
          c.fillText(s[j], 0.003, y + 0.004)
          c.fillStyle = '#262727'
          c.fillText(s[j], 0, y)
          c.restore()
        }
      }
    },
    1536,
  )

  if (alpine) glass.scale.set(1.148, 1.148, 1)
  if (turtle) {
    const medallion = group(underside)
    disc(medallion, satin, 1.19, 0.045, 0.112)
    for (const r of [1.137, 1.171, 1.234]) wire(medallion, steel, r, 0.011, 0.142)
    // Relief of a breaking wave on the solid diver's cover.
    for (let i = 0; i < 8; i++) {
      const f = i / 7,
        pts = []
      for (let j = 0; j <= 60; j++) {
        const t = j / 60,
          a = -2.85 + t * 4.49
        pts.push(
          new V(
            -0.24 + (0.8 - f * 0.38) * cos(a) + t * 0.19,
            0.14 + (0.73 - 0.34 * f) * sin(a),
            0.141,
          ),
        )
      }
      tube(medallion, steel, pts, 0.019, 46)
    }
    for (let j = 0; j < 5; j++)
      tube(
        medallion,
        steel,
        [
          new V(-0.8, -0.57 + j * 0.07, 0.142),
          new V(-0.13, -0.91 + j * 0.088, 0.142),
          new V(0.6, -0.66 + j * 0.088, 0.142),
          new V(1, -0.22 + j * 0.082, 0.142),
        ],
        0.016,
        30,
      )
    for (let j = 0; j < 14; j++)
      disc(
        medallion,
        silver,
        0.02 + 0.021 * random(),
        0.018,
        0.148,
        0.17 + random() * 0.62,
        0.18 + random() * 0.45,
        0.006,
        14,
      )
  }
  yield
  return { holder, edge }
}
