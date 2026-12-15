import { TAU } from '../core/math'

export function* buildHands(kit) {
  const {
    spec,
    gmt,
    alpine,
    moon,
    leather,
    faceScale,
    alloy,
    steel,
    silver,
    gun,
    black,
    gold,
    bright,
    bronze,
    lume,
    byId,
    part,
    ring,
    disc,
    wire,
    poly,
    block,
    spoke,
    caseSteel,
    chapterRing,
    markerRim,
  } = kit
  const hours = part(
    'hours',
    'Hour hand',
    'Display',
    'The motion works reduce the rotation of the minute hand by twelve.',
    'One turn in twelve hours',
    [0, 0, 0.439],
    [0, 0, 2.879],
    [0, 0.553, 0.014],
  )
  const minutes = part(
    'minutes',
    'Minute hand',
    'Display',
    'The long tip points to the minute scale. The cannon pinion carries the hand once around the dial each hour.',
    'One turn per hour',
    [0, 0, 0.478],
    [0, 0, 3.392],
    [0, 1.072, 0.016],
  )
  const seconds = part(
    'seconds',
    'Seconds hand',
    'Display',
    'The ' +
      spec.cal +
      ' advances the seconds hand in six steps per second. Each release at the escapement advances the train.',
    'Six beats per second',
    [0, 0, 0.516],
    [0, 0, 3.732],
    [0, 1.16, 0.006],
  )
  const handSteel = alloy(0x91989e, 0.32, 0.95, { emissive: 0x12181c, emissiveIntensity: 0.65 })
  function handset(g, outline, inset) {
    poly(g, gun, outline, 0.006, -0.012, 0.008)
    poly(g, handSteel, outline, 0.015, 0, 0.005)
    poly(g, lume, inset, 0.007, 0.011, 0.002)
    disc(g, handSteel, 0.129, 0.024, 0, 0, 0, 0.003, 48)
  }
  if (moon) {
    for (const [hand, len, w] of [
      [hours, 0.978, 0.093],
      [minutes, 1.408, 0.062],
    ]) {
      for (const sign of [-1, 1]) {
        poly(
          hand,
          sign === 1 ? silver : caseSteel,
          [
            [0, -0.177],
            [w * sign, 0.152],
            [0, len],
          ],
          0.016,
          0,
          0.003,
        )
      }
      block(hand, silver, 0.007, len + 0.093, 0.009, 0, len / 2 - 0.047, 0.012, 0.002)
    }
  } else if (alpine) {
    const shape = [
      [-0.052, -0.154],
      [0.052, -0.154],
      [0.072, 0.347],
      [0.129, 0.517],
      [0.102, 0.681],
      [0.034, 0.802],
      [0, 0.975],
      [-0.034, 0.802],
      [-0.102, 0.681],
      [-0.129, 0.517],
      [-0.072, 0.347],
    ]
    poly(hours, gold, shape, 0.017, 0, 0.005)
    poly(
      hours,
      lume,
      [
        [-0.041, 0.244],
        [0.041, 0.244],
        [0.045, 0.35],
        [0.102, 0.526],
        [0.076, 0.651],
        [0, 0.787],
        [-0.076, 0.651],
        [-0.102, 0.526],
        [-0.045, 0.35],
      ],
      0.008,
      0.014,
      0.002,
    )
    for (const y of [0.37, 0.544, 0.657])
      block(hours, bronze, y === 0.544 ? 0.21 : 0.149, 0.015, 0.008, 0, y, 0.025, 0.002)
    block(hours, bronze, 0.015, 0.389, 0.008, 0, 0.559, 0.024, 0.002)
    poly(
      minutes,
      bright,
      [
        [-0.044, -0.166],
        [0.044, -0.166],
        [0.061, 0.533],
        [0.033, 1.25],
        [0, 1.456],
        [-0.033, 1.25],
        [-0.061, 0.533],
      ],
      0.016,
      0,
      0.005,
    )
    poly(
      minutes,
      lume,
      [
        [-0.034, 0.265],
        [0.034, 0.265],
        [0.023, 1.161],
        [0, 1.281],
        [-0.023, 1.161],
      ],
      0.008,
      0.014,
      0.002,
    )
  } else {
    handset(
      hours,
      [
        [-0.117, -0.163],
        [0.117, -0.163],
        [0.108, 0.18],
        [0.094, 0.724],
        [0.016, 0.826],
        [0.016, 0.91],
        [-0.016, 0.91],
        [-0.016, 0.826],
        [-0.094, 0.724],
        [-0.108, 0.18],
      ],
      [
        [-0.069, 0.202],
        [0.069, 0.202],
        [0.059, 0.713],
        [0, 0.792],
        [-0.059, 0.713],
      ],
    )
    handset(
      minutes,
      [
        [-0.086, -0.177],
        [0.086, -0.177],
        [0.114, 0.308],
        [0.069, 0.425],
        [0.069, 0.914],
        [0.179, 0.914],
        [0.014, 1.243],
        [0.014, 1.35],
        [-0.014, 1.35],
        [-0.014, 1.243],
        [-0.179, 0.914],
        [-0.069, 0.914],
        [-0.069, 0.425],
        [-0.114, 0.308],
      ],
      [
        [-0.076, 0.125],
        [0.076, 0.125],
        [0.075, 0.303],
        [0.042, 0.399],
        [0.042, 0.945],
        [0.126, 0.945],
        [0, 1.188],
        [-0.126, 0.945],
        [-0.042, 0.945],
        [-0.042, 0.399],
        [-0.075, 0.303],
      ],
    )
  }
  if (gmt) {
    const zone = part(
      'gmt',
      'GMT hand',
      'Display',
      'The red hand circles the dial once a day. Set its hour offset from the local hands and read it against the fixed inner scale. The rotating bezel adds another reference.',
      'One turn in 24 hours',
      [0, 0, 0.419],
      [0, 0, 2.766],
      [0, 1.125, 0.012],
    )
    const red = alloy(0xef191d, 0.36, 0.08, { emissive: 0xc10708, emissiveIntensity: 0.37 })
    poly(
      zone,
      red,
      [
        [-0.021, -0.161],
        [0.021, -0.161],
        [0.029, 1.045],
        [0.165, 1.045],
        [0, 1.375],
        [-0.165, 1.045],
        [-0.029, 1.045],
      ],
      0.01,
      0,
      0.002,
    )
    poly(
      zone,
      lume,
      [
        [-0.1, 1.09],
        [0.1, 1.09],
        [0, 1.287],
      ],
      0.006,
      0.009,
      0.002,
    )
    const transfer = part(
      'transfer',
      '24-hour wheel',
      'Going train',
      'The reduction gearing drives the red GMT hand at half the speed of the local hour hand.',
      'Two-to-one reduction',
      [0, 0, 0.27],
      [0, 0, 1.728],
      [0, 0.34, 0.006],
    )
    ring(transfer, bright, 0.105, 0.369, 0.019, 0)
    for (let i = 0; i < 48; i++)
      spoke(transfer, bright, (TAU * i) / 48, 0.364, 0.399, 0.025, 0.02, 0, 0.003)
  }
  if (leather) {
    poly(
      seconds,
      alpine ? bright : steel,
      [
        [-0.015, -0.519],
        [-0.006, 1.447],
        [0.006, 1.447],
        [0.015, -0.519],
      ],
      0.006,
      0,
      0.001,
    )
    wire(seconds, alpine ? gold : silver, 0.056, 0.012, 0, 0, -0.466, 32)
  } else {
    const needle = alloy(0xffffff, 0.31, 0.47, { emissive: 0xc7c7c7, emissiveIntensity: 0.36 })
    poly(
      seconds,
      needle,
      [
        [-0.014, -0.632],
        [-0.009, 1.31],
        [0.009, 1.31],
        [0.014, -0.632],
      ],
      0.007,
      0,
      0.001,
    )
    disc(seconds, markerRim, 0.079, 0.014, 0, 0, -0.604, 0.004, 40)
    disc(seconds, lume, 0.066, 0.01, 0.008, 0, -0.604, 0.003, 40)
  }
  disc(seconds, alpine ? gold : gun, 0.081, 0.015, 0.011)
  disc(seconds, black, 0.055, 0.009, 0.021)
  disc(seconds, steel, 0.019, 0.014, 0.024, 0, 0, 0.003, 20)
  if (leather) {
    for (const id of [
      'dial',
      'chapter',
      'indices',
      'hours',
      'minutes',
      'seconds',
      'day',
      'date',
      ...(moon ? ['glass'] : []),
    ]) {
      const g = byId[id]?.g
      if (g) g.scale.set(faceScale, faceScale, 1)
    }
    if (alpine) chapterRing.scale.set(1, 1, 1)
  }
  yield
  return { hours, minutes, seconds }
}
