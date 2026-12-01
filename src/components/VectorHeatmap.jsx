import { useState } from 'react'
import { heatColor, maxAbs } from '../lib/heat'
import { fmt } from '../lib/linalg'

// Long vectors (one row per token) as thin heatmap strips. Every number is a
// cell; hover or tap one to read it. `max` fixes the colour scale so strips compare.
export default function VectorHeatmap({ name, color, rowLabels, data, highlightRow = -1, max }) {
  const [picked, setPicked] = useState(null)
  const scale = max ?? maxAbs(data)
  const cols = data[0].length

  const read = (e) => {
    const { i, j } = e.target.dataset
    if (i !== undefined) setPicked([Number(i), Number(j)])
  }

  return (
    <figure className="vheat">
      <figcaption className="matrix-name">
        <span className="swatch" style={{ background: color }} aria-hidden="true" />
        {name} <span className="muted small">[{data.length} × {cols}]</span>
      </figcaption>
      <div className="vheat-grid" onClick={read} onMouseOver={read} role="img" aria-label={`${name}: ${data.length} rows of ${cols} numbers`}>
        {data.map((row, i) => (
          <div key={i} className={`vheat-row ${i === highlightRow ? 'hl' : ''}`}>
            <span className="vheat-label">{rowLabels[i]}</span>
            <span className="vheat-cells" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {row.map((v, j) => (
                <i key={j} data-i={i} data-j={j} style={{ background: heatColor(v, scale) }} />
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="vheat-readout mono small" aria-live="polite">
        {picked ? `${name} of “${rowLabels[picked[0]]}”, number ${picked[1] + 1}: ${fmt(data[picked[0]][picked[1]], 3)}` : 'Hover or tap a cell to read its number.'}
      </p>
    </figure>
  )
}
