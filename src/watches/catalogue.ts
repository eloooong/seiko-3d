import { calibers, type Caliber } from '../movement/calibers'
interface Reference {
  ref: string
  name: string
  series: string
  diameter: number
  caliber: Caliber
  water: string
  glass: string
  color: string
  dial: string
  text: string
  feature: string
  target: string
  thickness: number
  length: number | null
  lugs: number
  back: 'Exhibition' | 'Solid steel'
  features: string
  design: 'skx' | 'pepsi' | 'gmt' | 'turtle' | 'alpinist' | 'open-heart'
  backOuter: number
}
// External dimensions are millimetres. Internal clearances are illustrative.
const references = [
  {
    ref: 'SRPD55K1',
    name: '5 Sports',
    series: 'Seiko 5 Sports · SKX',
    diameter: 42.5,
    water: '10 bar',
    glass: 'Hardlex',
    color: '#393b3d',
    dial: 'Black',
    text: 'A matte black dial, luminous markers and a recessed crown at four o’clock.',
    feature: 'Timing bezel',
    target: 'bezel',
    thickness: 13.4,
    length: 46,
    lugs: 22,
    back: 'Exhibition',
    features: 'Day and date',
    caliber: '4R36',
    design: 'skx',
    backOuter: 1.925,
  },
  {
    ref: 'SRPD53K1',
    name: 'Pepsi',
    series: 'Seiko 5 Sports · SKX',
    diameter: 42.5,
    water: '10 bar',
    glass: 'Hardlex',
    color: '#283d59',
    dial: 'Ocean blue',
    text: 'A red twenty-minute sector meets a deep blue dial and brushed steel links.',
    feature: 'Day and date',
    target: 'day',
    thickness: 13.4,
    length: 46,
    lugs: 22,
    back: 'Exhibition',
    features: 'Day and date',
    caliber: '4R36',
    design: 'pepsi',
    backOuter: 1.925,
  },
  {
    ref: 'SSK003K1',
    name: 'Blueberry',
    series: 'Seiko 5 Sports · GMT',
    diameter: 42.5,
    water: '10 bar',
    glass: 'Hardlex',
    color: '#213e69',
    dial: 'Blue sunburst',
    text: 'The red hand reads a second time zone against a two-tone, 24-hour bezel.',
    feature: 'Set second zone',
    target: 'gmt',
    thickness: 13.6,
    length: 46,
    lugs: 22,
    back: 'Exhibition',
    features: 'GMT and date',
    caliber: '4R34',
    design: 'gmt',
    backOuter: 1.925,
  },
  {
    ref: 'SRPE93K1',
    name: 'Turtle',
    series: 'Prospex · Sea',
    diameter: 45,
    water: '200 m diver’s',
    glass: 'Hardlex',
    color: '#2f4447',
    dial: 'Matte black',
    text: 'A cushion case, broad luminous hands and a flexible, accordion-fold strap.',
    feature: 'Screw-down crown',
    target: 'crown',
    thickness: 13.4,
    length: null,
    lugs: 22,
    back: 'Solid steel',
    features: 'Day and date',
    caliber: '4R36',
    design: 'turtle',
    backOuter: 1.925,
  },
  {
    ref: 'SPB121J1',
    name: 'Alpinist',
    series: 'Prospex · Land',
    diameter: 39.5,
    water: '20 bar',
    glass: 'Sapphire',
    color: '#1d4637',
    dial: 'Forest green',
    text: 'Gold cathedral hands sweep a green dial. The lower crown turns the inner compass ring.',
    feature: 'Turn compass',
    target: 'compass',
    thickness: 13.2,
    length: 46.4,
    lugs: 20,
    back: 'Exhibition',
    features: 'Date and compass',
    caliber: '6R35',
    design: 'alpinist',
    backOuter: 1.9,
  },
  {
    ref: 'SSA405J1',
    name: 'Blue Moon',
    series: 'Presage · Cocktail Time',
    diameter: 40.5,
    water: '5 bar',
    glass: 'Box Hardlex',
    color: '#243956',
    dial: 'Midnight blue',
    text: 'A radial pattern catches the light around a window into the oscillating balance.',
    feature: 'See balance',
    target: 'balance',
    thickness: 11.8,
    length: 47.5,
    lugs: 20,
    back: 'Exhibition',
    features: 'Open heart',
    caliber: '4R38',
    design: 'open-heart',
    backOuter: 1.861,
  },
] satisfies Reference[]
export const catalogue = references.map(({ caliber: cal, ...spec }) => ({
  ...spec,
  cal,
  ...calibers[cal],
  openHeart: spec.design === 'open-heart',
  solid: spec.back === 'Solid steel',
  lockingCrown: spec.design === 'turtle' || spec.design === 'alpinist',
}))
export type WatchSpec = (typeof catalogue)[number]
export function lookup(hash: string) {
  const ref = hash.replace(/^#/, '').split('-').at(-1)?.toUpperCase()
  return catalogue.findIndex((model) => model.ref === ref)
}
