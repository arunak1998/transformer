import { useState } from 'react'
import Section from '../components/Section'
import Callout from '../components/Callout'
import DataBadge from '../components/DataBadge'
import MathBlock from '../components/MathBlock'
import Matrix from '../components/Matrix'
import { useRunningExample } from '../state/RunningExample'
import VectorStrip from '../components/VectorStrip'
import WordChip from '../components/WordChip'
const SPEEDS = [1, 0.45, 0.2] // how fast each "wheel" turns: fast, medium, slow
const ROWS = 10

// Smooth code for a position: sin and cos of each wheel → 6 numbers in [-1, 1].
const smoothCode = (pos) => SPEEDS.flatMap((s) => [Math.sin(pos * s), Math.cos(pos * s)])
// Lamp code: the position written in binary (fast lamp on the right).
const lampCode = (pos) => [(pos >> 2) & 1, (pos >> 1) & 1, pos & 1]

const WORD_MEANING = {
  The: [0.1, -0.2, 0.8, 0.3, -0.5, 0.4],
  cat: [0.9, 0.3, 0.7, -0.4, 0.2, -0.6],
  sat: [0.4, 0.9, -0.3, 0.6, -0.2, 0.1],
  down: [-0.5, 0.7, 0.2, 0.9, 0.5, -0.3],
}
const SENTENCE = ['The', 'cat', 'sat', 'down']

/* ---------- 1. the problem ---------- */

