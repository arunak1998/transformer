import { useState } from 'react'
import Section from '../components/Section'
import Callout from '../components/Callout'
import DataBadge from '../components/DataBadge'
import VectorStrip from '../components/VectorStrip'
import WordChip from '../components/WordChip'
import MathBlock from '../components/MathBlock'
import { useRunningExample } from '../state/RunningExample'
import { continuesWord, tokenLabel } from '../lib/gpt2'
import { VOCAB } from '../lib/vocab'
import { wordColor } from '../lib/wordColors'

// Illustration: we NAME the columns so the idea is visible. Real models learn unnamed columns.
const FEATURES = ['Animal', 'Royal', 'Food', 'Vehicle', 'Big']
const TABLE = [
  { word: 'cat', id: VOCAB.indexOf('cat'), vec: [1, 0, 0, 0, 0.1] },
  { word: 'dog', id: VOCAB.indexOf('dog'), vec: [1, 0, 0, 0, 0.3] },
  { word: 'lion', id: VOCAB.indexOf('lion'), vec: [1, 0, 0, 0, 0.8] },
  { word: 'king', id: VOCAB.indexOf('king'), vec: [0.1, 1, 0, 0, 0.6] },
  { word: 'queen', id: VOCAB.indexOf('queen'), vec: [0.1, 1, 0, 0, 0.5] },
  { word: 'apple', id: VOCAB.indexOf('apple'), vec: [0, 0, 1, 0, 0.05] },
  { word: 'car', id: VOCAB.indexOf('car'), vec: [0, 0, 0, 1, 0.7] },
]
const idOf = (word) => VOCAB.indexOf(word)


function IdProblem() {
  return (
    <div className="panel">
      <h4>Why not just use the ID number?</h4>
      <p className="muted">
        Because an ID is only a label, like a locker number. Locker 41 is not “almost” locker 42, and the numbers say nothing about meaning.
      </p>
      <div className="id-row">
        {TABLE.map((t) => (
          <WordChip key={t.word} word={t.word} className="id-chip"><span>{t.word}</span><b className="mono">ID {t.id}</b></WordChip>
        ))}
      </div>
      <p className="muted small">Here “cat” = {idOf('cat')} and “dog” = {idOf('dog')} are neighbours by luck, but “lion” = {idOf('lion')} looks far away even though it is also an animal.</p>
    </div>
  )
}

