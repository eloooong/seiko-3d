export const lifetime = new AbortController()
export function listen(
  target: EventTarget,
  name: string,
  handler: EventListener,
  options: AddEventListenerOptions | boolean = {},
) {
  const config = typeof options === 'boolean' ? { capture: options } : options
  target.addEventListener(name, handler, { ...config, signal: lifetime.signal })
}
