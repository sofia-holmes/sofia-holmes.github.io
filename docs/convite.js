import { openInvitation } from './dados.js'
import { setupDialog } from './bilhete.js'
import { setupInvestigation } from './examinar.js'

(() => {
  'use strict'

  const byId = id => document.getElementById(id)
  const message = byId('recado')
  const invitation = document.querySelector('[data-lacre]')
  const gifts = setupDialog(byId('presentes'))
  const investigation = setupInvestigation()
  const instruction = byId('sigilo').querySelector('p')
  const challenge = instruction.textContent
  const mapButton = document.querySelector('[data-objeto="cartografia"]')
  const publicMap = mapButton.cloneNode(true)
  let direct = false
  let party = null

  // A gravura e a ampliação usam os mesmos ponteiros, mesmo antes da solução.
  function setWatchTime(time) {
    const [hour, minute] = time ? time.split(':').map(Number) : []
    byId('minutos').style.transform = time ? `rotate(${minute * 6}deg)` : ''
    byId('horas').style.transform = time ? `rotate(${(hour % 12) * 30 + minute / 2}deg)` : ''
  }

  // Os nomes são texto SVG, e as ruas são caminhos em coordenadas do papel.
  // A planta inteira é removida quando o fragmento do convite muda.
  function showMap(map, revealed = false) {
    const dialog = byId('exame')
    if (dialog.open && dialog.querySelector('.ampliacao use').getAttribute('href')?.startsWith('#cartografia')) {
      if (dialog.close) dialog.close()
      else dialog.removeAttribute('open')
    }
    const destination = revealed ? map : null
    byId('marca-destino').setAttribute('display', destination ? 'inline' : 'none')
    for (const path of document.querySelectorAll('[data-tracado]')) {
      const field = path.dataset.tracado
      if (map && (field !== 'destino' || destination)) path.setAttribute('d', map[field])
      else path.removeAttribute('d')
    }
    const labels = byId('rotulos-mapa')
    labels.replaceChildren()
    for (const [text, x, y, angle, size] of destination?.rotulos ?? []) {
      const label = document.createElementNS(labels.namespaceURI, 'text')
      label.textContent = text
      label.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
      label.setAttribute('font-size', size)
      labels.append(label)
    }
    mapButton.querySelector('use').setAttribute('href', map ? '#cartografia-festa' : '#cartografia')
    mapButton.dataset.nome = map ? 'Mapa da festa' : publicMap.dataset.nome
    mapButton.dataset.quadro = map ? '493 -20 558 386' : publicMap.dataset.quadro
    mapButton.setAttribute('aria-label', map ? 'Examinar o mapa da festa' : publicMap.getAttribute('aria-label'))
    const link = byId('abrir-mapa')
    link.hidden = !destination
    if (destination) {
      byId('endereco-mapa').textContent = byId('rua').textContent
      link.href = byId('mapa').href
    } else {
      byId('endereco-mapa').textContent = map && investigation.found
        ? instruction.textContent
        : map ? 'Resolva o caso para revelar o endereço.' : ''
      link.removeAttribute('href')
    }
    if (map) byId('credito-mapa').href = 'https://www.openstreetmap.org/copyright'
    else byId('credito-mapa').removeAttribute('href')
  }

  function openGifts(event) {
    const hints = party?.presentes
    if (!hints || (!direct && !investigation.revealed)) return
    byId('roupas').textContent = hints.roupas
    byId('sapatos').textContent = hints.sapatos
    byId('ideias').replaceChildren(...hints.ideias.map(text => {
      const item = document.createElement('li')
      item.textContent = text
      return item
    }))
    gifts.show(event.currentTarget)
  }

  function showDetails(event) {
    // A data na folha é sempre a data local da festa, mesmo para quem viaja.
    const date = new Date(event.data + 'T12:00:00Z')
    const format = options => date.toLocaleDateString('pt-BR', { ...options, timeZone: 'UTC' })
    const weekday = format({ weekday: 'long' })
    const day = date.getUTCDate()
    const month = format({ month: 'long' })
    const year = date.getUTCFullYear()
    const hour = event.hora.replace(':', 'h')

    byId('data').dateTime = event.data + 'T' + event.hora
    byId('data').setAttribute('aria-label', `${weekday}, ${day} de ${month} de ${year}, às ${hour}`)
    byId('semana').textContent = weekday
    byId('dia').textContent = day
    byId('hora').textContent = hour
    byId('mes').textContent = `${month} de ${year}`
    byId('salao').textContent = event.local
    byId('rua').textContent = `${event.rua} · ${event.bairro}`
    byId('cidade').textContent = `${event.cidade}, ${event.uf} · CEP ${event.cep}`

    const reply = `Oi! Confirmo minha presença no aniversário da Sofia, dia ${day} de ${month}. Até lá!`
    byId('whatsapp').href = 'https://wa.me/' + event.telefone + '?text=' + encodeURIComponent(reply)

    const address = [event.rua.replace('nº ', ''), event.bairro, event.cidade, event.uf, event.cep, 'Brasil']
    byId('mapa').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address.join(', '))
    const giftButton = byId('dica-presente')
    giftButton.hidden = !event.presentes
    if (event.presentes) giftButton.addEventListener('click', openGifts)
    byId('entrega').hidden = direct
    byId('detalhes').hidden = false
  }

  const intro = message.textContent
  const emptyDetails = byId('detalhes').cloneNode(true)
  function hideDetails() {
    gifts.close()
    byId('entrega').hidden = true
    byId('roupas').textContent = ''
    byId('sapatos').textContent = ''
    byId('ideias').replaceChildren()
    if (!byId('detalhes').hidden) byId('detalhes').replaceWith(emptyDetails.cloneNode(true))
  }

  // A escolha do modo nunca substitui os dados do convite.
  function render() {
    if (!party) return
    const revealed = direct || investigation.revealed
    message.hidden = true
    instruction.textContent = investigation.found
      ? 'Toque na lupa para ver os detalhes da entrega do distintivo.'
      : challenge
    byId('sigilo').hidden = revealed
    if (revealed) showDetails(party)
    else hideDetails()
    if (party.mapa) showMap(party.mapa, revealed)
  }

  async function refresh() {
    const url = new URL(location.href)
    investigation.configure(null)
    if (party?.mapa) showMap(null)
    party = null
    setWatchTime(null)
    direct = false
    hideDetails()
    byId('sigilo').hidden = true
    message.hidden = false
    message.textContent = intro
    if (!url.hash) return
    message.textContent = 'Abrindo o convite…'
    try {
      const result = await openInvitation(url, invitation.dataset.lacre)
      if (location.href !== url.href) return
      party = result.party
      setWatchTime(party.hora)
      direct = result.direct
      investigation.configure(direct ? 'direto' : 'desafio')
      render()
    } catch {
      if (location.href !== url.href) return
      message.textContent = window.crypto?.subtle
        ? 'Não foi possível abrir o convite. Confira se o link está completo ou peça à família da Sofia que reenvie a mensagem.'
        : 'Abra o link completo em um navegador atualizado para ver os detalhes da festa.'
    }
  }

  document.addEventListener('sofia:caso', () => {
    if (!direct) render()
  })
  window.addEventListener('hashchange', refresh)
  refresh()
})()
