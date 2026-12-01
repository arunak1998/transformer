import { useState } from 'react'
import Section from '../components/Section'
import DataBadge from '../components/DataBadge'
import Matrix from '../components/Matrix'
import SoftmaxPlayground from '../components/SoftmaxPlayground'
import Tex from '../components/Tex'
import VectorStrip from '../components/VectorStrip'
import WordChip from '../components/WordChip'
import { dot, fmt, matmul } from '../lib/linalg'
import { percent, tokenLabel } from '../lib/gpt2'
import cat from '../data/gpt2/cat.json'

// One basic idea: what it is, a small picture, and where the guide uses it.
function Concept({ n, title, idea, usedIn, children }) {
  return (
    <article className="panel concept">
      <header className="concept-head">
        <span className="concept-n" aria-hidden="true">{n}</span>
        <div>
          <h3>{title}</h3>
          <p className="concept-idea">{idea}</p>
        </div>
      </header>
      {children}
      <p className="concept-used">
        You’ll use this in:{' '}
        {usedIn.map(([label, id], i) => (
          <span key={id}>
            {i > 0 && ', '}
            <a href={`#${id}`}>{label}</a>
          </span>
        ))}
      </p>
    </article>
  )
}

/* 1 · vectors */
function VectorIdea() {
  return (
    <div className="concept-row">
      <WordChip word="cat" />
      <span className="op" aria-hidden="true">→</span>
      <VectorStrip values={[0.9, -0.3, 0.5, 0.1, -0.7, 0.4]} limit={1} caption="6 numbers describing “cat”" />
    </div>
  )
}

/* 2 · dot product */
const BASE = { word: 'cat', vec: [2, 1, 0] }
const OTHERS = [
  { word: 'kitten', vec: [2, 1, 1], note: 'points the same way: big score' },
  { word: 'the', vec: [0, 0, 2], note: 'unrelated: score near 0' },
  { word: 'car', vec: [-1, -2, 1], note: 'points the other way: negative score' },
]

function DotIdea() {
  const [pick, setPick] = useState(0)
  const other = OTHERS[pick]
  const products = BASE.vec.map((v, i) => v * other.vec[i])
  return (
    <>
      <div className="focus-row">
        <span className="muted">Compare “cat” with:</span>
        {OTHERS.map((o, i) => (
          <WordChip key={o.word} as="button" type="button" word={o.word} active={i === pick} aria-pressed={i === pick} onClick={() => setPick(i)} />
        ))}
      </div>
      <div className="dot-table mono" role="table" aria-label="Dot product, number by number">
        <div role="row"><span role="rowheader">cat</span>{BASE.vec.map((v, i) => <span key={i} role="cell">{v}</span>)}</div>
        <div role="row"><span role="rowheader">{other.word}</span>{other.vec.map((v, i) => <span key={i} role="cell">{fmt(v, 0)}</span>)}</div>
        <div role="row" className="dot-products"><span role="rowheader">× each</span>{products.map((v, i) => <span key={i} role="cell">{fmt(v, 0)}</span>)}</div>
      </div>
      <p className="dot-sum">
        Add them up: <b className="mono">{products.map((v) => fmt(v, 0)).join(' + ')} = {fmt(dot(BASE.vec, other.vec), 0)}</b>
        <span className="muted"> · {other.note}</span>
      </p>
    </>
  )
}

/* 3 · matrices */
const X = [[1, 2]]
const W = [[1, 0, 2], [0, 1, -1]]

function MatrixIdea() {
  return (
    <div className="visual-scroll">
      <div className="flow-row">
        <Matrix name="vector (1 × 2)" data={X} heat={false} />
        <div className="op" aria-hidden="true">×</div>
        <Matrix name="matrix (2 × 3)" data={W} color="var(--score)" heat={false} />
        <div className="op" aria-hidden="true">=</div>
        <Matrix name="new vector (1 × 3)" data={matmul(X, W)} color="var(--out)" heat={false} />
      </div>
      <p className="muted small">
        Each new number is a dot product: the vector with one column of the matrix. 1×1 + 2×0 = 1, 1×0 + 2×1 = 2, 1×2 + 2×(−1) = 0.
      </p>
    </div>
  )
}

/* 5 · a neural-network layer */
const LAYER_IN = [2, 1]
const LAYER_W = [[1, -1], [1, 0.5]]
const LAYER_B = [0, 0.5]

