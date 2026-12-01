import Tex from './Tex'

// The precise formula, always visible, with a key that says what each symbol is.
// `symbols`: [[symbol, meaning, colour?]] — the colour matches the same thing in the demo.
export default function MathBlock({ tex, symbols = [], children }) {
  return (
    <div className="math-block">
      <h3 className="math-title">The real math</h3>
      <Tex block>{tex}</Tex>
      {symbols.length > 0 && (
        <dl className="math-symbols">
          {symbols.map(([sym, meaning, color]) => (
            <div key={sym}>
              <dt>
                {color && <span className="swatch" style={{ background: color }} aria-hidden="true" />}
                <Tex>{sym}</Tex>
              </dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  )
}
