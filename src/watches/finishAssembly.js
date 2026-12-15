import * as T from 'three'
import { Vector3 as V } from 'three'
import { smooth, TAU, sin, cos } from '../core/math'
import { interiorLight } from '../materials/lighting'
import { paint } from '../materials/textures'

export function* finishAssembly(kit) {
  const {
    moon,
    leather,
    textures,
    ownMap,
    brush,
    lume,
    components,
    byId,
    pickables,
    watch,
    mesh,
    shadowMat,
    bracelet,
    indices,
    hours,
    minutes,
    seconds,
  } = kit
  const materials = new Map()
  watch.updateMatrixWorld(true)
  for (let p of components) {
    if (p.i % 3 === 0) yield
    p.g.traverse((o) => {
      if (!o.isMesh) return
      if (p.g === bracelet) {
        const pos = o.geometry.attributes.position,
          colors = new Float32Array(pos.count * 3),
          matrix = new T.Matrix4().copy(p.g.matrixWorld).invert().multiply(o.matrixWorld)
        let v = new V()
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(matrix)
          let z = Math.max(0, -v.z)
          // Reduce reflected fill inside the loop and retain contact at articulated seams.
          const tangent =
            (v.y * o.geometry.attributes.normal.getY(i) +
              (v.z + 2.93) * o.geometry.attributes.normal.getZ(i)) /
            3.54
          let a = (1 - 0.36 * smooth(z / 3.6)) * (0.94 - 0.23 * smooth(-tangent))
          a *= 0.64 + 0.36 * smooth((Math.abs(v.y) - 1.85) / 0.55)
          colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = a
        }
        o.geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
      }
      let m = o.material,
        key = p.id + '-' + m.id
      if (!materials.has(key)) {
        const base = m.clone(),
          hi = m.clone()
        if (p.g === bracelet) base.vertexColors = hi.vertexColors = true
        if (m.isMeshStandardMaterial && !m.transparent)
          base.onBeforeCompile = hi.onBeforeCompile = interiorLight
        if (hi.emissive) {
          hi.emissive.set(0xffd08c)
          hi.emissiveIntensity = p.id === 'back' || p.id === 'window' ? 0.041 : 0.128
        } else if (hi.color) hi.color.set(0xffb590)
        materials.set(key, {
          p,
          original: m,
          base,
          hi,
          opacity: m.opacity,
          transparent: m.transparent,
          depthWrite: m.depthWrite,
        })
      }
      o.userData.finish = materials.get(key)
      p.meshes.push(o)
      if (m !== shadowMat && (!m.transparent || o.userData.optic)) pickables.push(o)
      o.material = o.userData.finish.base
      o.userData.solid = !m.transparent
      o.castShadow = o.receiveShadow = !m.transparent
      if (p.g === bracelet && m.map === brush) {
        const uv = o.geometry.attributes.uv,
          xyz = o.geometry.attributes.position
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, xyz.getY(i) * 0.42 + xyz.getZ(i) * 0.16, xyz.getX(i) * 0.38)
      }
    })
  }
  // Soft additive halos follow the actual luminous inserts, even in the exploded view.
  const glowPatches = []
  const glowMap = ownMap(
    paint(96, 96, (ctx) => {
      const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
      gradient.addColorStop(0, 'rgba(36,255,174,0.37)')
      gradient.addColorStop(0.46, 'rgba(3,222,148,0.13)')
      gradient.addColorStop(1, 'rgba(0,145,124,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 96, 96)
    }),
  )
  const halo = new T.MeshBasicMaterial({
    map: glowMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  })
  function haloAt(parent, x, y, width, length, angle = 0) {
    const patch = mesh(parent, new T.PlaneGeometry(width, length), halo, x, y, 0.054)
    patch.rotation.z = angle
    patch.visible = false
    patch.renderOrder = 10
    glowPatches.push(patch)
  }
  for (let i = 0; i < 12 && !moon; i++) {
    if (i === 3) continue
    const a = (TAU * i) / 12
    haloAt(indices, 1.14 * sin(a), 1.14 * cos(a), 0.525, i % 3 === 0 ? 0.84 : 0.525, -a)
  }
  if (!moon) haloAt(hours, 0, 0.46, 0.38, 1.01)
  if (!moon) haloAt(minutes, 0, 0.64, 0.34, 1.52)
  if (!leather) haloAt(seconds, 0, -0.604, 0.35, 0.35)

  const nightMaterials = []
  for (const item of materials.values()) {
    for (const mat of [item.base, item.hi]) {
      if (!mat.color) continue
      nightMaterials.push({
        mat,
        glows: item.original === lume,
        color: mat.color.clone(),
        emission: mat.emissive?.clone(),
        strength: mat.emissiveIntensity,
      })
    }
  }

  const order =
    'glass bezel compass aux indices dial chapter hours minutes seconds gmt transfer day date crown stem case strap clasp barrel spring lid center third fourth escape pallet balance hair jewels screws bridge plate wind autoBridge pawl click keyless motionWorks calendarWorks holder rotor back window'
      .split(' ')
      .map((id) => byId[id])
      .filter(Boolean)
  function dispose() {
    watch.removeFromParent()
    watch.traverse((o) => o.geometry?.dispose())
    for (const item of materials.values()) {
      item.original.dispose()
      item.base.dispose()
      item.hi.dispose()
    }
    for (const map of textures) map.dispose()
    halo.dispose()
  }
  return { materials, glowPatches, nightMaterials, order, dispose }
}
