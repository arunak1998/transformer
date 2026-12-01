import { useEffect, useState } from 'react'
import { useRunningExample } from '../state/RunningExample'
import { GPT2, percent, tokenLabels } from '../lib/gpt2'
import { causalMask, fmt, softmax } from '../lib/linalg'
import { maxAbs } from '../lib/heat'
import { ROLE_COLOR } from '../lib/demo'
import DataBadge from './DataBadge'
import Matrix from './Matrix'
import Steps from './Steps'
import VectorHeatmap from './VectorHeatmap'
import WordChip from './WordChip'

const STEP_LABELS = ['Q, K, V', 'Q · Kᵀ', '÷ √64', 'Mask', 'Softmax', '× V']
const SPEEDS = [['Slow', 3200], ['Normal', 2000], ['Fast', 1000]]
const SCALE = Math.sqrt(GPT2.dHead) // = 8

// Every intermediate matrix of one head, from GPT-2's own Q, K and V.
const runHead = (head) => {
  const scaled = head.scores.map((row) => row.map((s) => s / SCALE))
  const masked = causalMask(scaled)
  return { ...head, scaled, masked, weights: softmax(masked) }
}

const futureCells = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j > i))

const argmax = (row) => row.reduce((best, v, j) => (v > row[best] ? j : best), 0)

// What the current step means for the token being followed.
const caption = (step, run, labels, i) => {
  const t = labels[i]
  const seen = run.weights[i]
  const best = argmax(seen)
  const bestScore = argmax(run.scores[i].slice(0, i + 1))
  const n = labels.length
  return [
    <>Every token gets three vectors of {GPT2.dHead} numbers. “{t}”’s <b>Query</b> says what it is looking for, its <b>Key</b> how others can find it, and its <b>Value</b> what it will hand over.</>,
    <>Row “{t}” is its Query compared with every Key (a dot product). Among the tokens up to “{t}”, the biggest score is with “{labels[bestScore]}”: <b>{fmt(run.scores[i][bestScore], 1)}</b>.</>,
    <>Every score is divided by √{GPT2.dHead} = {SCALE}, so softmax won’t become too extreme. “{t}” → “{labels[bestScore]}”: {fmt(run.scores[i][bestScore], 1)} becomes <b>{fmt(run.scaled[i][bestScore], 2)}</b>.</>,
    i === n - 1
      ? <>GPT-2 may not look ahead, so scores for later tokens become −∞ (dashed cells). “{t}” is the last token, so its row keeps every score.</>
      : <>GPT-2 may not look ahead, so scores for later tokens become −∞ (dashed cells). “{t}” can now only see “{labels[0]}” to “{t}”.</>,
    <>Softmax turns each row into shares that add up to 100%. “{t}” gives <b>{percent(seen[best])}</b> of its attention to “{labels[best]}”.</>,
    <>Each output row is a mix of the Value rows, weighted by those shares. “{t}”’s new {GPT2.dHead} numbers are about <b>{percent(seen[best])}</b> “{labels[best]}”’s Value. They go on to the rest of the block.</>,
  ][step]
}

function StepView({ step, run, labels, follow }) {
  const common = { rowLabels: labels, colLabels: labels, highlightRow: follow, cellWidth: 56 }
  const vecMax = maxAbs([...run.q, ...run.k])
  if (step === 0) {
    return (
      <div className="stack-rows">
        <VectorHeatmap name="Q (Queries)" color={ROLE_COLOR.q} rowLabels={labels} data={run.q} highlightRow={follow} max={vecMax} />
        <VectorHeatmap name="K (Keys)" color={ROLE_COLOR.k} rowLabels={labels} data={run.k} highlightRow={follow} max={vecMax} />
        <VectorHeatmap name="V (Values)" color={ROLE_COLOR.v} rowLabels={labels} data={run.v} highlightRow={follow} />
      </div>
    )
  }
  if (step === 1) return <Matrix name="Q · Kᵀ (scores)" color={ROLE_COLOR.score} data={run.scores} digits={1} {...common} />
  if (step === 2) return <Matrix name="scores ÷ 8" color={ROLE_COLOR.score} data={run.scaled} digits={2} {...common} />
  if (step === 3) return <Matrix name="masked" color={ROLE_COLOR.score} data={run.masked} digits={2} changed={futureCells(labels.length)} {...common} />
  if (step === 4) return <Matrix name="attention shares A" color={ROLE_COLOR.q} data={run.weights} digits={2} maxValue={1} {...common} />
  return (
    <div className="stack-rows">
      <Matrix name="A" color={ROLE_COLOR.q} data={run.weights} digits={2} maxValue={1} {...common} />
      <VectorHeatmap name="V (Values)" color={ROLE_COLOR.v} rowLabels={labels} data={run.v} highlightRow={follow} />
      <VectorHeatmap name="Output = A × V" color={ROLE_COLOR.out} rowLabels={labels} data={run.output} highlightRow={follow} />
    </div>
  )
}

