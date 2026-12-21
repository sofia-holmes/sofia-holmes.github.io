import { randomBytes, webcrypto } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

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

async function readEvent() {
  const raw = await readFile(new URL('.private/festa.json', root), 'utf8')
  let event
  try {
    event = JSON.parse(raw)
  } catch {
    throw new Error('Confira o formato do arquivo local da festa.')
  }
  const fields = ['data', 'hora', 'local', 'rua', 'bairro', 'cidade', 'uf', 'cep', 'telefone']
  const details = {}
  for (const field of fields) {
    const value = event?.[field]
    if (typeof value !== 'string' || !value.trim()) throw new Error('Campo ausente: ' + field)
    details[field] = value.trim()
  }
  const date = new Date(details.data + 'T12:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== details.data) {
    throw new Error('Use uma data válida no formato AAAA-MM-DD.')
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(details.hora)) throw new Error('Use HH:MM para o horário.')
  if (!/^55\d{10,11}$/.test(details.telefone)) throw new Error('Informe o telefone com 55 e DDD, só dígitos.')
  if (!/^\d{5}-\d{3}$/.test(details.cep)) throw new Error('Use o formato 00000-000 para o CEP.')
  if (event.mapa !== undefined) details.mapa = readMap(event.mapa)
  return details
}

// Uma atualização usa o mesmo link dos convidados e um novo vetor de inicialização.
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
const key = await webcrypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt'])
const iv = randomBytes(12)
const plain = Buffer.from(JSON.stringify(details))
const data = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain)
const envelope = Buffer.concat([iv, Buffer.from(data)]).toString('base64url')
await writeFile(pagePath, html.replace(marker, 'data-lacre="' + envelope + '"'))
console.log('Convite atualizado. O link para os convidados está em ' + fileURLToPath(linkPath))
