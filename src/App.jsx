import { Suspense, lazy, useCallback, useEffect, useRef } from 'react'
import Layout from './components/Layout'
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

// Each chapter is its own file, loaded when first needed, so the start screen stays light.
const LOADERS = {
  basics: () => import('./sections/Basics'),
  overview: () => import('./sections/Overview'),
  tokenizer: () => import('./sections/Tokenizer'),
  embeddings: () => import('./sections/Embeddings'),
  positional: () => import('./sections/Positional'),
  attention: () => import('./sections/SelfAttention'),
  multihead: () => import('./sections/MultiHead'),
  encoder: () => import('./sections/EncoderBlock'),
  decoder: () => import('./sections/Decoder'),
  generation: () => import('./sections/Generation'),
  recap: () => import('./sections/Recap'),
  interview: () => import('./sections/InterviewPrep'),
}

const SCREENS = {
  start: Hero,
  ...Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazy(load)])),
}

// Once the page has settled, fetch the other chapters in the background so moving between them is instant.
const preloadChapters = () => Object.values(LOADERS).forEach((load) => load())

const SITE_TITLE = 'How Transformers Work — Interactive'

// In the browser: one chapter per screen, chosen by the URL hash.
export default function App() {
  const route = useRoute()
  const toggleTheme = useTheme()
  const [completed, markCompleted] = useCompleted()
  const main = useRef(null)
  const firstRender = useRef(true)

  const index = chapterIndex(route)
  const Screen = SCREENS[route]
  const reachEnd = useCallback(() => markCompleted(route), [markCompleted, route])

  useEffect(() => {
    const id = setTimeout(preloadChapters, 2000)
    return () => clearTimeout(id)
  }, [])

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
      <Layout route={route} completed={completed} onToggleTheme={toggleTheme}>
        <main id="main" ref={main} tabIndex={-1} className="chapter" key={route}>
          {GUIDE[route] && GUIDE[route].example !== false && <ChapterTop route={route} />}
          <Suspense fallback={<p className="loading">Loading the chapter…</p>}>
            <Screen />
            <ChapterWrapUp id={route} />
          </Suspense>
          {route !== 'start' && <ChapterFooter index={index} onReachEnd={reachEnd} />}
        </main>
      </Layout>
    </RunningExampleProvider>
  )
}
