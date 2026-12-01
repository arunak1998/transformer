import { useEffect, useState } from 'react'
import Section from '../components/Section'
import Callout from '../components/Callout'
import AttentionLines from '../components/AttentionLines'
import DataBadge from '../components/DataBadge'
import GptWriter from '../components/GptWriter'
import MathBlock from '../components/MathBlock'
import WordChip from '../components/WordChip'
import { useRunningExample } from '../state/RunningExample'
import { tokenLabels } from '../lib/gpt2'

const SOURCE = ['the', 'cat', 'sleeps']
const DEC_WORDS = ['<bos>', 'le', 'chat', 'dort']

// Illustrative numbers: how the newest written word looks back at the words so far.
const LOOK_BACK = [[1], [0.3, 0.7], [0.15, 0.25, 0.6], [0.1, 0.15, 0.3, 0.45]]
// Illustrative numbers: how it looks at the English words.
const LOOK_SOURCE = [[0.7, 0.2, 0.1], [0.1, 0.8, 0.1], [0.05, 0.15, 0.8], [0.2, 0.2, 0.6]]
// Illustrative next-word guesses.
const NEXT_WORD = [
  [['le', 0.78], ['la', 0.09], ['un', 0.06], ['other', 0.07]],
  [['chat', 0.85], ['chien', 0.08], ['noir', 0.04], ['other', 0.03]],
  [['dort', 0.82], ['mange', 0.1], ['est', 0.05], ['other', 0.03]],
  [['<eos>', 0.7], ['.', 0.2], ['profondément', 0.07], ['other', 0.03]],
]

const STAGES = [
  { title: 'Look back', color: 'var(--dec)' },
  { title: 'Look at the source', color: 'var(--enc)' },
  { title: 'Think', color: 'var(--v)' },
  { title: 'Pick the word', color: 'var(--accent)' },
]

const CAPTIONS = [
  (w) => `Masked attention: “${w}” rereads the words already written. Words that don’t exist yet are locked out — no peeking at the future.`,
  (w) => `Cross-attention: “${w}” checks the encoder’s notes about the English sentence. Thicker line = more important for the next word.`,
  () => 'Feed-forward: a small neural network mixes everything that was gathered. No new looking, just thinking.',
  () => 'Linear + softmax: every word in the vocabulary gets a probability. The best one is written down, and the loop starts again.',
]

function Chips({ words, ghost }) {
  return (
    <div className="dchips">
      {words.map((w, i) => <WordChip key={i} word={w} />)}
      {ghost && <span className="wchip ghost" aria-label="next word, not written yet">?</span>}
    </div>
  )
}

function ThinkingNet() {
  const layers = [4, 6, 4]
  const x = (l) => 70 + l * 190
  const y = (l, i) => 20 + ((i + 0.5) * 130) / layers[l]
  return (
    <svg viewBox="0 0 450 170" className="think-net">
      {layers.slice(0, -1).flatMap((n, l) =>
        Array.from({ length: n }, (_, i) =>
          Array.from({ length: layers[l + 1] }, (_, j) => (
            <line key={`${l}-${i}-${j}`} x1={x(l)} y1={y(l, i)} x2={x(l + 1)} y2={y(l + 1, j)} className="think-line" style={{ animationDelay: `${(i + j) * 0.12}s` }} />
          )),
        ),
      )}
      {layers.map((n, l) => Array.from({ length: n }, (_, i) => <circle key={`${l}-${i}`} cx={x(l)} cy={y(l, i)} r="9" className="think-dot" />))}
      <text x={x(0)} y="166" textAnchor="middle" className="side-label">gathered info</text>
      <text x={x(2)} y="166" textAnchor="middle" className="side-label">ready to choose</text>
    </svg>
  )
}

function NextWordBars({ t }) {
  const rows = NEXT_WORD[t]
  return (
    <div className="dnext">
      {rows.map(([word, p], i) => (
        <div key={word} className={`dnext-row ${i === 0 ? 'win' : ''}`}>
          <span className="mono">{word}</span>
          <div className="dnext-track"><div style={{ width: `${p * 100}%` }} /></div>
          <b className="mono">{Math.round(p * 100)}%</b>
        </div>
      ))}
    </div>
  )
}

