import { useEffect, useState } from 'react'
import useReducedMotion from '../hooks/useReducedMotion'
import { SvgWordChip } from './WordChip'
import DataBadge from './DataBadge'
import cat from '../data/gpt2/cat.json'
import { percent, tokenLabel } from '../lib/gpt2'

// A looping mini-Transformer on real GPT-2 numbers: read → attend → predict → write.
// GPT-2 reads "The cat licked its" as 5 tokens, then guesses what comes next.
const PROMPT_LENGTH = 5 // The · cat · l · icked · its
const TOKENS = cat.tokens.slice(0, PROMPT_LENGTH).map((t, i) => ({ text: tokenLabel(t.text), x: 50 + i * 90 }))
const LAST = PROMPT_LENGTH - 1
const FOCUS = cat.heads.find((h) => h.kind === 'focus')
const ATTENTION = cat.attention[FOCUS.layer][FOCUS.head][LAST] // how much "its" looks at each token
const NEXT = cat.next[LAST]
const GUESSES = NEXT.top.slice(0, 3).map(([token, p]) => [tokenLabel(token), p])
const ACTUAL = NEXT.actual // what the real sentence says next: "paw"
const TYPED = cat.text.slice(0, cat.text.lastIndexOf(' '))
const WRITTEN = GUESSES[0][0]

// Timeline in ticks of 110 ms.
const T = { tokens: 22, attend: 34, predict: 50, write: 66, end: 110 }
const FINAL_FRAME = T.write + 10

const stageOf = (t) => (t >= T.write ? 3 : t >= T.predict ? 2 : t >= T.attend ? 1 : t >= T.tokens ? 0 : -1)
const STAGES = ['Tokenize', 'Attend', 'Predict', 'Write']

export default function HeroDemo() {
  const reducedMotion = useReducedMotion()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (reducedMotion) return
    const id = setInterval(() => setTick((v) => (v + 1) % T.end), 110)
    return () => clearInterval(id)
  }, [reducedMotion])

  // With reduced motion, show the finished picture instead of the loop.
  const t = reducedMotion ? FINAL_FRAME : tick
  const stage = stageOf(t)
  const typed = TYPED.slice(0, Math.min(t, TYPED.length))
  const its = TOKENS[LAST]

  return (
    <figure className="hd" aria-label={`Animation: GPT-2 reads “${TYPED}”, looks mostly at “cat”, and guesses the next word.`}>
      <ol className="hd-stages" aria-hidden="true">
        {STAGES.map((s, i) => (
          <li key={s} className={`hd-stage ${i === stage ? 'on' : ''} ${i < stage ? 'done' : ''}`}>
            {i < stage ? '✓' : i + 1} {s}
          </li>
        ))}
      </ol>

      <div className="hd-input" aria-hidden="true">
        {typed}
        {stage === 3 && <span className="hd-new"> {WRITTEN}</span>}
        <span className="hd-caret">▍</span>
      </div>

      <svg viewBox="0 50 460 150" className="hd-svg" aria-hidden="true">
        {stage >= 1 &&
          TOKENS.slice(0, LAST).map((tok, i) => {
            const mid = (tok.x + its.x) / 2
            const lift = 20 + (its.x - tok.x) * 0.18
            return (
              <g key={i}>
                <path d={`M ${its.x} 146 Q ${mid} ${146 - lift * 2} ${tok.x} 146`} className="hd-arc"
                  strokeWidth={1 + ATTENTION[i] * 9} opacity={0.3 + ATTENTION[i] * 0.7} />
                {ATTENTION[i] >= 0.05 && <text x={mid} y={146 - lift - 8} textAnchor="middle" className="hd-pct">{percent(ATTENTION[i])}</text>}
              </g>
            )
          })}
        {stage >= 0 &&
          TOKENS.map((tok, i) => (
            <g key={i} className="hd-tok" style={{ animationDelay: `${i * 0.12}s` }}>
              <SvgWordChip word={tok.text} x={tok.x} y={148} width={80} height={38} active={stage >= 1 && i === LAST} />
            </g>
          ))}
        {stage === -1 && <text x="230" y="172" textAnchor="middle" className="hd-wait">waiting for text…</text>}
      </svg>

      <div className={`hd-bars ${stage >= 2 ? 'show' : ''}`} aria-hidden="true">
        <div className="hd-bars-title">GPT-2’s guesses for the next word</div>
        {GUESSES.map(([w, p], i) => (
          <div key={w} className={`hd-bar ${i === 0 ? 'win' : ''}`}>
            <span>{w}</span>
            <div className="hd-track"><div style={{ width: stage >= 2 ? percent(p / GUESSES[0][1]) : 0 }} /></div>
            <b>{percent(p)}</b>
          </div>
        ))}
        <p className="hd-note">The real sentence says “{tokenLabel(ACTUAL.token)}”: GPT-2’s guess number {ACTUAL.rank}, at {percent(ACTUAL.p, 1)}.</p>
      </div>
      <DataBadge kind="computed">Real GPT-2: its tokens, one attention head (layer {FOCUS.layer}, head {FOCUS.head}) and its guesses.</DataBadge>
    </figure>
  )
}
