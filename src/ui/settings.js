import { TAU, PI, clamp, pad } from '../core/math'
import { mechanism, selection, display, motion } from '../core/state'
import { tick } from '../movement/simulation'
import { setMode, manual } from '../animation/tour'
import { inspect, preset, toggleBack } from '../interaction/inspect'
import { rearIds } from '../watches/caseback'
import { $ } from './dom'
import { setNight } from '../materials/finishes'

function partControls(p) {
  const model = selection.active
  const section = $('#extra')
  section.replaceChildren()
  function action(text, handler) {
    const button = document.createElement('button')
    button.textContent = text
    button.onclick = () => {
      handler()
      display.dirty = true
    }
    section.append(button)
  }
  const report = document.createElement('output')
  function status() {
    if (p.id === 'day' || p.id === 'date') {
      const offset = Math.floor((mechanism.elapsed + mechanism.timeTrim + 36522) / 86400)
      const weekday = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][
        (model.calendar.day + offset) % 7
      ]
      report.value =
        (model.weekDisk ? weekday + ' ' : '') + (((model.calendar.date + offset) % 31) + 1)
    }
    if (p.id === 'gmt')
      report.value =
        'Local time ' +
        (mechanism.gmtTarget >= 0 ? '+' : '−') +
        Math.abs(mechanism.gmtTarget) +
        ' h'
    if (['compass', 'aux'].includes(p.id))
      report.value =
        'Ring rotation ' +
        (((Math.round((-mechanism.compassTarget * 360) / TAU) % 360) + 360) % 360) +
        '°'
    if (p.id === 'crown')
      report.value =
        mechanism.stemStop === 2
          ? 'Setting time · ' +
            pad(Math.floor((36522 + mechanism.elapsed + mechanism.timeTrim) / 3600) % 24) +
            ':' +
            pad(Math.floor((36522 + mechanism.elapsed + mechanism.timeTrim) / 60) % 60) +
            ' · seconds stopped'
          : mechanism.stemStop === 1
            ? 'Calendar correction'
            : locked && !mechanism.unscrewed
              ? 'Crown secured'
              : 'Manual winding'
  }
  const adjustZone = (hours) => {
    mechanism.gmtTarget = clamp(mechanism.gmtTarget + hours, -12, 14)
    status()
  }
  if (
    (['back', 'window', 'rotor', 'holder'].includes(p.id) ||
      (model.spec.solid && rearIds.has(p.id) && p.id !== 'clasp')) &&
    display.spread < 0.001
  ) {
    action(display.openBack ? 'Refit caseback' : 'Remove caseback', toggleBack)
    if (p.id === 'back' && model.byId.window && !display.openBack)
      action('Inspect crystal', () => inspect(model.byId.window))
    if (!model.spec.solid || display.openBack) action('Movement', () => preset('macro'))
    if (display.openBack) action('View cover', () => inspect(model.byId.back))
  }
  if (p.id === 'gmt') {
    action('−1 hour', () => adjustZone(-1))
    action('+1 hour', () => adjustZone(1))
  }
  if (['aux', 'compass'].includes(p.id)) {
    action('−15°', () => {
      mechanism.compassTarget += PI / 12
      status()
    })
    action('+15°', () => {
      mechanism.compassTarget -= PI / 12
      status()
    })
    action('North up', () => {
      mechanism.compassTarget = 0
      status()
    })
  }
  const locked = model.spec.lockingCrown
  if (p.id === 'crown') {
    if (locked && mechanism.stemStop === 0)
      action(mechanism.unscrewed ? 'Secure crown' : 'Unscrew crown', () => {
        mechanism.unscrewed = !mechanism.unscrewed
        partControls(p)
      })
    if (!locked || mechanism.unscrewed) {
      if (!mechanism.stemStop)
        action('Wind', () => {
          mechanism.turns += TAU
          setMode('sim', true)
        })
      if (mechanism.stemStop !== 2)
        action(
          !mechanism.stemStop && model.dateRing ? 'Pull · calendar' : 'Pull · set time',
          () => {
            mechanism.stemStop = !mechanism.stemStop && model.dateRing ? 1 : 2
            partControls(p)
          },
        )
      if (mechanism.stemStop)
        action('Push in', () => {
          mechanism.stemStop = 0
          partControls(p)
        })
      if (mechanism.stemStop === 2)
        for (const n of [-5, 5, 60])
          action((n > 0 ? '+' : '') + n + ' min', () => {
            mechanism.timeTrim = Math.max(-36522, mechanism.timeTrim + 60 * n)
            mechanism.turns += (n / 60) * TAU
            tick(0)
            status()
          })
      if (mechanism.stemStop === 1 && model.spec.cal === '4R34')
        action('GMT +1 h', () => adjustZone(1))
    }
  }
  if (p.id === 'day' || p.id === 'date' || (p.id === 'crown' && mechanism.stemStop === 1)) {
    if (model.weekDisk)
      action('Advance day', () => {
        model.calendar.day++
        status()
      })
    if (model.dateRing)
      action('Advance date', () => {
        model.calendar.date++
        status()
      })
  }
  if (p.id === 'bezel' && selection.current < 4) {
    if (model.spec.cal === '4R34') {
      action('−1 hour', () => (mechanism.bezelTarget -= PI / 12))
      action('+1 hour', () => (mechanism.bezelTarget += PI / 12))
    } else {
      action('Turn 1 min', () => (mechanism.bezelTarget += TAU / 60))
      action('Turn 5 min', () => (mechanism.bezelTarget += TAU / 12))
    }
  }
  status()
  if (report.value) section.append(report)
}
export function initUiSettings() {
  $('#lume').onclick = () => {
    manual()
    if (motion.blue) setMode('blue', false)
    setNight(!motion.night)
  }
}
export { partControls }