function LayerIdea() {
  const mixed = matmul([LAYER_IN], LAYER_W)[0].map((v, i) => v + LAYER_B[i])
  const out = mixed.map((v) => Math.max(0, v))
  return (
    <>
      <Tex block>{'\\mathbf y = \\max(0,\\; \\mathbf x W + \\mathbf b)'}</Tex>
      <div className="concept-row">
        <VectorStrip values={LAYER_IN} limit={3} caption="x: input" />
        <span className="op" aria-hidden="true">→</span>
        <VectorStrip values={mixed} limit={3} caption="xW + b: mix and shift" />
        <span className="op" aria-hidden="true">→</span>
        <VectorStrip values={out} limit={3} caption="max(0, …): negatives off" />
      </div>
    </>
  )
}

/* 6 · next-token prediction and training */
const NEXT = cat.next[4] // after "The cat licked its"

function TrainingIdea() {
  return (
    <div className="grid-2">
      <div>
        <h5>A trained model’s guesses after “The cat licked its”</h5>
        <div className="dnext">
          {NEXT.top.slice(0, 4).map(([token, p]) => (
            <div key={token} className="dnext-row">
              <span className="mono">{tokenLabel(token)}</span>
              <div className="dnext-track"><div style={{ width: percent(p / NEXT.top[0][1]) }} /></div>
              <b className="mono">{percent(p, 1)}</b>
            </div>
          ))}
        </div>
        <DataBadge kind="computed">Real GPT-2 guesses.</DataBadge>
      </div>
      <div>
        <h5>How it learned to guess</h5>
        <ol className="loop-steps">
          <li><b>Guess</b> the next token for a piece of real text.</li>
          <li><b>Compare</b> with the token that really came next. The error is small if the real token got a high probability.</li>
          <li><b>Nudge</b> every number in the model a tiny bit in the direction that shrinks the error (gradient descent).</li>
          <li><b>Repeat</b> for billions of tokens.</li>
        </ol>
        <Tex block>{'\\text{error} = -\\log p(\\text{real next token})'}</Tex>
      </div>
    </div>
  )
}

export default function Basics() {
  return (
    <Section
      id="basics"
      kicker="Before you start · about 10 minutes"
      title="Six ideas you need first"
      lead="A Transformer is built from a few simple pieces of math. If these six ideas make sense, every chapter after this will too. No formulas to memorise: just get the feel."
    >
      <div className="concepts">
        <Concept n="1" title="A vector is a list of numbers" usedIn={[['Embeddings', 'embeddings'], ['Positional encoding', 'positional']]}
          idea="Models can only calculate with numbers, so every token becomes a list of numbers: a vector. Each number is one feature; similar words get similar lists.">
          <VectorIdea />
        </Concept>

        <Concept n="2" title="The dot product measures agreement" usedIn={[['Self-attention', 'attention'], ['Embeddings', 'embeddings']]}
          idea="Multiply two vectors number by number and add everything up. A big result means they point the same way; near 0 means unrelated; negative means opposite. Attention uses exactly this to find which words match.">
          <DotIdea />
        </Concept>

        <Concept n="3" title="A matrix turns one vector into another" usedIn={[['Self-attention', 'attention'], ['Multi-head', 'multihead'], ['Encoder block', 'encoder']]}
          idea="A matrix is a table of numbers. Multiplying a vector by it gives a new vector, often of a different size. Transformers use learned matrices to make Queries, Keys and Values.">
          <MatrixIdea />
        </Concept>

        <Concept n="4" title="Softmax turns scores into probabilities" usedIn={[['Self-attention', 'attention'], ['Generation', 'generation']]}
          idea="Raw scores can be any size, even negative. Softmax makes them all positive and makes them add up to 100%, so the biggest score gets the biggest share.">
          <SoftmaxPlayground />
        </Concept>

        <Concept n="5" title="A neural-network layer: multiply, add, switch off negatives" usedIn={[['Encoder block (feed-forward)', 'encoder']]}
          idea="A layer mixes its input with a matrix (W), shifts it (b), then sets every negative number to 0 (ReLU). Stacking such layers lets a model learn complicated patterns.">
          <LayerIdea />
        </Concept>

        <Concept n="6" title="A language model guesses the next token, and training makes the guesses better" usedIn={[['Decoder', 'decoder'], ['Generation', 'generation']]}
          idea="Everything in a Transformer serves one job: given the text so far, give every possible next token a probability. Nobody writes the numbers inside; training finds them.">
          <TrainingIdea />
        </Concept>
      </div>
    </Section>
  )
}
