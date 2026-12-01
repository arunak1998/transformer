import { fmt } from '../lib/linalg'
import { heatColor } from '../lib/heat'

function HeatLegend({ max, signed, digits }) {
  return (
    <div className="heat-legend" aria-hidden="true">
      {signed && (
        <>
          <span>{fmt(-max, digits)}</span>
          <i className="neg" />
        </>
      )}
      <span>0</span>
      <i className="pos" />
      <span>{fmt(max, digits)}</span>
    </div>
  )
}

// A matrix as a heatmap with brackets and a colour legend.
// `color` marks the matrix's role (Q, K, V…) next to its name.
// Pass `onChange(row, col, value)` to make the cells editable, and `changed`
// (a grid of true/false) to outline the cells that changed in the last step.
export default function Matrix({
  data,
  name,
  color = 'var(--x)',
  rowLabels,
  colLabels,
  digits = 0,
  heat = true,
  maxValue,
  onChange,
  highlightRow = -1,
  cellWidth = 48,
  changed,
}) {
  const finite = data.flat().filter(Number.isFinite)
  const max = maxValue ?? (Math.max(...finite.map(Math.abs)) || 1)
  const signed = finite.some((v) => v < 0)
  const columns = { gridTemplateColumns: `repeat(${data[0].length}, ${cellWidth}px)` }
  const cellName = (i, j) => `${name ?? 'matrix'}, row ${rowLabels?.[i] ?? i + 1}, column ${colLabels?.[j] ?? j + 1}`

  return (
    <div className={`matrix-wrap ${onChange ? 'editable' : ''}`}>
      {name && (
        <div className="matrix-name">
          <span className="swatch" style={{ background: color }} aria-hidden="true" />
          {name}
        </div>
      )}
      <div className="matrix-body">
        {rowLabels && (
          <div className="matrix-rowlabels">
            {colLabels && <div className="matrix-collabel">&nbsp;</div>}
            {rowLabels.map((l, i) => (
              <div key={i} className={`matrix-rowlabel ${i === highlightRow ? 'hl' : ''}`}>{l}</div>
            ))}
          </div>
        )}
        <div>
          {colLabels && (
            <div className="matrix-collabels" style={columns}>
              {colLabels.map((l, j) => <div key={j} className="matrix-collabel">{l}</div>)}
            </div>
          )}
          <div className="matrix-bracket">
            <div className="matrix-grid" style={columns}>
              {data.map((row, i) =>
                row.map((v, j) => (
                  <div
                    key={`${i}-${j}`}
                    className={`matrix-cell ${i === highlightRow ? 'hl' : ''} ${Number.isFinite(v) ? '' : 'masked'} ${changed?.[i]?.[j] ? 'changed' : ''}`}
                    style={{ background: heat ? heatColor(v, max) : undefined }}
                  >
                    {onChange ? (
                      <input
                        type="number"
                        step="1"
                        value={v}
                        aria-label={cellName(i, j)}
                        onChange={(e) => onChange(i, j, e.target.value === '' ? 0 : Number(e.target.value))}
                      />
                    ) : (
                      fmt(v, digits)
                    )}
                  </div>
                )),
              )}
            </div>
          </div>
          {heat && <HeatLegend max={max} signed={signed} digits={digits} />}
        </div>
      </div>
    </div>
  )
}
