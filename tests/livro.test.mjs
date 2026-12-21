import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'

const read = file => readFile(new URL('../docs/' + file, import.meta.url), 'utf8')
const [page, script, style] = await Promise.all(['index.html', 'livro.js', 'livro.css'].map(read))

test('a abertura usa a própria carta e preserva os objetos do caso em uma única página', () => {
  const letter = page.match(/<main class="convite"[^>]*>([\s\S]*?)<\/main>/)?.[1]
  const cover = page.match(/<template id="encadernacao">([\s\S]*?)<\/template>/)?.[1]
  assert.ok(letter && cover)
  assert.doesNotMatch(letter, /class="(?:mesa|voltar-capa|encadernado|asas|voo)\b/)
  assert.match(cover, /class="asas"/)
  assert.equal(letter.match(/<button [^>]*data-objeto=/g)?.length, 10)
  assert.equal(page.match(/<button [^>]*data-objeto="borboleta"/g)?.length, 1)
  assert.doesNotMatch(cover, /data-objeto|#distintivo|data-lacre|id="detalhes"/)
  assert.doesNotMatch(page + script, /<(video|canvas|iframe)\b|createElement\(['"](?:video|canvas|iframe)['"]/i)
  assert.doesNotMatch(cover + script + style, /https?:\/\/|\.mp4\b|\.webm\b|location\.(hash|search)/i)
  assert.match(page, /<script defer src="livro\.js"><\/script>/)
  assert.match(page, /<link rel="stylesheet" href="livro\.css">/)
  assert.match(cover, /<button [^>]*aria-label="Abrir o convite de Sofia Holmes"/)
  assert.doesNotMatch(page + script + style, /voltar-capa|Fechar (?:o )?livro/)
  const actions = letter.match(/<div class="acoes">([\s\S]*?)<\/div>/)[1]
  assert.match(actions, /id="whatsapp"[\s\S]*id="mapa"[\s\S]*id="dica-presente"/)
  assert.match(actions, /aria-controls="presentes"[^>]*hidden/)
  assert.match(page, /<dialog id="presentes"/)
})

test('sem os recursos necessários para a virada, a carta original continua acessível', () => {
  const invitation = Object.freeze({})
  const document = {
    querySelector: selector => selector === 'main.convite' ? invitation : null,
    getElementById: id => id === 'encadernacao' ? {} : null
  }
  // Uma tentativa de mover a carta ou de torná-la inerte aqui gera uma exceção.
  for (const window of [{}, { CSS: { supports: () => false } }]) {
    runInNewContext(script, { document, window, CSS: window.CSS })
  }
  assert.doesNotMatch(page.match(/<main [^>]*>/)[0], /\s(?:inert|hidden)(?=[\s=>])/)
})