// The main interactive: write the French sentence one word at a time.
function WriteTheSentence() {
  const [tick, setTick] = useState(0) // 4 stages per word → 16 ticks
  const [playing, setPlaying] = useState(false)
  const t = Math.floor(tick / 4)
  const stage = tick % 4
  const written = DEC_WORDS.slice(0, t + 1)
  const lastWord = written[written.length - 1]

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setTick((k) => {
        if (k >= 15) {
          setPlaying(false)
          return k
        }
        return k + 1
      })
    }, 2800)
    return () => clearInterval(id)
  }, [playing])

  const goStage = (i) => { setPlaying(false); setTick(t * 4 + i) }
  const addWord = () => { setPlaying(false); setTick(Math.min(15, (t + 1) * 4)) }
  const restart = () => { setPlaying(false); setTick(0) }
  const play = () => { setTick(0); setPlaying(true) }
  const done = t === 3 && stage === 3

  return (
    <div className="panel">
      <h4>Watch the decoder write: “the cat sleeps” → French</h4>

      <div className="dstate">
        <div>
          <div className="mini-title">Encoder’s notes on the input</div>
          <Chips words={SOURCE} />
        </div>
        <div>
          <div className="mini-title">Written so far</div>
          <Chips words={t === 0 ? ['<bos>'] : written} ghost={!done} />
        </div>
      </div>

      <div className="xp-steps">
        {STAGES.map((s, i) => (
          <button key={s.title} type="button" aria-current={i === stage ? 'step' : undefined} className={`xp-step ${i === stage ? 'on' : ''} ${i < stage ? 'done' : ''}`} style={{ '--c': s.color }} onClick={() => goStage(i)}>
            <span>{i < stage ? '✓' : i + 1}</span>{s.title}
          </button>
        ))}
        <button type="button" className="btn small-btn" onClick={play}>▶ Play all</button>
        <button type="button" className="btn ghost small-btn" onClick={restart} style={{ marginLeft: 0 }} aria-label="Start again">↺</button>
      </div>

      <div className="xp-caption" style={{ '--c': STAGES[stage].color }} aria-live="polite">{CAPTIONS[stage](lastWord)}</div>

      <div className="dstage">
        {stage === 0 && (
          <AttentionLines tokens={DEC_WORDS} weights={[...LOOK_BACK[t], 0, 0, 0].slice(0, 4)} source={`“${lastWord}”`} lockedFrom={t + 1} color="var(--dec)" />
        )}
        {stage === 1 && <AttentionLines tokens={SOURCE} weights={LOOK_SOURCE[t]} source={`“${lastWord}”`} color="var(--enc)" />}
        {stage === 2 && <ThinkingNet />}
        {stage === 3 && (
          <>
            <NextWordBars t={t} />
            <div className="center">
              {done ? (
                <div className="verdict good">✓ <b>&lt;eos&gt;</b> means “stop”. The sentence is finished: <b>le chat dort</b></div>
              ) : (
                <button type="button" className="btn" onClick={addWord}>Write “{NEXT_WORD[t][0][0]}” and continue →</button>
              )}
            </div>
          </>
        )}
      </div>
      <DataBadge>Hand-written attention shares and word probabilities, showing the typical pattern.</DataBadge>
    </div>
  )
}

function SeeGrid({ words, masked }) {
  return (
    <div className="see-grid" style={{ gridTemplateColumns: `90px repeat(${words.length}, 56px)` }}>
      <div />
      {words.map((w, j) => <div key={j} className="see-head">{w}</div>)}
      {words.map((row, i) => (
        <div key={i} className="see-row">
          <div className="see-head left">{row}</div>
          {words.map((col, j) => {
            const ok = !masked || j <= i
            return <div key={j} className={`see-cell ${ok ? 'yes' : 'no'}`} aria-label={`${row} ${ok ? 'can' : 'cannot'} see ${col}`}>{ok ? '✓' : '✕'}</div>
          })}
        </div>
      ))}
    </div>
  )
}

function MaskTrick() {
  const { data } = useRunningExample()
  const [masked, setMasked] = useState(true)
  return (
    <div className="panel">
      <h4>The mask, in one picture</h4>
      <p className="muted">
        Each row is a token, and ✓ marks the tokens it may look at. In a GPT-style model every token may only look <b>left</b>, at earlier tokens.
      </p>
      <div className="controls">
        <button type="button" aria-pressed={masked} className={`pill ${masked ? 'active' : ''}`} onClick={() => setMasked(true)}>GPT / decoder (masked)</button>
        <button type="button" aria-pressed={!masked} className={`pill ${!masked ? 'active' : ''}`} onClick={() => setMasked(false)}>BERT / encoder (sees everything)</button>
      </div>
      <div className="visual-scroll"><SeeGrid words={tokenLabels(data)} masked={masked} /></div>
      <p className="muted small">
        Why bother? In training the model is shown the whole sentence at once. The mask hides the answer from each position, so every position
        still has to predict its next token honestly, and all positions are practised in parallel.
      </p>
    </div>
  )
}

export default function Decoder() {
  const { slug } = useRunningExample()
  return (
    <Section
      id="decoder"
      num="07"
      kicker="Step 7 · The Decoder"
      title="The decoder: the writer"
      lead="ChatGPT-style models are a stack of decoder blocks and nothing else. Each block lets every token look back at the tokens before it, then think. At the end, every position guesses the token that comes next."
    >
      <div className="grid-3">
        <div className="card"><h4>1 · Look back</h4><p>Masked self-attention: read the tokens written so far, never the ones after.</p></div>
        <div className="card"><h4>2 · Think</h4><p>A feed-forward network digests what was gathered, one token at a time.</p></div>
        <div className="card"><h4>3 · Guess the next token</h4><p>After 12 blocks of 1 and 2, score every token in the vocabulary.</p></div>
      </div>

      <GptWriter key={slug} />
      <MaskTrick />

      <MathBlock
        tex={'\\text{Attention}=\\text{softmax}\\!\\Big(\\frac{QK^{\\top}}{\\sqrt{d_k}}+M\\Big)V,\\qquad M_{ij}=\\begin{cases}0&j\\le i\\\\-\\infty&j>i\\end{cases}'}
        symbols={[
          ['M', 'the mask: 0 where looking is allowed, −∞ for later tokens'],
          ['-\\infty', 'after softmax, e^{−∞} = 0, so later tokens get exactly 0% attention'],
        ]}
      />

      <Callout type="note" title="Where did the encoder go?">
        The original Transformer was built for translation: an encoder read the English sentence, and the decoder also looked at the encoder’s
        notes (cross-attention) while writing French. GPT drops the encoder and the cross-attention. BERT does the opposite and keeps only the
        encoder. The translation version is below.
      </Callout>

      <details className="more">
        <summary>Explore more: the original encoder–decoder, translating to French (hand-made)</summary>
        <WriteTheSentence />
        <Callout type="intuition" title="Query, Key, Value: same idea, two sources">
          Both “look” steps use the Query / Key / Value attention you already know. In <b>look back</b>, Q, K and V all come from the decoder’s own
          words. In <b>look at the source</b>, the Query comes from the decoder, but the Keys and Values come from the encoder’s notes.
        </Callout>
      </details>
    </Section>
  )
}
