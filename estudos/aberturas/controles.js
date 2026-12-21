/* MESA DE EDICAO */
const opt = [...document.querySelectorAll('[data-filme]')],
  slider = $('tempo'),
  skip = $('pular'),
  play = $('acao'),
  reset = $('repetir')
const shortMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const desc = [
  'A capa se abre, uma folha vira e a câmera segue a pista em tinta vermelha.',
  'A câmera percorre o metal em relevo e recua até revelar as iniciais da Sofia.',
  'A câmera recua do brasão até a capa do livro, que se abre direto no convite.',
]
let index = 0,
  at = 0,
  running = false,
  last = 0,
  request = 0,
  shown = true,
  ready = false,
  taxa = 1.22,
  atrasos = 0
const decimal = (n) => n.toFixed(1).replace('.', ',')
function clockUI() {
  let end = filmLen[index],
    done = at >= end
  slider.max = Math.round(end * 1000)
  slider.value = Math.round(at * 1000)
  slider.style.setProperty('--andamento', (at / end) * 100 + '%')
  let clock = decimal(at) + ' / ' + decimal(end) + ' s'
  if ($('marcador').textContent !== clock) {
    $('marcador').textContent = clock
    slider.setAttribute('aria-valuetext', decimal(at) + ' de ' + decimal(end) + ' segundos')
  }
  skip.hidden = done
  const name = running ? 'Pausar' : done ? 'Rever abertura' : 'Reproduzir'
  if (play.title !== name) {
    play.title = name
    play.setAttribute('aria-label', name)
    $('sinal').setAttribute('d', running ? 'M6 4h4v16H6ZM14 4h4v16h-4Z' : 'M6 4v16l13-8Z')
  }
}
function paint() {
  draw(index, at)
  clockUI()
}
function schedule() {
  if (!request && ready && running && shown && !document.hidden) request = requestAnimationFrame(tick)
}
function tick(now) {
  request = 0
  if (!running || document.hidden || !shown) {
    last = 0
    return
  }
  if (last) at = min(filmLen[index], at + max(0, now - last) / 1000)
  if (last && now - last > 55) atrasos++
  else atrasos = max(0, atrasos - 1)
  if (atrasos > 2 && taxa > 0.78) {
    taxa = max(0.78, taxa * 0.84)
    atrasos = 0
    resize(false)
  }
  last = now
  if (at >= filmLen[index]) {
    running = false
    resize(true)
  }
  paint()
  schedule()
}
function stop() {
  running = false
  last = 0
  cancelAnimationFrame(request)
  request = 0
}
function start() {
  if (!ready) return
  if (at >= filmLen[index]) at = 0
  last = 0
  running = true
  atrasos = 0
  resize(false)
  paint()
  schedule()
}
function jump(to) {
  stop()
  resize(true)
  at = min(filmLen[index], max(0, to))
  paint()
}
function toggle() {
  if (!ready) return
  if (running) {
    stop()
    resize(true)
    paint()
  } else start()
}
function choose(n) {
  stop()
  index = n
  at = 0
  opt.forEach((el, i) => el.setAttribute('aria-pressed', String(n === i)))
  $('legenda').textContent = desc[n]
  cnv.setAttribute('aria-label', desc[n])
  if (shortMotion.matches) jump(0)
  else start()
}
opt.forEach((btn, i) => btn.addEventListener('click', () => choose(i)))
reset.addEventListener('click', () => {
  stop()
  at = 0
  start()
})
play.addEventListener('click', toggle)
cnv.addEventListener('click', toggle)
skip.addEventListener('click', () => {
  jump(filmLen[index])
  play.focus({ preventScroll: true })
})
slider.addEventListener('input', () => jump(Number(slider.value) / 1000))
slider.addEventListener('keydown', (ev) => {
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    ev.preventDefault()
    jump(at + (ev.key === 'ArrowLeft' ? -0.1 : 0.1))
  }
})
function visibility() {
  last = 0
  if (document.hidden || !shown) {
    cancelAnimationFrame(request)
    request = 0
  } else schedule()
}
document.addEventListener('visibilitychange', visibility)
if ('IntersectionObserver' in window)
  new IntersectionObserver(
    ([entry]) => {
      shown = entry.isIntersecting
      visibility()
    },
    { threshold: 0 }
  ).observe(cnv)
function size() {
  if (ready) {
    resize()
    paint()
  }
}
if ('ResizeObserver' in window) new ResizeObserver(size).observe(cnv)
else window.addEventListener('resize', size)
shortMotion.addEventListener?.('change', () => {
  if (ready && shortMotion.matches) jump(filmLen[index])
})
async function init() {
  const keys = Object.keys(images)
  await Promise.all([
    document.fonts.load('600 24px Alegreya'),
    ...keys.map(async (name) => {
      const im = new Image()
      tex[name] = im
      await new Promise((ok, no) => {
        im.onload = ok
        im.onerror = () => no(Error('Não foi possível abrir ' + name))
        im.src = images[name]
      })

      delete images[name]
    }),
  ])
  const half = surface(Math.floor(tex.chart.width * 0.5), tex.chart.height)
  half.drawImage(tex.chart, 0, 0)
  tex.left = half.canvas
  ready = true
  $('carrega').hidden = true
  for (const el of [...opt, slider, reset, play]) el.disabled = false
  if (shortMotion.matches) jump(filmLen[0])
  else start()
  // A página seguinte deve estar decodificada antes do mergulho no mapa.
  for (const key of ['invite', 'page', 'inside', 'ring', 'medal', 'edge', 'sea'])
    tex[key].decode?.().catch(() => {})
}
init().catch((e) => {
  $('carrega').textContent = 'Não foi possível carregar a abertura. Tente abrir o HTML no navegador.'
  console.error(e)
})