function Lookup() {
  const [sel, setSel] = useState(0)
  const row = TABLE[sel]
  return (
    <div className="panel main-panel">
      <h4>The fix: each word gets a row of numbers</h4>
      <p className="muted">
        A big table stores one row per token. Each column measures something. (Here we named the columns so you can read them. In real models
        the columns are learned and have no names.) Click a word:
      </p>
      <div className="emb-layout">
        <div className="emb-table-wrap">
          <table className="emb-table">
            <thead>
              <tr><th>ID</th><th>word</th>{FEATURES.map((f) => <th key={f}>{f}</th>)}</tr>
            </thead>
            <tbody>
              {TABLE.map((t, i) => (
                <tr key={t.word} className={i === sel ? 'on' : ''} onClick={() => setSel(i)}>
                  <td className="mono muted">{t.id}</td>
                  <td>
                    <WordChip as="button" type="button" word={t.word} active={i === sel} aria-pressed={i === sel} onClick={() => setSel(i)} />
                  </td>
                  {t.vec.map((v, k) => <td key={k} className="mono" style={{ opacity: 0.35 + 0.65 * v }}>{v.toFixed(2)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="emb-arrow">→</div>
        <div className="emb-picked">
          <div className="mini-title">The model gets this for “{row.word}”</div>
          <VectorStrip values={row.vec} labels={FEATURES} limit={1} digits={2} />
        </div>
      </div>
      <DataBadge>Hand-made numbers. The column names are invented so you can read them.</DataBadge>
    </div>
  )
}

// Real GPT-2 vectors: which words point in a similar direction?
function Neighbours() {
  const { shared } = useRunningExample()
  const [sel, setSel] = useState(0)
  const ranked = shared.words
    .map((word, i) => ({ word, sim: shared.wordSimilarity[sel][i] }))
    .filter((_, i) => i !== sel)
    .sort((a, b) => b.sim - a.sim)

  return (
    <div className="panel">
      <h4>Now meaning becomes measurable</h4>
      <p className="muted">Words with similar vectors are used in similar ways. Pick a word and see which are closest in GPT-2.</p>
      <div className="focus-row">
        {shared.words.map((w, i) => (
          <WordChip key={w} as="button" type="button" word={w} active={i === sel} aria-pressed={i === sel} onClick={() => setSel(i)} />
        ))}
      </div>
      <div className="nb-list">
        {ranked.map((t) => (
          <div key={t.word} className="nb-row">
            <WordChip word={t.word} />
            <div className="nb-track"><div style={{ width: `${Math.max(0, t.sim) * 100}%`, background: wordColor(t.word) }} /></div>
            <b className="mono">{t.sim.toFixed(2)}</b>
          </div>
        ))}
      </div>
      <p className="muted small">
        Similarity here is the <b>cosine similarity</b>: it compares the direction of two vectors. 1 = the same direction, 0 = unrelated.
        Attention later uses this same idea of matching to decide which words belong together.
      </p>
      <DataBadge kind="computed">
        Real GPT-2 word vectors, all 768 numbers. All GPT-2 vectors share one big common direction, so it is removed first; otherwise every pair
        looks similar.
      </DataBadge>
    </div>
  )
}

// The real first 16 numbers of each running-example token's vector.
function RealVectors() {
  const { data } = useRunningExample()
  const [sel, setSel] = useState(Math.min(1, data.tokens.length - 1))
  const pos = Math.min(sel, data.tokens.length - 1)
  const token = data.tokens[pos]

  return (
    <div className="panel">
      <h4>What GPT-2 really stores for “{data.text}”</h4>
      <p className="muted">Each token’s row in GPT-2’s table has 768 numbers with no names. Here are the first 16. Pick a token:</p>
      <div className="focus-row">
        {data.tokens.map((t, i) => (
          <WordChip key={i} as="button" type="button" word={tokenLabel(t.text)} active={i === pos} aria-pressed={i === pos}
            className={continuesWord(t.text, i) ? 'cont' : ''} onClick={() => setSel(i)} />
        ))}
      </div>
      <div className="visual-scroll">
        <VectorStrip values={data.embedding[pos]} limit={Math.max(...data.embedding.flat().map(Math.abs))} digits={2} caption={`“${tokenLabel(token.text)}” (ID ${token.id}): numbers 1–16 of 768`} />
      </div>
      <DataBadge kind="computed">Real numbers from GPT-2’s embedding table.</DataBadge>
    </div>
  )
}

export default function Embeddings() {
  const { slug } = useRunningExample()
  return (
    <Section
      id="embeddings"
      num="02"
      kicker="Step 2 · IDs → vectors"
      title="Embeddings"
      lead="An ID number has no meaning. So the next step swaps each ID for a row of numbers that describes the word. This row is called an embedding (or vector)."
    >
      <IdProblem />
      <Lookup />
      <RealVectors key={slug} />
      <Neighbours />

      <MathBlock
        tex={'\\mathbf x_i = E[\\,t_i\\,],\\qquad E\\in\\mathbb R^{V\\times d}'}
        symbols={[
          ['t_i', 'the ID of token i'],
          ['E', 'the embedding table, learned in training: one row per token'],
          ['V', 'vocabulary size: 50,257 in GPT-2'],
          ['d', 'numbers per token: 768 in GPT-2 small'],
          ['\\mathbf x_i', 'token i’s vector: simply row t_i of the table'],
        ]}
      />

      <Callout type="note" title="In a real model">
        There are hundreds or thousands of columns (GPT-3 uses 12,288), and nobody chooses what they measure. The whole table starts random and is
        <b> learned during training</b>, so words used in similar ways end up with similar rows.
      </Callout>
    </Section>
  )
}
