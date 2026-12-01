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

export function ThemeToggle({ theme, onToggle }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="theme-toggle" onClick={onToggle}>
      <span aria-hidden="true">{next === 'dark' ? '☾' : '☀'}</span>
      Switch to {next} mode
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
export function Sidebar({ route, completed, theme, onToggleTheme }) {
  const finished = NUMBERED.filter((c) => completed.has(c.id)).length
  return (
    <aside className="sidebar">
      <a className="brand" href="#start">How Transformers Work</a>
      <nav aria-label="Chapters">
        <ChapterList route={route} completed={completed} />
      </nav>
      <div className="sidebar-foot">
        <span className="muted small">{finished} of {NUMBERED.length} chapters finished</span>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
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
export function MobileNav({ chapter, index, route, completed, theme, onToggleTheme }) {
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
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </dialog>
    </>
  )
}
