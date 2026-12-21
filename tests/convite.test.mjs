import { test } from 'node:test'
import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { openInvitation } from '../docs/dados.js'
import { createParty } from './festa-ficticia.mjs'

const page = await readFile(new URL('../docs/index.html', import.meta.url), 'utf8')
const marker = /data-lacre="([A-Za-z0-9_-]+)"/
const fixture = {
  data: '2032-02-29', hora: '14:15', local: 'Salão de teste', rua: 'Rua de exemplo, nº 10',
  bairro: 'Centro', cidade: 'Cidade de exemplo', uf: 'MG', cep: '00000-000', telefone: '5500000000000'
}

function encode(details, format = 'base64url') {
  return Buffer.from(JSON.stringify(details)).toString(format)
}

test('o primeiro parâmetro traz os dados e só TRUE pula o desafio', async () => {
  const link = 'https://example.org/#dados=' + encode(fixture)
  for (const flag of ['', '&mostrarDados=FALSE', '&mostrarDados=', '&mostrarDados=1',
    '&mostrarDados=TRUE&mostrarDados=FALSE']) {
    assert.deepEqual(await openInvitation(new URL(link + flag)), { party: fixture, direct: false })
  }
  for (const flag of ['TRUE', 'true', 'True']) {
    assert.deepEqual(await openInvitation(new URL(link + '&mostrarDados=' + flag)), { party: fixture, direct: true })
  }
  const other = { ...fixture, local: 'Salão de São José 🕵️', hora: '18:45' }
  const classic = new URL('https://example.org/#dados=' + encode(other, 'base64'))
  assert.deepEqual((await openInvitation(classic)).party, other)
})

test('o modo direto não libera um convite ausente, incompleto ou inválido', async () => {
  const base = 'https://example.org/'
  assert.equal(await openInvitation(new URL(base + '?mostrarDados=TRUE')), null)
  for (const value of ['', 'dados=', 'dados=***', 'dados=' + encode({}), 'dados=' + encode(null),
    'dados=' + encode(fixture) + '&dados=' + encode(fixture),
    'dados=' + encode({ ...fixture, telefone: '5500/123' }),
    'dados=' + encode({ ...fixture, data: '2031-02-29' }),
    'dados=' + encode({ ...fixture, rua: '' })]) {
    await assert.rejects(openInvitation(new URL(base + '#' + value + '&mostrarDados=TRUE')))
  }
})

