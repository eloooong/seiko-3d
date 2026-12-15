export interface Disposable {
  dispose(): void
}

/** Most recent model is protected while the previous one remains available for a reverse glide. */
export class ModelCache<T extends Disposable> {
  private readonly entries = new Map<number, T>()
  constructor(private readonly limit = 2) {
    if (!Number.isInteger(limit) || limit < 1)
      throw new RangeError('Expected a positive cache size')
  }
  get(key: number) {
    return this.entries.get(key)
  }
  has(key: number) {
    return this.entries.has(key)
  }
  retain(key: number, model: T) {
    const old = this.entries.get(key)
    if (old && old !== model) old.dispose()
    this.entries.delete(key)
    this.entries.set(key, model)
    while (this.entries.size > this.limit) {
      const oldest = this.entries.entries().next()
      if (oldest.done) break
      const [id, evicted] = oldest.value
      this.entries.delete(id)
      evicted.dispose()
    }
  }
  dispose() {
    for (const item of this.entries.values()) item.dispose()
    this.entries.clear()
  }
}
