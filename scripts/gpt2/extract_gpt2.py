"""Run the real GPT-2 (small) once and save the numbers the site shows.

The site does not run a neural network in the browser. Instead, this script runs
OpenAI's GPT-2 small (124M parameters, via Hugging Face transformers) on a few
example sentences and writes small JSON files into src/data/gpt2/. Every number
labelled "Real GPT-2" on the site comes from these files.

Run it again only if you change the sentences:

    python -m venv .venv
    .venv/bin/pip install --index-url https://download.pytorch.org/whl/cpu torch
    .venv/bin/pip install transformers
    .venv/bin/python scripts/gpt2/extract_gpt2.py

The first run downloads the model (about 550 MB) into the Hugging Face cache.
"""

import json
import math
from pathlib import Path

import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

MODEL = 'openai-community/gpt2'
OUT = Path(__file__).resolve().parents[2] / 'src' / 'data' / 'gpt2'

# The example sentences. `focus` names a (from, to) pair of tokens that a
# reader would expect to be linked, used to find the most interesting head.
SENTENCES = [
    {'slug': 'cat', 'text': 'The cat licked its paw', 'focus': (' its', ' cat')},
    {'slug': 'dog', 'text': 'The dog chased the ball', 'focus': (' ball', ' chased')},
    {'slug': 'children', 'text': 'The children ate their lunch', 'focus': (' their', ' children')},
    {'slug': 'paris', 'text': 'The capital of France is Paris', 'focus': (' Paris', ' France')},
]

# Words for the "which words are close in meaning?" demo (each is one GPT-2 token).
SIMILARITY_WORDS = ['cat', 'dog', 'lion', 'king', 'queen', 'apple', 'car']

TOP_K = 12          # most likely next tokens stored at every position
TREE_TOP = 10       # most likely next tokens stored at every node of the generation tree
TREE_BRANCH = 5     # how many of those get their own continuation
TREE_DEPTH = 3      # how many new tokens the generation tree reaches
VECTOR_DIMS = 16    # how many numbers of each 768-number vector to show

tokenizer = GPT2TokenizerFast.from_pretrained(MODEL)
model = GPT2LMHeadModel.from_pretrained(MODEL, attn_implementation='eager').eval()


def r(x, digits=3):
    return round(float(x), digits)


def token_text(token_id):
    return tokenizer.decode([token_id])


def run(ids):
    with torch.no_grad():
        return model(torch.tensor([ids]), output_attentions=True, output_hidden_states=True)


def top_tokens(logits, k):
    probs = logits.softmax(-1)
    p, idx = probs.topk(k)
    return [[token_text(int(i)), r(pp, 4), r(logits[int(i)], 2)] for pp, i in zip(p, idx)]


def next_token_table(ids, logits):
    """For every position: the most likely next tokens, and how the real next token scored."""
    rows = []
    for i in range(len(ids)):
        probs = logits[i].softmax(-1)
        actual = None
        if i + 1 < len(ids):
            nxt = ids[i + 1]
            rank = int((probs > probs[nxt]).sum()) + 1
            actual = {'token': token_text(nxt), 'p': r(probs[nxt], 4), 'rank': rank}
        rows.append({'top': top_tokens(logits[i], TOP_K), 'actual': actual})
    return rows


def generation_tree(ids, depth):
    """The likely continuations of `ids`, a few tokens deep."""
    logits = run(ids).logits[0, -1]
    node = {'top': top_tokens(logits, TREE_TOP)}
    if depth > 0:
        best = logits.softmax(-1).topk(TREE_BRANCH).indices
        node['children'] = {token_text(int(t)): generation_tree(ids + [int(t)], depth - 1) for t in best}
    return node


def find_token(tokens, text):
    return next(i for i, t in enumerate(tokens) if t == text)


def notable_heads(att, tokens, focus):
    """Pick four heads that each show one clear, real pattern on this sentence."""
    n = len(tokens)
    later = range(1, n)
    f_from, f_to = find_token(tokens, focus[0]), find_token(tokens, focus[1])

    def entropy(row):
        return -sum(p * math.log(p) for p in row if p > 0)

    scores = {
        'focus': lambda a: a[f_from][f_to],
        'previous': lambda a: sum(a[i][i - 1] for i in later) / len(later),
        'first': lambda a: sum(a[i][0] for i in later) / len(later),
        'spread': lambda a: sum(entropy(a[i][: i + 1]) / math.log(i + 1) for i in range(2, n)) / (n - 2),
    }
    titles = {
        'focus': f'Links “{tokens[f_from].strip()}” to “{tokens[f_to].strip()}”',
        'previous': 'Looks at the token just before',
        'first': 'Rests on the first token',
        'spread': 'Spreads its attention widely',
    }
    chosen, used = [], set()
    for kind, score in scores.items():
        layer, head, value = max(
            ((l, h, score(att[l][h])) for l in range(len(att)) for h in range(len(att[l])) if (l, h) not in used),
            key=lambda x: x[2],
        )
        used.add((layer, head))
        chosen.append({'kind': kind, 'layer': layer, 'head': head, 'score': r(value), 'title': titles[kind]})
    return chosen


