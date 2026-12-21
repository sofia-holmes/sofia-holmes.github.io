;(() => {
  'use strict'

  const invitation = document.querySelector('main.convite')
  const template = document.getElementById('encadernacao')
  if (
    !template ||
    !invitation ||
    !window.CSS ||
    !CSS.supports('width', '1cqw') ||
    !CSS.supports('transform-style', 'preserve-3d') ||
    !Element.prototype.animate ||
    !window.ResizeObserver ||
    !('inert' in HTMLElement.prototype)
  )
    return

  const desk = template.content.querySelector('.mesa')
  const find = (selector) => desk.querySelector(selector)
  const volume = find('.volume')
  const surface = find('.tampo')
  const hinge = find('.prancha')
  const leather = find('.encadernado')
  const inner = find('.guarda')
  const shadow = find('.sombra-capa')
  const returnButton = find('.voltar-capa')
  const flight = find('.voo')
  const wings = find('.asas')
  const doc = document.documentElement
  const reading = () => desk.dataset.estado === 'aberto'
  const sheen = find('.luz-na-capa')
  const glint = find('.reflexo-metal')
  const artwork = invitation.querySelector('.capa')
  const butterfly = artwork.querySelector('.p-borboleta')
  const wide = matchMedia('(min-width: 640px)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v) => Math.max(0, Math.min(1, v))
  const mix = (a, b, t) => a + (b - a) * t
  const smooth = (v) => {
    const t = clamp(v)
    return t * t * (3 - 2 * t)
  }
  const slot = document.createElement('span')
  slot.className = 'p-borboleta'
  slot.setAttribute('aria-hidden', 'true')
  let start, end, pageWidth, baseScale, baseY, baseAngle
  let drag,
    motion,
    queuedLayout,
    pos = 0,
    target = 0
  let lastDimensions,
    ignoreClick = false

  // A borboleta do enigma pousa na capa. O lugar dela na grade permite saber
  // o destino exato mesmo se a tela girar ou os detalhes da festa mudarem.
  function leavePage() {
    if (butterfly.parentElement === flight) return
    butterfly.replaceWith(slot)
    butterfly.inert = true
    butterfly.append(wings)
    flight.append(butterfly)
  }

  function land() {
    if (!slot.isConnected) return
    wings.remove()
    slot.replaceWith(butterfly)
    butterfly.removeAttribute('style')
    butterfly.inert = false
  }

  function place(el, parent) {
    const b = el.getBoundingClientRect()
    return { x: b.left - parent.left, y: b.top - parent.top, w: b.width, h: b.height }
  }

  // O ângulo da dobradiça orienta a perspectiva, a sombra e o voo em conjunto.
  // O mesmo cálculo serve para o gesto livre e para completar a virada.
  function camera(p) {
    const a = smooth((p - 0.07) / 0.89),
      sin = Math.sin(Math.PI * p)
    const x = wide.matches ? -25 * (1 - a) : 8 * sin * sin - 1.6 * (1 - a)
    const y = baseY * (1 - a)
    const pitch = 8 * (1 - a) + 2.4 * sin
    const roll = baseAngle * (1 - a) + 0.9 * sin
    const k = mix(baseScale, 1, a) - sin * 0.105
    return {
      transform:
        'translate3d(' +
        x +
        '%, ' +
        y +
        'px, 0) rotateX(' +
        pitch +
        'deg) rotateZ(' +
        roll +
        'deg) scale(' +
        k +
        ')',
    }
  }

  function turn(p) {
    return { transform: 'rotateY(' + -180 * p + 'deg)' }
  }

  function cast(p) {
    return {
      opacity: 0.82 * (1 - smooth((p - 0.15) / 0.57)),
      transform: 'translateZ(1px) scaleX(' + (1 - 0.975 * smooth(p * 1.52)) + ')',
    }
  }

  function fly(p) {
    const a = smooth(p),
      arc = Math.sin(Math.PI * a)
    const x = mix(start.x, end.x, a) + pageWidth * (wide.matches ? 0.17 : -0.36) * arc
    const y =
      mix(start.y, end.y, a) -
      pageWidth * (wide.matches ? 0.43 : 0.35) * arc +
      pageWidth * 0.053 * Math.sin(4 * Math.PI * a)
    const rotation = mix(-29, 0, a) + arc * (wide.matches ? -31 : 34) + Math.sin(4 * Math.PI * a) * 13
    const scale = mix(start.w / end.w, 1, a) + arc * 0.21
    return {
      transform: 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rotation + 'deg) scale(' + scale + ')',
    }
  }

  function polish(p) {
    const left = mix(0, 440, smooth(p / 0.43))
    return { transform: 'translate3d(' + left + '%,0,0) skewX(-16deg)' }
  }

  const parts = [
    [volume, camera],
    [hinge, turn],
    [shadow, cast],
    [butterfly, fly],
    [glint, polish],
  ]

  function position(p) {
    pos = p
    for (const [el, draw] of parts) {
      if (el === butterfly && butterfly.parentElement !== flight) continue
      Object.assign(el.style, draw(p))
    }
  }

  function measure() {
    queuedLayout = 0
    const focus = document.activeElement
    if (wide.matches && artwork.parentNode !== inner) inner.append(artwork)
    if (!wide.matches && artwork.parentNode !== invitation) invitation.prepend(artwork)
    leavePage()
    pageWidth = invitation.offsetWidth
    const height = volume.offsetHeight
    lastDimensions = [volume.offsetWidth, height, window.innerHeight, wide.matches].join('/')
    const embedded = document.documentElement.hasAttribute('data-amostra')
    const room = embedded || window.innerHeight < 350 ? height : window.innerHeight
    baseAngle = wide.matches ? -6.7 : -5.2
    // A carta com o endereço ocupa mais linhas. Reserve espaço para o canto
    // que avança em perspectiva, inclusive em telas estreitas.
    const widthLimit = wide.matches ? 0.85 : 0.835 - 0.054 * clamp((height / pageWidth - 1.72) / 0.5)
    baseScale = Math.min(widthLimit, Math.max(0.51, (room * 0.85) / height))
    baseY = embedded || room === height ? 0 : Math.min(0, (room - surface.offsetHeight) * 0.5 + 11)
    const parent = surface.getBoundingClientRect()
    Object.assign(volume.style, camera(0))
    Object.assign(hinge.style, turn(0))
    start = place(find('.pouso'), parent)
    Object.assign(volume.style, camera(1))
    Object.assign(hinge.style, turn(1))
    end = place(slot, parent)
    butterfly.style.width = end.w + 'px'
    butterfly.style.height = end.h + 'px'
    position(pos)
    if (focus && focus !== document.body && focus.isConnected && focus !== document.activeElement) {
      focus.focus({ preventScroll: true })
    }
  }

  function updateSize() {
    if (reading() || queuedLayout) return
    queuedLayout = requestAnimationFrame(() => {
      if (reading()) {
        queuedLayout = 0
        return
      }
      if (
        lastDimensions ===
        [volume.offsetWidth, volume.offsetHeight, window.innerHeight, wide.matches].join('/')
      ) {
        queuedLayout = 0
        return
      }
      const active = motion
      if (active) {
        const progress = clamp((active.tracks[0].currentTime || 0) / active.duration)
        pos = mix(active.from, active.goal, smooth(progress))
        stop()
      }
      measure()
      if (active) travel(active.goal, active.byKey)
    })
  }

  function live(open) {
    invitation.inert = !open
    inner.inert = true
    leather.setAttribute('aria-expanded', String(open))
    leather.tabIndex = open ? -1 : 0
    returnButton.hidden = !open
  }

  function stop() {
    if (!motion) return
    const active = motion
    motion = null
    for (const t of active.tracks) t.cancel()
  }

  // A carta publicada participa da virada. Antes de exibi-la fora da capa,
  // medimos a ilustração e o texto para manter a posição na passagem de um layout ao outro.
  const paperParts = () => [
    artwork.querySelector('.cena'),
    artwork.querySelector('.dedicatoria'),
    ...invitation.querySelector('.carta').children,
  ]
  let fitting = []

  function cancelFit() {
    for (const track of fitting) track.cancel()
    fitting = []
  }

  function spreadBox() {
    const page = invitation.getBoundingClientRect()
    const left = wide.matches ? inner.getBoundingClientRect().left : page.left
    return { left, top: page.top, width: page.right - left, height: page.height }
  }

  function spreadBounds() {
    return {
      page: spreadBox(),
      pieces: paperParts().map((el) => ({ el, before: el.getBoundingClientRect() })),
    }
  }

  function fitPaper(previous) {
    const next = invitation.getBoundingClientRect()
    const old = previous.page
    if (!next.width || !next.height || !old.width || !old.height) return
    const sx = old.width / next.width,
      sy = old.height / next.height
    const pieces = previous.pieces.map(({ el, before }) => ({
      el,
      before,
      after: el.getBoundingClientRect(),
    }))
    slide(invitation, old.left - next.left, old.top - next.top, sx, sy)
    // A imagem e as letras conservam as proporções durante a expansão do papel.
    for (const { el, before: a, after: b } of pieces) {
      if (!a.width || !a.height || !b.width || !b.height) continue
      const ratio = a.width / b.width
      const x = (a.left - old.left) / sx - (b.left - next.left)
      const y = (a.top - old.top) / sy - (b.top - next.top)
      slide(el, x, y, ratio / sx, ratio / sy)
    }
  }

  function slide(el, x, y, w, h) {
    const track = el.animate(
      [
        {
          transformOrigin: '0 0',
          transform: 'translate(' + x + 'px,' + y + 'px) scale(' + w + ',' + h + ')',
        },
        { transformOrigin: '0 0', transform: 'translate(0,0) scale(1,1)' },
      ],
      { duration: 470, easing: 'cubic-bezier(.23,.63,.25,1)' },
    )
    fitting.push(track)
  }

  // Ao fechar, partir do tamanho e da rolagem reais da carta, mesmo se a
  // pessoa já tiver descoberto os dados ou girado o aparelho.
  function foldPaper(old) {
    const next = spreadBox()
    if (!next.width || !next.height) return
    const sx = old.width / next.width,
      sy = old.height / next.height
    const layers = [find('.espaco'), flight].map((el) => ({ el, box: el.getBoundingClientRect() }))
    for (const { el, box } of layers) {
      const x = old.left - next.left + (box.left - next.left) * (sx - 1)
      const y = old.top - next.top + (box.top - next.top) * (sy - 1)
      slide(el, x, y, sx, sy)
    }
  }

  function openPaper(animate) {
    const previous = animate && !reduce.matches ? spreadBounds() : null
    if (artwork.parentNode !== invitation) invitation.prepend(artwork)
    land()
    desk.before(invitation)
    desk.dataset.estado = 'aberto'
    doc.classList.remove('com-livro')
    doc.classList.add('lendo-convite')
    if (previous) fitPaper(previous)
  }

  function bindPaper() {
    cancelFit()
    desk.dataset.estado = 'fechado'
    doc.classList.remove('lendo-convite')
    doc.classList.add('com-livro')
    volume.prepend(invitation)
    measure()
    live(false)
  }

  function settle(goal, byKey, animate = true) {
    position(goal)
    stop()
    target = goal
    if (goal) openPaper(animate)
    else desk.dataset.estado = 'fechado'
    live(Boolean(goal))
    if (byKey) (goal ? artwork.querySelector('.p-jornal') : leather).focus({ preventScroll: true })
  }

  function travel(goal, byKey = false) {
    stop()
    target = goal
    const distance = Math.abs(goal - pos)
    if (reduce.matches || distance < 0.002) {
      settle(goal, byKey)
      return
    }
    desk.dataset.estado = 'virando'
    const from = pos,
      duration = (goal ? 1860 : 1510) * Math.pow(distance, 0.78)
    // O navegador interpola apenas transformações e opacidade. O texto e os SVGs
    // permanecem nas páginas, com o mesmo conteúdo e os mesmos eventos de toque.
    const values = Array.from({ length: 25 }, (_, i) => mix(from, goal, smooth(i / 24)))
    const tracks = parts.map(([el, draw]) => el.animate(values.map(draw), { duration, fill: 'both' }))
    const group = (motion = { from, goal, tracks, duration, byKey })
    tracks[0].onfinish = () => {
      if (motion === group) settle(goal, byKey)
    }
  }

  function begin(e) {
    if (!e.isPrimary || e.button !== 0 || drag || motion || target) return
    ignoreClick = false
    drag = {
      pointer: e.pointerId,
      x: e.clientX,
      current: e.clientX,
      time: e.timeStamp,
      moved: false,
      speed: 0,
    }
    leather.setPointerCapture(e.pointerId)
  }
  function pointer(e) {
    if (target || motion) return
    if (!drag) {
      if (reduce.matches) return
      const box = leather.getBoundingClientRect()
      const x = clamp((e.clientX - box.left) / box.width)
      const y = clamp((e.clientY - box.top) / box.height)
      sheen.style.transform = 'translate3d(' + (x - 0.5) * 60 + '%,' + (y - 0.5) * 60 + '%,0)'
      return
    }
    if (drag.pointer !== e.pointerId) return
    const delta = drag.x - e.clientX
    if (!drag.moved && Math.abs(delta) < 6) return
    if (!drag.moved) desk.dataset.estado = 'arrastando'
    drag.moved = true
    const u = clamp(delta / (pageWidth * baseScale * 0.97))
    drag.speed = (drag.current - e.clientX) / Math.max(1, e.timeStamp - drag.time)
    drag.current = e.clientX
    drag.time = e.timeStamp
    position(u * 0.7 + (Math.acos(1 - 2 * u) / Math.PI) * 0.3)
  }
  function release(e) {
    const held = drag
    if (!held || held.pointer !== e.pointerId) return
    drag = null
    if (leather.hasPointerCapture(e.pointerId)) leather.releasePointerCapture(e.pointerId)
    // Um toque simples abre no click nativo. Se a capa sumisse já no pointerup,
    // o clique sintetizado no celular poderia passar para um objeto da carta.
    if (!held.moved) return
    ignoreClick = true
    if (e.type !== 'pointerup') {
      travel(0)
      return
    }
    const flick = e.timeStamp - held.time < 110 && held.speed > 0.46
    travel(pos > 0.34 || flick ? 1 : 0)
  }

  leather.addEventListener('pointerdown', begin)
  leather.addEventListener('pointermove', pointer)
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    leather.addEventListener(type, release)
  leather.addEventListener('click', (e) => {
    if (!motion && !target && (!ignoreClick || !e.detail)) travel(1, !e.detail)
  })
  returnButton.addEventListener('click', (e) => {
    if (motion || !reading()) return
    const old = invitation.getBoundingClientRect()
    window.scrollTo(0, 0)
    bindPaper()
    if (!reduce.matches) foldPaper(old)
    travel(0, !e.detail)
  })
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      cancelFit()
      if (motion) settle(target, motion.byKey, false)
    }
  })
  window.addEventListener('resize', () => {
    cancelFit()
    updateSize()
  })
  wide.addEventListener('change', updateSize)
  window.addEventListener('beforeprint', () => {
    drag = null
    cancelFit()
    if (!reading()) settle(1, false, false)
  })

  invitation.after(desk)
  bindPaper()
  const observer = new ResizeObserver(updateSize)
  observer.observe(volume)
  document.fonts.ready.then(updateSize)
})()
