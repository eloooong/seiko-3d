import { describe, it, expect, vi } from 'vitest'
import { Vector3 } from 'three'
import { lookup, catalogue } from '../../src/watches/catalogue'
import { trainAt } from '../../src/movement/train'
import { phaseFor } from '../../src/animation/layers'
import { interpolateView } from '../../src/animation/camera'
import { ResolutionController } from '../../src/core/quality'
import { ModelCache } from '../../src/core/resources'
import { TAU } from '../../src/core/math'

describe('model configuration', () => {
  it('round trips every link and rejects unknown references', () => {
    expect(new Set(catalogue.map((m) => m.ref)).size).toBe(catalogue.length)
    catalogue.forEach(({ ref }, i) => {
      for (const key of ['#', '#mechanism-', '#story-6-'])
        expect(lookup(key + ref.toLowerCase())).toBe(i)
    })
    expect(lookup('unknown')).toBe(-1)
    expect(catalogue.filter((m) => m.solid).map((m) => m.ref)).toEqual(['SRPE93K1'])
  })
  it.each(catalogue)('$ref has a synchronized train', (model) => {
    const a = trainAt(0, model.beats),
      b = trainAt(1 / model.beats, model.beats)
    expect(a.swing).toBeCloseTo(-b.swing)
    expect(b.step).toBeCloseTo(1 / 6)
    const minute = trainAt(60, model.beats)
    expect(minute.fourth).toBeCloseTo(-TAU)
    expect(minute.escape).toBeCloseTo(12 * TAU)
    expect(minute.third).toBeCloseTo(8 * minute.theta)
    expect(trainAt(3600, model.beats).theta).toBeCloseTo(TAU)
  })
})
it('keeps opposite camera views outside the case', () => {
  const origin = new Vector3(),
    target = new Vector3(0.3, 0.1, 0)
  const move = {
    origin,
    target,
    from: new Vector3(0, 0, 7),
    destination: new Vector3(0.3, 0.1, -7),
  }
  const eye = new Vector3(),
    focus = new Vector3()
  for (let i = 0; i <= 20; i++) {
    interpolateView(move, i / 20, eye, focus)
    expect(eye.distanceTo(focus)).toBeGreaterThan(6.99)
  }
  expect(eye.distanceTo(move.destination)).toBeLessThan(1e-6)
})
it('opens the crystal before the dial and returns every layer to zero', () => {
  for (const part of ['glass', 'dial', 'crown', 'stem', 'third', 'rotor', 'back']) {
    const steps = Array.from({ length: 101 }, (_, i) => phaseFor(part, i / 100))
    expect(steps[0]).toBe(0)
    expect(steps.at(-1)).toBe(1)
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
  }
  expect(phaseFor('glass', 0.2)).toBeGreaterThan(phaseFor('dial', 0.2))
})
it('evicts only the least recent assembly and releases each model once', () => {
  const cache = new ModelCache(),
    a = { dispose: vi.fn() },
    b = { dispose: vi.fn() },
    c = { dispose: vi.fn() }
  cache.retain(1, a)
  cache.retain(2, b)
  cache.retain(1, a)
  cache.retain(3, c)
  expect(b.dispose).toHaveBeenCalledOnce()
  expect(a.dispose).not.toHaveBeenCalled()
  cache.dispose()
  cache.dispose()
  for (const m of [a, b, c]) expect(m.dispose).toHaveBeenCalledOnce()
})
it('avoids reacting to a single slow sample', () => {
  const q = new ResolutionController()
  expect(q.sample(23, 1)).toBe(1)
  expect(q.sample(28, 1)).toBeLessThan(1)
  let scale = 1
  for (let n = 0; n < 24; n++) scale = q.sample(16, scale)
  expect(scale).toBe(0.72)
  for (let n = 0; n < 24; n++) scale = q.sample(70, scale)
  expect(scale).toBe(1)
})

it('uses the recessed steel cover profile on the Turtle', () => {
  const model = catalogue[lookup('SRPE93K1')]
  expect(model.solid).toBe(true)
  expect(model.backOuter).toBeCloseTo(1.84)
})
