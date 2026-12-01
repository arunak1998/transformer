// Shared numbers for the worked examples. Small integers on purpose,
// so you can check every multiplication with a pencil.

export const TOKENS = ['The', 'cat', 'sat', 'down']

// Pretend these are embeddings (+ positions) of the four tokens, d_model = 4.
export const X0 = [
  [1, 0, 1, 0],
  [0, 1, 1, 1],
  [1, 1, 0, 1],
  [0, 0, 1, 1],
]

// One attention head: d_model = 4 → d_k = d_v = 2.
export const WQ0 = [[1, 0], [0, 1], [1, -1], [0, 1]]
export const WK0 = [[1, 0], [1, 1], [0, 1], [1, -1]]
export const WV0 = [[1, 0], [0, 1], [1, 0], [0, 1]]

export const D_MODEL = 4

// One colour per role, used everywhere on the page (defined in styles.css, light + dark).
export const ROLE_COLOR = {
  q: 'var(--q)',
  k: 'var(--k)',
  v: 'var(--v)',
  x: 'var(--x)',
  score: 'var(--score)',
  out: 'var(--out)',
}
