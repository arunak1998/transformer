// The example sentences the reader can switch between. Each one has real GPT-2
// numbers in src/data/gpt2/<slug>.json, made by scripts/gpt2/extract_gpt2.py.
// Keep this list in step with SENTENCES in that script.
export const SENTENCES = [
  { slug: 'cat', text: 'The cat licked its paw' },
  { slug: 'dog', text: 'The dog chased the ball' },
  { slug: 'children', text: 'The children ate their lunch' },
  { slug: 'paris', text: 'The capital of France is Paris' },
]

export const DEFAULT_SENTENCE = 'cat'
