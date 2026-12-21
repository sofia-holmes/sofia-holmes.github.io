// Os bilhetes das gravuras e das dicas devolvem o foco a quem os abriu.
export function setupDialog(dialog) {
  let source

  function show(button) {
    source = button
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    dialog.scrollTop = 0
    dialog.querySelector('.fechar').focus({ preventScroll: true })
  }

  function restoreFocus() {
    if (dialog.hasAttribute('open')) return
    source?.focus({ preventScroll: true })
    source = null
  }

  function close(focusTarget) {
    if (!dialog.hasAttribute('open')) return
    if (focusTarget) source = focusTarget
    if (dialog.close) dialog.close()
    else {
      dialog.removeAttribute('open')
      restoreFocus()
    }
  }

  dialog.addEventListener('close', restoreFocus)
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault()
    close()
  })
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) close()
  })
  return { show, close }
}
