import { smooth, TAU } from '../core/math'

/** One release per beat. The gear train stays locked between releases. */
export function trainAt(elapsed: number, beats: number) {
  const pulse = elapsed * beats
  const step = (Math.floor(pulse) + smooth(((pulse % 1) - 0.41) / 0.31)) / beats
  const theta = (TAU * step) / 3600
  const swing = -Math.cos(Math.PI * (pulse - 0.052))
  return {
    step,
    theta,
    swing,
    barrel: (theta * 24) / 84,
    third: theta * 8,
    fourth: -theta * 60,
    escape: theta * 720,
  }
}
