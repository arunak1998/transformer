import { wordColor } from '../lib/wordColors'

// A word as a chip. Its colour belongs to the word, so it matches in every chapter.
// Pass `as="button"` (plus onClick) to make it clickable.
export default function WordChip({ word, children, as: Tag = 'span', active = false, className = '', ...rest }) {
  return (
    <Tag className={`wchip ${active ? 'active' : ''} ${className}`} style={{ '--c': wordColor(word) }} {...rest}>
      {children ?? word}
    </Tag>
  )
}

// The same chip inside an SVG drawing. (x, y) is the top centre of the chip.
export function SvgWordChip({ word, label, x, y, width = 80, height = 36, active = false }) {
  return (
    <g className={`svg-chip ${active ? 'active' : ''}`} style={{ '--c': wordColor(word) }}>
      <rect x={x - width / 2} y={y} width={width} height={height} rx="10" />
      <text x={x} y={y + height / 2 + 5} textAnchor="middle">{label ?? word}</text>
    </g>
  )
}
