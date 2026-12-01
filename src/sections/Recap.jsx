import Section from '../components/Section'
import { useRunningExample } from '../state/RunningExample'
import { percent, tokenLabel, tokenLabels } from '../lib/gpt2'

// Every step, with a small real example from GPT-2 on the running sentence.
const journey = (data) => {
  const labels = tokenLabels(data)
  const [from, to] = data.focus
  const focus = data.heads.find((h) => h.kind === 'focus')
  const link = data.attention[focus.layer][focus.head][from][to]
  const [best, bestP] = data.next[labels.length - 1].top[0]
  return [
    { icon: '✂️', name: 'Tokenize', id: 'tokenizer', text: 'Cut the text into pieces and give each an ID.', demo: labels },
    { icon: '🔢', name: 'Embed', id: 'embeddings', text: 'Swap every ID for a vector of numbers that holds meaning.', demo: [`${labels[1]} → [${data.embedding[1].slice(0, 2).join(', ')}, …]`] },
    { icon: '📍', name: 'Position', id: 'positional', text: 'Add a vector that says where each token sits.', demo: labels.slice(0, 3).map((t, i) => `${i} ${t}`) },
    { icon: '🔎', name: 'Attention', id: 'attention', text: 'Each token asks a question and listens to the tokens that answer it.', demo: [`${labels[from]} → ${labels[to]} ${percent(link)}`] },
    { icon: '🕵️', name: 'Multi-head', id: 'multihead', text: 'Many heads look for different links at the same time.', demo: data.heads.slice(0, 2).map((h) => `L${h.layer}·H${h.head}`) },
    { icon: '🧱', name: 'Blocks', id: 'encoder', text: 'Share information, think, repeat 12 times. Tokens now carry context.', demo: ['12 blocks'] },
    { icon: '✍️', name: 'Decoder', id: 'decoder', text: 'Only look back, never ahead, and guess the next token at every position.', demo: ['masked'] },
    { icon: '🎯', name: 'Generate', id: 'generation', text: 'Score every token, pick one, add it, and loop again.', demo: [`${tokenLabel(best)} ${percent(bestP)}`] },
  ]
}

const TAKEAWAYS = [
  'Text becomes numbers before anything else happens.',
  'Attention is search: Query → match Keys → mix Values.',
  'Many heads catch many kinds of clues.',
  'Text is generated one word at a time, in a loop.',
]

export default function Recap() {
  const { data } = useRunningExample()
  return (
    <Section
      id="recap"
      num="09"
      kicker="The whole journey"
      title="Putting it all together"
      lead="That’s the whole Transformer. Here is every step on one page. Click any step to jump back to it."
    >
      <div className="journey">
        {journey(data).map((s, i) => (
          <a key={s.name} href={`#${s.id}`} className="jstep">
            <div className="jstep-head">
              <span className="jstep-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="jstep-icon" aria-hidden="true">{s.icon}</span>
            </div>
            <div className="jstep-name">{s.name}</div>
            <p>{s.text}</p>
            <div className="jstep-demo">
              {s.demo.map((d) => <code key={d}>{d}</code>)}
            </div>
          </a>
        ))}
      </div>

      <div className="finale">
        <div className="finale-kicker">In one sentence</div>
        <p className="finale-text">
          A Transformer turns words into numbers, lets every word look at every other word to understand the context, and then predicts the
          next word, one word at a time.
        </p>

        <div className="takeaways">
          {TAKEAWAYS.map((t) => (
            <div key={t} className="takeaway"><span aria-hidden="true">✓</span>{t}</div>
          ))}
        </div>

        <div className="finale-cta">
          <a className="btn big" href="#interview">Practise interview questions</a>
          <a className="btn ghost big" href="#start">Back to the start</a>
        </div>
      </div>
    </Section>
  )
}
