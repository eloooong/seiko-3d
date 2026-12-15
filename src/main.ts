import './styles/viewer.css'
import './styles/exhibition.css'
import './styles/responsive.css'
import './styles/motion.css'

// Keep the document and status text available even if WebGL creation fails.
async function mount() {
  try {
    const { start } = await import('./bootstrap')
    start()
  } catch (error) {
    const status = document.querySelector<HTMLElement>('#loading')
    if (status) {
      status.hidden = false
      status.textContent = 'The exhibition could not start. Check WebGL support and reload.'
    }
    console.error(error)
  }
}
void mount()
