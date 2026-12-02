'use strict'
const fs = require('fs')
const path = require('path')
// Static analysis only; never execute a template.
function analisar(abs, raiz, vistos = new Set()) {
  if (vistos.has(abs)) return { html: '', fontes: [] }
  vistos.add(abs)
  const fonte = fs.readFileSync(abs, 'utf8')
  const fontes = [abs]
  const classes = new Set()
  const blocos = fonte.matchAll(/<%([\s\S]*?)%>/g)
  for (const bloco of blocos) {
    if (bloco[1].startsWith('#')) continue
    for (const m of bloco[1].matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g)) {
      const tokens = m[2].trim().split(/\s+/)
      if (tokens.some(t => /^[\w:-]+\[.+\]$/.test(t))) {
        for (const t of tokens) if (/^[\w!:-]+(?:\[[^\s<>"'`{}]+\])?$/.test(t)) classes.add(t)
      } else if (/\b(?:const|let|var)\s+\w+\s*=|^\s*=/.test(bloco[1]) && tokens.every(t => /^[\w-]+$/.test(t))) {
        for (const t of tokens) classes.add(t)
      }
    }
  }
  let html = fonte.replace(/<%([\s\S]*?)%>/g, (todo, bloco) => {
    const m = /^\s*[-=]\s*include\s*\(\s*(['"])([^'"]+)\1/.exec(bloco)
    if (!m) return ' '
    let alvo = path.resolve(path.dirname(abs), m[2]); if (!path.extname(alvo)) alvo += '.ejs'
    if (!alvo.startsWith(raiz + path.sep) || !fs.existsSync(alvo)) return ' '
    const sub = analisar(alvo, raiz, vistos); fontes.push(...sub.fontes); return sub.html
  })
  html += '\n<i class="' + [...classes].join(' ') + '"></i>'
  return { html, fontes }
}
module.exports = { analisar }
