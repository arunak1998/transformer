// The fixed frame around every chapter: the question it answers, an analogy,
// the tensor shapes, two check-yourself questions and the one-line takeaway.
// Reading only the questions and takeaways should tell the whole story.
// `shapes` gets the running example ({ n: number of tokens, text }) and uses GPT-2 small's sizes.
// `example: false` hides the running-example bar for pages that don't use it.

export const GUIDE = {
  basics: {
    question: 'What do I need to know before Transformers?',
    analogy: 'Learning how the chess pieces move before playing a game.',
    takeaway: 'Text becomes token numbers, each token gets an embedding that places it on a map of meaning, and a model full of adjustable numbers learns from its mistakes to predict the next word.',
    example: false,
    quiz: [
      {
        q: 'What is an embedding?',
        options: ['A picture of the word', 'A list of numbers that places a token on a map of meaning', 'The token’s ID number', 'A grammar rule'],
        answer: 1,
        why: 'Similar words get similar numbers, so they sit close together.',
      },
      {
        q: 'What does a language model do at every step?',
        options: ['Looks the answer up on the internet', 'Checks the spelling', 'Gives every possible next word a chance', 'Translates the sentence'],
        answer: 2,
        why: 'It predicts the next word; picking one and repeating writes whole texts.',
      },
    ],
  },
  overview: {
    question: 'What does a Transformer do, from start to finish?',
    analogy: 'A reading group where every word can ask every other word a question, all at the same time.',
    takeaway: 'A Transformer turns text into numbers, lets every token gather information from the others, and predicts the next token.',
    shapes: ({ n, text }) => [['Text', `“${text}”`], ['Tokens', `[${n}]`], ['Vectors', `[${n} × 768]`], ['Next-token scores', '[50,257]']],
    quiz: [
      {
        q: 'What makes a Transformer different from older models that read one word at a time?',
        options: ['It uses rules written by hand', 'Every token can look directly at every other token', 'It only works for translation', 'It reads the sentence backwards'],
        answer: 1,
        why: 'Attention links any two tokens in one step, and all positions are computed in parallel.',
      },
      {
        q: 'In a GPT-style model, what comes out at the very end?',
        options: ['A summary of the sentence', 'A grammar tree', 'A score for every token in the vocabulary, for the next position', 'The same sentence, translated'],
        answer: 2,
        why: 'The last position is turned into one score per vocabulary token; the highest scores are the likeliest next tokens.',
      },
    ],
  },
  tokenizer: {
    question: 'How does text become something a computer can calculate with?',
    analogy: 'Cutting a word into Lego bricks that are already in the box.',
    takeaway: 'Text is cut into tokens from a fixed vocabulary, and each token becomes an ID number.',
    shapes: ({ n, text }) => [['Text', `“${text}”`], ['Token IDs', `[${n}]`]],
    quiz: [
      {
        q: 'Why do models split rare words into pieces?',
        options: ['Computers cannot store long words', 'To keep the vocabulary small while still being able to spell any word', 'To make the text easier for people to read', 'Pieces always carry more meaning than words'],
        answer: 1,
        why: 'A few tens of thousands of pieces can build any word, including ones never seen before.',
      },
      {
        q: 'GPT-2 splits “licked” into “l” + “icked”. What does the model receive for it?',
        options: ['The six letters l-i-c-k-e-d', 'One ID for the whole word', 'A picture of the word', 'Two ID numbers'],
        answer: 3,
        why: 'Each piece is one token, and each token is one ID number.',
      },
    ],
  },
  embeddings: {
    question: 'How does an ID number become something that carries meaning?',
    analogy: 'Giving every word coordinates on a map where similar words live close together.',
    takeaway: 'Each ID picks one row of a learned table: a vector of 768 numbers in GPT-2, and similar words end up with similar vectors.',
    shapes: ({ n }) => [['Token IDs', `[${n}]`], ['Embedding table', '[50,257 × 768]'], ['Token vectors', `[${n} × 768]`]],
    quiz: [
      {
        q: 'Why can’t the model use the ID number directly?',
        options: ['IDs are only labels: nearby IDs don’t mean similar words', 'IDs are too large to store', 'IDs change every time', 'IDs are kept secret'],
        answer: 0,
        why: 'ID 34 and ID 35 are neighbours by accident. A vector can put similar words close together.',
      },
      {
        q: 'Who decides what the 768 numbers mean?',
        options: ['Language experts write them', 'They are the letters turned into numbers', 'Nobody: they are learned during training', 'They are random and never change'],
        answer: 2,
        why: 'The table starts random and is adjusted during training, so the numbers end up useful but unnamed.',
      },
    ],
  },
  positional: {
    question: 'How does the model know which word came first?',
    analogy: 'Stamping a seat number onto each word’s ticket.',
    takeaway: 'A position vector is added to every token vector, so the same word in a different place looks different to the model.',
    shapes: ({ n }) => [['Token vectors', `[${n} × 768]`], ['+ Position vectors', `[${n} × 768]`], ['= Input to the blocks', `[${n} × 768]`]],
    quiz: [
      {
        q: 'Without position information, how would attention see “dog bites man” and “man bites dog”?',
        options: ['As exactly the same set of words', 'As two very different sentences', 'As a question', 'It could not see them at all'],
        answer: 0,
        why: 'Attention itself ignores order. Only the position codes tell the two apart.',
      },
      {
        q: 'How is the position information combined with a word’s vector?',
        options: ['Written as text after the word', 'Added to it, number by number', 'It replaces the word’s vector', 'Multiplied into the ID'],
        answer: 1,
        why: 'Both are vectors of the same size, so they are simply added.',
      },
    ],
  },
  attention: {
    question: 'How does each word take in information from the words around it?',
    analogy: 'A search engine: your Query is matched against every page’s Keys, and you read the Values of the best matches.',
    takeaway: 'Attention scores every pair of tokens with Query · Key, turns each row of scores into shares with softmax, and mixes the Values by those shares.',
    shapes: ({ n }) => [['Input X', `[${n} × 768]`], ['Q, K, V (one head)', `[${n} × 64] each`], ['Scores Q·Kᵀ', `[${n} × ${n}]`], ['Output (one head)', `[${n} × 64]`]],
    quiz: [
      {
        q: 'What does softmax do to a row of scores?',
        options: ['Sorts them from big to small', 'Removes the largest one', 'Turns them into positive shares that add up to 1', 'Adds the position code'],
        answer: 2,
        why: 'That is why attention weights can be read as “how much of each word to take”.',
      },
      {
        q: 'Why are the scores divided by √dₖ?',
        options: ['To make them negative', 'Longer vectors give bigger dot products; scaling keeps softmax from becoming too sharp', 'To count the tokens', 'It only changes how they are displayed'],
        answer: 1,
        why: 'Without it, one score would dominate and training would struggle.',
      },
    ],
  },
  multihead: {
    question: 'Why run several attentions side by side instead of one?',
    analogy: 'A team where each member watches for a different kind of clue.',
    takeaway: 'Each head has its own Q, K and V weights and learns its own pattern; the heads’ outputs are glued together and mixed by one more matrix.',
    shapes: ({ n }) => [['One head', `[${n} × 64]`], ['12 heads glued', `[${n} × 768]`], ['× Wᴼ', `[${n} × 768]`]],
    quiz: [
      {
        q: 'How many attention heads does each layer of GPT-2 small have?',
        options: ['1', '768', '50,257', '12'],
        answer: 3,
        why: '12 heads of 64 numbers each make up the 768 numbers per token.',
      },
      {
        q: 'What happens to the outputs of the heads?',
        options: ['They are glued side by side and mixed by one matrix (Wᴼ)', 'Only the best head is kept', 'They are averaged into a single number', 'They are thrown away'],
        answer: 0,
        why: 'Gluing keeps every head’s findings; Wᴼ lets the model combine them.',
      },
    ],
  },
  encoder: {
    question: 'What happens inside one block, and why stack so many?',
    analogy: 'A meeting followed by quiet thinking: first everyone shares, then each person digests it alone.',
    takeaway: 'A block is attention (share) then feed-forward (think), each with a residual add and LayerNorm; the shape never changes, so blocks stack.',
    shapes: ({ n }) => [['Into the block', `[${n} × 768]`], ['Inside the feed-forward', `[${n} × 3072]`], ['Out of the block', `[${n} × 768]`]],
    quiz: [
      {
        q: 'What does the residual (“add”) connection do?',
        options: ['Deletes old information', 'Adds a new token', 'Adds the block’s input back to its output, so nothing is lost', 'Doubles the vocabulary'],
        answer: 2,
        why: 'The block only has to learn a correction, and deep stacks stay trainable.',
      },
      {
        q: 'Does the feed-forward network mix information between tokens?',
        options: ['Yes, it is a second attention', 'No, it runs on each token separately', 'Only for the first token', 'Only during training'],
        answer: 1,
        why: 'Mixing between tokens is attention’s job. The feed-forward network works on one token at a time.',
      },
    ],
  },
  decoder: {
    question: 'How does a GPT-style model write, one token at a time?',
    analogy: 'Writing with a sheet of paper covering everything after the current word.',
    takeaway: 'A decoder-only model uses masked self-attention, so every position sees only earlier tokens, and predicts the next token at each position.',
    shapes: ({ n }) => [['Tokens so far', `[${n} × 768]`], ['Attention mask', `[${n} × ${n}], future hidden`], ['Vector at the last position', '[768]']],
    quiz: [
      {
        q: 'Why does the model hide later tokens?',
        options: ['To save memory', 'Later tokens are always wrong', 'So that every position has to predict its next token without seeing it', 'To make reading faster'],
        answer: 2,
        why: 'In training the whole sentence is shown at once; the mask keeps each prediction honest.',
      },
      {
        q: 'What does GPT leave out of the original Transformer?',
        options: ['The encoder, and the cross-attention to it', 'Attention', 'The tokenizer', 'Softmax'],
        answer: 0,
        why: 'GPT keeps only the decoder stack: masked self-attention and feed-forward.',
      },
    ],
  },
  generation: {
    question: 'How does the last vector become the next word?',
    analogy: 'A lucky draw where likely words fill most of the bag. Temperature changes how much the bag is shaken.',
    takeaway: 'The last vector gets a score for every token in the vocabulary, softmax turns the scores into probabilities, one token is picked, appended, and the loop runs again.',
    shapes: () => [['Last vector', '[768]'], ['Scores (logits)', '[50,257]'], ['Probabilities', '[50,257], adding up to 1'], ['Picked', '1 token']],
    quiz: [
      {
        q: 'What does a low temperature do?',
        options: ['Makes rare words more likely', 'Makes the top token even more likely, so the text is more predictable', 'Changes the vocabulary', 'Stops the generation'],
        answer: 1,
        why: 'Dividing scores by a small number stretches the gaps between them before softmax.',
      },
      {
        q: 'What is greedy decoding?',
        options: ['Picking at random from every token', 'Keeping several sentences alive at once', 'Skipping the softmax', 'Always picking the single most likely token'],
        answer: 3,
        why: 'It is simple and repeatable, but it can get stuck in dull or repetitive text.',
      },
    ],
  },
  recap: {
    question: 'Can you tell the whole story in one breath?',
    takeaway: 'Tokens → vectors + positions → attention and feed-forward, stacked many times → scores for the next token → pick one, append it, repeat.',
    shapes: ({ n, text }) => [['Text', `“${text}”`], ['Tokens', `[${n}]`], ['Vectors', `[${n} × 768]`], ['After 12 blocks', `[${n} × 768]`], ['Next-token scores', '[50,257]']],
    quiz: [
      {
        q: 'Which step lets tokens share information with each other?',
        options: ['The tokenizer', 'The embedding lookup', 'Attention', 'The final softmax'],
        answer: 2,
        why: 'Attention is the only step where one token reads from others.',
      },
      {
        q: 'Which step works on each token separately?',
        options: ['The feed-forward network', 'Attention', 'Masking', 'Cross-attention'],
        answer: 0,
        why: 'The same small network runs on every token on its own.',
      },
    ],
  },
}
