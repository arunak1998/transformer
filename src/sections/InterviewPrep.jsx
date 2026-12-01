import { useState } from 'react'
import Section from '../components/Section'
import Flashcards from '../components/Flashcards'
import Tex from '../components/Tex'
import { TOPICS, LEVELS, QUESTIONS, CHEAT_SHEET, TIPS } from '../lib/interviewQuestions'

const ALL = 'All'

// Print only the cheat sheet: a class on <html> tells the print styles what to keep.
const printCheatSheet = () => {
  const root = document.documentElement
  root.classList.add('print-cheat')
  window.addEventListener('afterprint', () => root.classList.remove('print-cheat'), { once: true })
  window.print()
}

function CheatSheet() {
  return (
    <div className="panel cheat-panel">
      <div className="cheat-head">
        <h4>⚡ Formula cheat sheet</h4>
        <button type="button" className="btn ghost small-btn no-print" onClick={printCheatSheet}>🖨 Print or save as PDF</button>
      </div>
      <p className="muted">Every formula, read left to right as simple steps. Learn the steps first; the formula is just the short way to write them.</p>
      <div className="cheat">
        {CHEAT_SHEET.map((c) => (
          <div key={c.title} className="cheat-card">
            <div className="cheat-title"><span aria-hidden="true">{c.icon}</span>{c.title}</div>
            <p className="cheat-words">{c.words}</p>
            <div className="cheat-steps">
              {c.steps.map((step, i) => (
                <div key={i} className="cheat-step-wrap">
                  {i > 0 && <span className="cheat-arrow" aria-hidden="true">{"→"}</span>}
                  <div className="cheat-step">
                    <span className="cheat-sym">{step.sym}</span>
                    <span className="cheat-meaning">{step.meaning}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="cheat-formula"><Tex>{c.tex}</Tex></div>
            <div className="cheat-remember"><b>Remember:</b> {c.remember}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function QuestionCard({ item, index, open, onToggle }) {
  return (
    <details id={`iq-${index}`} className={`iq ${open ? 'is-open' : ''}`} open={open} onToggle={(e) => onToggle(e.currentTarget.open)}>
      <summary>
        <span className="iq-n">Q{index + 1}</span>
        <span className="iq-q">{item.q}</span>
        <span className={`iq-level l${item.level}`}>{LEVELS[item.level]}</span>
        <span className="iq-caret" aria-hidden="true">+</span>
      </summary>
      <div className="iq-body">
        <div className="iq-one">
          <span>Say this first</span>
          {item.oneLiner}
        </div>
        <ul>
          {item.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <a className="iq-link" href={`#${item.chapter}`}>See it visually in the chapter →</a>
      </div>
    </details>
  )
}

// Does a question match the chosen topic, level and search words?
const matches = (item, { topic, level, query }) => {
  const words = query.trim().toLowerCase()
  const text = `${item.q} ${item.oneLiner} ${item.points.join(' ')}`.toLowerCase()
  return (topic === ALL || item.topic === topic) && (level === ALL || item.level === level) && (!words || text.includes(words))
}

function FilterPills({ options, value, onChange, label }) {
  return (
    <div className="iq-filters" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={key === value} className={`pill ${key === value ? 'active' : ''}`} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  )
}

function QuestionList({ visible }) {
  const [opened, setOpened] = useState(() => new Set())
  const openCount = visible.filter((v) => opened.has(v.index)).length

  const setOpen = (index, isOpen) =>
    setOpened((prev) => {
      if (prev.has(index) === isOpen) return prev
      const next = new Set(prev)
      isOpen ? next.add(index) : next.delete(index)
      return next
    })

  const practice = () => {
    const pick = visible[Math.floor(Math.random() * visible.length)].index
    setOpened(new Set([pick]))
    requestAnimationFrame(() => document.getElementById(`iq-${pick}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  if (visible.length === 0) return <p className="flash-empty">No questions match these filters.</p>

  return (
    <>
      <div className="iq-actions">
        <button type="button" className="btn small-btn" onClick={practice}>🎲 Random question</button>
        <button type="button" className="btn ghost small-btn" onClick={() => setOpened(new Set(visible.map((v) => v.index)))}>Open all</button>
        <button type="button" className="btn ghost small-btn" onClick={() => setOpened(new Set())}>Close all</button>
      </div>
      <div className="iq-progress">
        <span>Opened {openCount} of {visible.length}</span>
        <div className="iq-progress-track"><div style={{ width: `${(openCount / visible.length) * 100}%` }} /></div>
      </div>
      <div className="iq-list">
        {visible.map(({ item, index }) => (
          <QuestionCard key={index} item={item} index={index} open={opened.has(index)} onToggle={(isOpen) => setOpen(index, isOpen)} />
        ))}
      </div>
    </>
  )
}

export default function InterviewPrep() {
  const [filters, setFilters] = useState({ topic: ALL, level: ALL, query: '' })
  const [mode, setMode] = useState('list')
  const visible = QUESTIONS.map((item, index) => ({ item, index })).filter(({ item }) => matches(item, filters))
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))
  const countFor = (t) => QUESTIONS.filter((q) => t === ALL || q.topic === t).length

  return (
    <Section
      id="interview"
      num="10"
      kicker="Bonus · Get interview-ready"
      title="Interview Preparation"
      lead="The questions interviewers ask most often about Transformers, each with a one-line answer to say first and the key points to add. Try answering out loud before you look."
    >
      <CheatSheet />

      <div className="panel main-panel">
        <div className="iq-toolbar">
          <input className="text-input iq-search" type="search" placeholder="Search the questions…" aria-label="Search the questions"
            value={filters.query} onChange={(e) => set('query')(e.target.value)} />
          <FilterPills label="Mode" value={mode} onChange={setMode} options={[['list', '📋 List'], ['cards', '🃏 Flashcards']]} />
        </div>
        <FilterPills label="Topic" value={filters.topic} onChange={set('topic')}
          options={[ALL, ...TOPICS].map((t) => [t, `${t} (${countFor(t)})`])} />
        <FilterPills label="Level" value={filters.level} onChange={set('level')}
          options={[[ALL, 'All levels'], ...Object.entries(LEVELS).map(([n, name]) => [Number(n), name])]} />

        {mode === 'list' ? <QuestionList visible={visible} /> : <Flashcards key={JSON.stringify(filters)} cards={visible} />}
      </div>

      <div className="panel">
        <h4>🎯 How to answer well</h4>
        <div className="tips">
          {TIPS.map((t, i) => (
            <div key={t} className="tip"><span>{i + 1}</span>{t}</div>
          ))}
        </div>
      </div>
    </Section>
  )
}
