import HeroDemo from '../components/HeroDemo'
import { CHAPTERS } from '../lib/chapters'
import { QUESTIONS } from '../lib/interviewQuestions'

const READABLE = CHAPTERS.filter((c) => c.num)
const OUTLINE = CHAPTERS.filter((c) => c.id !== 'start')

// The five things to know before starting, one plain sentence each.
const BASICS = [
  ['🔢', 'Computers only understand numbers', 'So every word is turned into numbers first.'],
  ['🗺️', 'An embedding is a word’s place on a map', 'Each word becomes a list of numbers. Words with similar meanings sit close together.'],
  ['🎛️', 'A model is a box of adjustable numbers', 'Numbers go in, get mixed by millions of adjustable numbers, and new numbers come out.'],
  ['🔁', 'It learns from mistakes', 'Guess, check the real answer, adjust a little. Repeat billions of times.'],
  ['🔮', 'Its job: guess the next word', 'Everything inside a Transformer helps it make that one guess well.'],
]

export default function Hero() {
  return (
    <header id="top" className="hero">
      <div className="aurora" aria-hidden="true">
        <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
      </div>
      <div className="hero-grid-bg" aria-hidden="true" />

      <div className="hero-main">
        <div className="hero-copy">
          <div className="badge">✦ The machine behind ChatGPT, explained visually</div>
          <h1>
            How <span className="grad">Transformers</span>
            <br />
            actually work
          </h1>
          <p className="hero-sub">
            Follow one sentence from raw text to the next word. Watch it get split into tokens, see words <b>pay attention</b> to each other,
            and peek inside the encoder and decoder. Every step is interactive, and no PhD is needed.
          </p>
          <div className="hero-cta">
            <a className="btn big" href="#basics">Start the journey →</a>
            <a className="btn ghost big" href="#attention">Jump to attention</a>
          </div>
          <p className="muted small">
            Starts with 5 basic ideas, then {READABLE.length} short chapters from tokenizer to text generation, plus {QUESTIONS.length} interview
            questions.
          </p>
        </div>

        <div className="hero-visual">
          <HeroDemo />
        </div>
      </div>

      <section className="basics-strip" aria-labelledby="basics-strip-title">
        <h2 id="basics-strip-title" className="outline-title">Before you start: 5 simple ideas</h2>
        <ol className="basics-list">
          {BASICS.map(([icon, title, text]) => (
            <li key={title}>
              <span className="basics-icon" aria-hidden="true">{icon}</span>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <a className="btn ghost" href="#basics">See these 5 ideas with pictures →</a>
      </section>

      <nav className="outline" aria-label="All chapters">
        <h2 className="outline-title">What you’ll learn</h2>
        <ol>
          {OUTLINE.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`}><span className="outline-num">{c.num || c.mark}</span>{c.label}</a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  )
}
