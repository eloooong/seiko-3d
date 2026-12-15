import { polar, PI, TAU } from '../core/math'

export function* buildCrown(kit) {
  const {
    spec,
    turtle,
    alpine,
    moon,
    crownAngle,
    steel,
    silver,
    gun,
    gold,
    group,
    part,
    ring,
    disc,
    spoke,
    caseSteel,
    flutedBand,
  } = kit
  const stem = part(
    'stem',
    'Winding stem',
    'Winding system',
    'The stem transfers crown rotation to the winding train and the time-setting mechanism.',
    'Couples crown to movement',
    [...polar(1.46, crownAngle), -0.043],
    [...polar(0.82, crownAngle), 0.05],
  )
  stem.rotation.z = crownAngle
  const shaft = group(stem)
  shaft.rotation.y = PI / 2
  disc(shaft, steel, 0.052, 1.492, 0.034)
  disc(shaft, gun, 0.11, 0.23, -0.564)
  ring(shaft, gold, 0.038, 0.124, 0.16, -0.338)
  for (let i = 0; i < 14; i++)
    spoke(shaft, steel, (i * TAU) / 14, 0.106, 0.137, 0.032, 0.182, -0.338, 0.002)
  const crown = part(
    'crown',
    'Winding crown',
    'Winding system',
    'The crown winds the ' +
      spec.cal +
      ' and sets the hands.' +
      (turtle || alpine
        ? ' Unscrew it to release the winding stem.'
        : moon
          ? ' Pull it to stop the seconds hand.'
          : ' The first stop adjusts the calendar.'),
    'Winds and sets the watch',
    [...polar(turtle ? 2.397 : 2.217, crownAngle), -0.023],
    [...polar(1.66, crownAngle), 0.06],
    [0.123, 0, 0],
  )
  crown.rotation.z = crownAngle
  const knob = group(crown)
  knob.rotation.y = PI / 2
  disc(knob, gun, 0.2, 0.18, -0.179)
  disc(knob, steel, 0.298, 0.287, 0.011, 0, 0, 0.034, 80)
  flutedBand(knob, caseSteel, 0.319, 0.252, 0.012, 46, 0.026)
  disc(knob, steel, 0.292, 0.047, 0.144, 0, 0, 0.018, 96)
  disc(knob, caseSteel, 0.254, 0.014, 0.168, 0, 0, 0.006, 96)

  if (moon) knob.scale.set(1.12, 1.12, 1.36)
  if (alpine) {
    const knob2 = part(
      'aux',
      'Compass crown',
      'Navigation',
      'Turn the lower crown to move the internal direction markings. The upper crown sets the time and date.',
      'Moves the compass ring',
      [...polar(2.178, -0.57), 0.005],
      [1.2, -0.9, 0.11],
    )
    knob2.rotation.z = -0.57
    const grip = group(knob2)
    grip.rotation.y = PI / 2
    disc(grip, steel, 0.247, 0.28, 0.009, 0, 0, 0.031)
    flutedBand(grip, caseSteel, 0.258, 0.21, 0, 39, 0.021)
    disc(grip, silver, 0.212, 0.034, 0.144)
    disc(grip, gun, 0.047, 0.521, -0.374)
  }
  yield
  return { crown, knob }
}
