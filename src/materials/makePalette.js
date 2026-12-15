import { paint, random } from './textures'
import * as T from 'three'
import { software } from '../core/renderer'

export function makePalette(kit) {
  const { alpine, ownMap } = kit
  const brush = ownMap(
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#ececec'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 11000; i++) {
        c.fillStyle = random() < 0.5 ? '#24242413' : '#ffffff85'
        c.fillRect(random() * w, random() * h, 10 + random() * 230, 0.3 + random())
      }
    }),
  )
  brush.wrapS = brush.wrapT = T.RepeatWrapping
  brush.repeat.set(1.5, 2.75)
  function alloy(col, rough = 0.24, metal = 1, extra = {}) {
    return new T.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal, ...extra })
  }
  const steel = alloy(0xc2c6cc, 0.186),
    satin = new T.MeshPhysicalMaterial({
      color: 0xaeb2b8,
      metalness: 0.97,
      roughness: 0.342,
      anisotropy: software ? 0 : 0.39,
      map: brush,
      roughnessMap: brush,
    }),
    silver = alloy(0xe1e1e2, 0.135),
    gun = alloy(0x52575d, 0.3, 1, { map: brush }),
    black = alloy(0x15181e, 0.32, 0.8),
    ebony = alloy(0x08090b, 0.44, 0.5),
    gold = alloy(0xebb458, 0.265),
    bright = alloy(0xffdb96, 0.18),
    brass = alloy(0xbf792a, 0.295, 1, { map: brush }),
    bronze = alloy(0x97501d, 0.3),
    dark = alloy(0x292c32, 0.34, 0.86, { map: brush }),
    lume = alloy(0xd7dbd0, 0.51, 0.055, { emissive: 0xeee8d7, emissiveIntensity: 0.076 }),
    ruby = new T.MeshPhysicalMaterial({
      color: 0xbc082d,
      roughness: 0.17,
      metalness: 0.18,
      ior: 1.76,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      emissive: 0x60051d,
      emissiveIntensity: 0.34,
    }),
    blued = alloy(0x517698, 0.28),
    crystal = new T.MeshPhysicalMaterial({
      color: 0xd2e4f3,
      metalness: 0,
      roughness: 0.055,
      transparent: true,
      opacity: alpine ? 0.064 : 0.088,
      depthWrite: false,
      clearcoat: 0.42,
      ior: alpine ? 1.76 : 1.52,
    })
  return {
    brush,
    alloy,
    steel,
    satin,
    silver,
    gun,
    black,
    ebony,
    gold,
    bright,
    brass,
    bronze,
    dark,
    lume,
    ruby,
    blued,
    crystal,
  }
}
