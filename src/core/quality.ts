/** Hysteresis keeps changes in resolution from oscillating at a single frame-rate threshold. */
export class ResolutionController {
  private slow = 0
  private fast = 0
  sample(fps: number, current: number) {
    this.slow = fps < 45 ? this.slow + 1 : 0
    this.fast = fps > 57 ? this.fast + 1 : 0
    if (this.slow >= 2) {
      this.slow = 0
      return Math.max(0.72, current - 0.065)
    }
    if (this.fast >= 3) {
      this.fast = 0
      return Math.min(1, current + 0.04)
    }
    return current
  }
}
