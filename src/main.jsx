import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'

import { routeFromHash } from './hooks/useRoute'

// The built HTML (see prerender.js) already holds the start screen, and a hidden copy
// of every chapter for tools that don't run JavaScript. The browser doesn't need the copy.
document.getElementById('static-copy')?.remove()

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// On the start screen React reuses the ready-made HTML. A link to a chapter draws that chapter instead.
if (root.hasChildNodes() && routeFromHash(window.location.hash) === 'start') {
  hydrateRoot(root, app)
} else {
  root.textContent = ''
  document.documentElement.classList.remove('deep-link')
  createRoot(root).render(app)
}
