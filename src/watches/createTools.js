import * as T from 'three'
import { Vector3 as V } from 'three'
import { software, mobile } from '../core/renderer'
import { PI, cos, sin, TAU, polar, lerp } from '../core/math'
import { paint, random } from '../materials/textures'

export function createTools(kit) {
  const { ownMap, steel, silver, black, ebony, bright, ruby, preview } = kit
  const components = [],
    byId = {},
    pickables = []
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const watch = new T.Group()
  watch.rotation.z = -0.285
  function part(id, name, category, desc, tag, xyz, travel, at = [0, 0, 0], fade = 1) {
    let g = group(watch, ...xyz)
    g.name = name
    const p = {
      id,
      name,
      category,
      desc,
      tag,
      g,
      base: g.position.clone(),
      travel: new V(...travel),
      at: new V(...at),
      fade,
      meshes: [],
      i: components.length,
    }
    byId[id] = p
    components.push(p)
    g.userData.part = p
    return g
  }
  function mesh(g, geo, mat, x = 0, y = 0, z = 0) {
    let o = new T.Mesh(geo, mat)
    g.add(o)
    o.position.set(x, y, z)
    return o
  }
  const seg = preview ? 44 : software ? 82 : mobile ? 108 : 160
  function turned(g, mat, profile, x = 0, y = 0, z = 0, n = seg) {
    let geom = new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      n,
    )
    geom.rotateX(PI / 2)
    return mesh(g, geom, mat, x, y, z)
  }
  function ring(g, m, ri, ro, h, z, x = 0, y = 0, b = 0.006, n) {
    b = Math.min(b, h * 0.43, (ro - ri) * 0.44)
    n = n || (ro >= 1 ? seg : ro > 0.37 ? 72 : ro > 0.14 ? 48 : 24)
    let l = -h / 2,
      t = h / 2
    return turned(
      g,
      m,
      [
        [ri, l + b],
        [ri + b, l],
        [ro - b, l],
        [ro, l + b],
        [ro, t - b],
        [ro - b, t],
        [ri + b, t],
        [ri, t - b],
        [ri, l + b],
      ],
      x,
      y,
      z,
      n,
    )
  }
  function disc(g, m, r, h, z, x = 0, y = 0, b = 0.005, n) {
    return ring(g, m, 0, r, h, z, x, y, b, n)
  }
  function wire(g, m, r, t, z, x = 0, y = 0, n = 96) {
    return mesh(g, new T.TorusGeometry(r, t, 6, n), m, x, y, z)
  }
  function shapeObj(g, m, s, h, z, b = 0.005, curves = 18) {
    let geom = new T.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: b > 0,
      bevelSegments: 1,
      bevelSize: b,
      bevelThickness: b,
      curveSegments: curves,
      steps: 1,
    })
    geom.translate(0, 0, -h / 2)
    return mesh(g, geom, m, 0, 0, z)
  }
  function poly(g, m, points, h, z, b = 0.004) {
    return shapeObj(g, m, new T.Shape(points.map(([x, y]) => new T.Vector2(x, y))), h, z, b)
  }
  function block(g, m, w, d, h, x, y, z, b = 0.006) {
    if (!b) return mesh(g, new T.BoxGeometry(w, d, h), m, x, y, z)
    let a = w / 2 - b,
      k = d / 2 - b,
      f = Math.min(a * 0.5, k * 0.5, b * 0.9)
    let o = poly(
      g,
      m,
      [
        [-a + f, -k],
        [a - f, -k],
        [a, -k + f],
        [a, k - f],
        [a - f, k],
        [-a + f, k],
        [-a, k - f],
        [-a, -k + f],
      ],
      Math.max(0.001, h - 2 * b),
      z,
      b,
    )
    o.position.x = x
    o.position.y = y
    return o
  }
  function arc(g, m, ri, ro, a, b, h, z, bevel = 0.005, x = 0, y = 0) {
    let s = new T.Shape()
    s.absarc(x, y, ro, a, b, false)
    s.absarc(x, y, ri, b, a, true)
    s.closePath()
    return shapeObj(g, m, s, h, z, bevel, Math.ceil(9 * (b - a)))
  }
  function spoke(g, m, a, r1, r2, w, h, z, b = 0.003, x = 0, y = 0) {
    let r = (r1 + r2) / 2
    let o = block(g, m, r2 - r1, w, h, x + r * cos(a), y + r * sin(a), z, b)
    o.rotation.z = a
    return o
  }
  function tube(g, m, pts, r, steps) {
    return mesh(
      g,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), steps || pts.length, r, 6, false),
      m,
    )
  }
  function spiral(g, m, r0, r1, turns, z, thickness) {
    let pts = []
    for (let i = 0, n = Math.ceil(turns * 32); i <= n; i++) {
      let f = i / n,
        a = f * TAU * turns
      pts.push(new V(...polar(lerp(r0, r1, f), a), z))
    }
    return tube(g, m, pts, thickness)
  }
  const contactMap = ownMap(
    paint(128, 128, (c) => {
      let a = c.createRadialGradient(64, 64, 5, 64, 64, 64)
      a.addColorStop(0, '#000f')
      a.addColorStop(0.66, '#000e')
      a.addColorStop(0.84, '#0007')
      a.addColorStop(1, '#0000')
      c.fillStyle = a
      c.fillRect(0, 0, 128, 128)
    }),
  )
  contactMap.name = 'contact'
  const shadowMat = new T.MeshBasicMaterial({
    transparent: true,
    map: contactMap,
    depthWrite: false,
    opacity: 0.34,
  })
  function shade(g, x, y, z, r) {
    let m = mesh(g, new T.PlaneGeometry(r * 2.55, r * 2.55), shadowMat, x, y, z)
    m.renderOrder = -1
    return m
  }
  function slot(g, x, y, z, r = 0.055, angle = random() * PI, metal = steel) {
    disc(g, ebony, r * 1.21, 0.01, z, x, y, 0.002, 24)
    disc(g, metal, r, 0.021, z + 0.011, x, y, 0.006, 24)
    let o = block(g, black, 1.66 * r, 0.22 * r, 0.003, x, y, z + 0.022, 0)
    o.rotation.z = angle
  }
  function jewel(g, x, y, z, r = 0.074) {
    disc(g, black, r * 1.17, 0.014, z, x, y, 0.002, 28)
    ring(g, bright, r * 0.53, r, 0.025, z + 0.009, x, y, 0.006, 32)
    disc(g, ruby, r * 0.69, 0.029, z + 0.014, x, y, 0.008, 28)
    disc(g, silver, r * 0.22, 0.015, z + 0.03, x, y, 0.003, 18)
  }

  function printed(g, w, h, x, y, z, fn, res = 1024) {
    res = preview ? Math.min(res, 384) : Math.min(res, mobile ? 1152 : 1792)
    let t = ownMap(paint(res, Math.round((res * h) / w), fn))
    return mesh(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        alphaTest: 0.08,
      }),
      x,
      y,
      z,
    )
  }
  // Reuse the same outlines on the dial, clasp, and the small signature at the top of the viewer.
  function brandMark(ctx, id, x, y, width, height, color) {
    const mark = document.getElementById(id)
    const box = mark.ownerSVGElement.viewBox.baseVal
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width / box.width, height / box.height)
    ctx.fillStyle = color
    ctx.fill(new Path2D(mark.getAttribute('d')), 'evenodd')
    ctx.restore()
  }
  return {
    components,
    byId,
    pickables,
    group,
    watch,
    part,
    mesh,
    seg,
    turned,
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
    shadowMat,
    shade,
    slot,
    jewel,
    printed,
    brandMark,
  }
}
