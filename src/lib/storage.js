// Small wrappers around localStorage. Storage can be blocked (private mode,
// strict settings) or full; then settings simply aren't saved.

export const readStored = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Not saved; the page keeps working.
  }
}