test('os objetos e as três pistas têm desenhos SVG locais e identificadores únicos', async () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])
  const unique = new Set(ids)
  assert.equal(unique.size, ids.length)
  for (const [, ref] of page.matchAll(/(?:href="|url\()#([\w-]+)/g)) {
    assert.ok(unique.has(ref), 'Referência ausente no convite: ' + ref)
  }
  // Somente a carta combina as duas renderizações locais em uma gravura.
  assert.doesNotMatch(page, /<img\b/i)
  const layers = [...page.matchAll(/<image\b[^>]*?href="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(layers, ['assets/envelope.webp', 'assets/lacre.webp'])
  for (const layer of layers) {
    const file = await readFile(new URL('../docs/' + layer, import.meta.url))
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
  }
  const objects = [...page.matchAll(/<button [^>]*data-objeto="([\w-]+)"/g)].map(match => match[1])
  assert.equal(new Set(objects).size, 11)
  assert.ok(objects.includes('envelope'))
  assert.ok(objects.includes('lupa') && unique.has('distintivo'))
  const game = await readFile(new URL('../docs/examinar.js', import.meta.url), 'utf8')
  const answers = [...game.matchAll(/answer: '([\w-]+)'/g)].map(match => match[1])
  assert.equal(answers.length, 3)
  for (const object of answers) assert.ok(objects.includes(object))
})

test('o endereço público não traz destinos de confirmação nem de localização', () => {
  assert.match(page, marker)
  assert.match(page, /id="detalhes" hidden/)
  assert.doesNotMatch(page, /wa\.me\/|google\.com\/maps|sofia-holmes\.github\.io\/#/)
  assert.match(page, /<meta name="referrer" content="no-referrer">/)
  assert.match(page, /id="rota" hidden/)
  assert.match(page, /id="sigilo" hidden/)
  assert.match(page, /<g id="marca-destino" display="none">/)
  assert.match(page, /id="abrir-mapa"[^>]* hidden>/)
  assert.doesNotMatch(page, /<a\b[^>]* href=/)
  assert.doesNotMatch(page, /<path [^>]*data-tracado=[^>]* d=|<path [^>]* d=[^>]*data-tracado=/)
  assert.match(page, /<g id="rotulos-mapa"[^>]*\/>/)
})

test('a prévia de compartilhamento usa a capa do livro e uma URL pública sem dados da festa', async () => {
  const tags = Object.fromEntries([...page.matchAll(/<meta property="og:([^"]+)" content="([^"]+)">/g)]
    .map(([, key, value]) => [key, value]))
  assert.equal(tags.url, 'https://sofia-holmes.github.io/?v=livro')
  assert.equal(tags.image, new URL('/assets/capa-sofia-holmes.jpg', tags.url).href)
  assert.equal(tags['image:type'], 'image/jpeg')
  assert.match(tags['image:alt'], /Sofia Holmes/)
  const cover = await readFile(new URL('../docs' + new URL(tags.image).pathname, import.meta.url))
  assert.equal(cover.readUInt16BE(0), 0xffd8)
  const frame = cover.indexOf(Buffer.from([0xff, 0xc0]))
  assert.ok(frame > 0)
  assert.equal(cover.readUInt16BE(frame + 5), Number(tags['image:height']))
  assert.equal(cover.readUInt16BE(frame + 7), Number(tags['image:width']))
})

test('a manchete e o folhetim apresentam o caso sem revelar as pistas do jogo', () => {
  const story = page.match(/<article id="folhetim"[^>]*>([\s\S]*?)<\/article>/)[1]
  assert.match(page, /SOFIA HOLMES ACEITA<\/text>\s*<text [^>]*>SEU MAIOR DESAFIO/)
  assert.match(story, /investigadora Sofia Holmes/)
  assert.match(story, /Continua…/)
  assert.doesNotMatch(story, /distintivo|relógio|borboleta|selo/i)
})

test('o gerador mantém os links da família ao acrescentar as dicas à planta', async t => {
  const { index, link, seal: generate } = await createParty(t)
  const map = {
    ruas: 'M1 2 3 4M5 6 7 8', avenidas: 'M20 10 40 55', acessos: 'M20 24 28 28',
    trilhos: 'M-12 42 35 32', referencias: 'M110 230 179 200 180 250Z',
    destino: 'M789 132 767 144 763 124Z', rotulos: [['Rua do Teste', 145, 75, -23.5, 15]]
  }
  const seal = async event => {
    const { source, url, guest, direct } = await generate(event)
    const keyText = url.hash.slice(1)
    assert.equal(url.origin, 'https://sofia-holmes.github.io')
    assert.ok([event.rua, event.telefone, event.data, keyText].every(value => !source.includes(value)))
    if (event.mapa) assert.ok(!source.includes(map.destino) && !source.includes(map.rotulos[0][0]))
    const envelope = source.match(marker)[1]
    const data = Buffer.from(envelope, 'base64url')
    const key = await webcrypto.subtle.importKey('raw', Buffer.from(keyText, 'base64url'), 'AES-GCM', false, ['decrypt'])
    const plain = await webcrypto.subtle.decrypt(
      { name: 'AES-GCM', iv: data.subarray(0, 12) }, key, data.subarray(12)
    )
    assert.deepEqual(JSON.parse(new TextDecoder().decode(plain)), event)
    assert.equal(guest.origin, url.origin)
    assert.equal(guest.search, '?v=livro')
    assert.equal(guest.href.split('#')[0], source.match(/property="og:url" content="([^"]+)"/)[1])
    assert.match(guest.hash, /^#dados=[A-Za-z0-9_-]+$/)
    assert.equal(direct.href, guest.href + '&mostrarDados=TRUE')
    const { mapa, presentes, ...details } = event
    const { planta, ...decoded } = JSON.parse(Buffer.from(guest.hash.slice(7), 'base64url'))
    assert.deepEqual(decoded, details)
    assert.equal(planta, mapa || presentes ? keyText : undefined)
    assert.ok(!source.includes(guest.hash.slice(7)))
    assert.deepEqual(await openInvitation(guest, envelope), { party: event, direct: false })
    assert.deepEqual(await openInvitation(direct, envelope), { party: event, direct: true })
    assert.deepEqual(await openInvitation(url, envelope), { party: event, direct: false })
    url.search = '?mostrarDados=TRUE'
    assert.deepEqual(await openInvitation(url, envelope), { party: event, direct: true })
    return { url: url.href, guest: guest.href, source }
  }
  const first = await seal(fixture)
  const second = await seal({ ...fixture, hora: '17:15', mapa: map })
  assert.equal(first.url, second.url)
  assert.notEqual(first.guest, second.guest)
  assert.notEqual(first.source, second.source)
  assert.deepEqual(await seal({ ...fixture, hora: '17:15', mapa: map }), second)
  // A planta é vinculada ao endereço. O restante vem do próprio link.
  const envelope = second.source.match(marker)[1]
  const planta = new URL(second.url).hash.slice(1)
  const original = new URL('https://example.org/#dados=' + encode({ ...fixture, planta }))
  assert.deepEqual((await openInvitation(original, envelope)).party, { ...fixture, mapa: map })
  const moved = { ...fixture, rua: 'Outra rua, nº 50' }
  const changed = new URL('https://example.org/#dados=' + encode({ ...moved, planta }))
  assert.deepEqual((await openInvitation(changed, envelope)).party, moved)
  const presentes = { roupas: 'Tamanho infantil', sapatos: 'Número de teste', ideias: ['Bola de praia', 'Lápis de cor'] }
  const gifts = await seal({ ...fixture, hora: '17:15', mapa: map, presentes })
  assert.equal(gifts.guest, second.guest)
  assert.ok(!gifts.source.includes(presentes.ideias[0]))
  assert.deepEqual(await seal({ ...fixture, hora: '17:15', mapa: map, presentes }), gifts)
  await assert.rejects(seal({ ...fixture, presentes: { ...presentes, ideias: [''] } }), /presentes/)
  await assert.rejects(seal({ ...fixture, presentes: { ...presentes, roupas: 123 } }), /presentes/)
  const withoutMap = await seal({ ...fixture, presentes })
  await assert.rejects(seal({ ...fixture, data: '2031-02-29' }), /data válida/)
  await assert.rejects(seal({ ...fixture, telefone: '000' }), /telefone com 55/)
  await assert.rejects(seal({ ...fixture, mapa: { ...map, ruas: '<svg/>' } }), /Traçado inválido/)
  await assert.rejects(seal({ ...fixture, mapa: { ...map, rotulos: [['Texto', 10]] } }), /rótulos do mapa/)
  await unlink(link)
  await assert.rejects(seal(fixture), /Recupere o link original/)
  assert.equal(await readFile(index, 'utf8'), withoutMap.source)
})
