import { createContext, useContext, useEffect, useState } from 'react'
import { DEFAULT_SENTENCE, SENTENCES } from '../lib/sentences'
import { readStored, writeStored } from '../lib/storage'
import catData from '../data/gpt2/cat.json'
import shared from '../data/gpt2/shared.json'

// The default sentence ships with the page; the others load when picked.
const LOADERS = {
  cat: () => Promise.resolve({ default: catData }),
  dog: () => import('../data/gpt2/dog.json'),
  children: () => import('../data/gpt2/children.json'),
  paris: () => import('../data/gpt2/paris.json'),
}

const RunningExampleContext = createContext({ slug: DEFAULT_SENTENCE, data: catData, shared, setSlug: () => {} })

const savedSlug = () => {
  const slug = typeof window === 'undefined' ? null : readStored('sentence', null)
  return SENTENCES.some((s) => s.slug === slug) ? slug : DEFAULT_SENTENCE
}

// The sentence every chapter follows, and its real GPT-2 numbers.
export function RunningExampleProvider({ children }) {
  const [slug, setSlugState] = useState(savedSlug)
  const [data, setData] = useState(catData)

  useEffect(() => {
    let current = true
    LOADERS[slug]().then((m) => current && setData(m.default))
    return () => {
      current = false
    }
  }, [slug])

  const setSlug = (next) => {
    writeStored('sentence', next)
    setSlugState(next)
  }

  // While another sentence loads, `data` still holds the previous one.
  const ready = data.slug === slug
  return <RunningExampleContext.Provider value={{ slug, setSlug, data, shared, ready }}>{children}</RunningExampleContext.Provider>
}

export const useRunningExample = () => useContext(RunningExampleContext)
