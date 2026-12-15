import * as T from 'three'
import { Vector3 as V } from 'three'
import crystalVertex from '../shaders/crystal.vert?raw'
import crystalFragment from '../shaders/crystal.frag?raw'

export function* buildCrystal(kit) {
  const { spec, gmt, alpine, moon, alloy, crystal, part, mesh, seg, turned, wire } = kit
  const glass = part(
    'glass',
    spec.glass + ' crystal',
    'Exterior',
    'The ' +
      spec.glass +
      ' crystal protects the dial and hands.' +
      (alpine || gmt
        ? ' A lens over the date improves legibility.'
        : ' Its gasket seals the edge of the opening.'),
    alpine ? 'Sapphire and date lens' : 'Hardened mineral glass',
    [0, 0, 0.597],
    [0, 0, 4.09],
    [0.682, 1.269, 0.026],
    0.05,
  )
  const dome = turned(glass, crystal, [
    [0, -0.053],
    [1.534, -0.053],
    [1.567, -0.03],
    [1.567, 0.019],
    [1.54, 0.048],
    [1.465, moon ? 0.082 : 0.048],
    [0, moon ? 0.104 : 0.048],
  ])
  dome.renderOrder = 6

  // Schlick reflectance and Snell direction for the reflected panel and inner
  // edge. The solid physical lens underneath supplies the environment highlights.
  const sheen = mesh(
    glass,
    new T.CircleGeometry(1.547, seg),
    new T.ShaderMaterial({
      uniforms: {
        glare: { value: 1 },
        optics: { value: new V(alpine ? 1.76 : 1.52, alpine ? 0.34 : 0.77, moon ? 0.148 : 0.042) },
      },
      transparent: true,
      depthWrite: false,
      side: T.FrontSide,
      vertexShader: crystalVertex,

      fragmentShader: crystalFragment,
    }),
    0,
    0,
    moon ? 0.108 : 0.056,
  )

  sheen.renderOrder = 7
  wire(
    glass,
    alloy(0xc9e4ff, 0.15, 0.6, { transparent: true, opacity: 0.4, depthWrite: false }),
    1.549,
    0.007,
    0.042,
    0,
    0,
    seg,
  )
  yield
  return { glass, dome, sheen }
}
