import { randomBytes, webcrypto } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { openInvitation, readDetails } from '../docs/dados.js'

const root = new URL('../', import.meta.url)
const pagePath = new URL('docs/index.html', root)
const linkPath = new URL('.private/link.txt', root)
const site = 'https://sofia-holmes.github.io/'
const marker = /data-lacre="([A-Za-z0-9_-]*)"/

// Somente caminhos da planta e inscrições. A moldura e as tintas ficam no SVG público.
function readMap(map) {
  const drawing = {}
  for (const name of ['ruas', 'avenidas', 'acessos', 'trilhos', 'referencias', 'destino']) {
    const path = map?.[name]
    if (typeof path !== 'string' || !/^(?:M-?\d+ -?\d+(?: -?\d+ -?\d+)+Z?)+$/.test(path)) {
      throw new Error('Traçado inválido no mapa: ' + name)
    }
    drawing[name] = path
  }
  if (!Array.isArray(map.rotulos) || !map.rotulos.length || !map.rotulos.every(label =>
    Array.isArray(label) && label.length === 5 && typeof label[0] === 'string' &&
    label[0].trim() && label.slice(1).every(Number.isFinite) && label[4] > 0
  )) throw new Error('Confira os rótulos do mapa.')
  drawing.rotulos = map.rotulos
  return drawing
}

function readGifts(gifts) {
  const text = value => typeof value === 'string' && value.trim().length > 0
  if (!text(gifts?.roupas) || !text(gifts?.sapatos) ||
      !Array.isArray(gifts?.ideias) || !gifts.ideias.length || !gifts.ideias.every(text)) {
    throw new Error('Confira os tamanhos e a lista de ideias em presentes.')
  }
  return {
    roupas: gifts.roupas.trim(),
    sapatos: gifts.sapatos.trim(),
    ideias: gifts.ideias.map(item => item.trim())
  }
}

async function readEvent() {
  const raw = await readFile(new URL('.private/festa.json', root), 'utf8')
  let event
  try {
    event = JSON.parse(raw)
  } catch {
    throw new Error('Confira o formato do arquivo local da festa.')
  }
  const details = readDetails(event)
  if (event.mapa !== undefined) details.mapa = readMap(event.mapa)
  if (event.presentes !== undefined) details.presentes = readGifts(event.presentes)
  return details
}

// A chave original continua abrindo a planta e os convites já enviados.
async function readKey(alreadySealed) {
  let link
  try {
    link = (await readFile(linkPath, 'utf8')).trim()
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    if (alreadySealed) throw new Error('Recupere o link original em .private/link.txt antes de atualizar a festa.')
    const key = randomBytes(16)
    await writeFile(linkPath, site + '#' + key.toString('base64url') + '\n', { mode: 0o600, flag: 'wx' })
    return key
  }
  const token = link.slice(site.length + 1)
  const key = Buffer.from(token, 'base64url')
  if (!link.startsWith(site + '#') || key.length !== 16 || key.toString('base64url') !== token) {
    throw new Error('O link salvo está incompleto. Confira a cópia local.')
  }
  return key
}

const details = await readEvent()
const html = await readFile(pagePath, 'utf8')
const match = html.match(marker)
if (!match) throw new Error('Não foi encontrado o campo data-lacre na página.')
const bytes = await readKey(Boolean(match[1]))
const token = bytes.toString('base64url')

// Confira a chave antes de alterar o lacre. Regerar os links não altera a página.
const previous = match[1] && await openInvitation(new URL(site + '#' + token), match[1])
if (!previous || JSON.stringify(previous.party) !== JSON.stringify(details)) {
  const key = await webcrypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt'])
  const iv = randomBytes(12)
  const plain = Buffer.from(JSON.stringify(details))
  const data = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain)
  const envelope = Buffer.concat([iv, Buffer.from(data)]).toString('base64url')
  await writeFile(pagePath, html.replace(marker, 'data-lacre="' + envelope + '"'))
}

// A planta e as dicas ficam no lacre. Os links já enviados com a planta
// continuam válidos quando a família altera só a lista de presentes.
const { mapa, presentes, ...payload } = details
if (mapa || presentes) payload.planta = token
// A versão pública renova a prévia do livro. Os dados continuam no fragmento.
const link = site + '?v=livro#dados=' + Buffer.from(JSON.stringify(payload)).toString('base64url')
await writeFile(new URL('.private/convite.txt', root), link + '\n', { mode: 0o600 })
await writeFile(new URL('.private/convite-direto.txt', root), link + '&mostrarDados=TRUE\n', { mode: 0o600 })
console.log('Links em .private/convite.txt (com desafio) e .private/convite-direto.txt (direto).')
