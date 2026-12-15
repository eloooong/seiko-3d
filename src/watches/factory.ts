import { catalogue } from './catalogue'
import { texture } from '../materials/textures'
import { makePalette } from '../materials/makePalette'
import { createTools } from './createTools'
import { buildCase } from './buildCase'
import { buildBezel } from './buildBezel'
import { buildCrystal } from './buildCrystal'
import { buildCaseback } from './buildCaseback'
import { buildStrap } from './buildStrap'
import { buildCrown } from './buildCrown'
import { buildMovement } from '../movement/buildMovement'
import { buildDial } from './buildDial'
import { buildHands } from './buildHands'
import { batchAssembly } from './batchAssembly'
import { finishAssembly } from './finishAssembly'
export function* construct(index: number, preview = false) {
  const spec = catalogue[index]
  const caseScale = spec.diameter / 42.5,
    mm = (v: number) => v / (10 * caseScale)
  const movementRadius = mm(27.4) / 2,
    unit = movementRadius / 1.63
  const rearBore = movementRadius + 0.035,
    backOuter = spec.backOuter
  const pepsi = spec.design === 'pepsi',
    gmt = spec.cal === '4R34',
    turtle = spec.solid,
    alpine = spec.design === 'alpinist',
    moon = spec.openHeart
  const leather = alpine || moon,
    hasDay = spec.cal === '4R36'
  const textures = new Set<ReturnType<typeof texture>>()
  const ownMap = (canvas: HTMLCanvasElement) => {
    const map = texture(canvas)
    textures.add(map)
    return map
  }
  const faceScale = moon ? 1.19 : alpine ? 1.002 : 1
  const crownAngle = leather ? 0 : turtle ? -0.5236 : -0.424
  const specColor = alpine ? '#f8d58a' : '#f3f3ef'
  const dimensions = {
    index,
    preview,
    spec,
    caseScale,
    mm,
    movementRadius,
    unit,
    rearBore,
    backOuter,
    pepsi,
    gmt,
    turtle,
    alpine,
    moon,
    leather,
    hasDay,
    textures,
    ownMap,
    faceScale,
    crownAngle,
    specColor,
  }

  // Stages return the anchors needed by the next builder. Yields let the
  // frame scheduler stop between machining operations, including on a cache miss.
  const palette = { ...dimensions, ...makePalette(dimensions) }
  const tools = { ...palette, ...createTools(palette) }
  yield
  const housing = { ...tools, ...(yield* buildCase(tools)) }
  const bezelParts = { ...housing, ...(yield* buildBezel(housing)) }
  const crystal = { ...bezelParts, ...(yield* buildCrystal(bezelParts)) }
  const shell = { ...crystal, ...(yield* buildCaseback(crystal)) }
  const strap = { ...shell, ...(yield* buildStrap(shell)) }
  const exterior = { ...strap, ...(yield* buildCrown(strap)) }
  // The open-heart thumbnail needs a visible balance.
  const drive = preview && !moon ? {} : yield* buildMovement(exterior)
  yield
  const movement = { ...exterior, ...drive }
  const dial = { ...movement, ...(yield* buildDial(movement)) }
  const assembled = { ...dial, ...(yield* buildHands(dial)) }
  yield* batchAssembly(assembled)
  const kit = { ...assembled, ...(yield* finishAssembly(assembled)) }
  const {
    watch,
    wings,
    components,
    byId,
    pickables,
    materials,
    order,
    glass,
    sheen,
    dome,
    glowPatches,
    nightMaterials,
    calendar,
    weekDisk,
    dateRing,
    bezel,
    hours,
    minutes,
    seconds,
    crown,
    knob,
    dispose,
  } = kit
  return {
    index,
    spec,
    watch,
    wings,
    components,
    byId,
    pickables,
    materials,
    order,
    glass,
    sheen,
    dome,
    glowPatches,
    nightMaterials,
    calendar,
    weekDisk,
    dateRing,
    bezel,
    hours,
    minutes,
    seconds,
    crown,
    knob,
    dispose,
    ...drive,
  }
}
