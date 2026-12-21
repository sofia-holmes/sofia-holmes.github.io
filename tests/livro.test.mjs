import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'

const read = file => readFile(new URL('../docs/' + file, import.meta.url), 'utf8')
const [page, script, style] = await Promise.all(['index.html', 'livro.js', 'livro.css'].map(read))

test('a abertura usa a própria carta e preserva os objetos do caso em uma única página', () => {
  const letter = page.match(/<article class="convite"[^>]*>([\s\S]*?)<\/article>/)?.[1]
  const cover = page.match(/<template id="encadernacao">([\s\S]*?)<\/template>/)?.[1]
  assert.ok(letter && cover)
  assert.doesNotMatch(letter, /class="(?:mesa|voltar-capa|encadernado|asas|voo)\b/)
  assert.match(cover, /class="asas"/)
  assert.equal(letter.match(/<button [^>]*data-objeto=/g)?.length, 11)
  assert.equal(page.match(/<button [^>]*data-objeto="borboleta"/g)?.length, 1)
  assert.doesNotMatch(cover, /data-objeto|#distintivo|data-lacre|id="detalhes"/)
  assert.doesNotMatch(page + script, /<(video|canvas|iframe)\b|createElement\(['"](?:video|canvas|iframe)['"]/i)
  assert.doesNotMatch(cover + script + style, /https?:\/\/|\.mp4\b|\.webm\b|location\.(hash|search)/i)
  assert.match(page, /<script src="livro\.js"><\/script>[\s\S]*<script type="module"[\s\S]*<\/head>/)
  assert.match(page, /<link rel="stylesheet" href="livro\.css">/)
  assert.match(cover, /<button [^>]*aria-label="Abrir o convite de Sofia Holmes"/)
  assert.doesNotMatch(page + script + style, /voltar-capa|Fechar (?:o )?livro/)
  const actions = letter.match(/<div class="acoes">([\s\S]*?)<\/div>/)[1]
  assert.match(actions, /id="whatsapp"[\s\S]*id="mapa"[\s\S]*id="dica-presente"/)
  assert.match(actions, /aria-controls="presentes"[^>]*hidden/)
  assert.match(page, /<dialog id="presentes"/)
})

test('sem os recursos necessários para a virada, a capa simples dá acesso à mesma carta', () => {
  // Sem o suporte à animação nem precisamos alterar o documento.
  const document = Object.freeze({})
  for (const window of [{}, { CSS: { supports: () => false } }]) {
    runInNewContext(script, { document, window, CSS: window.CSS })
  }
  assert.match(page, /<details class="capa-simples">\s*<summary [^>]+>Abrir o convite<\/summary>\s*<article class="convite"[^>]*>[\s\S]*?<\/article>\s*<\/details>/)
})
