import { smooth } from '../core/math'
// Each layer has its own progress, computed directly from the master slider.
// Delays follow the axial stacking order, so a lower part never passes its cover.
const leads: Record<string, number> = {
  crown: 0.146,
  stem: 0.25,
  aux: 0.16,
  compass: 0.109,
  glass: 0,
  bezel: 0.028,
  seconds: 0.052,
  minutes: 0.079,
  hours: 0.105,
  gmt: 0.11,
  chapter: 0.12,
  indices: 0.131,
  dial: 0.15,
  date: 0.169,
  day: 0.18,
  transfer: 0.189,
  calendarWorks: 0.194,
  keyless: 0.205,
  screws: 0.184,
  jewels: 0.204,
  bridge: 0.218,
  motionWorks: 0.222,
  hair: 0.224,
  balance: 0.25,
  fourth: 0.258,
  pallet: 0.26,
  center: 0.265,
  lid: 0.278,
  spring: 0.293,
  escape: 0.3,
  third: 0.34,
  barrel: 0.32,
  plate: 0.297,
  wind: 0.312,
  click: 0.304,
  pawl: 0.302,
  autoBridge: 0.276,
  rotor: 0.244,
  window: 0.201,
  back: 0.176,
  case: 0.195,
  holder: 0.23,
  strap: 0.18,
  clasp: 0.15,
}
export function phaseFor(id: string, f: number) {
  if (f <= 0) return 0
  if (f >= 1) return 1
  const lead = leads[id] ?? 0.22
  return smooth((f - lead) / 0.66)
}
