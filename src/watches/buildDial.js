import { TAU, cos, sin, pad, PI } from '../core/math'
import * as T from 'three'
import { random } from '../materials/textures'

export function* buildDial(kit) {
  const {
    spec,
    pepsi,
    gmt,
    turtle,
    alpine,
    moon,
    leather,
    hasDay,
    ownMap,
    specColor,
    alloy,
    steel,
    silver,
    gun,
    black,
    gold,
    bright,
    lume,
    group,
    part,
    mesh,
    turned,
    ring,
    disc,
    wire,
    shapeObj,
    poly,
    block,
    spoke,
    caseSteel,
    glass,
    printed,
    brandMark,
    preview,
  } = kit
  function calendarWheel(
    id,
    description,
    inner,
    outer,
    level,
    travel,
    labels,
    centerRadius,
    fontSize,
    stretch,
  ) {
    const wheel = part(
      id,
      id === 'day' ? 'Day disk' : 'Date ring',
      'Calendar',
      description,
      id === 'day' ? 'Shows the weekday' : 'Shows the date',
      [0, 0, level],
      [0, 0, travel],
      [centerRadius, 0, 0.014],
      0.02,
    )
    ring(
      wheel,
      alloy(0xe9e9e6, 0.62, 0.04, { emissive: 0xbebfbc, emissiveIntensity: 0.44 }),
      inner,
      outer,
      0.012,
      0,
      0,
      0,
      0.003,
      128,
    )
    printed(
      wheel,
      outer * 2,
      outer * 2,
      0,
      0,
      0.007,
      (ctx, w) => {
        const scale = w / (2 * outer)
        ctx.translate(w / 2, w / 2)
        ctx.font = '500 ' + fontSize * scale + 'px Arial'
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'center'
        labels.forEach((text, i) => {
          ctx.save()
          ctx.rotate((TAU * i) / labels.length)
          ctx.translate(centerRadius * scale, 0)
          ctx.scale(stretch * (hasDay ? 1 : 1.085), hasDay ? 1 : 1.139)
          ctx.fillStyle = text === 'SUN' ? '#c02824' : text === 'SAT' ? '#163887' : '#0b0d12'
          ctx.fillText(text, 0, 0.007 * scale)
          ctx.restore()
        })
      },
      id === 'day' ? 1024 : 1536,
    )
    return wheel
  }
  const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
  const weekDisk = hasDay
    ? calendarWheel(
        'day',
        'A seven-day display moves under the left side of the aperture. Use the first crown position for quick correction.',
        0.28,
        0.911,
        0.291,
        1.79,
        weekdays,
        0.72,
        0.179,
        0.831,
      )
    : null
  const dateRing = moon
    ? null
    : calendarWheel(
        'date',
        'A ring carries 31 dates. The calendar advances at midnight and needs correction after shorter months.',
        0.911,
        1.345,
        0.291,
        2.015,
        Array.from({ length: 31 }, (_, i) => String(i + 1)),
        1.079,
        0.195,
        1.29,
      )
  if (dateRing && !preview) {
    for (let i = 0; i < 31; i++)
      spoke(dateRing, steel, (TAU * (i + 0.5)) / 31, 0.876, 0.928, 0.058, 0.015, -0.012, 0.002)
    if (weekDisk)
      for (let i = 0; i < 14; i++)
        spoke(weekDisk, steel, (TAU * i) / 14, 0.246, 0.308, 0.063, 0.019, -0.016, 0.002)
  }
  const calendar = { day: 0, date: 5, dayStep: 0, dateStep: 5 }
  if (dateRing) dateRing.rotation.z = (calendar.date * TAU) / 31
  yield
  const dial = part(
    'dial',
    spec.dial + ' dial',
    'Display',
    spec.text,
    moon ? 'Open balance aperture' : hasDay ? 'Day and date display' : 'Date aperture',
    [0, 0, 0.331],
    [0, 0, 2.23],
    [0.788, 0.571, 0.012],
    0.014,
  )
  const dialShape = new T.Shape()
  dialShape.absarc(0, 0, 1.585, 0, TAU)
  const aperture = new T.Path()
  const opening = hasDay ? 0.5 : 0.912
  if (moon) aperture.absarc(-0.836, 0, 0.371, 0, TAU, true)
  else {
    aperture.moveTo(opening, -0.11)
    aperture.lineTo(opening, 0.11)
    aperture.lineTo(1.251, 0.11)
    aperture.lineTo(1.251, -0.11)
    aperture.closePath()
  }
  dialShape.holes.push(aperture)
  const centerHole = new T.Path()
  centerHole.absarc(0, 0, 0.071, 0, TAU, true)
  dialShape.holes.push(centerHole)
  const matte = new T.MeshPhysicalMaterial({
    color: 0x0b0d10,
    metalness: 0.1,
    roughness: 0.49,
    specularIntensity: 0.11,
  })
  if (leather || gmt || pepsi) {
    // UVs on the extruded dial are in scene units. Align the radial brushing with the center arbor.
    const field = document.createElement('canvas')
    field.width = field.height = preview ? 384 : 1280
    {
      const c = field.getContext('2d'),
        w = field.width
      const base = moon ? '#214880' : alpine ? '#126338' : gmt ? '#073c89' : '#112d57'
      c.fillStyle = base
      c.fillRect(0, 0, w, w)
      c.translate(w / 2, w / 2)
      for (let i = 0; i < 4600; i++) {
        if (i % 1150 === 0) yield
        const a = (i * TAU) / 4600
        const wave = Math.pow(Math.abs(cos(a * 2 + 0.55)), 4)
        const flute = moon ? Math.pow(Math.abs(cos(a * 64)), 6) : 0
        const v =
          (moon ? 0.212 : alpine ? 0.18 : gmt ? 0.148 : 0.11) * wave +
          0.117 * flute +
          0.069 * random() -
          0.081
        c.strokeStyle = v > 0 ? 'rgba(180,222,247,' + v + ')' : 'rgba(0,0,0,' + -v * 2 + ')'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(w * cos(a), w * sin(a))
        c.lineWidth = 1
        c.stroke()
      }
      const gradient = c.createRadialGradient(0, 0, w * 0.17, 0, 0, w * 0.5)
      gradient.addColorStop(0, '#00000000')
      gradient.addColorStop(1, moon ? '#010717e3' : '#00000061')
      c.fillStyle = gradient
      c.fillRect(-w / 2, -w / 2, w, w)
    }
    const radial = ownMap(field)
    radial.offset.set(0.5, 0.5)
    radial.repeat.setScalar(1 / 3.17)
    matte.color.set(0xffffff)
    matte.map = radial
    matte.metalness = 0.49
    matte.roughness = 0.36
    matte.specularIntensity = 0.17
    matte.bumpMap = radial
    matte.bumpScale = moon ? 0.009 : 0.002
  }
  shapeObj(dial, matte, dialShape, 0.032, 0, 0.004, 80)
  if (moon) {
    ring(dial, steel, 0.367, 0.414, 0.052, 0.022, -0.836, 0, 0.009)
    wire(dial, silver, 0.396, 0.008, 0.053, -0.836)
    ring(dial, gun, 0.36, 0.379, 0.096, -0.035, -0.836, 0, 0.007)
  } else {
    const w = 1.251 - opening,
      x = opening + w / 2
    for (const side of [-1, 1]) {
      block(dial, alpine ? gold : gun, w + 0.014, 0.016, 0.013, x, side * 0.112, 0.019, 0.002)
      block(
        dial,
        alpine ? gold : gun,
        0.014,
        0.232,
        0.013,
        x + side * (w / 2 + 0.005),
        0,
        0.019,
        0.002,
      )
    }
    if (gmt || alpine) {
      const lens = mesh(
        glass,
        new T.SphereGeometry(1, 48, 24),
        new T.MeshPhysicalMaterial({
          color: 0xc9d9ff,
          metalness: 0.24,
          roughness: 0.1,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          clearcoat: 1,
        }),
        1.084,
        0,
        0.056,
      )
      lens.scale.set(0.292, 0.207, 0.127)
      lens.renderOrder = 8
      const rim = wire(glass, silver, 0.195, 0.006, 0.062, 1.084, 0, 64)
      rim.scale.x = 1.45
    }
  }
  yield
  const chapterRing = part(
    'chapter',
    'Minute track',
    'Display',
    'A minute scale circles the dial. Longer marks indicate five-minute intervals.',
    'Sixty minute divisions',
    [0, 0, 0.356],
    [0, 0, 2.69],
    [-1.39, 0.386, 0.04],
    0.06,
  )
  const minuteInk = alloy(0xaab2bb, 0.52, 0.45, { emissive: 0x45494d, emissiveIntensity: 0.54 })
  if (!leather) {
    turned(chapterRing, gmt || pepsi ? alloy(0x14294b, 0.48, 0.21) : black, [
      [1.393, -0.007],
      [1.571, -0.007],
      [1.571, 0.169],
      [1.529, 0.169],
      [1.501, 0.146],
      [1.393, 0.003],
    ])
  } else ring(chapterRing, silver, 1.528, 1.574, 0.122, 0.062)
  for (let i = 0; i < 60; i++) {
    const marker = group(chapterRing)
    marker.rotation.z = (-TAU * i) / 60
    const major = i % 5 === 0
    const stroke = block(
      marker,
      alpine ? bright : minuteInk,
      leather ? 0.009 : major ? 0.043 : 0.015,
      leather ? (major ? 0.084 : 0.048) : gmt ? 0.068 : major ? 0.14 : 0.122,
      0.005,
      0,
      leather ? 1.473 : gmt ? 1.413 : 1.449,
      leather ? 0.016 : gmt ? 0.038 : 0.081,
      0,
    )
    if (!leather) stroke.rotation.x = 0.926
  }
  function lettering(parent, text, y, width, height, color = specColor, serif = false) {
    printed(
      parent,
      width,
      height,
      0,
      y,
      0.028,
      (ctx, w, h) => {
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'center'
        ctx.fillStyle = color
        ctx.font =
          (serif ? 'italic ' : '500 ') + Math.floor(h * 0.88) + (serif ? 'px Georgia' : 'px Arial')
        ctx.fillText(text, w / 2, h * 0.545, w * 0.995)
      },
      512,
    )
  }
  function scaleText(parent, diameter, z, count, fn) {
    printed(
      parent,
      diameter,
      diameter,
      0,
      0,
      z,
      (ctx, w) => {
        ctx.translate(w / 2, w / 2)
        ctx.scale(w / diameter, w / diameter)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (let i = 0; i < count; i++) {
          ctx.save()
          ctx.rotate((i * TAU) / count)
          ctx.fillStyle = specColor
          fn(ctx, i)
          ctx.restore()
        }
      },
      1536,
    )
  }
  if (gmt)
    scaleText(chapterRing, 3.14, 0.15, 24, (c, i) => {
      c.font = 'bold .09px Arial'
      c.fillText(i % 2 ? '•' : pad(i || 24), 0, -1.479)
    })
  yield
  if (alpine) {
    const compass = part(
      'compass',
      'Inner compass',
      'Display',
      'The lower crown turns this compass scale independently. Align the cardinal directions for an approximate sun bearing.',
      'Rotating compass scale',
      [0, 0, 0.43],
      [0, 0, 2.99],
      [0, 1.69, 0.123],
      0.035,
    )
    ring(compass, alloy(0x102c1b, 0.44, 0.41), 1.534, 1.807, 0.148, 0.033)
    wire(compass, gold, 1.542, 0.008, 0.11)
    scaleText(compass, 3.6, 0.111, 120, (c, i) => {
      c.fillStyle = i === 0 ? '#ff6836' : '#eee6c6'
      if (i % 15 === 0) {
        c.font = i % 30 ? 'bold .105px Arial' : 'bold .173px Georgia'
        c.fillText(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][i / 15], 0, -1.663)
      } else if (i % 5 === 0) {
        c.font = '.087px Arial'
        c.fillText(String(i * 3), 0, -1.659)
      } else c.fillRect(-0.005, -1.76, 0.01, 0.059)
    })
    scaleText(dial, 3, 0.024, 12, (c, i) => {
      if (i % 2 === 0) {
        c.save()
        c.translate(0, -1.107)
        c.rotate((-i * PI) / 6)
        c.font = 'bold .313px Georgia'
        c.fillStyle = '#452b0e'
        c.fillText(i || 12, 0.012, 0.015)
        c.fillStyle = '#ffdd87'
        c.fillText(i || 12, 0, 0)
        c.restore()
      }
      c.font = '.081px Arial'
      c.fillText(pad(i * 5 || 60), 0, -1.408)
    })
  }
  const printColor = specColor
  const brandWidth = moon ? 0.714 : alpine ? 0.613 : 0.749
  printed(
    dial,
    brandWidth,
    brandWidth * 0.188,
    0,
    leather ? 0.714 : 0.563,
    0.029,
    (ctx, w, h) => brandMark(ctx, 'signature', 0, 0, w, h, printColor),
    768,
  )
  if (!turtle && !leather) {
    printed(
      dial,
      0.374,
      0.175,
      0,
      0.359,
      0.026,
      (ctx, w, h) => brandMark(ctx, 'five', 0, 0, w, h, printColor),
      512,
    )
    yield
    // A continuous script engraving below the pinion.
    printed(
      dial,
      0.797,
      0.141,
      0,
      -0.542,
      0.025,
      (ctx, w, h) => {
        ctx.scale(w / 248, h / 45)
        ctx.strokeStyle = printColor
        ctx.lineWidth = 3.8
        ctx.lineJoin = ctx.lineCap = 'round'
        const script = new Path2D(
          'M4 29 C4 21 12 20 31 20 L49 20 M4 29 C15 41 26 4 44 5 L28 36 H41 M50 16 L41 31 Q39 41 56 29 L65 16 Q48 41 66 35 L77 28 M89 7 L73 31 Q70 40 83 33 L94 24 M72 15 H98 M106 18 C99 10 86 27 90 33 C96 43 115 20 106 18 C112 25 117 21 123 16 L111 35 Q131 11 135 17 Q137 19 126 35 Q143 14 149 17 Q153 18 143 30 Q140 40 155 30 M178 18 C165 9 148 34 158 36 Q167 39 180 16 Q159 47 187 29 M202 6 L185 32 Q184 40 196 32 L207 23 M185 15 H211 M217 16 L205 33 Q205 40 221 29 M221 8 L222 7 M242 21 C241 8 220 22 221 31 Q223 43 245 29',
        )
        ctx.stroke(script)
      },
      1024,
    )

    if (gmt) lettering(dial, 'GMT', -0.749, 0.383, 0.146, '#ff4835')
  } else if (moon) {
    lettering(dial, 'P R E S A G E', -0.597, 0.687, 0.12)
    lettering(dial, 'A U T O M A T I C', -0.724, 0.634, 0.086)
  } else {
    printed(
      dial,
      0.244,
      0.192,
      0,
      -0.433,
      0.027,
      (ctx, w, h) => {
        ctx.scale(w / 100, h / 80)
        ctx.strokeStyle = specColor
        ctx.lineWidth = 9
        ctx.stroke(
          new Path2D(
            'M7 73L7 7H23L50 34L77 7H93L59 41L93 74H77L50 48L23 74H7L41 41L7 7M7 41H27M57 8H93M7 73H40',
          ),
        )
      },
      384,
    )
    lettering(dial, 'AUTOMATIC', -0.627, 0.82, 0.136)
    lettering(dial, alpine ? '20 BAR' : 'DIVER’S 200m', -0.773, 0.839, 0.128)
  }
  yield
  const indices = part(
    'indices',
    moon ? 'Faceted indices' : 'LumiBrite markers',
    'Display',
    moon
      ? 'Tapered steel markers reflect the light on two polished facets.'
      : alpine
        ? 'Applied gold markers alternate with Arabic numerals. Small luminous dots mark the hours.'
        : 'Polished surrounds hold the luminous inserts. The larger markers orient the watch in the dark.',
    moon ? 'Polished steel batons' : 'Light-storing hour markers',
    [0, 0, 0.377],
    [0, 0, 2.5],
    [0, 1.167, 0.022],
    0.18,
  )
  const markerRim = alloy(0xb1bbc6, 0.28, 0.95)
  const markerEdge = alloy(0x464c53, 0.21)
  function capsule(g, material, width, length, y, z, depth) {
    const r = width / 2,
      offset = (length - width) / 2
    const s = new T.Shape()
    s.absarc(0, y + offset, r, 0, PI, false)
    s.absarc(0, y - offset, r, PI, TAU, false)
    s.closePath()
    return shapeObj(g, material, s, depth, z, 0.004, 14)
  }

  for (let i = 0; i < 12; i++) {
    if (i === 3 && !moon) continue
    const index = group(indices)
    index.rotation.z = (-i * TAU) / 12
    if (moon) {
      const start = i === 9 ? 1.28 : i % 3 ? 0.979 : 0.87
      const w = i % 3 ? 0.053 : 0.074
      poly(
        index,
        silver,
        [
          [-w, 1.431],
          [0, start],
          [0, 1.458],
        ],
        0.031,
        0,
        0.003,
      )
      poly(
        index,
        caseSteel,
        [
          [w, 1.431],
          [0, 1.458],
          [0, start],
        ],
        0.031,
        0,
        0.003,
      )
      block(index, silver, 0.009, 1.434 - start, 0.022, 0, (1.434 + start) / 2, 0.019, 0.002)
    } else if (alpine) {
      if (i % 2) {
        poly(
          index,
          gold,
          [
            [-0.084, 1.248],
            [0, 0.951],
            [0.084, 1.248],
          ],
          0.038,
          0,
          0.008,
        )
        poly(
          index,
          bright,
          [
            [0, 1.25],
            [0, 1.012],
            [0.073, 1.242],
          ],
          0.012,
          0.023,
          0.003,
        )
      }
      disc(index, lume, 0.039, 0.016, 0.006, 0, 1.322, 0.002, 24)
    } else if (turtle && i === 0) {
      for (const side of [-1, 1])
        poly(
          index,
          lume,
          [
            [0.022 * side, 1.307],
            [0.229 * side, 1.307],
            [0.215 * side, 1.123],
            [0.022 * side, 0.939],
          ],
          0.031,
          0,
          0.012,
        )
      block(index, lume, 0.061, 0.198, 0.024, 0, 0.856, 0, 0.01)
    } else if (turtle && (i === 6 || i === 9)) {
      block(index, lume, 0.274, 0.382, 0.039, 0, 1.124, 0, 0.036)
      block(index, minuteInk, 0.035, 0.17, 0.019, 0, 0.87, 0)
    } else if (turtle) {
      disc(index, lume, 0.129, 0.04, 0, 0, 1.151, 0.012, 48)
    } else if (i === 0) {
      block(index, markerRim, 0.035, 0.209, 0.038, 0, 0.84, 0, 0.005)
      poly(
        index,
        markerRim,
        [
          [-0.236, 1.251],
          [-0.212, 1.3],
          [0.212, 1.3],
          [0.236, 1.251],
          [0, 0.841],
        ],
        0.049,
        0,
        0.01,
      )
      poly(
        index,
        lume,
        [
          [-0.197, 1.242],
          [-0.179, 1.269],
          [0.179, 1.269],
          [0.197, 1.242],
          [0, 0.895],
        ],
        0.016,
        0.029,
        0.004,
      )
    } else if (i === 6 || i === 9) {
      block(index, markerRim, 0.034, 0.219, 0.038, 0, 0.85, 0, 0.004)
      capsule(index, markerRim, 0.24, 0.454, 1.106, 0, 0.055)
      capsule(index, lume, 0.18, 0.389, 1.106, 0.029, 0.014)
    } else {
      disc(index, markerEdge, 0.139, 0.042, 0, 0, 1.151, 0.004, 48)
      ring(index, markerRim, 0.101, 0.136, 0.047, 0.009, 0, 1.151, 0.007, 48)
      disc(index, lume, 0.106, 0.019, 0.027, 0, 1.151, 0.005, 48)
    }
  }
  yield
  return { weekDisk, dateRing, calendar, chapterRing, indices, markerRim }
}
