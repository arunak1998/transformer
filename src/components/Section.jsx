import { ChapterIntro } from './ChapterGuide'

// The heading block that opens every chapter: title, the question, the intuition and an analogy.
export default function Section({ id, num, kicker, title, lead, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <header className="section-head">
        {num && <div className="section-num" aria-hidden="true">{num}</div>}
        <div>
          <p className="kicker">{kicker}</p>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
      </header>
      <ChapterIntro id={id}>{lead && <p className="lead">{lead}</p>}</ChapterIntro>
      {children}
    </section>
  )
}
