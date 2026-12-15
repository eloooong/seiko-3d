import { paint, random } from '../materials/textures'
import * as T from 'three'
import { Vector3 as V } from 'three'
import { PI, smooth, lerp, cos, TAU, sin } from '../core/math'
import { software, mobile } from '../core/renderer'

export function* buildStrap(kit) {
  const {
    gmt,
    turtle,
    alpine,
    leather,
    ownMap,
    alloy,
    steel,
    satin,
    silver,
    gun,
    ebony,
    group,
    part,
    mesh,
    disc,
    poly,
    block,
    caseSteel,
    printed,
    brandMark,
    preview,
  } = kit
  const links = [],
    wings = []
  const bracelet = part(
    'strap',
    turtle ? 'Silicone strap' : leather ? 'Leather strap' : 'Steel bracelet',
    'Exterior',
    turtle
      ? 'Flexible accordion folds allow the silicone strap to expand over a diving suit.'
      : leather
        ? 'A stitched leather band curves around the wrist. Spring bars connect the band to the lugs.'
        : gmt
          ? 'Five rows of articulated steel links combine polished centers with brushed outer sections.'
          : 'Brushed steel links follow the wrist. Shaped end links sit between the 22 mm lugs.',
    turtle
      ? 'Flexible diving band'
      : leather
        ? 'Stitched leather'
        : gmt
          ? 'Five rows of links'
          : 'Three rows of links',
    [0, 0, 0],
    [0, 0, -2.14],
    [0.2, 2.68, -0.44],
  )
  const clasp = part(
    'clasp',
    turtle ? 'Pin buckle' : 'Folding clasp',
    'Exterior',
    turtle
      ? 'The hinged tongue passes through a sizing hole and bears against the steel buckle.'
      : 'A hinged steel closure folds around the wrist and locks the two ends of the band together.',
    'Secures the band',
    [0, 0, -6.554],
    [0, 0, -2.97],
    [0, 0.38, -0.14],
  )
  if (leather || turtle) {
    const relief = ownMap(
      paint(512, 1024, (ctx, w, h) => {
        ctx.fillStyle = '#838383'
        ctx.fillRect(0, 0, w, h)
        if (leather) {
          for (let y = -10; y < h; y += 88) {
            for (let x = -20; x < w; ) {
              const length = 62 + random() * 122
              ctx.fillStyle = '#b3b3b3'
              ctx.beginPath()
              ctx.roundRect(x, y, length - 6, 83, 13)
              ctx.fill()
              ctx.strokeStyle = '#565656'
              ctx.lineWidth = 3
              ctx.stroke()
              x += length
            }
          }
        }
        const image = ctx.getImageData(0, 0, w, h),
          pixels = image.data
        for (let i = 0; i < 65000; i++) {
          const bright = random() > 0.5
          const x = Math.floor(random() * (w - 1)),
            y = Math.floor(random() * (h - 1))
          for (let j = 0; j < 2; j++) {
            const a = j ? 0.093 : 0.194
            const k = ((y + j) * w + x) * 4
            for (let u = k; u < k + 8; u += 4)
              pixels[u] =
                pixels[u + 1] =
                pixels[u + 2] =
                  pixels[u] * (1 - a) + (bright ? 255 : 0) * a
          }
        }
        ctx.putImageData(image, 0, 0)
      }),
    )
    relief.colorSpace = T.NoColorSpace
    const band = alloy(
      turtle ? 0x191a1b : alpine ? 0x582713 : 0x10213b,
      turtle ? 0.71 : 0.48,
      0.008,
      { map: leather ? relief : null, bumpMap: relief, bumpScale: turtle ? 0.005 : 0.033 },
    )
    const thread = alloy(alpine ? 0xcc9970 : 0x617692, 0.72, 0.04)
    const darkRubber = alloy(0x111315, 0.62, 0.02)
    yield
    for (const sign of [-1, 1]) {
      const half = group(bracelet)
      wings.push({ half, sign })
      if (sign < 0) half.rotation.z = PI
      const a0 = turtle ? 0.639 : 0.706
      const widthAt = (t) => 1.043 - 0.199 * smooth(t * 2)
      function bandPoint(t, x, offset = 0) {
        const a = lerp(a0, PI, t)
        const rib = turtle && t < 0.235 ? 0.13 * (1 - cos((t / 0.235) * TAU * 4)) : 0
        const dome = 0.045 * (1 - x * x)
        return new V(
          x,
          (3.55 + offset + dome + rib) * sin(a),
          -2.93 + (3.575 + offset + dome + rib) * cos(a),
        )
      }
      const pos = [],
        uv = [],
        idx = []
      const cross = [
        [-1, 0],
        [-0.994, 0.071],
        [-0.96, 0.107],
        [-0.79, 0.111],
        [0, 0.115],
        [0.79, 0.111],
        [0.96, 0.107],
        [0.994, 0.071],
        [1, 0],
        [0.96, -0.105],
        [0, -0.117],
        [-0.96, -0.105],
        [-1, 0],
      ]
      const n = cross.length
      for (let i = 0; i <= 128; i++) {
        const t = i / 128
        for (let j = 0; j < n; j++) {
          const [x, z] = cross[j]
          pos.push(...bandPoint(t, x * widthAt(t), z).toArray())
          uv.push(0.5 + x * 0.5, t)
          if (i && j) {
            const a = i * n + j
            idx.push(a - n - 1, a, a - 1, a - n - 1, a - n, a)
          }
        }
      }
      const shell = new T.BufferGeometry()
      shell.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      shell.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      shell.setIndex(idx)
      shell.computeVertexNormals()
      mesh(half, shell, band)
      const root = bandPoint(0, 0, -0.05)
      wings.at(-1).pivot = root.clone()
      const bar = disc(half, steel, 0.069, 2.43, root.z, 0, root.y, 0.008, 24)
      bar.rotation.y = PI / 2
      const wrap = disc(half, band, 0.165, 2.08, root.z, 0, root.y, 0.022, 32)
      wrap.rotation.y = PI / 2
      if (leather) {
        for (const s of [-1, 1])
          for (let i = 0; i < 52; i++) {
            const t = i / 52
            const stitch = block(half, thread, 0.022, 0.113, 0.022, 0, 0, 0, 0.004)
            stitch.position.copy(bandPoint(t, s * (widthAt(t) - 0.093), 0.119))
            stitch.rotation.x = -lerp(a0, PI, t)
          }
      } else {
        for (let i = 0; i < 5; i++) {
          const ridge = block(half, darkRubber, 1.65, 0.085, 0.045, 0, 0, 0, 0.019)
          ridge.position.copy(bandPoint(0.266 + i * 0.018, 0, 0.107))
          ridge.rotation.x = -lerp(a0, PI, 0.266 + i * 0.018)
        }
      }
      if (sign === -1)
        for (let i = 0; i < 8; i++) {
          const t = 0.403 + i * 0.058
          const hole = disc(half, ebony, turtle ? 0.093 : 0.061, 0.012, 0, 0, 0, 0.003, 20)
          hole.position.copy(bandPoint(t, 0, 0.117))
          hole.rotation.x = -lerp(a0, PI, t)
          if (turtle) hole.scale.x = 2.7
        }
      yield
    }
  } else {
    function domedLink(parent, width, length, x, y, z, tilt) {
      // Cross sections roll down at the hinge and on both sides of each link.
      const shape = new T.Shape()
      const half = length / 2
      shape.moveTo(-half + 0.072, -0.15)
      shape.lineTo(half - 0.072, -0.15)
      shape.quadraticCurveTo(half, -0.15, half, -0.073)
      shape.lineTo(half, 0.027)
      shape.quadraticCurveTo(half, 0.101, half - 0.088, 0.123)
      shape.quadraticCurveTo(0, 0.181, -half + 0.088, 0.123)
      shape.quadraticCurveTo(-half, 0.101, -half, 0.027)
      shape.lineTo(-half, -0.073)
      shape.quadraticCurveTo(-half, -0.15, -half + 0.072, -0.15)
      const geometry = new T.ExtrudeGeometry(shape, {
        depth: width - 0.038,
        bevelSize: 0.017,
        bevelThickness: 0.019,
        bevelSegments: 2,
        curveSegments: preview ? 2 : software ? 3 : mobile ? 4 : 6,
      })
      geometry.translate(0, 0, -(width - 0.038) / 2)
      const positions = geometry.attributes.position
      const normals = geometry.attributes.normal
      const texcoords = geometry.attributes.uv
      for (let j = 0; j < positions.count; j++) {
        const px = positions.getZ(j),
          py = positions.getX(j),
          pz = positions.getY(j)
        const nx = normals.getZ(j),
          ny = normals.getX(j),
          nz = normals.getY(j)
        positions.setXYZ(j, px, py, pz)
        normals.setXYZ(j, nx, ny, nz)
        texcoords.setXY(j, py * 0.74 + x, px * 0.65 + y)
      }
      const piece = mesh(parent, geometry, caseSteel, x, y, z)
      piece.rotation.y = tilt
      return piece
    }
    for (let sign of [1, -1]) {
      const half = group(bracelet)
      wings.push({ half, sign })
      if (sign < 0) half.rotation.z = PI
      const end = poly(
        half,
        satin,
        [
          [-1.071, 1.744],
          [-0.54, 1.96],
          [0, 2.016],
          [0.54, 1.96],
          [1.071, 1.744],
          [1.071, 2.335],
          [-1.071, 2.335],
        ],
        0.34,
        0,
        0.02,
      )
      const v = end.geometry.attributes.position
      for (let j = 0; j < v.count; j++) v.setZ(j, v.getZ(j) - 0.47 * (v.getY(j) - 1.76))
      end.geometry.computeVertexNormals()
      const pin = disc(half, gun, 0.059, 2.456, -0.232, 0, 2.086, 0.008, 24)
      pin.rotation.y = PI / 2
      wings.at(-1).pivot = new V(0, 2.335, -0.247)
      const count = gmt ? 17 : 14
      function route(t) {
        const angle = 0.736 + t * (PI - 0.736)
        return [3.54 * sin(angle), -2.93 + 3.575 * cos(angle)]
      }
      for (let i = 0; i < count; i++) {
        const [y, z] = route((i + 0.5) / count),
          [y0, z0] = route(i / count),
          [y1, z1] = route((i + 1) / count)
        const link = group(half, 0, y, z),
          pitch = Math.hypot(y1 - y0, z1 - z0),
          width = 1 - 0.126 * Math.min(i / 4, 1)
        link.rotation.x = Math.atan2(z1 - z0, y1 - y0)
        links.push({ link, y, z, i, sign })
        if (i % 3 === 0) yield
        block(link, gun, 1.91 * width, pitch * 0.98, 0.155, 0, 0, -0.04, 0.026)
        for (let side of [-1, 1]) {
          domedLink(
            link,
            (gmt ? 0.568 : 0.524) * width,
            pitch * 0.986,
            (gmt ? 0.797 : 0.818) * side * width,
            0,
            0.009,
            side * 0.094,
          )
          const pin = disc(link, gun, 0.038, 0.014, -0.028, side * 1.082 * width, 0, 0.005, 16)
          pin.rotation.y = PI / 2
        }
        if (gmt) {
          for (let j = -1; j <= 1; j++) {
            const piece = domedLink(
              link,
              0.327 * width,
              pitch * 0.979,
              0.339 * width * j,
              -pitch * (j === 0 ? 0.08 : 0.48),
              0.043,
              j * 0.035,
            )
            if (j) piece.material = silver
          }
        } else domedLink(link, 1.079 * width, pitch * 0.984, 0, -pitch * 0.46, 0.04, 0)
      }
    }
  }
  if (turtle) {
    for (const side of [-1, 1]) {
      block(clasp, steel, 0.123, 1.11, 0.14, side * 0.927, 0, -0.14, 0.041)
      block(clasp, satin, 1.94, 0.13, 0.14, 0, side * 0.511, -0.14, 0.042)
    }
    block(clasp, steel, 0.128, 1.132, 0.123, 0, 0.036, -0.213, 0.034)
  } else {
    const lock = group(clasp)
    lock.rotation.x = PI
    block(lock, satin, 1.984, 2.9, 0.18, 0, 0, 0.017, 0.061)
    block(lock, caseSteel, 1.794, 2.612, 0.127, 0, 0, 0.128, 0.047)
    block(lock, steel, 1.58, 0.662, 0.129, 0, -1.112, 0.184, 0.036)
    for (const side of [-1, 1]) {
      block(lock, steel, 0.131, 0.52, 0.171, side * 0.99, -0.651, 0.09, 0.021)
      block(lock, gun, 0.018, 1.88, 0.013, side * 0.668, 0.077, 0.19, 0.002)
    }
    printed(
      lock,
      1.078,
      0.207,
      0,
      0.26,
      0.198,
      (ctx, w, h) => brandMark(ctx, 'signature', 0, 0, w, h, '#414549'),
      512,
    )

    if (leather) clasp.scale.set(0.89, 0.77, 1)
  }
  yield
  return { links, wings, bracelet }
}
