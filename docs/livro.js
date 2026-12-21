;(function prepareBook(assemble) {
  'use strict'

  if (
    !window.CSS ||
    !CSS.supports('width', '1cqw') ||
    !CSS.supports('transform-style', 'preserve-3d') ||
    !Element.prototype.animate ||
    !window.ResizeObserver ||
    !('inert' in HTMLElement.prototype)
  )
    return

  // Alguns navegadores criam uma folha de estilo até quando o download falha.
  // Só retirar a carta da capa simples se os dois estilos foram aplicados.
  const root = document.documentElement
  const theme = getComputedStyle(root)
  if (!theme.getPropertyValue('--papel') || !theme.getPropertyValue('--textura-mesa')) return

  // Executado no cabeçalho, antes de o navegador poder desenhar a carta.
  // A capa só precisa da textura da mesa e da fonte da encadernação.
  const surface = new Promise(resolve => {
    const texture = document.createElement('link')
    texture.rel = 'preload'
    texture.as = 'image'
    texture.fetchPriority = 'high'
    texture.href = 'assets/escrivaninha.webp'
    texture.onload = texture.onerror = resolve
    document.head.append(texture)
  })
  const ready = Promise.allSettled([surface, document.fonts.load('600 1em Alegreya')])
  root.classList.add('com-livro', 'preparando-livro')

  // Ao terminar de ler o HTML, os módulos das pistas e dos dados ainda podem
  // estar a caminho. Montar agora permite mostrar a capa sem esperar por eles.
  document.addEventListener('readystatechange', () => {
    const fallback = document.querySelector('.capa-simples')
    const invitation = fallback.querySelector('.convite')
    const template = document.getElementById('encadernacao')
    try {
      assemble(invitation, template)
      ready.then(() => root.classList.remove('preparando-livro'))
    } catch (error) {
      const desk = document.querySelector('.mesa')
      if (desk) {
        invitation.prepend(desk.querySelector('.capa'))
        invitation.removeAttribute('aria-hidden')
        invitation.querySelector('.carta').inert = false
        fallback.append(invitation)
        desk.remove()
      }
      root.classList.remove('com-livro', 'preparando-livro')
      throw error
    }
  }, { once: true })
})(function assembleBook(invitation, template) {
  'use strict'

  const desk = template.content.querySelector('.mesa')
  const find = (selector) => desk.querySelector(selector)
  const volume = find('.volume')
  const surface = find('.tampo')
  const hinge = find('.prancha')
  const leather = find('.encadernado')
  const inner = find('.guarda')
  const shadow = find('.sombra-capa')
  const flight = find('.voo')
  const insect = find('.asas')
  const reading = () => desk.dataset.estado === 'aberto'
  const sheen = find('.luz-na-capa')
  const artwork = invitation.querySelector('.capa')
  const letter = invitation.querySelector('.carta')
  const butterfly = artwork.querySelector('.p-borboleta')
  const lens = artwork.querySelector('.p-lupa')
  const perch = lens.querySelector('.pouso-lupa')
  const wide = matchMedia('(min-width: 480px) and (orientation: landscape), (min-width: 700px)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v) => Math.max(0, Math.min(1, v))
  const mix = (a, b, t) => a + (b - a) * t
  const smooth = (v) => {
    const t = clamp(v)
    return t * t * (3 - 2 * t)
  }
  let start, rim, end, pageWidth, baseScale, baseY, baseAngle
  let drag, motion, queuedLayout, lastDimensions
  let departure
  let pos = 0, target = 0, ignoreClick = false

  function place(el, parent) {
    const b = el.getBoundingClientRect()
    return { x: b.left - parent.left + b.width / 2, y: b.top - parent.top + b.height / 2, w: b.width, h: b.height }
  }

  // O ângulo da dobradiça orienta a perspectiva, a sombra e o voo em conjunto.
  // O mesmo cálculo serve para o gesto livre e para completar a virada.
  function camera(p) {
    const a = smooth(p)
    const sin = p === 1 ? 0 : Math.sin(Math.PI * p)
    const x = wide.matches ? -25 * (1 - a) : 8 * sin * sin - 1.6 * (1 - a)
    const y = baseY * (1 - a)
    const pitch = 8 * (1 - a) + 2.4 * sin
    const roll = baseAngle * (1 - a) + 0.9 * sin
    const k = mix(baseScale, 1, a) - sin * 0.105
    return { transform: `translate3d(${x}%, ${y}px, 0) rotateX(${pitch}deg) rotateZ(${roll}deg) scale(${k})` }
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

  // O desenho em voo e o botão usam o mesmo centro e as mesmas asas.
  // O botão não sai da grade nem perde o foco ao pousar.
  function pose(x, y, rotation, scale) {
    return {
      transform: `translate3d(${x - end.w / 2}px,${y - end.h / 2}px,0) rotate(${rotation}deg) scale(${scale})`,
    }
  }

  function fly(p) {
    const initial = desk.dataset.pouso === 'lupa'
    const landing = initial ? rim : end
    const arc = Math.sin(Math.PI * p)
    const x = mix(start.x, landing.x, p) + pageWidth * (wide.matches ? 0.17 : -0.36) * arc
    const y = mix(start.y, landing.y, p)
      - pageWidth * (wide.matches ? 0.36 : 0.33) * arc + pageWidth * 0.045 * Math.sin(4 * Math.PI * p)
    const rotation = mix(-13, initial ? 28 : 16, p) + arc * (wide.matches ? -31 : 34) + Math.sin(4 * Math.PI * p) * 13
    return pose(x, y, rotation, mix(1.4 * start.w / end.w, 1, p) + arc * 0.23)
  }

  function fromLens(p) {
    // Contorna a moldura, com espaço para subir à direita do nome.
    const arc = Math.sin(Math.PI * p)
    return pose(
      mix(rim.x, end.x, p) + end.w * .5 * arc,
      mix(rim.y, end.y, p) + end.h * (.18 * arc - .1 * Math.sin(2 * Math.PI * p)),
      mix(28, 16, p) + 30 * arc,
      1 + .16 * arc,
    )
  }

  function wing(p, side) {
    const beat = Math.sin(5 * Math.PI * p)
    const angle = 6 * (1 - p) + 68 * beat * beat
    return { transform: 'rotateY(' + side * angle + 'deg) scaleX(' + side + ')' }
  }

  const wings = [
    [find('.asa-e'), p => wing(p, 1)],
    [find('.asa-d'), p => wing(p, -1)],
  ]
  const parts = [
    [volume, camera],
    [hinge, turn],
    [shadow, cast],
    [flight, fly],
    ...wings,
  ]

  function animate(parts, from, goal, duration) {
    const values = Array.from({ length: 41 }, (_, i) => mix(from, goal, smooth(i / 40)))
    return parts.map(([el, draw]) => el.animate(values.map(draw), { duration, fill: 'both' }))
  }

  function land() {
    delete desk.dataset.pouso
    for (const track of departure || []) track.cancel()
    departure = null
  }

  // Ao trocar de convite, a borboleta só pousa na lupa se houver um caso novo.
  lens.addEventListener('sofia:pouso', event => {
    land()
    if (event.detail.naLupa) desk.dataset.pouso = 'lupa'
    const parent = event.detail.naLupa && reading() ? perch : flight
    if (insect.parentNode !== parent) parent.append(insect)
    if (!motion) position(pos)
  })

  lens.addEventListener('sofia:iniciar', event => {
    if (insect.parentNode === perch) flight.append(insect)
    if (reduce.matches) return land()
    desk.dataset.pouso = 'voando'
    const tracks = animate([[flight, fromLens], ...wings], 0, 1, 780)
    departure = tracks
    event.detail.voo = Promise.allSettled(tracks.map(track => track.finished)).then(() => {
      if (tracks === departure) land()
    })
  })

  function position(p) {
    pos = p
    for (const [el, draw] of parts) Object.assign(el.style, draw(p))
  }

  function dimensions() {
    return [surface.clientWidth, surface.clientHeight, volume.offsetWidth, volume.offsetHeight, wide.matches].join('/')
  }

  function measure() {
    const focus = document.activeElement
    // O formato só muda quando a tela muda. Na virada e ao revelar os dados
    // cada página continua no mesmo lugar, inclusive os textos das gravuras.
    desk.classList.toggle('dupla', wide.matches)
    const parent = wide.matches ? inner : invitation
    if (artwork.parentNode !== parent) parent.prepend(artwork)
    pageWidth = invitation.offsetWidth
    lastDimensions = dimensions()
    baseAngle = wide.matches ? -6.7 : -5.2
    baseScale = wide.matches ? 0.85 : 0.83 - 0.04 * clamp((volume.offsetHeight / pageWidth - 1.7) / 0.3)
    baseY = (surface.clientHeight - volume.offsetHeight) / 2 - volume.parentElement.offsetTop - 7
    const bounds = surface.getBoundingClientRect()
    Object.assign(volume.style, camera(0))
    Object.assign(hinge.style, turn(0))
    start = place(find('.pouso'), bounds)
    Object.assign(volume.style, camera(1))
    Object.assign(hinge.style, turn(1))
    rim = place(perch, bounds)
    end = place(butterfly, bounds)
    flight.style.width = end.w + 'px'
    flight.style.height = end.h + 'px'
    position(pos)
    live(reading())
    if (focus && focus.isConnected && focus !== document.activeElement) focus.focus({ preventScroll: true })
  }

  function updateSize() {
    if (queuedLayout) return
    queuedLayout = requestAnimationFrame(() => {
      queuedLayout = 0
      if (lastDimensions === dimensions()) return
      if (departure) land()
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
    // As gravuras dependem também da validação do convite em examinar.js.
    desk.dispatchEvent(new Event('sofia:leitura'))
    letter.inert = !open
    leather.disabled = open
    invitation.setAttribute('aria-hidden', String(!open))
    inner.setAttribute('aria-hidden', String(!open || !wide.matches))
    leather.setAttribute('aria-hidden', String(open))
    leather.setAttribute('aria-expanded', String(open))
  }

  function stop() {
    if (!motion) return
    const active = motion
    motion = null
    for (const t of active.tracks) t.cancel()
  }

  function settle(goal, byKey) {
    position(goal)
    stop()
    target = goal
    desk.dataset.estado = goal ? 'aberto' : 'fechado'
    if (goal && desk.dataset.pouso === 'lupa') perch.append(insect)
    live(Boolean(goal))
    if (byKey) {
      const first = goal ? artwork.querySelector('.p-jornal:enabled') || letter.querySelector('#recado') : leather
      first.focus({ preventScroll: true })
    }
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
    live(false)
    const from = pos,
      duration = (goal ? 1450 : 1080) * Math.pow(distance, 0.78)
    // O navegador interpola apenas transformações e opacidade. O texto e os SVGs
    // permanecem nas páginas, com o mesmo conteúdo e os mesmos eventos de toque.
    const tracks = animate(parts, from, goal, duration)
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
    if (!drag.moved) {
      desk.dataset.estado = 'arrastando'
      live(false)
    }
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
  reduce.addEventListener('change', () => {
    if (reduce.matches && motion) settle(target, motion.byKey)
    if (reduce.matches && departure) land()
  })
  window.addEventListener('resize', updateSize)
  wide.addEventListener('change', updateSize)
  window.addEventListener('beforeprint', () => {
    drag = null
    if (!reading()) settle(1, false)
  })

  invitation.closest('.capa-simples').after(desk)
  // A guarda precede a carta na leitura pelo teclado em duas páginas.
  volume.append(invitation)
  measure()
  const observer = new ResizeObserver(updateSize)
  observer.observe(surface)
  observer.observe(volume)
})
