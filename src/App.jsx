import { useCallback, useEffect, useRef } from 'react'
import { Sidebar, ProgressHeader, MobileNav } from './components/Navigation'
import ChapterFooter from './components/ChapterFooter'
import ChapterTop from './components/ChapterTop'
import { ChapterWrapUp } from './components/ChapterGuide'
import { RunningExampleProvider } from './state/RunningExample'
import { GUIDE } from './lib/chapterGuide'
import useRoute from './hooks/useRoute'
import useTheme from './hooks/useTheme'
import useCompleted from './hooks/useCompleted'
import { CHAPTERS, chapterIndex } from './lib/chapters'
import Hero from './sections/Hero'
import Basics from './sections/Basics'
import Overview from './sections/Overview'
import Tokenizer from './sections/Tokenizer'
import Embeddings from './sections/Embeddings'
import Positional from './sections/Positional'
import SelfAttention from './sections/SelfAttention'
import MultiHead from './sections/MultiHead'
import EncoderBlock from './sections/EncoderBlock'
import Decoder from './sections/Decoder'
import Generation from './sections/Generation'
import Recap from './sections/Recap'
import InterviewPrep from './sections/InterviewPrep'

const SCREENS = {
  start: Hero,
  basics: Basics,
  overview: Overview,
  tokenizer: Tokenizer,
  embeddings: Embeddings,
  positional: Positional,
  attention: SelfAttention,
  multihead: MultiHead,
  encoder: EncoderBlock,
  decoder: Decoder,
  generation: Generation,
  recap: Recap,
  interview: InterviewPrep,
}

const SITE_TITLE = 'How Transformers Work — Interactive'

function Credits() {
  return (
    <footer className="credits">
      Prepared by <b>Arunkumar Ravichandran</b> · Based on “Attention Is All You Need”
    </footer>
  )
}

// The page frame: sidebar, progress, the chapter itself, phone navigation.
function Layout({ route, completed, theme, onToggleTheme, isStatic, children }) {
  const index = chapterIndex(route)
  const chapter = CHAPTERS[index]
  const nav = { route, completed, theme, onToggleTheme }

  return (
    <div className="shell" data-static={isStatic ? '' : undefined}>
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

// In the browser: one chapter per screen, chosen by the URL hash.
export default function App() {
  const route = useRoute()
  const [theme, toggleTheme] = useTheme()
  const [completed, markCompleted] = useCompleted()
  const main = useRef(null)
  const firstRender = useRef(true)

  const index = chapterIndex(route)
  const Screen = SCREENS[route]
  const reachEnd = useCallback(() => markCompleted(route), [markCompleted, route])

  // New chapter: start at the top, update the tab title, and move keyboard focus to it.
  useEffect(() => {
    const { label } = CHAPTERS[index]
    document.title = route === 'start' ? SITE_TITLE : `${label} — How Transformers Work`
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (firstRender.current) firstRender.current = false
    else main.current.focus({ preventScroll: true })
  }, [route, index])

  return (
    <RunningExampleProvider>
      <Layout route={route} completed={completed} theme={theme} onToggleTheme={toggleTheme}>
        <main id="main" ref={main} tabIndex={-1} className="chapter" key={route}>
          {GUIDE[route] && GUIDE[route].example !== false && <ChapterTop route={route} />}
          <Screen />
          <ChapterWrapUp id={route} />
          {route !== 'start' && <ChapterFooter index={index} onReachEnd={reachEnd} />}
        </main>
      </Layout>
    </RunningExampleProvider>
  )
}

// At build time: every chapter in one HTML file, so search engines and tools that
// don't run JavaScript can read all the text. Only the start screen is visible.
export function StaticApp() {
  return (
    <Layout route="start" completed={new Set()} theme={null} onToggleTheme={() => {}} isStatic>
      <main id="main" className="chapter">
        {CHAPTERS.map(({ id }) => {
          const Screen = SCREENS[id]
          return (
            <div key={id} hidden={id !== 'start'}>
              <Screen />
              <ChapterWrapUp id={id} />
            </div>
          )
        })}
      </main>
    </Layout>
  )
}