# Heads whose inner workings (Q, K, V, scores) are saved for the attention debugger.
DEBUG_KINDS = ('focus', 'previous')


def head_internals(out, layer, head):
    """Recompute one head's attention step by step, and check it matches GPT-2's own."""
    block = model.transformer.h[layer]
    d_head = model.config.n_embd // model.config.n_head
    with torch.no_grad():
        x = block.ln_1(out.hidden_states[layer][0])            # the block's input, normalised
        q, k, v = block.attn.c_attn(x).split(model.config.n_embd, dim=-1)
        part = slice(head * d_head, (head + 1) * d_head)
        q, k, v = q[:, part], k[:, part], v[:, part]
        scores = q @ k.T                                       # every Query · every Key
        n = scores.shape[0]
        future = torch.triu(torch.ones(n, n, dtype=torch.bool), diagonal=1)
        weights = (scores / math.sqrt(d_head)).masked_fill(future, float('-inf')).softmax(-1)
        assert torch.allclose(weights, out.attentions[layer][0, head], atol=1e-4), 'recomputed attention differs from GPT-2'
        output = weights @ v
    return {
        'layer': layer,
        'head': head,
        'q': [[r(x) for x in row] for row in q],
        'k': [[r(x) for x in row] for row in k],
        'v': [[r(x) for x in row] for row in v],
        'scores': [[r(x, 2) for x in row] for row in scores],
        'output': [[r(x) for x in row] for row in output],
    }


def sentence_data(spec):
    ids = tokenizer(spec['text'])['input_ids']
    tokens = [token_text(i) for i in ids]
    out = run(ids)
    att = [[[[r(v) for v in row] for row in head] for head in layer[0]] for layer in out.attentions]
    wte = model.transformer.wte.weight.detach()
    return {
        'slug': spec['slug'],
        'text': spec['text'],
        'tokens': [{'text': t, 'id': i} for t, i in zip(tokens, ids)],
        'focus': [find_token(tokens, spec['focus'][0]), find_token(tokens, spec['focus'][1])],
        'attention': att,
        'heads': notable_heads(att, tokens, spec['focus']),
        'next': next_token_table(ids, out.logits[0]),
        'tree': generation_tree(ids, TREE_DEPTH),
        'embedding': [[r(v) for v in wte[i, :VECTOR_DIMS]] for i in ids],
        'internals': {
            h['kind']: head_internals(out, h['layer'], h['head'])
            for h in notable_heads(att, tokens, spec['focus'])
            if h['kind'] in DEBUG_KINDS
        },
    }


def shared_data():
    """Numbers that don't depend on the sentence: word and position similarities."""
    wte = model.transformer.wte.weight.detach()
    wpe = model.transformer.wpe.weight.detach()
    ids = [tokenizer(' ' + w)['input_ids'] for w in SIMILARITY_WORDS]
    assert all(len(i) == 1 for i in ids), 'every similarity word must be a single token'
    # GPT-2's token vectors all share one big common direction, so we remove the
    # average vector first; otherwise every pair of words looks similar.
    centred = wte - wte.mean(0)
    vecs = torch.nn.functional.normalize(centred[[i[0] for i in ids]], dim=-1)
    positions = torch.nn.functional.normalize(wpe[:32], dim=-1)
    return {
        'model': 'GPT-2 small (124M parameters, 12 layers × 12 heads, 768 numbers per token)',
        'words': SIMILARITY_WORDS,
        'wordSimilarity': [[r(v, 2) for v in row] for row in (vecs @ vecs.T)],
        'positionSimilarity': [[r(v, 2) for v in row] for row in (positions @ positions.T)],
        'positionVectors': [[r(v) for v in wpe[p, :VECTOR_DIMS]] for p in range(8)],
    }


def write(name, data):
    path = OUT / name
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    print(f'{path.relative_to(OUT.parents[2])}: {path.stat().st_size / 1024:.1f} KB')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    write('shared.json', shared_data())
    for spec in SENTENCES:
        write(f'{spec["slug"]}.json', sentence_data(spec))
