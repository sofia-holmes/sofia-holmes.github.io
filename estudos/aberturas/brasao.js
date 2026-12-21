// As três partes do monograma são desenhadas em planos diferentes.
function metal(c, x = -140, y = -147, X = 138, Y = 146) {
  return linear(
    c,
    x,
    y,
    X,
    Y,
    '#51200b',
    [0.12, '#e8bb79'],
    [0.23, '#fff2bf'],
    [0.32, '#b87836'],
    [0.43, '#f8d393'],
    [0.54, '#935323'],
    [0.7, '#ffdf94'],
    [0.78, '#9c632d'],
    [0.9, '#fdcd75'],
    '#723511'
  )
}
function star(c, x, y, a, r, s, ink, hi, edge) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  path(c, 'M0 0L-' + s + ' -' + s + 'L0 -' + r + 'L' + s + ' -' + s + 'Z', ink, edge, 0.8)
  path(c, 'M0 0L0 -' + r + 'L' + s + ' -' + s + 'Z', hi, edge, 0.5)
  c.restore()
}
function compass(c, x, y, s, opacity = 1) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.globalAlpha *= opacity
  const ink = '#48220d',
    hi = '#f4dba6'
  for (let i = 0; i < 32; i++)
    star(
      c,
      0,
      0,
      (i * PI) / 16,
      i % 2 ? 50 : i % 4 ? 70 : i % 8 ? 86 : 112,
      i % 2 ? 4 : i % 4 ? 8 : 13,
      ink,
      hi,
      ink
    )
  for (let r of [18, 27, 51, 54, 65, 68, 88]) circle(c, 0, 0, r, null, ink, r === 68 ? 2.2 : 0.85)
  for (let i = 0; i < 120; i++) {
    c.rotate(TAU / 120)
    fill(c, -0.45, 55, 0.95, i % 5 ? 5 : 9, ink)
  }
  circle(c, 0, 0, 17, hi, ink, 1.5)
  for (let i = 0; i < 8; i++) star(c, 0, 0, (i * PI) / 4, 15, 3, ink, hi, ink)
  circle(c, 0, 0, 3, ink)
  for (let [t, u, v] of [
    ['N', 0, -119],
    ['S', 0, 134],
    ['L', 128, 7],
    ['O', -128, 7],
  ])
    label(c, t, u, v, 'bold 20px Alegreya,serif', ink)
  c.restore()
}
function medal() {
  const h =
    'M-84 -71Q-84 -79 -98 -80V-85H-39V-81Q-58 -77 -58 -65V-9H55V-64Q55 -78 37 -81V-85H96V-80Q81 -78 81 -69V68Q81 79 96 81V85H37V81Q55 78 55 66V6H-58V66Q-58 78 -39 81V85H-98V81Q-84 78 -84 69Z'
  const s =
    'M44 -102Q40 -77 43 -53L38 -52C34 -82 16 -96 -9 -93C-40 -90 -43 -62 -25 -44C-11 -30 14 -23 37 -5C83 31 54 104 -12 103C-32 102 -43 95 -55 94L-61 102L-65 101Q-60 76 -65 47L-60 46C-53 82 -25 101 3 90C31 80 33 55 15 39C-2 24 -29 14 -46 -5C-82 -44 -56 -104 -5 -105C11 -107 26 -101 34 -96L40 -103Z'
  const q = surface(400, 400, 2),
    hi = surface(400, 400, 3),
    lo = surface(400, 400, 1.5)
  for (const c of [q, hi, lo]) {
    c.translate(200, 200)
    c.lineJoin = 'round'
    c.lineCap = 'round'
  }
  const dark = '#4a1e0e',
    pale = '#fad593',
    black = '#270e06',
    r = random(87),
    gold = metal(q)
  for (let i = 0; i < 32; i++)
    star(
      q,
      0,
      0,
      (i * PI) / 16,
      i % 2 ? 155 : i % 4 ? 164 : i % 8 ? 183 : 196,
      i % 2 ? 7 : 13,
      dark,
      gold,
      dark
    )
  circle(q, 0, 0, 147, '#542311', black, 2)
  circle(q, 0, 0, 144, gold, pale, 1.3)
  circle(q, 0, 0, 139, '#612611', dark, 2)
  for (let i = 0; i < 120; i++) {
    q.save()
    q.rotate((TAU * i) / 120)
    circle(q, 0, -134.5, 2.3, '#210b06')
    circle(q, -0.35, -135.5, 1.92, i % 2 ? '#efc37a' : '#cb8e4e')
    if (!(i % 5)) path(q, 'M0 -145v14', null, dark, 1)
    q.restore()
  }
  circle(q, 0, 0, 130, metal(q, -90, 60, 120, -100), pale, 1.1)
  circle(q, 0, 0, 126, radial(q, -40, -63, 205, '#f8dc9e', '#c98e52', '#763b1d'), dark, 2.3)
  q.save()
  q.clip(new Path2D('M126 0A126 126 0 1 1 -126 0A126 126 0 1 1 126 0Z'))
  for (let i = 0; i < 210; i++) {
    q.rotate(TAU / 210)
    path(q, 'M0 -49V-110l1.8 -10', null, '#55261555', 0.55)
  }
  for (let i = -128; i < 128; i += 2.8) path(q, 'M-126 ' + i + 'l272 -113', null, '#46261333', 0.38)
  texture(q, tex.skin, -130, -130, 260, 260, 0.36, 0.69, 'overlay')
  q.restore()
  for (let r of [121, 118]) circle(q, 0, 0, r, null, dark, 1)
  for (let i = 0; i < 4; i++) {
    q.rotate(PI / 2)
    path(q, 'M-25 -146Q-14 -144 0 -171Q14 -144 25 -146Q12 -138 0 -136Q-12 -138 -25 -146Z', gold, dark, 1)
    path(q, 'M-7 -147L0 -158L7 -147L0 -140Z', '#751c17', black, 1)
    path(q, 'M-5 -147L0 -155L1 -147Z', '#d97445')
    circle(q, 0, -125, 2, '#50250e')
  }
  for (let i = 0; i < 2400; i++) {
    const t = r() * TAU,
      rr = sqrt(r()) * 146
    circle(q, rr * cos(t), rr * sin(t), r() * 0.74, i % 2 ? '#ffefbf48' : '#3918074f')
  }
  for (const c of [lo, hi]) {
    c.scale(0.925, 0.925)
    for (const d of [h, s]) path(c, d, black, black, 5)
  }
  function face(d, chrome) {
    const c = hi
    c.save()
    shadow(c, '#240901e6', 3.5, 1.6, 2.5)
    path(c, d, '#4a190f', '#350f08', 6)
    c.restore()
    path(c, d, '#692109', chrome, 3.6)
    path(
      c,
      d,
      linear(c, -52, -100, 50, 110, '#9c4531', '#431010', '#842419', '#56120e', '#8a2f1b', '#43120c'),
      '#301008',
      0.84
    )
    c.save()
    c.clip(new Path2D(d))
    for (let i = -118; i < 120; i += 2.5) path(c, 'M-110 ' + i + 'l222 -65', null, '#f4b2625c', 0.48)
    texture(c, tex.skin, -110, -114, 220, 228, 0.4, 0.85, 'overlay')
    c.translate(1.65, 1.4)
    path(c, d, null, '#ffce796e', 1.4)
    c.restore()
  }
  face(h, metal(hi))
  face(s, metal(hi, 57, 99, -50, -130))
  // O S cruza a barra do H em primeiro plano.
  for (const x of [-71, 68]) {
    path(hi, 'M' + x + ' -73v145', null, '#f9c57e91', 0.9)
    hi.save()
    hi.translate(x, -1)
    path(hi, 'M0 -12L6.2 0 0 12 -6.2 0Z', metal(hi), black, 1)
    circle(hi, 0, 0, 2.1, '#5b2512')
    hi.restore()
  }
  tex.medal = hi.canvas
  tex.edge = lo.canvas
  tex.ring = q.canvas
}