function OrderDemo() {
  const [tagsOn, setTagsOn] = useState(false)
  const sentences = [['dog', 'bites', 'man'], ['man', 'bites', 'dog']]

  return (
    <div className="panel main-panel">
      <h4>The problem: attention has no sense of order</h4>
      <p className="muted">These two sentences mean very different things. Switch position tags on and off to see what the model receives.</p>
      <div className="controls">
        <button type="button" aria-pressed={!tagsOn} className={`pill ${!tagsOn ? 'active' : ''}`} onClick={() => setTagsOn(false)}>Without position tags</button>
        <button type="button" aria-pressed={tagsOn} className={`pill ${tagsOn ? 'active' : ''}`} onClick={() => setTagsOn(true)}>With position tags</button>
      </div>
      <div className="order-grid">
        {sentences.map((words, s) => (
          <div key={s} className="order-card">
            <div className="mini-title">sentence {s + 1}</div>
            <div className="order-sentence">{words.join(' ')}</div>
            <div className="order-arrow">↓ what the model receives</div>
            <div className="order-input">
              {(tagsOn ? words : [...words].sort()).map((w, i) => (
                <WordChip key={w} word={w} className="order-token">
                  {tagsOn && <span className="order-badge" aria-label={`position ${i + 1}`}>{i + 1}</span>}
                  {w}
                </WordChip>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={`verdict ${tagsOn ? 'good' : 'bad'}`}>
        {tagsOn
          ? '✓ Different tags → different inputs. Now the model knows who bit whom.'
          : '✕ Just a bag of the same words — identical input! The model cannot tell the sentences apart.'}
      </div>
    </div>
  )
}

/* ---------- 2. a code for every position ---------- */

const MODES = {
  lamps: { label: '💡 Lamps (simple idea)', columns: ['fast', 'mid', 'slow'] },
  smooth: { label: '🌊 Smooth (what Transformers use)', columns: ['fast', '', 'mid', '', 'slow', ''] },
}

// A lamp shows 1 or 0 as well as lighting up, so it never relies on colour alone.
function Lamp({ on }) {
  return <span className={`lamp ${on ? 'on' : ''}`}>{on ? 1 : 0}</span>
}

function PositionCodes() {
  const [mode, setMode] = useState('lamps')
  const [sel, setSel] = useState(5)
  const code = mode === 'lamps' ? lampCode : smoothCode

  return (
    <div className="panel">
      <h4>The idea: give every position its own code</h4>
      <p className="muted">
        Think of a row of lamps that counts. The <b>right lamp</b> flips every step, the <b>middle</b> every 2 steps, the <b>left</b> every 4. Every
        position ends up with a different pattern, like a fingerprint. Click a row.
      </p>
      <div className="controls">
        {Object.entries(MODES).map(([key, m]) => (
          <button key={key} type="button" aria-pressed={mode === key} className={`pill ${mode === key ? 'active' : ''}`} onClick={() => setMode(key)}>{m.label}</button>
        ))}
      </div>

      <div className="codes">
        <div className="codes-head">
          <span />
          <div className="codes-cols" style={{ gridTemplateColumns: `repeat(${MODES[mode].columns.length}, 34px)` }}>
            {(mode === 'lamps' ? [...MODES.lamps.columns].reverse() : MODES.smooth.columns).map((c, i) => <span key={i}>{c}</span>)}
          </div>
        </div>
        {Array.from({ length: mode === 'lamps' ? 8 : ROWS }, (_, p) => {
          const values = code(p)
          return (
            <button key={p} type="button" aria-pressed={p === sel} className={`codes-row ${p === sel ? 'on' : ''}`} onClick={() => setSel(p)}>
              <span className="codes-pos">position {p}</span>
              <div className="codes-cols" style={{ gridTemplateColumns: `repeat(${values.length}, 34px)` }}>
                {mode === 'lamps' ? values.map((v, i) => <Lamp key={i} on={v === 1} />) : <VectorStrip values={values} limit={1} compact showValues={false} />}
              </div>
            </button>
          )
        })}
      </div>

      <p className="muted small">
        {mode === 'lamps'
          ? 'Position 5 = lamps on-off-on (binary 101). No two rows are the same.'
          : 'Same idea, but instead of on/off each lamp glides smoothly up and down (bar up = positive, down = negative, longer = stronger). Nearby positions get similar codes, far ones differ, so the model can sense “close” and “far”.'}
      </p>
      <DataBadge kind="computed">
        {mode === 'lamps' ? 'Binary counting.' : 'Real sine and cosine, but only 3 hand-picked speeds. The full formula is at the bottom of this chapter.'}
      </DataBadge>
    </div>
  )
}

/* ---------- 3. stamp the code on the word ---------- */

function AddTag() {
  const [wi, setWi] = useState(1)
  const word = SENTENCE[wi]
  const meaning = WORD_MEANING[word]
  const tag = smoothCode(wi + 1)
  const sum = meaning.map((v, i) => v + tag[i])

  return (
    <div className="panel">
      <h4>Stamp the code onto the word</h4>
      <p className="muted">The word’s meaning and the position code are simply added together. Pick a word:</p>
      <div className="pos-words">
        {SENTENCE.map((w, i) => (
          <WordChip key={w} as="button" type="button" word={w} active={i === wi} aria-pressed={i === wi} className="pos-word" onClick={() => setWi(i)}>
            <span className="order-badge" aria-label={`position ${i + 1}`}>{i + 1}</span>
            {w}
          </WordChip>
        ))}
      </div>
      <div className="stamp">
        <div className="stamp-item">
          <VectorStrip values={meaning} limit={2} caption={`Meaning of “${word}”`} />
        </div>
        <span className="op big-op" aria-hidden="true">+</span>
        <div className="stamp-item">
          <VectorStrip values={tag} limit={2} caption={`Code for position ${wi + 1}`} />
        </div>
        <span className="op big-op" aria-hidden="true">=</span>
        <div className="stamp-item result">
          <VectorStrip values={sum} limit={2} caption={`“${word}” at position ${wi + 1}`} />
        </div>
      </div>
      <p className="muted small">
        Click through the words: the meaning stays, but the stamp changes, so each word enters the model knowing both <b>what</b> it is and <b>where</b> it sits.
      </p>
      <DataBadge>The word meanings are hand-made. The position codes are computed with sine and cosine.</DataBadge>
    </div>
  )
}

const SHOWN_POSITIONS = 10

// GPT-2 learns its position vectors. How alike are the vectors of two positions?
function RealPositions() {
  const { shared } = useRunningExample()
  const sims = shared.positionSimilarity.slice(0, SHOWN_POSITIONS).map((row) => row.slice(0, SHOWN_POSITIONS))
  const labels = sims.map((_, i) => `pos ${i}`)
  return (
    <div className="panel">
      <h4>In a real model: GPT-2’s position vectors</h4>
      <p className="muted">
        GPT-2 doesn’t use sine waves: it <b>learns</b> one vector of 768 numbers for each of its 1,024 positions. Each cell compares two positions
        (1 = identical direction). Look along a row: nearby positions are more alike than far ones.
      </p>
      <div className="visual-scroll">
        <Matrix data={sims} rowLabels={labels} colLabels={labels.map((_, i) => String(i))} digits={2} cellWidth={50} maxValue={1} />
      </div>
      <p className="muted small">Position 0 stands apart from the rest: the first token is special in GPT-2 (see the attention sink in chapter 5).</p>
      <DataBadge kind="computed">Real cosine similarities between GPT-2’s learned position vectors.</DataBadge>
    </div>
  )
}

export default function Positional() {
  return (
    <Section
      id="positional"
      num="03"
      kicker="Step 3 · Where is each word?"
      title="Positional Encoding"
      lead="Attention looks at all words at once, like a bag of words. To give it a sense of order, every word gets a position code added to its numbers: a fingerprint of where it sits."
    >
      <OrderDemo />
      <PositionCodes />
      <AddTag />

      <MathBlock
        tex={'PE_{(pos,\\,2i)}=\\sin\\!\\Big(\\tfrac{pos}{10000^{2i/d}}\\Big)\\qquad PE_{(pos,\\,2i+1)}=\\cos\\!\\Big(\\tfrac{pos}{10000^{2i/d}}\\Big)\\qquad \\mathbf x_{pos}=\\mathbf e_{pos}+PE_{pos}'}
        symbols={[
          ['pos', 'the position in the sentence: 0, 1, 2, …'],
          ['i', 'which pair of numbers: early pairs change fast with position, later pairs slowly, like the lamps'],
          ['d', 'numbers per token (512 in the original Transformer)'],
          ['\\mathbf e_{pos}', 'the token’s embedding, to which the code is added'],
        ]}
      >
        <p className="muted small">This is the original Transformer’s recipe. The smooth codes above use it with just 3 speeds.</p>
      </MathBlock>

      <RealPositions />

      <Callout type="note" title="Other ways to mark position">
        The original Transformer adds the sine and cosine codes above. GPT-2 learns its own position vectors. Many newer models use RoPE, which
        rotates the Query and Key vectors by an angle that depends on the position.
      </Callout>
    </Section>
  )
}
