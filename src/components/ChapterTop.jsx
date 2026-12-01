import { useEffect, useRef } from 'react'
import { useRunningExample } from '../state/RunningExample'
import { SENTENCES } from '../lib/sentences'
import { continuesWord, tokenLabel } from '../lib/gpt2'
import WordChip from './WordChip'

// The road from text to the next token. Each stop opens the chapter that explains it.
const PIPELINE = [
  { label: 'Text → tokens', chapter: 'tokenizer' },
  { label: 'Embeddings', chapter: 'embeddings' },
  { label: '+ Position', chapter: 'positional' },
  { label: 'Attention', chapter: 'attention' },
  { label: 'Multi-head', chapter: 'multihead' },
  { label: 'Feed-forward', chapter: 'encoder' },
  { label: 'Decoder', chapter: 'decoder' },
  { label: 'Next token', chapter: 'generation' },
]

function PipelineMap({ route }) {
  const nav = useRef(null)

  // On narrow screens the map scrolls sideways: bring the current stop into view.
  useEffect(() => {
    const here = nav.current.querySelector('.here')
    if (here) nav.current.scrollLeft = here.offsetLeft - (nav.current.clientWidth - here.clientWidth) / 2
  }, [route])

  return (
    <nav ref={nav} className="pipeline" aria-label="Where this chapter sits in the Transformer">
      <ol>
        {PIPELINE.map((stop, i) => {
          const here = stop.chapter === route
          return (
            <li key={stop.label}>
              {i > 0 && <span className="pipeline-arrow" aria-hidden="true">→</span>}
              <a href={`#${stop.chapter}`} className={`pipeline-stop ${here ? 'here' : ''}`} aria-current={here ? 'step' : undefined}>
                {here && <span aria-hidden="true">● </span>}
                {stop.label}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function SentencePicker() {
  const { slug, setSlug, data } = useRunningExample()
  return (
    <div className="sentence-bar">
      <label className="sentence-select">
        <span>Running example</span>
        <select value={slug} onChange={(e) => setSlug(e.target.value)}>
          {SENTENCES.map((s) => <option key={s.slug} value={s.slug}>{s.text}</option>)}
        </select>
      </label>
      <div className="sentence-tokens" aria-label={`GPT-2 reads it as ${data.tokens.length} tokens`}>
        {data.tokens.map((t, i) => (
          <WordChip key={i} word={tokenLabel(t.text)} className={continuesWord(t.text, i) ? 'cont' : ''} />
        ))}
        <span className="muted small">{data.tokens.length} GPT-2 tokens</span>
      </div>
    </div>
  )
}

// Shown above every chapter: the running example and where we are in the pipeline.
export default function ChapterTop({ route }) {
  return (
    <div className="chapter-top">
      <SentencePicker />
      <PipelineMap route={route} />
    </div>
  )
}
