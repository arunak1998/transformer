import { fmt } from '../lib/linalg'

// A vector as a strip of bars: a bar going up is positive, a bar going down is
// negative, and the signed number is printed under it, so colour is never the only clue.
// `limit` fixes the scale, so several strips can be compared side by side.
export default function VectorStrip({ values, labels, caption, limit, digits = 1, showValues = true, compact = false }) {
  const max = limit ?? (Math.max(...values.map(Math.abs)) || 1)
  const allPositive = values.every((v) => v >= 0)
  const cls = ['vstrip', compact && 'compact', labels && 'labelled', allPositive && 'positive'].filter(Boolean).join(' ')

  return (
    <figure className={cls}>
      <div className="vstrip-bars">
        {values.map((v, i) => {
          const height = `${Math.min(1, Math.abs(v) / max) * 100}%`
          return (
            <div key={i} className="vstrip-cell" title={fmt(v, 2)}>
              <div className="vstrip-half up">{v > 0 && <i style={{ height }} />}</div>
              <div className="vstrip-half down">{v < 0 && <i style={{ height }} />}</div>
            </div>
          )
        })}
      </div>
      {showValues && (
        <div className="vstrip-row mono">
          {values.map((v, i) => <span key={i}>{fmt(v, digits)}</span>)}
        </div>
      )}
      {labels && (
        <div className="vstrip-row">
          {labels.map((l) => <span key={l}>{l}</span>)}
        </div>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
