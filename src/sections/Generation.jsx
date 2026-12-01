import { useState } from 'react'
import Section from '../components/Section'
import Callout from '../components/Callout'
import DataBadge from '../components/DataBadge'
import MathBlock from '../components/MathBlock'
import WordChip from '../components/WordChip'
import { useRunningExample } from '../state/RunningExample'
import { percent, tokenLabel, tokenLabels } from '../lib/gpt2'
import { filterCandidates, pickAtRandom, pickGreedy, reshare } from '../lib/sampling'

// Follow the chosen tokens down GPT-2's stored continuation tree.
const nodeAt = (tree, path) => path.reduce((node, token) => node?.children?.[token], tree)

function Slider({ label, value, min, max, step, onChange, show, ends }) {
  return (
    <label className="slider">
      <span className="slider-head">{label} <b className="mono">{show(value)}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <span className="slider-ends"><span>{ends[0]}</span><span>{ends[1]}</span></span>
    </label>
  )
}

function Candidates({ rows, onPick }) {
  return (
    <div className="prob-list">
      {rows.map((r) => (
        <button
          key={r.token}
          type="button"
          className={`prob-row ${r.cutBy ? 'cut' : ''}`}
          onClick={() => onPick(r.token)}
          aria-label={`Pick “${tokenLabel(r.token)}”: ${r.cutBy ? `cut by ${r.cutBy}` : percent(r.final, 1)}`}
        >
          <span className="prob-word">{tokenLabel(r.token)}</span>
          <span className="prob-track"><span className="prob-fill" style={{ width: percent(r.final) }} /></span>
          <span className="prob-pct">{r.cutBy ? `✕ ${r.cutBy}` : percent(r.final, 1)}</span>
        </button>
      ))}
    </div>
  )
}

function Playground() {
  const { data } = useRunningExample()
  const [path, setPath] = useState([])
  const [temperature, setTemperature] = useState(1)
  const [topK, setTopK] = useState(10)
  const [topP, setTopP] = useState(1)

  const node = nodeAt(data.tree, path)
  const rows = node && filterCandidates(reshare(node.top.map(([token, , logit]) => ({ token, logit })), temperature), topK, topP)
  const pick = (token) => setPath((p) => [...p, token])

  return (
    <div className="panel main-panel">
      <h4>Keep writing after “{data.text}”</h4>
      <div className="written">
        {tokenLabels(data).map((t, i) => <WordChip key={i} word={t} />)}
        {path.map((t, i) => <WordChip key={`new${i}`} word={tokenLabel(t)} active className="new-token" />)}
        {node && <span className="cursor" aria-hidden="true">▍</span>}
      </div>

      <div className="slider-grid">
        <Slider label="Temperature" value={temperature} min={0.1} max={2.5} step={0.05} onChange={setTemperature} show={(v) => v.toFixed(2)} ends={['sure, repetitive', 'adventurous']} />
        <Slider label="Top-k" value={topK} min={1} max={10} step={1} onChange={setTopK} show={(v) => v} ends={['only the best', 'all 10']} />
        <Slider label="Top-p" value={topP} min={0.1} max={1} step={0.05} onChange={setTopP} show={(v) => v.toFixed(2)} ends={['only the likeliest', 'no limit']} />
      </div>

      {node ? (
        <>
          <Candidates rows={rows} onPick={pick} />
          <div className="controls">
            <button type="button" className="btn" onClick={() => pick(pickGreedy(rows))}>Greedy: pick the top token</button>
            <button type="button" className="btn" onClick={() => pick(pickAtRandom(rows))}>🎲 Sample</button>
            <button type="button" className="btn ghost" disabled={!path.length} onClick={() => setPath((p) => p.slice(0, -1))}>Undo</button>
            <button type="button" className="btn ghost" disabled={!path.length} onClick={() => setPath([])}>↺ Start over</button>
          </div>
        </>
      ) : (
        <div className="verdict good">
          <p>We stored GPT-2’s continuations for its 5 likeliest tokens, 3 tokens deep, and this path goes past that.</p>
          <button type="button" className="btn ghost" onClick={() => setPath((p) => p.slice(0, -1))}>Undo the last token</button>
        </div>
      )}

      <p className="muted small">
        Click any bar to force that token. Each new token is fed back in and the whole model runs again: this loop is called{' '}
        <b>autoregressive generation</b>.
      </p>
      <DataBadge kind="computed">
        Real GPT-2 scores. To keep the page small, only its 10 likeliest next tokens (out of 50,257) are stored, so the shares here are shares of
        those 10.
      </DataBadge>
    </div>
  )
}

export default function Generation() {
  const { slug } = useRunningExample()
  return (
    <Section
      id="generation"
      num="08"
      kicker="Step 8 · Words come out"
      title="Linear → Softmax → next token"
      lead="The vector at the last position is compared with every token in the vocabulary, giving one score each. Softmax turns the scores into probabilities. Pick one token, add it to the text, and run the model again."
    >
      <div className="steps-flow">
        <div className="flow-chip">Last vector</div><span className="op" aria-hidden="true">→</span>
        <div className="flow-chip">Score for every token</div><span className="op" aria-hidden="true">→</span>
        <div className="flow-chip">Softmax = %</div><span className="op" aria-hidden="true">→</span>
        <div className="flow-chip">Pick one</div><span className="op" aria-hidden="true">→</span>
        <div className="flow-chip">Add it, repeat</div>
      </div>

      <Playground key={slug} />

      <MathBlock
        tex={'z = h_{\\text{last}}\\,W_E^{\\top},\\qquad p_i=\\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}}'}
        symbols={[
          ['h_{\\text{last}}', 'the vector at the last position, 768 numbers'],
          ['W_E', 'the embedding table again (GPT-2 reuses it here), 50,257 × 768'],
          ['z_i', 'the score (logit) of token i'],
          ['T', 'temperature: below 1 sharpens, above 1 flattens'],
        ]}
      />

      <div className="grid-2">
        <Callout type="intuition" title="Top-k and top-p">
          <b>Top-k</b> keeps only the k likeliest tokens. <b>Top-p</b> keeps the smallest group whose shares add up to p. Both stop the model from
          ever picking a very unlikely token, while still allowing some variety.
        </Callout>
        <Callout type="note" title="Beyond picking one at a time">
          <b>Beam search</b> keeps several half-written texts alive and returns the one with the best total score. It is common in translation;
          chat models usually sample.
        </Callout>
      </div>
    </Section>
  )
}
