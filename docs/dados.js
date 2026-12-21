// Este formato é compartilhado pelo gerador local e pelo convite.
const address = ['local', 'rua', 'bairro', 'cidade', 'uf', 'cep']

export function readDetails(event) {
  const details = {}
  for (const field of ['data', 'hora', ...address, 'telefone']) {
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
  return details
}

function decode(text) {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
}

function readJSON(bytes) {
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}

// A planta e os convites antigos usam o mesmo lacre da página publicada.
async function unseal(token, envelope) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(token)) throw new Error()
  const key = await crypto.subtle.importKey('raw', decode(token), 'AES-GCM', false, ['decrypt'])
  const data = decode(envelope)
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: data.subarray(0, 12) }, key, data.subarray(12)
  )
  return readJSON(plain)
}

function skipChallenge(params) {
  const values = params.getAll('mostrarDados')
  return values.length === 1 && values[0].toUpperCase() === 'TRUE'
}

export async function openInvitation(url, envelope) {
  const fragment = url.hash.slice(1)
  if (!fragment) return null
  if (/^[A-Za-z0-9_-]{22}$/.test(fragment)) {
    return { party: await unseal(fragment, envelope), direct: skipChallenge(url.searchParams) }
  }

  // Os dois parâmetros ficam depois de # para não irem ao GitHub Pages.
  const params = new URLSearchParams(fragment)
  const values = params.getAll('dados')
  if (values.length !== 1 || !values[0]) throw new Error()
  // URLSearchParams interpreta o sinal + do Base64 tradicional como espaço.
  const input = readJSON(decode(values[0].replace(/ /g, '+')))
  const party = readDetails(input)
  if (input.planta !== undefined) {
    const original = await unseal(input.planta, envelope)
    // Se o endereço mudar, o desenho antigo não deve indicar outro local.
    if (original.mapa && address.every(field => party[field] === original[field])) party.mapa = original.mapa
    if (original.presentes) party.presentes = original.presentes
  }
  return { party, direct: skipChallenge(params) }
}
