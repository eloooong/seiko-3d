import { cache, pending } from './watches/collection'
import { selection } from './core/state'
import { controls, scene, renderer } from './core/renderer'
import { keyLight, backLight, lineMat, lineHot, depth } from './materials/lighting'
import { stop } from './core/engine'
import { closeSound } from './ui/sound'
import { lifetime } from './core/events'
import { initUiToolbar } from './ui/toolbar'
import { initWatchesCollection } from './watches/collection'
import { initUiSettings } from './ui/settings'
import { initMovementSimulation } from './movement/simulation'
import { initInteractionOrbit } from './interaction/orbit'
import { initAnimationTour } from './animation/tour'
import { initUiLabels } from './ui/labels'
import { initInteractionInspect } from './interaction/inspect'
import { initInteractionPicking } from './interaction/picking'
import { disposePreviews, initUiCollection } from './ui/collection'
import { disposeSwitch } from './animation/watchSwitch'
import { initInteractionCollection } from './interaction/collection'
import { initUiSound } from './ui/sound'
import { initUiNavigation } from './ui/navigation'
import { initCoreEngine } from './core/engine'
export function start() {
  initUiToolbar()
  initWatchesCollection()
  initUiSettings()
  initMovementSimulation()
  initInteractionOrbit()
  initAnimationTour()
  initUiLabels()
  initInteractionInspect()
  initInteractionPicking()
  initUiCollection()
  initInteractionCollection()
  initUiSound()
  initUiNavigation()
  initCoreEngine()
}

// The back/forward cache retains a live document. Only release resources on a real exit.
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return
  stop()
  lifetime.abort()
  controls.dispose()
  void closeSound()
  for (const task of pending.values()) task.return()
  const next = selection.swap?.prepared
  if (next && !cache.has(next.index)) next.dispose()
  disposePreviews()
  disposeSwitch()
  cache.dispose()
  for (const item of [lineMat, lineHot, depth, keyLight.shadow, backLight.shadow]) item.dispose()
  scene.environment?.dispose()
  renderer.dispose()
})
