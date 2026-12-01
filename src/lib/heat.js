// Heatmap colour for one number: blue for positive, orange for negative,
// stronger for bigger. Used by every matrix and vector heatmap on the site.
export const heatColor = (value, max) => {
  if (!Number.isFinite(value)) return undefined // −∞ cells are hatched by CSS instead
  const strength = Math.round(6 + 58 * Math.min(1, Math.abs(value) / max))
  return `color-mix(in srgb, var(${value < 0 ? '--neg' : '--pos'}) ${strength}%, transparent)`
}

export const maxAbs = (rows) => Math.max(...rows.flat().filter(Number.isFinite).map(Math.abs)) || 1
