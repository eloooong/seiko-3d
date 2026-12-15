import { TAU, cos, sin, PI } from '../core/math'
import * as T from 'three'
import { mobile } from '../core/renderer'

export function* buildBezel(kit) {
  const {
    pepsi,
    gmt,
    turtle,
    moon,
    leather,
    alloy,
    steel,
    silver,
    gun,
    lume,
    part,
    mesh,
    seg,
    turned,
    ring,
    disc,
    wire,
    arc,
    insert,
    printed,
  } = kit
  const bezel = part(
    'bezel',
    leather ? 'Polished bezel' : gmt ? '24-hour bezel' : 'Timing bezel',
    'Exterior',
    leather
      ? 'A fixed polished steel surround holds the crystal above the dial.'
      : gmt
        ? 'Turn the two-tone scale to offset the 24-hour reading of the red hand. The dark sector marks night hours.'
        : 'Turn the bezel counterclockwise to align the triangle with the minute hand. The bezel then measures elapsed minutes.',
    leather ? 'Holds the crystal' : gmt ? 'Second time zone' : 'Unidirectional, 60 minutes',
    [0, 0, 0.444],
    [0, 0, 3.1],
    [0, leather ? 1.98 : 1.838, 0.179],
    0.09,
  )
  function flutedBand(parent, material, radius, height, z, count, cut) {
    const steps = count * 8
    const section = [
      [radius - 0.095, -0.5, 0],
      [radius - cut, -0.5, 0],
      [radius, -0.26, 1],
      [radius, 0.28, 1],
      [radius - cut, 0.5, 0],
      [radius - 0.095, 0.5, 0],
    ]
    const positions = [],
      indices = [],
      uv = []
    for (let i = 0; i <= steps; i++) {
      const angle = (TAU * i) / steps
      const scallop = Math.pow((1 + cos(count * angle)) / 2, 0.76)
      section.forEach(([r, t, depth], j) => {
        const rr = r - cut * depth * scallop
        positions.push(rr * cos(angle), rr * sin(angle), t * height)
        uv.push(i / steps, t + 0.5)
        if (i === steps || j === section.length - 1) return
        const a = i * section.length + j,
          b = a + section.length
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      })
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return mesh(parent, geometry, material, 0, 0, z)
  }

  if (leather) {
    const lip = moon ? 1.854 : 1.793
    turned(bezel, silver, [
      [lip, -0.216],
      [2.02, -0.216],
      [2.122, -0.15],
      [2.124, -0.117],
      [2.022, 0.093],
      [lip + 0.042, 0.144],
      [lip, 0.136],
      [lip, -0.216],
    ])
    wire(bezel, steel, 2.09, 0.018, -0.049)
    wire(bezel, gun, lip + 0.012, 0.118 * 0.1, 0.143)
  } else {
    insert.color.set(pepsi ? 0x0b2346 : gmt ? 0x070f1a : 0x07090d)
    if (gmt) {
      insert.clearcoat = 1
      insert.roughness = 0.19
    }
    ring(bezel, steel, 1.581, 2.035, 0.315, -0.006, 0, 0, 0.026)
    flutedBand(bezel, steel, 2.097, 0.148, -0.096, 60, 0.037)
    flutedBand(bezel, silver, 2.101, 0.16, 0.061, 60, 0.039)
    ring(bezel, gun, 2.015, 2.06, 0.023, -0.019)
    ring(bezel, steel, 1.579, 2.022, 0.06, 0.138, 0, 0, 0.01)
    ring(bezel, insert, 1.589, 1.979, 0.054, 0.165, 0, 0, 0.009)
    wire(bezel, silver, 1.988, 0.009, 0.184, 0, 0, seg)

    if (pepsi || gmt) {
      const sector = alloy(pepsi ? 0x9c1120 : 0x133972, 0.3, 0.23)
      arc(
        bezel,
        sector,
        1.593,
        1.975,
        pepsi ? -PI / 6 : PI,
        pepsi ? PI / 2 : TAU,
        0.006,
        0.192,
        0.001,
      )
    }
    if (gmt) {
      printed(
        bezel,
        4,
        4,
        0,
        0,
        0.198,
        (ctx, w) => {
          ctx.translate(w / 2, w / 2)
          ctx.scale(w / 4, w / 4)
          ctx.fillStyle = '#f9fafb'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          for (let i = 0; i < 24; i++) {
            ctx.save()
            ctx.rotate((i * PI) / 12)
            ctx.translate(0, -1.79)
            if (i === 0) {
              ctx.beginPath()
              ctx.moveTo(-0.162, -0.134)
              ctx.lineTo(0.162, -0.134)
              ctx.lineTo(0, 0.136)
              ctx.fill()
            } else if (i % 2 === 0) {
              ctx.font = 'bold .29px Arial'
              ctx.fillText(i, 0, 0.015)
            } else {
              ctx.beginPath()
              ctx.arc(0, 0, 0.046, 0, TAU)
              ctx.fill()
            }
            ctx.restore()
          }
        },
        1536,
      )
    } else {
      printed(
        bezel,
        4,
        4,
        0,
        0,
        0.199,
        (ctx, w) => {
          ctx.translate(w / 2, w / 2)
          const scale = w / 4
          ctx.fillStyle = pepsi ? '#f4f2ef' : '#f5f5f3'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          for (let i = 0; i < 60; i++) {
            ctx.save()
            ctx.rotate((i * TAU) / 60)
            if (i === 0) {
              ctx.beginPath()
              ctx.moveTo(-0.281 * scale, -1.932 * scale)
              ctx.quadraticCurveTo(0, -1.967 * scale, 0.281 * scale, -1.932 * scale)
              ctx.lineTo(0, -1.612 * scale)
              ctx.fill()
            } else if (i % 10 === 0) {
              ctx.translate(0, -1.81 * scale)
              ctx.scale(1.01, 1)
              ctx.font = 'bold ' + 0.285 * scale + 'px Arial'
              ctx.fillText(i, 0, 0.008 * scale)
            } else if (i % 5 === 0) {
              ctx.fillRect(-0.036 * scale, -1.943 * scale, 0.072 * scale, 0.224 * scale)
            } else if (turtle || i < 20) {
              ctx.beginPath()
              ctx.arc(0, -1.671 * scale, 0.028 * scale, 0, TAU)
              ctx.fill()
            }
            ctx.restore()
          }
        },
        mobile ? 1536 : 2048,
      )
    }
    if (turtle) {
      disc(bezel, steel, 0.104, 0.023, 0.2, 0, 1.838)
      disc(bezel, lume, 0.074, 0.016, 0.215, 0, 1.838)
    }
  }
  yield
  return { bezel, flutedBand }
}
