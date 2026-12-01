import { ChapterWrapUp } from './components/ChapterGuide'
import { CHAPTERS } from './lib/chapters'
import Basics from './sections/Basics'
import Overview from './sections/Overview'
import Tokenizer from './sections/Tokenizer'
import Embeddings from './sections/Embeddings'
import Positional from './sections/Positional'
import SelfAttention from './sections/SelfAttention'
import MultiHead from './sections/MultiHead'
import EncoderBlock from './sections/EncoderBlock'
import Decoder from './sections/Decoder'
import Generation from './sections/Generation'
import Recap from './sections/Recap'
import InterviewPrep from './sections/InterviewPrep'

const SCREENS = {
  basics: Basics,
  overview: Overview,
  tokenizer: Tokenizer,
  embeddings: Embeddings,
  positional: Positional,
  attention: SelfAttention,
  multihead: MultiHead,
  encoder: EncoderBlock,
  decoder: Decoder,
  generation: Generation,
  recap: Recap,
  interview: InterviewPrep,
}

// Used at build time only: the text of every chapter in one hidden block, so search
// engines and tools that don't run JavaScript can read it all. The browser removes it.
export default function StaticChapters() {
  return CHAPTERS.filter(({ id }) => id !== 'start').map(({ id }) => {
    const Screen = SCREENS[id]
    return (
      <div key={id}>
        <Screen />
        <ChapterWrapUp id={id} />
      </div>
    )
  })
}
