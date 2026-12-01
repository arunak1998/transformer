import { useState } from 'react'
import Section from '../components/Section'
import DataBadge from '../components/DataBadge'
import WordChip, { SvgWordChip } from '../components/WordChip'
import { continuesWord, percent, tokenLabel } from '../lib/gpt2'
import cat from '../data/gpt2/cat.json'

// One basic idea: what it is, a small picture, and where the guide uses it.
function Concept({ n, title, idea, usedIn, children }) {
  return (
    <article className="panel concept">
      <header className="concept-head">
        <span className="concept-n" aria-hidden="true">{n}</span>
        <div>
          <h3>{title}</h3>
          <p className="concept-idea">{idea}</p>
        </div>
      </header>
      {children}
      <p className="concept-used">
        More in:{' '}
        {usedIn.map(([label, id], i) => (
          <span key={id}>
            {i > 0 && ', '}
            <a href={`#${id}`}>{label}</a>
          </span>
        ))}
      </p>
    </article>
  )
}

/* 1 · text becomes numbers */
function TokensIdea() {
  return (
    <>
      <div className="concept-row">
        {cat.tokens.map((t, i) => (
          <div key={i} className="real-token">
            <WordChip word={tokenLabel(t.text)} className={continuesWord(t.text, i) ? 'cont' : ''} />
            <span className="mono small">{t.id}</span>
          </div>
        ))}
      </div>
      <DataBadge kind="computed">GPT-2’s real pieces and ID numbers. Notice “licked” became two pieces.</DataBadge>
    </>
  )
}

/* 2 · embeddings: a map of meaning */
// Hand-placed so the idea is easy to see. Real embeddings have hundreds of numbers, not 2.
const MAP = [
  { word: 'cat', at: [0.66, 0.86] },
  { word: 'dog', at: [0.88, 0.92] },
  { word: 'lion', at: [0.78, 0.68] },
  { word: 'king', at: [0.1, 0.8] },
  { word: 'queen', at: [0.3, 0.74] },
  { word: 'prince', at: [0.26, 0.95] },
  { word: 'apple', at: [0.1, 0.25] },
  { word: 'banana', at: [0.3, 0.12] },
  { word: 'orange', at: [0.32, 0.32] },
  { word: 'car', at: [0.68, 0.14] },
  { word: 'bus', at: [0.9, 0.24] },
  { word: 'train', at: [0.9, 0.04] },
]
const SIZE = { w: 460, h: 280, pad: 40 }
const toX = (x) => SIZE.pad + x * (SIZE.w - 2 * SIZE.pad)
const toY = (y) => SIZE.h - SIZE.pad - y * (SIZE.h - 2 * SIZE.pad)
const distance = (a, b) => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1])

function EmbeddingIdea() {
  const [sel, setSel] = useState(0)
  const me = MAP[sel]
  const nearest = MAP.filter((w) => w !== me).sort((a, b) => distance(me, a) - distance(me, b)).slice(0, 2)

  return (
    <>
      <div className="focus-row">
        <span className="muted">Pick a word:</span>
        {MAP.map((w, i) => (
          <WordChip key={w.word} as="button" type="button" word={w.word} active={i === sel} aria-pressed={i === sel} onClick={() => setSel(i)} />
        ))}
      </div>
      <div className="meaning-map-wrap">
        <svg viewBox={`0 0 ${SIZE.w} ${SIZE.h}`} className="meaning-map" role="img"
          aria-label={`A map of meaning. ${me.word} is closest to ${nearest.map((w) => w.word).join(' and ')}.`}>
          <rect x="1" y="1" width={SIZE.w - 2} height={SIZE.h - 2} rx="14" className="map-bg" />
          {nearest.map((w) => (
            <line key={w.word} x1={toX(me.at[0])} y1={toY(me.at[1])} x2={toX(w.at[0])} y2={toY(w.at[1])} className="map-link" />
          ))}
          {MAP.map((w, i) => (
            <SvgWordChip key={w.word} word={w.word} x={toX(w.at[0])} y={toY(w.at[1]) - 15} width={70} height={30} active={i === sel} />
          ))}
        </svg>
        <div className="meaning-card">
          <WordChip word={me.word} active />
          <p className="mono">= [{me.at[0].toFixed(2)}, {me.at[1].toFixed(2)}]</p>
          <p className="muted small">Its embedding is just these two numbers: where it sits on the map.</p>
          <p>Closest: <b>{nearest.map((w) => w.word).join(', ')}</b></p>
        </div>
      </div>
      <DataBadge>A hand-made map with 2 numbers per word, so it can be drawn. GPT-2 uses 768 numbers per token, learned in training.</DataBadge>
    </>
  )
}

