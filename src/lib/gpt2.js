// Small helpers for reading the real GPT-2 numbers (see scripts/gpt2/extract_gpt2.py).

export const GPT2 = {
  layers: 12,
  heads: 12,
  dModel: 768,
  dHead: 64,
  dFfn: 3072,
  vocab: 50257,
}

// GPT-2 keeps the space in front of a word inside the token: " cat". We show "cat".
export const tokenLabel = (text) => {
  const trimmed = text.trim()
  if (trimmed === '') return text === '\n' ? '↵' : '␣'
  return trimmed
}

// True for a token that continues the previous word, like "icked" in "l" + "icked".
export const continuesWord = (text, index) => index > 0 && !/^\s/.test(text)

export const tokenLabels = (data) => data.tokens.map((t) => tokenLabel(t.text))

export const percent = (p, digits = 0) => `${(p * 100).toFixed(digits)}%`
