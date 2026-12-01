import { useEffect, useState } from 'react'
import { LEVELS } from '../lib/interviewQuestions'
import { readStored, writeStored } from '../lib/storage'

// One question at a time: think of the answer, flip, and mark whether you knew it.
// Which cards you know is remembered in this browser.
export default function Flashcards({ cards }) {
  const [known, setKnown] = useState(() => new Set(readStored('flashcards-known', [])))
  const [onlyLearning, setOnlyLearning] = useState(false)
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    writeStored('flashcards-known', [...known])
  }, [known])

  const deck = onlyLearning ? cards.filter((c) => !known.has(c.index)) : cards
  const knownHere = cards.filter((c) => known.has(c.index)).length

  if (deck.length === 0) {
    return (
      <div className="flash-empty">
        <p>{cards.length ? '🎉 You know every card in this set.' : 'No questions match these filters.'}</p>
        {cards.length > 0 && <button type="button" className="btn ghost" onClick={() => setOnlyLearning(false)}>Show all cards again</button>}
      </div>
    )
  }

  const { item, index } = deck[pos % deck.length]
  const goNext = () => {
    setFlipped(false)
    setPos((p) => (p + 1) % deck.length)
  }
  const mark = (isKnown) => {
    setKnown((prev) => {
      const next = new Set(prev)
      isKnown ? next.add(index) : next.delete(index)
      return next
    })
    // A card marked known leaves the "still learning" deck, so the next one slides into place.
    if (onlyLearning && isKnown) setFlipped(false)
    else goNext()
  }

  return (
    <div className="flash">
      <div className="flash-status">
        <span>Card {(pos % deck.length) + 1} of {deck.length}</span>
        <span>Known: <b>{knownHere}</b> of {cards.length}</span>
        <label className="flash-only">
          <input type="checkbox" checked={onlyLearning} onChange={(e) => { setOnlyLearning(e.target.checked); setPos(0); setFlipped(false) }} />
          Only cards I’m still learning
        </label>
      </div>

      <div className={`flash-card ${flipped ? 'back' : 'front'}`} key={`${index}-${flipped}`} aria-live="polite">
        <div className="flash-tags">
          <span className="iq-level">{LEVELS[item.level]}</span>
          <span className="iq-level">{item.topic}</span>
          {known.has(index) && <span className="iq-level known">✓ known</span>}
        </div>
        <p className="flash-q">{item.q}</p>
        {flipped && (
          <div className="flash-answer">
            <div className="iq-one"><span>Say this first</span>{item.oneLiner}</div>
            <ul>{item.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <a className="iq-link" href={`#${item.chapter}`}>See it visually in the chapter →</a>
          </div>
        )}
      </div>

      <div className="controls">
        {flipped ? (
          <>
            <button type="button" className="btn" onClick={() => mark(true)}>✓ I knew it</button>
            <button type="button" className="btn ghost" onClick={() => mark(false)}>↻ Still learning</button>
          </>
        ) : (
          <>
            <button type="button" className="btn" onClick={() => setFlipped(true)}>Show answer</button>
            <button type="button" className="btn ghost" onClick={goNext}>Skip</button>
          </>
        )}
        <button type="button" className="btn ghost small-btn" onClick={() => setKnown(new Set())} disabled={knownHere === 0}>Reset progress</button>
      </div>
    </div>
  )
}
