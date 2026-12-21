// Costas imaginárias geradas por subdivisão. A baía ao centro abre espaço para o brasão.
function seascape() {
  const w = 1520,
    h = 1380,
    c = surface(w, h, 1.18),
    r = random(17731)
  aged(c, w, h, 0.46)
  c.translate(w / 2, h / 2)
  fill(c, -760, -690, 1520, 1380, radial(c, 35, 0, 590, '#fff6e05e', '#ffe5bf16', '#9a5f3026'))
  function broken(p, q, n = 0) {
    let dx = q[0] - p[0],
      dy = q[1] - p[1]
    if (n >= 8 || dx * dx + dy * dy < 7) return [p]
    let off = (r() - 0.5) * 0.53,
      v = 0.3 + r() * 0.4
    let m = [p[0] + dx * v + dy * off, p[1] + dy * v - dx * off]
    return [...broken(p, m, n + 1), ...broken(m, q, n + 1)]
  }
  function coast(vertices) {
    const walk = vertices.flatMap((p, i, a) => broken(p, a[(i + 1) % a.length]))
    const coast = new Path2D('M' + walk.map((p) => p.join(' ')).join('L') + 'Z')
    path(c, coast, '#a77c5050', '#9e683830', 8)
    path(c, coast, null, '#80462086', 2.1)
    path(c, coast, '#dcb98459', '#4b2a12', 0.9)
    c.save()
    c.clip(coast)
    for (let i = -880; i < 900; i += 3) path(c, 'M-770 ' + i + 'l1540 -316', null, '#542d193d', 0.6)
    for (let i = 0; i < 80; i++) {
      let x = r() * 1400 - 700,
        y = r() * 1180 - 590
      path(c, 'M' + x + ' ' + y + 'q10 -57 71 -29t128 -11', null, '#855a3094', 0.7)
    }
    path(c, coast, null, '#87502e36', 21)
    path(c, coast, null, '#76442377', 3)
    c.restore()
    for (let i = 0; i < walk.length; i += 2) {
      const [u, v] = walk[i],
        [a, b] = walk[(i + 1) % walk.length]
      path(c, 'M' + u + ' ' + v + 'l' + (b - v) * 1.6 + ' ' + (u - a) * 1.6, null, '#47220599', 0.5)
    }
  }
  for (let x = -660; x < 720; x += 80) path(c, 'M' + x + ' -709q-22 596 0 1412', null, '#6b411f2c', 0.9)
  for (let y = -680; y < 700; y += 80) path(c, 'M-760 ' + y + 'q815 32 1540 -3', null, '#67331224', 1)
  coast([
    [-789, -692],
    [804, -681],
    [820, -306],
    [534, -174],
    [416, -209],
    [377, -114],
    [258, -128],
    [255, -213],
    [115, -277],
    [-61, -232],
    [-165, -275],
    [-261, -182],
    [-468, -198],
    [-545, -276],
    [-819, -211],
  ])
  coast([
    [-787, -150],
    [-369, -158],
    [-299, -95],
    [-348, -17],
    [-280, 54],
    [-350, 139],
    [-520, 122],
    [-519, 223],
    [-675, 257],
    [-861, 36],
  ])
  coast([
    [879, -179],
    [478, -175],
    [431, -68],
    [294, 32],
    [331, 158],
    [570, 269],
    [485, 428],
    [294, 351],
    [195, 378],
    [115, 335],
    [106, 441],
    [26, 453],
    [8, 371],
    [-130, 382],
    [-185, 447],
    [-367, 320],
    [-509, 302],
    [-764, 508],
    [-766, 747],
    [799, 728],
  ])
  for (let i = 0; i < 7; i++) {
    const a = i * 1.38,
      t = 270 + r() * 75,
      x = cos(a) * t,
      y = sin(a) * t
    if (y > 110) continue
    coast([
      [x - 9, y - 10],
      [x + 11, y - 13],
      [x + 26, y],
      [x + 13, y + 11],
      [x - 18, y + 4],
    ])
  }
  for (const [x, y] of [
    [-283, -63],
    [346, 177],
    [85, -397],
    [-428, 316],
  ]) {
    c.save()
    c.translate(x, y)
    for (let j = 0; j < 32; j++) {
      c.rotate(PI / 16)
      path(c, 'M0 22v1100', null, '#5d2c0c2d', 0.67)
    }
    c.restore()
    compass(c, x, y, x < 0 ? 0.46 : 0.34, 0.69)
  }
  c.save()
  c.translate(-373, 84)
  c.rotate(-0.24)
  label(c, 'MAR DO NORTE', 0, 0, 'italic 14px Alegreya,Georgia,serif', '#4b2519b0', 3)
  c.restore()
  label(c, 'O C E A N O', 293, -74, 'italic 13px Alegreya,Georgia,serif', '#4a2b18a0', 2)
  for (let i = 0; i < 1200; i++) {
    let x = r() * 1350 - 675,
      y = r() * 1130 - 565
    circle(c, x, y, 0.2 + r() * 0.84, i % 3 ? '#46250e49' : '#fff5d762')
  }
  texture(c, tex.paper, -760, -690, 1520, 1380, 0.2, 0.31, 'multiply')
  return c.canvas
}

