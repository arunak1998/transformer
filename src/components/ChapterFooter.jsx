import { useEffect, useRef } from 'react'
import { CHAPTERS } from '../lib/chapters'

// Back / Next links at the end of a chapter. Reaching them marks the chapter as finished.
export default function ChapterFooter({ index, onReachEnd }) {
  const ref = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && onReachEnd(), { threshold: 0.6 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [onReachEnd])

  const prev = CHAPTERS[index - 1]
  const next = CHAPTERS[index + 1]

  return (
    <nav ref={ref} className="chapter-footer" aria-label="Previous and next chapter">
      {prev ? (
        <a className="pager prev" href={`#${prev.id}`}>
          <span className="pager-hint">Back</span>
          {prev.label}
        </a>
      ) : <span />}
      {next && (
        <a className="pager next" href={`#${next.id}`}>
          <span className="pager-hint">Next</span>
          {next.label}
        </a>
      )}
    </nav>
  )
}
