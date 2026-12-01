// Every screen of the guide, in reading order. This one list drives the sidebar,
// the progress bar, the start screen and the Back / Next buttons.
export const CHAPTERS = [
  { id: 'start', num: '', label: 'Start', progress: 'Start here' },
  { id: 'basics', num: '', mark: '✦', label: 'Before you start', progress: 'Before you start · 5 basic ideas' },
  { id: 'overview', num: '00', label: 'Big picture' },
  { id: 'tokenizer', num: '01', label: 'Tokenizer' },
  { id: 'embeddings', num: '02', label: 'Embeddings' },
  { id: 'positional', num: '03', label: 'Positional encoding' },
  { id: 'attention', num: '04', label: 'Self-attention (Q · K · V)' },
  { id: 'multihead', num: '05', label: 'Multi-head attention' },
  { id: 'encoder', num: '06', label: 'Encoder block' },
  { id: 'decoder', num: '07', label: 'Decoder' },
  { id: 'generation', num: '08', label: 'Generation' },
  { id: 'recap', num: '09', label: 'Recap' },
  { id: 'interview', num: '10', label: 'Interview prep' },
]

export const LAST_CHAPTER = Number(CHAPTERS[CHAPTERS.length - 1].num)

export const chapterIndex = (id) => CHAPTERS.findIndex((c) => c.id === id)

// "Chapter 3 of 10 · Positional encoding". Unnumbered screens give their own text.
export const progressLabel = (chapter) => {
  if (chapter.progress) return chapter.progress
  if (Number(chapter.num) === 0) return `Overview · ${chapter.label}`
  return `Chapter ${Number(chapter.num)} of ${LAST_CHAPTER} · ${chapter.label}`
}
