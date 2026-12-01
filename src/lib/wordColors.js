// Each word keeps one colour everywhere on the site, so "cat" looks the same in
// every chapter. The words of the running example own colours 1–5; any other
// word gets one of colours 6–12, picked from its spelling, so it is stable too
// and never looks like one of the example's words.
// The colours themselves (--w1 … --w12) live in styles.css, with light and dark versions.

const FIXED = { the: 1, cat: 2, licked: 3, its: 4, paw: 5 }
const FIRST_FREE = 6
const LAST = 12

const spellingHash = (text) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)

export const wordColor = (word) => {
  const key = String(word).replace(/[“”"]/g, '').trim().toLowerCase()
  const n = FIXED[key] ?? FIRST_FREE + (spellingHash(key) % (LAST - FIRST_FREE + 1))
  return `var(--w${n})`
}
