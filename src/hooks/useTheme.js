import { useEffect, useState } from 'react'
import { readStored, writeStored } from '../lib/storage'

// Dark (the site's own neon look) or light. Starts from the saved choice, otherwise dark.
// Returns the function that switches between them.
export default function useTheme() {
  const [theme, setTheme] = useState(() => readStored('theme', null) ?? 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    writeStored('theme', next)
    setTheme(next)
  }

  return toggleTheme
}
