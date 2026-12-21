import { setupDialog } from './bilhete.js'

export function setupInvestigation() {
  const dialog = document.getElementById('exame')
  const note = setupDialog(dialog)
  const book = document.querySelector('.mesa')
  const objects = document.querySelectorAll('button[data-objeto]')
  const figure = dialog.querySelector('.ampliacao')
  const name = document.getElementById('nome-objeto')
  const story = document.getElementById('folhetim')
  const route = document.getElementById('rota')
  const clue = document.getElementById('pista')
  const progress = document.getElementById('etapa')
  const next = dialog.querySelector('.continuar')
  const lens = document.querySelector('[data-objeto="lupa"]')
  const lensLabel = lens.getAttribute('aria-label')
  const riddles = [
    { answer: 'relogio', hint: 'Dou voltas sem sair do lugar.' },
    { answer: 'borboleta', hint: 'Tenho olhos que não enxergam. Procure-os nas minhas asas cor de mel.' },
    { answer: 'selo', hint: 'Viajo pelo mundo sem sair do canto de uma carta. Quem sou eu?' }
  ]
  const badgeStep = riddles.length
  const deliveryStep = badgeStep + 1
  let mode = null
  let step = -1
  let flight

  function updateButtons() {
    const disabled = !mode || (book !== null && book.dataset.estado !== 'aberto')
    for (const button of objects) button.disabled = disabled
  }
  book?.addEventListener('sofia:leitura', updateButtons)

  function markLens() {
    const found = step >= badgeStep
    lens.toggleAttribute('data-resolvido', found)
    if (found || step < 0) delete lens.dataset.marca
    else lens.dataset.marca = String(step + 1)
    const label = found ? 'Rever o distintivo' : `Rever a pista ${step + 1} de ${riddles.length} na lupa`
    lens.setAttribute('aria-label', step < 0 ? lensLabel : label)
  }

  // Cada entrada do histórico guarda apenas o progresso naquele convite.
  function setStep(index) {
    step = index
    markLens()
    try {
      history.replaceState({ ...history.state, pistaSofia: index }, '')
    } catch {
      // Sem acesso ao histórico, a partida continua em memória.
    }
    if (step >= badgeStep) document.dispatchEvent(new CustomEvent('sofia:caso', {
      detail: { resolvido: step === deliveryStep }
    }))
  }

  function investigate(id) {
    const lensOpened = id === 'lupa'
    const revisit = step === badgeStep && id === 'selo'
    const correct = riddles[step]?.answer === id
    if (correct) setStep(step + 1)
    else if (lensOpened && step < 0) setStep(0)
    else if (!lensOpened && !revisit && !riddles[step]) return null

    if (step >= badgeStep) {
      return {
        title: 'Mistério resolvido!',
        label: 'Distintivo de detetive',
        text: mode === 'direto'
          ? 'Você achou meu distintivo atrás do selo! Agora a agência Sofia Holmes conta com você.'
          : 'Você encontrou meu distintivo! Descubra quando e onde me encontrar para devolvê-lo.',
        action: mode === 'direto' ? 'Voltar ao convite' : 'Ver os detalhes da entrega',
        reward: true
      }
    }
    const repeated = id === riddles[step - 1]?.answer
    const attempt = !lensOpened && !correct && !repeated ? ' · Tente de novo' : ''
    return {
      title: lensOpened ? 'O distintivo perdido' : null,
      label: `Pista ${step + 1} de ${riddles.length}${attempt}`,
      text: riddles[step].hint
    }
  }

  function showObject(button) {
    const { objeto, nome, quadro, pista } = button.dataset
    const artwork = button.querySelector('use').getAttribute('href')
    story.hidden = objeto !== 'jornal'
    route.hidden = artwork !== '#cartografia-festa'
    // A leitura do jornal e a consulta ao endereço não interrompem a partida.
    const result = story.hidden && route.hidden ? investigate(objeto) : null
    const won = Boolean(result?.reward)
    const drawing = won ? '#distintivo' : artwork
    figure.setAttribute('viewBox', won ? '-135 -145 270 294' : quadro)
    figure.querySelector('use').setAttribute('href', drawing)
    name.textContent = result?.title || nome
    dialog.classList.toggle('com-folhetim', !story.hidden)
    dialog.classList.toggle('com-mapa', !route.hidden)
    progress.textContent = result?.label || ''
    progress.hidden = !result
    clue.textContent = result?.text || pista || ''
    clue.hidden = !clue.textContent
    next.hidden = !result
    next.textContent = result?.action || 'Seguir a pista'
    dialog.classList.toggle('com-pista', Boolean(result))
    dialog.classList.toggle('resolvido', won)
  }

  // Fechar pelo X, pelo fundo ou por Escape não confirma a entrega.
  next.addEventListener('click', event => {
    if (mode !== 'desafio' || !dialog.classList.contains('resolvido')) return
    event.preventDefault()
    if (step === badgeStep) setStep(deliveryStep)
    note.close(document.getElementById('detalhes'))
  })

  async function inspect(button) {
    if (!mode || button.disabled || flight) return
    if (button === lens && step < 0) {
      const detail = {}
      lens.dispatchEvent(new CustomEvent('sofia:iniciar', { detail }))
      if (detail.voo) {
        flight = detail.voo
        await flight
        if (flight !== detail.voo) return
        flight = null
      }
    }
    showObject(button)
    note.show(button)
    button.dispatchEvent(new CustomEvent('sofia:examinar', {
      bubbles: true, detail: { objeto: button.dataset.objeto }
    }))
  }

  for (const button of objects) {
    button.addEventListener('click', () => inspect(button))
  }

  function configure(newMode) {
    mode = newMode
    flight = null
    note.close()
    const saved = mode && history.state?.pistaSofia
    step = Number.isInteger(saved) && saved >= 0 && saved <= deliveryStep ? saved : -1
    markLens()
    updateButtons()
    lens.dispatchEvent(new CustomEvent('sofia:pouso', { detail: { naLupa: Boolean(mode) && step < 0 } }))
  }

  return {
    configure,
    get found() { return step >= badgeStep },
    get revealed() { return step === deliveryStep }
  }
}
