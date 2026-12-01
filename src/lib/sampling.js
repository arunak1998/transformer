// How a next token is chosen from the model's scores.
// `rows` are candidate tokens, most likely first: [{ token, logit }].

// Softmax of logit / temperature: the share each candidate gets.
export const reshare = (rows, temperature) => {
  const scaled = rows.map((r) => r.logit / temperature)
  const max = Math.max(...scaled)
  const weights = scaled.map((s) => Math.exp(s - max))
  const total = weights.reduce((a, b) => a + b, 0)
  return rows.map((r, i) => ({ ...r, p: weights[i] / total }))
}

// Marks which candidates survive top-k (the k best) and top-p (the smallest
// set whose shares add up to at least p), then re-shares among the survivors.
export const filterCandidates = (rows, topK, topP) => {
  let before = 0
  const marked = rows.map((r, i) => {
    const cutBy = i >= topK ? 'top-k' : before >= topP ? 'top-p' : null
    before += r.p
    return { ...r, cutBy }
  })
  const keptTotal = marked.filter((r) => !r.cutBy).reduce((a, r) => a + r.p, 0)
  return marked.map((r) => ({ ...r, final: r.cutBy ? 0 : r.p / keptTotal }))
}

export const pickGreedy = (rows) => rows.find((r) => !r.cutBy).token

export const pickAtRandom = (rows, random = Math.random) => {
  let left = random()
  for (const r of rows) {
    left -= r.final
    if (left <= 0 && !r.cutBy) return r.token
  }
  return pickGreedy(rows)
}
