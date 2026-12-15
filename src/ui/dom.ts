export function $<E extends HTMLElement = HTMLElement>(selector: string): E {
  const element = document.querySelector<E>(selector)
  if (!element) throw new Error('Missing exhibition element ' + selector)
  return element
}
export const app = $('#app'),
  canvas = $<HTMLCanvasElement>('#stage')
export const rail = $('#rail'),
  cover = $('#cover'),
  collection = $('#collection'),
  story = $('#story'),
  lab = $('#lab')
