let sound = null,
  previousBeat = -1
import { mechanism } from '../core/state'
import { $ } from './dom'

function tickSound() {
  if (sound?.state !== 'running' || previousBeat === Math.floor(mechanism.elapsed * 6)) return
  previousBeat = Math.floor(mechanism.elapsed * 6)
  const tone = sound.createOscillator(),
    volume = sound.createGain(),
    t = sound.currentTime
  tone.frequency.setValueAtTime(previousBeat % 2 ? 3360 : 4190, t)
  tone.frequency.exponentialRampToValueAtTime(980, t + 0.015)
  volume.gain.setValueAtTime(0.034, t)
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.019)
  tone.connect(volume).connect(sound.destination)
  tone.start()
  tone.stop(t + 0.022)
}
export function initUiSound() {
  $('#audio').onclick = async () => {
    if (!sound) sound = new (window.AudioContext || window.webkitAudioContext)()
    const on = $('#audio').getAttribute('aria-pressed') !== 'true'
    if (on) await sound.resume()
    else await sound.suspend()
    $('#audio').setAttribute('aria-pressed', String(on))
  }
}
export { tickSound }

export function closeSound() {
  return sound?.close()
}
