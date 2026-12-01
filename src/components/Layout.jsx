import { Sidebar, ProgressHeader, MobileNav } from './Navigation'
import { CHAPTERS, chapterIndex } from '../lib/chapters'

function Credits() {
  return (
    <footer className="credits">
      Prepared by <b>Arunkumar Ravichandran</b> · Based on “Attention Is All You Need”
    </footer>
  )
}

// The page frame: sidebar, progress, the chapter itself, phone navigation.
export default function Layout({ route, completed, onToggleTheme, children }) {
  const index = chapterIndex(route)
  const chapter = CHAPTERS[index]
  const nav = { route, completed, onToggleTheme }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Sidebar {...nav} />
      <div className="content">
        <ProgressHeader chapter={chapter} index={index} />
        {children}
        <Credits />
      </div>
      <MobileNav {...nav} chapter={chapter} index={index} />
    </div>
  )
}
