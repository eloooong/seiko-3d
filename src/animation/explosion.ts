import { display, selection } from '../core/state'
import { phaseFor } from './layers'
function separate(f: number) {
  const model = selection.active
  if (!model) return
  display.spread = f
  for (const p of model.components)
    p.g.position.copy(p.base).addScaledVector(p.travel, phaseFor(p.id, f))
  for (const mesh of model.byId.strap.meshes)
    if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = phaseFor('strap', f)
}

export { phaseFor, separate }