/* 3 · a model is a box of adjustable numbers */
const LAYERS = [3, 5, 5, 2]
const netX = (l) => 40 + l * 120
const netY = (l, i) => 20 + ((i + 0.5) * 160) / LAYERS[l]

function ModelIdea() {
  return (
    <svg viewBox="0 0 440 200" className="tiny-net" role="img" aria-label="Numbers go in on the left, pass through many connections, and come out on the right.">
      {LAYERS.slice(0, -1).flatMap((n, l) =>
        Array.from({ length: n }, (_, i) =>
          Array.from({ length: LAYERS[l + 1] }, (_, j) => (
            <line key={`${l}-${i}-${j}`} x1={netX(l)} y1={netY(l, i)} x2={netX(l + 1)} y2={netY(l + 1, j)} className="net-wire" />
          )),
        ),
      )}
      {LAYERS.map((n, l) => Array.from({ length: n }, (_, i) => <circle key={`${l}-${i}`} cx={netX(l)} cy={netY(l, i)} r="8" className="net-dot" />))}
      <text x={netX(0)} y="196" textAnchor="middle" className="side-label">numbers in</text>
      <text x={netX(1.5)} y="196" textAnchor="middle" className="side-label">every line is an adjustable number</text>
      <text x={netX(3)} y="196" textAnchor="middle" className="side-label">numbers out</text>
    </svg>
  )
}

/* 4 · learning from mistakes */
const LOOP = [
  ['Guess', '“The ___ licked its paw.” The model guesses “dog”.'],
  ['Check', 'The real word was “cat”. That’s a mistake.'],
  ['Adjust', 'Every number in the model moves a tiny bit, so “cat” gets more likely next time.'],
  ['Repeat', 'Billions of times, on huge amounts of text.'],
]

function LearningIdea() {
  return (
    <ol className="loop">
      {LOOP.map(([step, text]) => (
        <li key={step}>
          <b>{step}</b>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  )
}

/* 5 · predicting the next word */
const NEXT = cat.next[4] // after "The cat licked its"

function NextWordIdea() {
  return (
    <>
      <p className="mono">The cat licked its <span className="muted">___ ?</span></p>
      <div className="dnext">
        {NEXT.top.slice(0, 5).map(([token, p]) => (
          <div key={token} className="dnext-row">
            <span className="mono">{tokenLabel(token)}</span>
            <div className="dnext-track"><div style={{ width: percent(p / NEXT.top[0][1]) }} /></div>
            <b className="mono">{percent(p, 1)}</b>
          </div>
        ))}
      </div>
      <p className="muted small">Every possible next word gets a chance, and all the chances add up to 100%. Pick one, add it, and guess again.</p>
      <DataBadge kind="computed">Real GPT-2 guesses.</DataBadge>
    </>
  )
}

export default function Basics() {
  return (
    <Section
      id="basics"
      kicker="Before you start · about 5 minutes"
      title="Five ideas you need first"
      lead="You don’t need any math to begin. These five ideas are the whole foundation; every chapter after this builds on them."
    >
      <div className="concepts">
        <Concept n="1" title="Computers only understand numbers" usedIn={[['Tokenizer', 'tokenizer']]}
          idea="So text is cut into small pieces called tokens, and every token gets an ID number.">
          <TokensIdea />
        </Concept>

        <Concept n="2" title="An embedding puts every word on a map of meaning" usedIn={[['Embeddings', 'embeddings']]}
          idea="An ID says nothing about meaning. So each token also gets a list of numbers, its embedding, like coordinates on a map. Words with similar meanings sit close together.">
          <EmbeddingIdea />
        </Concept>

        <Concept n="3" title="A model is a big box of adjustable numbers" usedIn={[['Encoder block', 'encoder']]}
          idea="Numbers go in, get multiplied and added by many adjustable numbers called weights, and new numbers come out. GPT-2 small has 124 million of them.">
          <ModelIdea />
        </Concept>

        <Concept n="4" title="It learns from its mistakes" usedIn={[['Generation', 'generation']]}
          idea="Nobody types the weights in. The model starts random and gets a little better with every mistake.">
          <LearningIdea />
        </Concept>

        <Concept n="5" title="A language model predicts the next word" usedIn={[['Decoder', 'decoder'], ['Generation', 'generation']]}
          idea="That is its only job. Everything a Transformer does, attention included, helps it make this one guess well.">
          <NextWordIdea />
        </Concept>
      </div>
    </Section>
  )
}
