(() => {
  'use strict'

  const byId = id => document.getElementById(id)
  const message = byId('recado')
  const invitation = document.querySelector('[data-lacre]')

  function decode(text) {
    const base64 = text.replace(/-/g, '+').replace(/_/g, '/')
    return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
  }

  async function openInvitation(token) {
    if (!/^[A-Za-z0-9_-]{22}$/.test(token)) throw new Error()
    const key = await crypto.subtle.importKey('raw', decode(token), 'AES-GCM', false, ['decrypt'])
    const data = decode(invitation.dataset.lacre)
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: data.subarray(0, 12) }, key, data.subarray(12)
    )
    return JSON.parse(new TextDecoder().decode(plain))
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
    message.hidden = true
    byId('detalhes').hidden = false
  }

  // A chave chega somente pelo fragmento. Limpe também o conteúdo e os links
  // quando o convidado navega entre um link completo e o endereço público.
  const intro = message.textContent
  const emptyDetails = byId('detalhes').cloneNode(true)
  async function refresh() {
    const token = location.hash.slice(1)
    if (!byId('detalhes').hidden) byId('detalhes').replaceWith(emptyDetails.cloneNode(true))
    message.hidden = false
    message.textContent = intro
    if (!token) return
    if (!window.crypto?.subtle) {
      message.textContent = 'Abra o link completo em um navegador atualizado para ver os detalhes da festa.'
      return
    }
    message.textContent = 'Abrindo o convite…'
    try {
      const event = await openInvitation(token)
      if (location.hash.slice(1) === token) showDetails(event)
    } catch {
      if (location.hash.slice(1) !== token) return
      message.textContent = 'Não foi possível abrir o convite. Confira se o link está completo ou peça à família da Sofia que reenvie a mensagem.'
    }
  }

  window.addEventListener('hashchange', refresh)
  refresh()
})()
