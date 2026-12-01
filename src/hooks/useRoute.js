import { useEffect, useState } from 'react'
import { CHAPTERS } from '../lib/chapters'

const IDS = new Set(CHAPTERS.map((c) => c.id))

// "#tokenizer" → "tokenizer". Anything unknown falls back to the start screen.
export const routeFromHash = (hash) => {
  const id = hash.replace(/^#\/?/, '')
  return IDS.has(id) ? id : 'start'
}

// The chapter on screen, read from the URL hash. Plain links like href="#attention" change it.
export default function useRoute() {
  const [route, setRoute] = useState(() => (typeof window === 'undefined' ? 'start' : routeFromHash(window.location.hash)))

  useEffect(() => {
    const onChange = () => setRoute(routeFromHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
