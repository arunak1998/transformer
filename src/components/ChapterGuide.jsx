import { useState } from 'react'
import { GUIDE } from '../lib/chapterGuide'
import { useRunningExample } from '../state/RunningExample'

// Top of a chapter: the one question it answers, and an analogy that is marked as such.
export function ChapterIntro({ id, children }) {
  const guide = GUIDE[id]
  if (!guide) return children
  return (
    <>
      <p className="question"><span className="question-label">The question</span>{guide.question}</p>
      {children}
      {guide.analogy && (
        <p className="analogy">
          <span className="analogy-badge">Analogy, not literal</span>
          {guide.analogy}
        </p>
      )}
    </>
  )
}

function ShapeTracker({ shapes }) {
  return (
    <div className="shapes">
      <h3 className="wrap-title">Shape tracker</h3>
      <p className="muted small">The size of the data at each step, for the running example in GPT-2 small.</p>
      <ol className="shape-list">
        {shapes.map(([label, shape], i) => (
          <li key={label}>
            {i > 0 && <span className="shape-arrow" aria-hidden="true">→</span>}
            <span className="shape-card">
              <span>{label}</span>
              <code>{shape}</code>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function QuizQuestion({ item, number }) {
  const [picked, setPicked] = useState(null)
  const answered = picked !== null
  const right = picked === item.answer

  return (
    <fieldset className="quiz-q">
      <legend>{number}. {item.q}</legend>
      <div className="quiz-options">
        {item.options.map((option, i) => {
          const state = !answered ? '' : i === item.answer ? 'right' : i === picked ? 'wrong' : ''
          return (
            <label key={option} className={`quiz-option ${state}`}>
              <input type="radio" name={item.q} checked={picked === i} onChange={() => setPicked(i)} />
              <span>{option}</span>
              {state === 'right' && <span className="quiz-mark" aria-hidden="true">✓</span>}
              {state === 'wrong' && <span className="quiz-mark" aria-hidden="true">✕</span>}
            </label>
          )
        })}
      </div>
      <p className="quiz-feedback" aria-live="polite">
        {answered && (
          <>
            <b>{right ? '✓ Right.' : '✕ Not quite.'}</b> {item.why}
          </>
        )}
      </p>
    </fieldset>
  )
}

// End of a chapter: shape tracker, two quick questions and the takeaway.
export function ChapterWrapUp({ id }) {
  const { data } = useRunningExample()
  const guide = GUIDE[id]
  if (!guide) return null
  const example = { n: data.tokens.length, text: data.text }

  return (
    <section className="wrap-up" aria-label="Chapter summary">
      {guide.shapes && <ShapeTracker shapes={guide.shapes(example)} />}
      <div className="quiz">
        <h3 className="wrap-title">Check yourself</h3>
        {guide.quiz.map((item, i) => <QuizQuestion key={item.q} item={item} number={i + 1} />)}
      </div>
      <p className="takeaway-line"><span className="takeaway-label">Key takeaway</span>{guide.takeaway}</p>
    </section>
  )
}
