import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './styles.css'
import App from './App.jsx'

// The built HTML holds a static copy of every chapter (see prerender.js) for tools
// that don't run JavaScript. In the browser we replace it with the live app, which
// shows one chapter at a time.
const root = document.getElementById('root')
root.textContent = ''
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
