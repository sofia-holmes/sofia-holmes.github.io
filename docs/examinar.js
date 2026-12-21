import { setupDialog } from './bilhete.js'

(() => {
  'use strict'

  const dialog = document.getElementById('exame')
  const note = setupDialog(dialog)
  const figure = dialog.querySelector('.ampliacao')
  const name = document.getElementById('nome-objeto')
  const story = document.getElementById('folhetim')
  const route = document.getElementById('rota')
  const clue = document.getElementById('pista')
  const progress = document.getElementById('etapa')
  const actions = document.getElementById('investigar')
  const next = actions.querySelector('.continuar')
  const replay = document.getElementById('recomecar')
  const lens = document.querySelector('[data-objeto="lupa"]')
  const riddles = [
    { answer: 'relogio', hint: 'Dou voltas sem sair do lugar.' },
    { answer: 'borboleta', hint: 'Tenho olhos que não enxergam. Procure-os nas minhas asas cor de mel.' },
    { answer: 'selo', hint: 'Viajo pelo mundo sem sair do canto de uma carta. Quem sou eu?' }
  ]
  const storageKey = 'sofia.distintivo.v1'
  let step = -1

  function markLens() {
    const solved = step === riddles.length
    const changed = solved !== lens.hasAttribute('data-resolvido')
    lens.toggleAttribute('data-resolvido', solved)
    if (solved) delete lens.dataset.marca
    else lens.dataset.marca = String(step + 1)
    lens.setAttribute('aria-label', solved ? 'Rever o distintivo' : `Rever a pista ${step + 1} de ${riddles.length} na lupa`)
    if (changed) document.dispatchEvent(new CustomEvent('sofia:caso', { detail: { resolvido: solved } }))
  }

  // Somente o índice da pista fica na aba, sem dados do convite.
  function setStep(index) {
    step = index
    markLens()
    try {
      sessionStorage.setItem(storageKey, String(index))
    } catch {
      // Em uma prévia sem armazenamento, a partida continua em memória.
    }
  }

  function investigate(id) {
    const lensOpened = id === 'lupa'
    const correct = riddles[step]?.answer === id
    if (correct) setStep(step + 1)
    else if (lensOpened && step < 0) setStep(0)
    else if (!lensOpened && !riddles[step]) return null

    if (step === riddles.length) {
      return {
        title: 'Mistério resolvido!',
        label: 'Distintivo de detetive',
        text: 'Você achou meu distintivo atrás do selo! Agora a agência Sofia Holmes conta com você.',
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
    actions.hidden = !result
    next.textContent = won ? 'Voltar ao convite' : 'Procurar no convite'
    replay.hidden = !won
    dialog.classList.toggle('com-pista', Boolean(result))
    dialog.classList.toggle('resolvido', won)
  }

  // O livro pode adiar a primeira pista até o pouso. A capa simples e os
  // casos retomados continuam sem esperar por uma animação.
  function startCase(restored) {
    const detail = { restaurado: restored }
    lens.dispatchEvent(new CustomEvent('sofia:iniciar', { detail }))
    return detail.voo
  }

  let flight
  async function inspect(button) {
    if (flight) return
    if (button === lens && step < 0) {
      flight = startCase(false)
      if (flight) await flight
      flight = null
    }
    showObject(button)
    note.show(button)
    button.dispatchEvent(new CustomEvent('sofia:examinar', {
      bubbles: true, detail: { objeto: button.dataset.objeto }
    }))
  }

  try {
    const saved = Number(sessionStorage.getItem(storageKey) ?? -1)
    if (Number.isInteger(saved) && saved >= 0 && saved <= riddles.length) {
      step = saved
      markLens()
      startCase(true)
    }
  } catch {
    // O armazenamento do navegador é opcional.
  }

  for (const button of document.querySelectorAll('button[data-objeto]')) {
    button.addEventListener('click', () => inspect(button))
  }
  replay.addEventListener('click', () => {
    setStep(0)
    showObject(lens)
    dialog.scrollTop = 0
    name.focus({ preventScroll: true })
  })
})()
