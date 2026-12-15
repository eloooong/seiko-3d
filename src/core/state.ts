import type { Vector3, Group, Mesh, Object3D, BufferAttribute } from 'three'
import { lookup, type WatchSpec } from '../watches/catalogue'

export interface Part {
  id: string
  name: string
  g: Group
  base: Vector3
  travel: Vector3
  meshes: Mesh[]
}
type DrivenPart =
  | 'center'
  | 'third'
  | 'fourth'
  | 'escape'
  | 'barrel'
  | 'spring'
  | 'balance'
  | 'pallet'
  | 'ratchet'
  | 'rotor'
  | 'reverser'
  | 'movementMount'
  | 'camDrive'
  | 'lever'
  | 'setting'
  | 'minuteDrive'
  | 'hourDrive'
  | 'bezel'
  | 'knob'
  | 'crown'
  | 'hours'
  | 'minutes'
  | 'seconds'

/** Fully constructed watch. Catalogue previews never become active assemblies. */
export interface Assembly extends Record<DrivenPart, Object3D> {
  calendar: { day: number; date: number; dayStep: number; dateStep: number }
  weekDisk?: Group
  dateRing?: Group
  dayDrive?: Object3D
  hairPos: BufferAttribute
  hairOrigin: Float32Array
  c0: number
  d0: number
  f0: number
  e0: number

  index: number
  spec: WatchSpec
  watch: Group
  components: Part[]
  byId: Record<string, Part>
  dispose(): void
}
type Glide = { index: number; incoming: Assembly | null; prepared: Assembly | null; time: number }
type Transition = { from: number; to: number; t: number }
type Pose = { camera: Vector3; target: Vector3 }
type FocusMove = {
  from: Vector3
  origin: Vector3
  destination: Vector3
  target: Vector3
  duration: number
  t: number
}
type Frame = {
  eye: Vector3
  target: Vector3
  x: number
  y: number
  roll: number
  level: number
  f: number
}
const motion = {
  night: false,
  auto: false,
  sim: true,
  slow: false,
  xray: false,
  explode: false,
  blue: false,
  labels: false,
}
const initialHash = () => lookup(location.hash)
const selection = {
  inLab: false,
  current: 0,
  selected: 0,
  storyFocus: null as Part | null,
  active: null as Assembly | null,
  swap: null as Glide | null,
  waitingLab: false,
}
const mechanism = {
  bezelTarget: 0,
  compassTarget: 0,
  gmtOffset: -5,
  gmtTarget: -5,
  unscrewed: false,
  turns: 0,
  windAngle: 0,
  elapsed: 0,
  rate: 1,
  rotorAngle: 0,
  rotorVelocity: 0,
  stemStop: 0,
  timeTrim: 0,
}
const display = {
  picked: null as Part | null,
  hover: null as Part | null,
  xlevel: 0,
  spread: 0,
  dirty: true,
  dimming: 0,
  blueMix: 0,
  renderWire: false,
  tagSlots: [] as Array<{
    p: Part
    btn: HTMLButtonElement
    line: SVGPathElement
    dot: SVGCircleElement
    w: number
    h: number
    locked?: number
    x?: number
    y?: number
    aim?: number
    valid?: boolean
    pos?: number
  }>,
  tagPage: 0,
  pageCount: 1,
  returnLabels: false,
  openBack: false,
  liftBack: 0,
  openBand: 0,
  viewMode: '',
}
const interaction = {
  zoomLog: 0,
  down: null as { x: number; y: number; drag: boolean } | null,
  queue: null as { x: number; y: number } | null,
}
const layout = {
  quality: 1,
  W: 0,
  H: 0,
  narrow: false,
  short: false,
  floor: 0,
  home: 0,
  shift: 0,
  up: 0,
  dpr: 0,
  maxDpr: 0,
  frameDt: 1 / 60,
  studioIntro: 1,
  shadowPoseChanged: true,
  framingActive: false,
  viewX: 0,
  viewY: 0,
}
const playback = {
  time: 0,
  animation: null as Transition | null,
  cameraMove: null as {
    t: number
    duration: number
    a: number
    e: number
    r: number
    da: number
    de: number
    dr: number
    origin: Vector3
  } | null,
  xmove: null as Transition | null,
  transition: null as { pos: Vector3; origin: Vector3; f: number; x: number; t: number } | null,
  slideStart: null as { az: number; el: number; dist: number; f: number; origin: Vector3 } | null,
}
const navigation = {
  scrollPosition: 0,
  section: initialHash() >= 0 ? 1 : 0,
  screen: initialHash() >= 0 ? 1 : 0,
  scrollUnit: 1,
  rotation: 0,
  tilt: 0,
  zoom: 1,
  zoomTarget: 1,
  panX: 0,
  panY: 0,
  userAngle: 0,
  userTilt: 0,
  driftX: 0,
  driftY: 0,
  sceneAge: 0,
  initialPose: null as Pose | null,
  focusMove: null as FocusMove | null,
  labBlend: 0,
  storyIndex: -1,
  priorActive: null as number | null,
  returnView: null as Frame | null,
  entryView: null as Frame | null,
}
const clock = { prevFrameSlow: false, simulationDt: 0, tagTime: 0 }
export {
  layout,
  motion,
  display,
  playback,
  selection,
  mechanism,
  navigation,
  initialHash,
  interaction,
  clock,
}
