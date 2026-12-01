import { useCallback, useEffect, useRef, useState } from 'react'
import { readStored, writeStored } from '../lib/storage'

// Which chapters the reader has finished, remembered between visits.
// It starts empty, like the ready-made HTML, and reads the saved list right after the first draw.
export default function useCompleted() {
  const [completed, setCompleted] = useState(() => new Set())
  const loaded = useRef(false)

  // Save changes, but not the empty starting value before the saved list is read.
  useEffect(() => {
    if (loaded.current) writeStored('completed', [...completed])
  }, [completed])

  useEffect(() => {
    loaded.current = true
    setCompleted(new Set(readStored('completed', [])))
  }, [])

  const markCompleted = useCallback((id) => {
    setCompleted((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [])

  return [completed, markCompleted]
}
