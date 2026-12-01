import { SvgWordChip } from './WordChip'

const W = 520
const pct = (w) => `${Math.round(w * 100)}%`

// Word chips on top and bottom, joined by curved lines. A thicker line means
// more attention, and every bottom word shows its share as a number.
// `source`: one top chip with this label instead of repeating the words.
// `lockedFrom`: words from this index on are "not written yet" and can't be looked at.
export default function AttentionLines({ tokens, weights, selected = 0, color = 'var(--accent)', source, lockedFrom = Infinity }) {
  const n = tokens.length
  const x = (j) => ((j + 0.5) * W) / n
  const chipW = Math.min(88, W / n - 10)
  const fromX = source ? W / 2 : x(selected)
  const locked = (j) => j >= lockedFrom
  const looker = source ?? tokens[selected]
  const summary = `${looker} looks at: ${tokens.map((t, j) => (locked(j) ? `${t} (not written yet)` : `${t} ${pct(weights[j])}`)).join(', ')}`

  return (
    <svg viewBox={`0 0 ${W} 178`} className="attn-lines" role="img" aria-label={summary}>
      {tokens.map((t, j) =>
        locked(j) ? null : (
          <path
            key={j}
            d={`M ${fromX} 44 C ${fromX} 84, ${x(j)} 78, ${x(j)} 118`}
            fill="none"
            style={{ stroke: color }}
            strokeWidth={1 + weights[j] * 12}
            strokeLinecap="round"
            opacity={0.25 + weights[j] * 0.75}
          />
        ),
      )}

      {source ? (
        <SvgWordChip word={source} x={W / 2} y={8} width={150} active />
      ) : (
        tokens.map((t, j) => <SvgWordChip key={'top' + j} word={t} x={x(j)} y={8} width={chipW} active={j === selected} />)
      )}

      {tokens.map((t, j) =>
        locked(j) ? (
          <g key={t + j} className="svg-chip locked">
            <rect x={x(j) - chipW / 2} y={118} width={chipW} height={36} rx="10" />
            <text x={x(j)} y={141} textAnchor="middle">?</text>
            <text x={x(j)} y={172} textAnchor="middle" className="pct">✕ not yet</text>
          </g>
        ) : (
          <g key={t + j}>
            <SvgWordChip word={t} x={x(j)} y={118} width={chipW} />
            <text x={x(j)} y={172} textAnchor="middle" className="pct">{pct(weights[j])}</text>
          </g>
        ),
      )}
    </svg>
  )
}
