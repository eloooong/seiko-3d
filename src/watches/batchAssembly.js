import * as T from 'three'

export function* batchAssembly(kit) {
  const {
    spec,
    caseScale,
    unit,
    turtle,
    moon,
    components,
    group,
    watch,
    mesh,
    links,
    wings,
    bracelet,
    hairCoil,
    ratchet,
    reverser,
    movementMount,
  } = kit
  // Articulate each half about its spring bar. Only parts sharing a rigid transform are batched.
  for (const wing of wings) {
    const { half, pivot, sign } = wing
    const hinge = group(bracelet, 0, sign * pivot.y, pivot.z)
    hinge.add(half)
    half.position.set(0, -sign * pivot.y, -pivot.z)
    wing.hinge = hinge
  }
  watch.scale.setScalar(caseScale)
  watch.updateMatrixWorld(true)
  yield
  // Batch geometry that shares a rigid transform and material. Indexed vertices keep tooth and lathe normals sharp.
  function batch(parent) {
    let groups = new Map()
    for (const o of parent.children) {
      if (!o.isMesh || o.material.transparent || o === hairCoil) continue
      if (!groups.has(o.material)) groups.set(o.material, [])
      groups.get(o.material).push(o)
    }
    for (const [m, set] of groups) {
      if (set.length < 2) continue
      let count = 0,
        indices = 0
      for (const o of set) {
        let g = o.geometry
        count += g.attributes.position.count
        indices += g.index ? g.index.count : g.attributes.position.count
      }
      let pos = new Float32Array(count * 3),
        norm = new Float32Array(count * 3),
        uv = new Float32Array(count * 2),
        idx = count > 65534 ? new Uint32Array(indices) : new Uint16Array(indices)
      const offsetField = set.some((o) => o.userData.delta) ? new Float32Array(count * 3) : null
      let offset = 0,
        k = 0
      for (const o of set) {
        o.updateMatrix()
        let g = o.geometry
        g.applyMatrix4(o.matrix)
        let a = g.attributes
        pos.set(a.position.array, offset * 3)
        norm.set(a.normal.array, offset * 3)
        uv.set(a.uv.array, offset * 2)
        let n = g.index ? g.index.count : a.position.count
        for (let i = 0; i < n; i++) idx[k++] = offset + (g.index ? g.index.array[i] : i)
        if (offsetField && o.userData.delta)
          for (let j = 0; j < a.position.count; j++)
            offsetField.set(o.userData.delta, 3 * (offset + j))
        offset += a.position.count
        parent.remove(o)
        g.dispose()
      }
      let geom = new T.BufferGeometry()
      for (const [key, arr, size] of [
        ['position', pos, 3],
        ['normal', norm, 3],
        ['uv', uv, 2],
      ])
        geom.setAttribute(key, new T.BufferAttribute(arr, size))
      if (offsetField) {
        geom.morphTargetsRelative = true
        geom.morphAttributes.position = [new T.BufferAttribute(offsetField, 3)]
      }
      geom.setIndex(new T.BufferAttribute(idx, 1))
      mesh(parent, geom, m)
    }
  }
  for (let p of components) {
    if (p.i % 4 === 0) yield
    if (p.g === bracelet) {
      for (const { half } of wings) {
        yield
        half.updateWorldMatrix(true, true)
        const pieces = []
        half.traverse((o) => {
          if (o.isMesh) pieces.push(o)
        })
        for (const o of pieces) {
          const item = links.find((t) => t.link === o.parent)
          if (item) o.userData.delta = [0, item.y * 0.11 + 0.16, item.z * 0.09 - item.i * 0.022]
          half.attach(o)
        }
        batch(half)
      }
      continue
    }
    let fixed = []
    p.g.updateMatrixWorld(true)
    p.g.traverse((o) => {
      if (!o.isMesh || o.parent === p.g || o === hairCoil) return
      if (o.parent.userData.live || o.parent === ratchet || o.parent === reverser) return
      fixed.push(o)
    })
    fixed.forEach((o) => p.g.attach(o))
    batch(p.g)
  }
  if (ratchet) {
    batch(ratchet)
    batch(reverser)
  }
  // Scale case depth independently, leaving the bracelet and its closure aligned.
  const depthFactor = spec.thickness / ((moon ? 7.01 : 6.45) + (turtle ? 7.19 : 6.79)) / caseScale
  for (const p of components) {
    if (p.g.parent !== watch || ['clasp', 'strap', 'crown', 'aux', 'stem'].includes(p.id)) continue
    p.g.scale.z *= depthFactor
    p.base.z *= depthFactor
    p.g.position.z = p.base.z
  }
  if (movementMount) {
    movementMount.position.z = -0.505 * depthFactor + 0.545 * movementMount.scale.z
    for (const p of components)
      if (p.g.parent === movementMount) {
        p.travel.z *= depthFactor / movementMount.scale.z
        p.travel.x /= unit
        p.travel.y /= unit
      }
  }
  yield
}
