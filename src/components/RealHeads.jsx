import { useState } from 'react'
import { useRunningExample } from '../state/RunningExample'
import { GPT2, tokenLabels } from '../lib/gpt2'
import AttentionLines from './AttentionLines'
import DataBadge from './DataBadge'
import WordChip from './WordChip'

const range = (n) => Array.from({ length: n }, (_, i) => i)

function HeadView({ labels, row, from, title, layer, head }) {
  return (
    <div className="real-head">
      <div className="real-head-top">
        <b>{title}</b>
        <span className="mono small muted">layer {layer} · head {head}</span>
      </div>
      <AttentionLines tokens={labels} weights={row} source={`“${labels[from]}”`} lockedFrom={from + 1} />
    </div>
  )
}

// GPT-2's own attention on the running example: four heads with a clear job,
// plus a picker for any of its 144 heads.
export default function RealHeads() {
  const { data } = useRunningExample()
  const labels = tokenLabels(data)
  const [from, setFrom] = useState(data.focus[0])
  const [layer, setLayer] = useState(0)
  const [head, setHead] = useState(0)
  const pos = Math.min(from, labels.length - 1)
  const rowOf = (l, h) => data.attention[l][h][pos]

  return (
    <div className="panel main-panel">
      <h4>Four real heads reading “{data.text}”</h4>
      <p className="muted">
        Pick a token. Each card shows how much one head of GPT-2 makes that token look at the tokens before it. Tokens after it are hidden: GPT-2
        only looks back.
      </p>
      <div className="focus-row">
        <span className="muted">Looking from:</span>
        {labels.map((t, i) => (
          <WordChip key={i} as="button" type="button" word={t} active={i === pos} aria-pressed={i === pos} onClick={() => setFrom(i)} />
        ))}
      </div>

      <div className="mh-grid">
        {data.heads.map((h) => (
          <HeadView key={h.kind} labels={labels} row={rowOf(h.layer, h.head)} from={pos} title={h.title} layer={h.layer} head={h.head} />
        ))}
      </div>

      <div className="head-picker">
        <h5>Or look at any of the {GPT2.layers * GPT2.heads} heads</h5>
        <div className="controls">
          <label className="select-label">
            Layer
            <select value={layer} onChange={(e) => setLayer(+e.target.value)}>
              {range(GPT2.layers).map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="select-label">
            Head
            <select value={head} onChange={(e) => setHead(+e.target.value)}>
              {range(GPT2.heads).map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </label>
        </div>
        <HeadView labels={labels} row={rowOf(layer, head)} from={pos} title="Your pick" layer={layer} head={head} />
      </div>

      <DataBadge kind="computed">
        Real attention from GPT-2 small. Layers and heads are counted from 0, as in research papers. Many heads park most of their attention on
        the first token when they have nothing useful to find; researchers call this an attention sink.
      </DataBadge>
    </div>
  )
}
