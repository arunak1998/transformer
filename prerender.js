// Runs after the client and server builds. Puts the start screen into
// dist/index.html, so it shows before any JavaScript runs, plus a hidden copy of
// every other chapter, so tools that don't run JavaScript (NotebookLM, search
// engines, link previews) still see all the text.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { renderStart, renderChapters } from './dist-ssr/entry-server.js'

const file = 'dist/index.html'
const template = readFileSync(file, 'utf8')
const placeholder = '<div id="root"></div>'

if (!template.includes(placeholder)) throw new Error(`${placeholder} not found in ${file}`)

const page = `<div id="root">${renderStart()}</div>\n    <div id="static-copy" hidden>${renderChapters()}</div>`
writeFileSync(file, template.replace(placeholder, page))
rmSync('dist-ssr', { recursive: true, force: true })
console.log('Pre-rendered page into', file)