// GPT-2's attention, one real head, one step at a time.
export default function AttentionDebugger() {
  const { data } = useRunningExample()
  const labels = tokenLabels(data)
  const heads = [['focus', data.heads.find((h) => h.kind === 'focus')], ['previous', data.heads.find((h) => h.kind === 'previous')]]
  const [kind, setKind] = useState('focus')
  const [follow, setFollow] = useState(data.focus[0])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2000)
  const run = runHead(data.internals[kind])
  const last = STEP_LABELS.length - 1

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setStep((s) => (s < last ? s + 1 : s)), speed)
    return () => clearInterval(id)
  }, [playing, speed, last])

  useEffect(() => {
    if (step === last) setPlaying(false)
  }, [step, last])

  const goTo = (s) => {
    setPlaying(false)
    setStep(Math.max(0, Math.min(last, s)))
  }
  const togglePlay = () => {
    if (step === last) setStep(0)
    setPlaying((p) => !p)
  }

  // ← → step, space plays or pauses, while the debugger has keyboard focus.
  const onKeyDown = (e) => {
    if (e.target.closest('select, input, textarea')) return
    if (e.key === 'ArrowRight') goTo(step + 1)
    else if (e.key === 'ArrowLeft') goTo(step - 1)
    else if (e.key === ' ' && e.target === e.currentTarget) togglePlay()
    else return
    e.preventDefault()
  }

  return (
    <div className="panel main-panel debugger" tabIndex={0} onKeyDown={onKeyDown}
      aria-label="Attention debugger. Left and right arrow keys step, space plays or pauses.">
      <h4>Attention, step by step: a real GPT-2 head</h4>
      <p className="muted">
        The real Query, Key and Value numbers of one head, run through every step of the formula for “{data.text}”.
      </p>

      <div className="focus-row">
        <span className="muted">Head:</span>
        {heads.map(([k, h]) => (
          <button key={k} type="button" aria-pressed={kind === k} className={`pill ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>
            {h.title} <span className="mono small">L{h.layer}·H{h.head}</span>
          </button>
        ))}
      </div>
      <div className="focus-row">
        <span className="muted">Follow:</span>
        {labels.map((t, i) => (
          <WordChip key={i} as="button" type="button" word={t} active={i === follow} aria-pressed={i === follow} onClick={() => setFollow(i)} />
        ))}
      </div>

      <Steps labels={STEP_LABELS} value={step} onChange={goTo} />
      <div className="controls player">
        <button type="button" className="btn" onClick={togglePlay}>{playing ? '⏸ Pause' : '▶ Play'}</button>
        <label className="select-label">
          Speed
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            {SPEEDS.map(([name, ms]) => <option key={ms} value={ms}>{name}</option>)}
          </select>
        </label>
        <span className="muted small">Keys: ← → to step, space to play</span>
      </div>

      <div className="xp-caption" style={{ '--c': ROLE_COLOR.score }} aria-live="polite">{caption(step, run, labels, follow)}</div>
      <div className="visual-scroll">
        <StepView step={step} run={run} labels={labels} follow={follow} />
      </div>

      <DataBadge kind="computed">
        Real numbers from GPT-2 small (layer {run.layer}, head {run.head}). Our script checked that these steps reproduce GPT-2’s own attention.
      </DataBadge>
    </div>
  )
}
