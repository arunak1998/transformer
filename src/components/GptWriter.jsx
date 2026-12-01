import { useState } from 'react'
import { useRunningExample } from '../state/RunningExample'
import { percent, tokenLabel, tokenLabels } from '../lib/gpt2'
import AttentionLines from './AttentionLines'
import DataBadge from './DataBadge'
import WordChip from './WordChip'

const TOP = 5

function Guesses({ next }) {
  const top = next.top.slice(0, TOP)
  const actual = next.actual
  return (
    <div className="dnext">
      {top.map(([token, p]) => {
        const isActual = actual && token === actual.token
        return (
          <div key={token} className={`dnext-row ${isActual ? 'actual' : ''}`}>
            <span className="mono">{tokenLabel(token)}</span>
            <div className="dnext-track"><div style={{ width: percent(p) }} /></div>
            <b className="mono">{percent(p, 1)}</b>
            {isActual && <span className="actual-tag">✓ really next</span>}
          </div>
        )
      })}
    </div>
  )
}

function ActualNote({ next, isLast }) {
  const actual = next.actual
  if (isLast) return <p className="muted small">This is the end of the sentence. The Generation chapter lets you keep writing from here.</p>
  const inTop = next.top.slice(0, TOP).some(([t]) => t === actual.token)
  if (inTop) return null
  return (
    <p className="muted small">
      The token that really comes next, “{tokenLabel(actual.token)}”, got {percent(actual.p, 2)}: number {actual.rank.toLocaleString()} out of
      50,257.
    </p>
  )
}

// Step through the running example the way GPT-2 reads it: at each position it
// looks back at the tokens so far and guesses the next one.
export default function GptWriter() {
  const { data } = useRunningExample()
  const labels = tokenLabels(data)
  const n = labels.length
  const [pos, setPos] = useState(0)
  const focus = data.heads.find((h) => h.kind === 'focus')
  const row = data.attention[focus.layer][focus.head][pos]
  const next = data.next[pos]

  return (
    <div className="panel main-panel">
      <h4>Watch GPT-2 read “{data.text}”, one position at a time</h4>
      <p className="muted">At every position the model looks back at the tokens so far, thinks, and guesses the next token. Step through the sentence.</p>

      <div className="written" aria-label={`Read so far: ${labels.slice(0, pos + 1).join(' ')}`}>
        {labels.map((t, i) => (i <= pos ? <WordChip key={i} word={t} active={i === pos} /> : <span key={i} className="wchip ghost" aria-hidden="true">?</span>))}
      </div>

      <div className="steps-nav writer-nav">
        <button type="button" className="btn ghost" disabled={pos === 0} onClick={() => setPos(pos - 1)}>← Back</button>
        <span className="muted small" aria-live="polite">Position {pos + 1} of {n}</span>
        <button type="button" className="btn" disabled={pos === n - 1} onClick={() => setPos(pos + 1)}>Next token →</button>
      </div>

      <div className="grid-2">
        <div>
          <h5>1 · Look back</h5>
          <AttentionLines tokens={labels} weights={row} source={`“${labels[pos]}”`} lockedFrom={pos + 1} color="var(--dec)" />
          <p className="muted small">Layer {focus.layer} · head {focus.head}, the head that {focus.title.charAt(0).toLowerCase() + focus.title.slice(1)}. Later tokens are locked.</p>
        </div>
        <div>
          <h5>2 · Guess the next token</h5>
          <Guesses next={next} />
          <ActualNote next={next} isLast={pos === n - 1} />
        </div>
      </div>
      <DataBadge kind="computed">Real GPT-2 attention and next-token probabilities for this sentence.</DataBadge>
    </div>
  )
}
