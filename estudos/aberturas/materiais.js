async function svgImage(view, w, h, inside, fonts = false) {
  const css = fonts
    ? '<style>' +
      document
        .querySelector('style')
        .textContent.match(/@font-face\{[^}]+\}/g)
        .join('') +
      '</style>'
    : ''
  const s =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="' +
    view +
    '">' +
    css +
    '<defs>' +
    defs +
    '</defs>' +
    inside +
    '</svg>'
  const im = new Image()
  await new Promise((resolve, reject) => {
    im.onload = resolve
    im.onerror = () => reject(Error('Falha na leitura das gravuras.'))
    im.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(s)
  })
  const temp = surface(w, h)
  temp.drawImage(im, 0, 0)
  return temp.canvas
}
async function engravings() {
  const items = [
    'jornal',
    'cartografia',
    'buque',
    'relogio',
    'chamada',
    'borboleta',
    'ramo',
    'torre',
    'selo',
    'emblema',
    'lupa',
  ]
  const use = (name) => '<use href="#' + name + '"/>'
  const jobs = [
    svgImage('0 0 1024 1080', 1280, 1350, items.map(use).join(''), true),
    svgImage(
      '0 0 1300 640',
      1625,
      800,
      [
        ['relogio', 72, -154],
        ['buque', -480, 92],
        ['lupa', -432, -374],
        ['selo', 843, -398],
        ['borboleta', -191, -382],
        ['ramo', 1070, -394],
        ['torre-do-relogio', 741, 218],
        ['palacio', 615, 506],
      ]
        .map(([id, x, y]) => '<use href="#' + id + '" transform="translate(' + x + ' ' + y + ')"/>')
        .join('')
    ),
  ]
  const [plate, sheet] = await Promise.all(jobs)
  tex.plate = plate
  function crop(id, x, y, w, h) {
    let q = surface(w, h, 1.25)
    q.drawImage(sheet, x * 1.25, y * 1.25, w * 1.25, h * 1.25, 0, 0, w, h)
    tex[id] = q.canvas
  }
  crop('watch', 4, 36, 262, 314)
  crop('flowers', 300, 0, 323, 553)
  crop('glass', 0, 354, 284, 245)
  crop('butterfly', 644, 0, 272, 218)
  crop('tower', 641, 220, 246, 390)
  crop('leaves', 983, 0, 314, 533)
}
// Fibras, pigmentos e riscos mantêm a posição ao arrastar a linha do tempo.
function material(kind) {
  const r = random(15678),
    side = 512,
    c = surface(side, side),
    im = c.createImageData(side, side),
    b = im.data
  let fields = [4, 8, 16, 32, 64, 128].map((n) => [
    n,
    Float32Array.from({ length: n * n }, () => r() - 0.5),
  ])
  function noise(x, y, i) {
    const [n, f] = fields[i],
      k = n / side,
      s = x * k,
      t = y * k,
      a = s | 0,
      d = t | 0,
      u = s - a,
      v = t - d
    const a0 = a % n,
      a1 = (a + 1) % n,
      b0 = (d % n) * n,
      b1 = ((d + 1) % n) * n
    return mix(mix(f[b0 + a0], f[b0 + a1], u), mix(f[b1 + a0], f[b1 + a1], u), v)
  }
  for (let y = 0, i = 0; y < side; y++) {
    const vein = r() * 7
    for (let x = 0; x < side; x++, i += 4) {
      const n =
        noise(x, y, 0) * 18 +
        noise(x, y, 1) * 15 +
        noise(x, y, 2) * 14 +
        noise(x, y, 3) * 14 +
        noise(x, y, 4) * 17 +
        noise(x, y, 5) * 19
      let a = n + (r() + r() - 1) * 30,
        red,
        green,
        blue
      if (kind === 'wood') {
        let w = sin(
          (y + 10 * sin((TAU * x) / side) + 3 * sin((TAU * 2 * x) / side + y * 0.024) + n * 0.1) * 0.65
        )
        a = a * 0.74 + vein + w * 4 + sin(y * 0.145 + n * 0.16) * 6 + sin(y * 0.041 + sin(x * 0.01)) * 6
        red = 77 + a
        green = 39 + a * 0.59
        blue = 21 + a * 0.31
      } else if (kind === 'skin') {
        const v = x % 3 === 0 || y % 4 === 0 ? -7 : 3
        red = green = blue = 118 + a * 1.35 + v
      } else {
        a += r() < 0.015 ? -40 * r() : 0
        red = 232 + a * 0.73
        green = 201 + a
        blue = 150 + a * 1.11
      }
      b[i] = red
      b[i + 1] = green
      b[i + 2] = blue
      b[i + 3] = 255
    }
  }
  c.putImageData(im, 0, 0)
  if (kind === 'paper') {
    for (let i = 0; i < 3350; i++) {
      let x = r() * side,
        y = r() * side,
        l = r() * 9,
        w = r() * 4 - 2
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + l * 0.6, y + w - 0.5, x + l, y + w)
      c.strokeStyle = i % 2 ? '#6b38112a' : '#fff5d848'
      c.lineWidth = 0.35 + r() * 0.4
      c.stroke()
    }
    for (let i = 0; i < 240; i++) circle(c, r() * side, r() * side, 0.45 + pow(r(), 6) * 2, '#70390c30')
  }
  return c.canvas
}
function texture(c, img, x, y, w, h, scale = 1, opacity = 1, blend = 'source-over') {
  c.save()
  c.globalAlpha *= opacity
  c.globalCompositeOperation = blend
  c.translate(x, y)
  c.scale(scale, scale)
  c.fillStyle = c.createPattern(img, 'repeat')
  c.fillRect(0, 0, w / scale, h / scale)
  c.restore()
}
function aged(c, w, h, rich = 1) {
  texture(c, tex.paper, 0, 0, w, h, 0.61)
  fill(
    c,
    0,
    0,
    w,
    h,
    radial(c, w * 0.45, h * 0.43, max(w, h) * 0.7, '#fff5cb61', '#edb8630a', '#79350d91')
  )
  const r = random(w + h)
  for (let i = 0; i < (w * h) / 2000; i++) {
    const x = r() * w,
      y = r() * h,
      d = 1 + pow(r(), 5) * 26
    circle(c, x, y, d, radial(c, x, y, d, '#80431312', '#7839130d', '#9b632000'))
  }
  for (const [x, y, a, len] of [
    [0, 0, 0, w],
    [w, 0, PI / 2, h],
    [w, h, PI, w],
    [0, h, PI * 1.5, h],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    fill(
      c,
      0,
      0,
      len,
      42 * rich,
      linear(c, 0, 0, 0, 42 * rich, '#4814018f', [0.07, '#803a1570'], [0.26, '#b5793730'], '#99522200')
    )
    c.restore()
  }
}
function buildInvite() {
  const c = surface(1024, 1210, 1.25)
  aged(c, 1024, 1210, 0.35)
  fill(c, 0, 0, 1024, 1210, radial(c, 515, 600, 662, '#fff2d082', '#ffdfac1a', '#b076332f'))
  c.drawImage(tex.plate, 0, 0, 1024, 1080)
  label(c, 'VOCÊ ESTÁ CONVIDADO(A)', 531, 343, '600 35px Alegreya,Georgia,serif', '#25150c', 0.95)
  label(c, 'PARA UMA GRANDE AVENTURA!', 531, 384, '600 35px Alegreya,Georgia,serif', '#25150c', 0.68)
  label(c, 'Vamos celebrar juntos', 505, 1020, '65px AlexBrush,cursive', '#322712')
  label(c, 'mais um capítulo dessa história.', 510, 1086, '63px AlexBrush,cursive', '#322712')
  c.drawImage(tex.plate, 400, 495, 522, 57, 305, 1121, 418, 46)
  return c.canvas
}