function mapDrawing() {
  const c = surface(chartW, BH, 2.6),
    r = random(173)
  aged(c, chartW, BH, 0.55)
  c.save()
  c.beginPath()
  c.rect(21, 20, 818, 528)
  c.clip()
  fill(c, 0, 0, chartW, BH, '#f4deaf5e')
  // Desenho ficcional de Londres. Cada quarteirão tem hachuras e pátios próprios.
  function district(x, y, rot, w, h) {
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    for (let j = -18; j < h; ) {
      let hh = 6 + r() * 14
      for (let i = -19; i < w; ) {
        let ww = 11 + r() * 28,
          gap = r() * 2 + 1.2
        const p =
          'M' +
          (i + 0.5) +
          ' ' +
          (j + 0.2) +
          'l' +
          (ww - 1) +
          ' ' +
          (r() - 0.5) +
          'v' +
          (hh - 0.3) +
          'l' +
          (0.45 - ww) +
          ' ' +
          (r() - 0.5) +
          'Z'
        path(
          c,
          p,
          ['#94603940', '#b37c5040', '#aa7c4360', '#b2784659', '#54371842'][Math.floor(r() * 5)],
          '#704623bc',
          0.51
        )
        const s = 1.2 + r() * 1.7
        for (let b = 2.1; b < ww - 1; b += s) {
          path(
            c,
            'M' + (i + b) + ' ' + (j + 0.5) + 'l-1 ' + (hh * r() * 0.29 + hh * 0.36),
            null,
            '#613d218f',
            0.38
          )
          if (r() > 0.38) fill(c, i + b - 0.8, j + hh - 4.6, s - 0.41, 4, '#7e57367d')
        }
        if (hh > 11 && ww > 18) border(c, i + 3, j + 3.2, ww - 7, hh - 6, '#53331fad', 0.52)
        i += ww + gap
      }
      j += hh + 1.5 + r() * 1.6
    }
    c.restore()
  }
  for (let [shape, x, y, rot] of [
    ['M0 0H367L319 202L0 308Z', -8, -55, -0.105],
    ['M367 0H645L609 237L319 202Z', 349, -80, 0.097],
    ['M645 0H870V296L609 237Z', 668, -68, 0.192],
    ['M0 308L319 202L383 355L302 588H0Z', -67, 312, -0.313],
    ['M319 202L597 233L595 618H302L383 355Z', 290, 177, 0.078],
    ['M597 233L890 259V600H595Z', 526, 255, -0.18],
  ]) {
    c.save()
    c.clip(new Path2D(shape))
    district(x, y, rot, 581, 531)
    c.restore()
  }
  let roads = [
    'M10 332C122 265 215 281 317 205L387 -18',
    'M38 552L207 360L315 234L584 228L880 292',
    'M541 0L512 165L548 219L567 399L662 590',
    'M0 134L224 114L318 139L499 53L872 148',
    'M643 0L610 244L714 369L837 449',
    'M101 0L109 185L193 229L341 176L513 199L596 156L730 178L863 216',
    'M730 590L663 474L787 387L847 402',
    'M0 457L161 396L307 394L361 350L491 385L580 394L830 359',
    'M664 68L500 164L465 261L327 312L317 439L427 569',
    'M782 36L658 121L709 264L803 337L871 340',
    'M312 33L375 163L472 142L465 0',
    'M42 55L180 125L222 171L223 252L226 315L344 458L256 553',
    'M538 542Q481 474 327 431L73 515',
    'M81 142L255 122L307 105L390 155',
    'M158 163L335 141',
    'M159 216L308 198',
    'M18 242L114 205L225 240L308 265L439 242',
    'M203 75L226 253',
    'M165 0L168 140L181 279',
    'M264 81L279 231',
    'M161 202L272 187',
    track,
  ]
  for (const d of roads) path(c, d, null, '#674429', 5.25)
  for (const d of roads) path(c, d, null, '#f3deb5', 4.2)
  function park(shape, name, x, y) {
    const p = path(c, shape, '#a6a06b', '#f4deae', 5)
    path(c, p, null, '#633918', 0.9)
    c.save()
    c.clip(p)
    for (let i = 0; i < 510; i++) {
      const u = x + r() * 340 - 170,
        v = y + r() * 161 - 85
      circle(c, u, v, 1 + r() * 1.9, '#6965318f', '#333519a6', 0.49)
      path(c, 'M' + u + ' ' + v + 'l1.6 1.6', null, '#f6d785', 0.57)
    }
    path(
      c,
      'M' + (x - 100) + ' ' + (y + 28) + 'l202 -57 M' + (x - 85) + ' ' + (y - 26) + 'l182 62',
      null,
      '#e7ce9c',
      1.7
    )
    c.restore()
    c.save()
    c.translate(x, y)
    c.rotate(-0.145)
    label(c, name, 0, 4, 'italic bold 10px Alegreya,serif', '#332519', 0.84)
    c.restore()
  }
  park('M237 53Q252 15 301 27L339 60L320 111Q270 123 252 109Z', 'Regent’s Park', 290, 79)
  park('M26 277L148 227L193 288L38 362Z', 'Hyde Park', 103, 291)
  park('M238 324L307 297L334 360L294 372Z', 'Green Park', 288, 342)
  park('M585 512L711 456L756 533L634 570Z', 'Southwark', 661, 514)
  const thames =
    'M-24 404C135 412 123 458 215 454S341 438 407 454C538 483 494 333 589 321S768 377 890 283'
  path(c, thames, null, '#66391e', 33)
  path(c, thames, null, '#f1d69a', 31)
  path(c, thames, null, '#9a8a63', 27)
  path(c, thames, null, '#b1a786', 24)
  for (let i = 0; i < 13; i++) {
    c.save()
    c.translate(0, r() * 25 - 12)
    c.setLineDash([r() * 9 + 3, r() * 5 + 3])
    path(c, thames, null, '#51422d66', 0.45)
    c.restore()
  }
  for (const [x, y, a] of [
    [109, 429, 0.32],
    [279, 450, -0.12],
    [447, 456, -0.15],
    [496, 412, -0.99],
    [535, 348, -0.62],
    [600, 323, 0.013],
    [700, 337, 0.13],
    [786, 328, -0.3],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    fill(c, -4, -22, 8, 44, '#f6daac')
    border(c, -4, -22, 8, 44, '#462914', 1)
    for (let j = -16; j < 18; j += 5) fill(c, -5, j, 10, 1.65, '#653810')
    c.restore()
  }
  for (const [txt, x, y, a, s, k] of [
    ['MARYLEBONE', 155, 93, -0.115, 13, 1.9],
    ['BLOOMSBURY', 428, 76, 0.08, 14, 1.45],
    ['MAYFAIR', 261, 283, -0.34, 12, 1.6],
    ['SOHO', 403, 212, 0.037, 12, 3],
    ['Baker Street', 211, 181, -1.665, 8, 0.45],
    ['OXFORD STREET', 326, 242, -0.29, 8, 1],
    ['WESTMINSTER', 362, 401, 0.15, 14, 0.91],
    ['Covent Garden', 490, 295, 0.1, 12, 0.61],
    ['THE CITY', 681, 236, 0.21, 18, 2],
    ['T Â M I S A', 330, 453, -0.02, 9, 1.8],
    ['Blackfriars', 638, 368, -0.08, 10, 1.25],
    ['LAMBETH', 433, 523, 0.02, 13, 1.7],
    ['Clerkenwell', 571, 119, 0.11, 12, 0.6],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.font = '600 ' + s + 'px Alegreya,serif'
    const w = c.measureText(txt).width + txt.length * k
    fill(c, -w * 0.51, -s * 0.87, w * 1.02, s * 1.2, '#f6dbabca')
    label(c, txt, 0, 0, c.font, '#381f0e', k)
    c.restore()
  }
  for (let x = 60; x < 860; x += 72) path(c, 'M' + x + ' 0v580', null, '#6f3a2566', 0.45)
  for (let y = 64; y < 568; y += 72) path(c, 'M0 ' + y + 'h860', null, '#6f3a2566', 0.45)
  // Cartucho, rosa e destino literário. O mapa não contém nenhum dado do evento.
  c.save()
  c.translate(144, 472)
  let frame =
    'M-114 -28Q-98 -28 -99 -46H-45Q0 -61 45 -46H98Q98 -30 114 -28V30Q96 31 98 45H-98Q-97 29 -114 28Z'
  path(c, frame, '#eed2a1', '#512f13', 2)
  c.save()
  c.scale(0.96, 0.91)
  path(c, frame, null, '#71471f', 0.92)
  c.restore()
  label(c, 'PLANTA DA CIDADE DE', 0, -20, '600 8px Alegreya,serif', '#3a210e', 1.7)
  label(c, 'Londres', 0, 18, '44px UnifrakturMaguntia,Georgia,serif', '#361d0d')
  label(c, 'MDCCCXCI', 0, 34, 'bold 8px Alegreya,serif', '#432615', 1.8)
  c.restore()
  circle(c, 747, 115, 76, radial(c, 747, 115, 76, '#f0cf99', '#f6dfb3ee', '#f6dcac00'))
  compass(c, 747, 115, 0.49, 0.94)
  c.save()
  c.translate(pin.x, pin.y)
  c.rotate(-0.086)
  fill(c, -24, -11, 48, 21, '#f1d7a7')
  border(c, -24, -11, 48, 21, '#6b3317', 0.67)
  label(c, '221B', 0, 5, 'bold 16px Alegreya,Georgia,serif', '#48200d', 0.9)
  c.restore()
  c.restore()
  for (let v of [12, 15, 20, 22])
    border(c, v, v, chartW - 2 * v, BH - 2 * v, '#6f421c', v === 20 ? 1.7 : 0.63)
  for (let i = 23; i < 838; i += 5) {
    let n = i % 25 === 23 ? 4 : 2
    fill(c, i, 16, 1, n, '#582f11')
    fill(c, i, BH - 16, 1, -n, '#582f11')
  }
  texture(c, tex.skin, 0, 0, chartW, BH, 0.31, 0.27, 'overlay')
  fill(
    c,
    0,
    0,
    chartW,
    BH,
    linear(c, 0, 0, chartW, BH, '#c6803280', '#ffd78709', '#b56c222e', '#86502238')
  )
  return c.canvas
}
