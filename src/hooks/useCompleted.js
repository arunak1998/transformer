import { useCallback, useEffect, useState } from 'react'
import { readStored, writeStored } from '../lib/storage'

// Which chapters the reader has finished, remembered between visits.
export default function useCompleted() {
  const [completed, setCompleted] = useState(() => new Set(readStored('completed', [])))

  useEffect(() => {
    writeStored('completed', [...completed])
  }, [completed])

  const markCompleted = useCallback((id) => {
    setCompleted((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [])

  return [completed, markCompleted]
}
