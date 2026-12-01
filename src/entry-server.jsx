import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import StaticChapters from './StaticChapters.jsx'

// Used at build time only.
// The start screen exactly as the app first draws it, so the browser can reuse it.
export const renderStart = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )

// The text of every other chapter, for tools that don't run JavaScript.
export const renderChapters = () => renderToString(<StaticChapters />)
