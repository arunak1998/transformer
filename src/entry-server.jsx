import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticApp } from './App.jsx'

// Used at build time only: turns every chapter into plain HTML.
export const render = () =>
  renderToString(
    <StrictMode>
      <StaticApp />
    </StrictMode>,
  )
