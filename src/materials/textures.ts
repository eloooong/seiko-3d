import { app } from '../ui/dom'
import { renderer } from '../core/renderer'
import * as T from 'three'
let seed = 76543
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
function paint(
  w: number,
  h: number,
  fn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')
  fn(ctx, w, h)
  return c
}
function texture(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  return t
}
app.style.setProperty(
  '--grain',
  'url(' +
    paint(160, 160, (c, w, h) => {
      for (let i = 0; i < w * h; i++) {
        c.fillStyle = random() > 0.5 ? '#888' : '#000'
        c.fillRect(i % w, (i / w) | 0, 1, 1)
      }
    }).toDataURL() +
    ')',
)
export { random, paint, texture }
