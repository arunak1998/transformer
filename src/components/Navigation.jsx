import { useRef } from 'react'
import { CHAPTERS, progressLabel } from '../lib/chapters'

const NUMBERED = CHAPTERS.filter((c) => c.num) // the numbered chapters, 00–10

const fractionDone = (index) => index / (CHAPTERS.length - 1)

// The list of chapters with a tick for each finished one. Used by the sidebar and the phone sheet.
function ChapterList({ route, completed, onPick }) {
  return (
    <ol className="toc">
      {CHAPTERS.map((c) => {
        const current = c.id === route
        const done = completed.has(c.id)
        return (
          <li key={c.id}>
            <a
              href={`#${c.id}`}
              className={`toc-link ${current ? 'current' : ''} ${done ? 'done' : ''}`}
              aria-current={current ? 'page' : undefined}
              onClick={onPick}
            >
              <span className="toc-num" aria-hidden="true">{c.num || c.mark || '·'}</span>
              <span className="toc-label">{c.label}</span>
              {done && (
                <span className="toc-tick" role="img" aria-label="finished">✓</span>
              )}
            </a>
          </li>
        )
      })}
    </ol>
  )
}

// Both labels are always there and CSS shows the one for the current theme, so the
// ready-made HTML matches every reader's first draw, whatever theme they saved.
// `compact`: just the sun or moon icon (the words stay readable to screen readers).
export function ThemeToggle({ onToggle, compact = false }) {
  const label = (text) => <span className={compact ? 'sr-only' : undefined}>{text}</span>
  return (
    <button type="button" className={`theme-toggle ${compact ? 'compact' : ''}`} onClick={onToggle} title="Switch between dark and light mode">
      <span className="when-dark"><span aria-hidden="true">☀</span>{label('Switch to light mode')}</span>
      <span className="when-light"><span aria-hidden="true">☾</span>{label('Switch to dark mode')}</span>
    </button>
  )
}

function Track({ index }) {
  return (
    <span className="progress-track" aria-hidden="true">
      <span style={{ width: `${fractionDone(index) * 100}%` }} />
    </span>
  )
}

// Desktop: a fixed sidebar with every chapter.
export function Sidebar({ route, completed, onToggleTheme }) {
  const finished = NUMBERED.filter((c) => completed.has(c.id)).length
  return (
    <aside className="sidebar">
      <a className="brand" href="#start">How Transformers Work</a>
      <nav aria-label="Chapters">
        <ChapterList route={route} completed={completed} />
      </nav>
      <div className="sidebar-foot">
        <span className="muted small">{finished} of {NUMBERED.length} chapters finished</span>
        <ThemeToggle onToggle={onToggleTheme} compact />
      </div>
    </aside>
  )
}

// Desktop: "Chapter 3 of 10 · Positional encoding" above the content, with a thin bar.
export function ProgressHeader({ chapter, index }) {
  return (
    <div className="progress-header">
      <span className="progress-label">{progressLabel(chapter)}</span>
      <Track index={index} />
    </div>
  )
}

// Phone: a bar at the bottom of the screen that opens the chapter list as a sheet.
export function MobileNav({ chapter, index, route, completed, onToggleTheme }) {
  const dialog = useRef(null)
  const open = () => dialog.current.showModal()
  const close = () => dialog.current.close()

  return (
    <>
      <button type="button" className="mobile-bar" onClick={open} aria-haspopup="dialog">
        <span className="mobile-bar-row">
          <span className="progress-label">{progressLabel(chapter)}</span>
          <span className="mobile-bar-open">Chapters <span aria-hidden="true">▴</span></span>
        </span>
        <Track index={index} />
      </button>

      <dialog ref={dialog} className="sheet" aria-label="Chapters" onClick={(e) => e.target === dialog.current && close()}>
        <div className="sheet-body">
          <div className="sheet-head">
            <b>Chapters</b>
            <button type="button" className="icon-btn" onClick={close} aria-label="Close the chapter list">✕</button>
          </div>
          <ChapterList route={route} completed={completed} onPick={close} />
          <ThemeToggle onToggle={onToggleTheme} />
        </div>
      </dialog>
    </>
  )
}
