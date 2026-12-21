// Encadernação com douração, cantoneiras espelhadas e nervuras na lombada.
function leather(feature = true, tone = 0) {
  const c = surface(450, 596, feature ? 1.9 : 1)
  const palettes = [
    ['#061311', '#185053', '#0b3031', '#092422', '#030f0c'],
    ['#180605', '#712a20', '#521716', '#35110f', '#190704'],
    ['#090e14', '#2b3944', '#162537', '#17202b', '#030607'],
  ]
  const cols = palettes[tone]
  fill(c, 0, 0, 450, 596, linear(c, 0, 0, 450, 574, ...cols))
  texture(c, tex.skin, 0, 0, 450, 596, 0.49, 0.95, 'overlay')
  const gold = linear(
    c,
    22,
    15,
    391,
    575,
    '#5b2f10',
    '#ffd998',
    '#c69550',
    '#ffdf99',
    '#91551e',
    '#edc483',
    '#9b642e'
  )
  const light = '#e8bf7b',
    ink = '#140a02',
    r = random(781)
  fill(
    c,
    0,
    0,
    35,
    596,
    linear(c, 0, 0, 35, 0, '#240d05a3', '#ffffde2d', '#ffdf950c', '#00060377', '#070303ae', '#ffde9918')
  )
  fill(c, 0, 0, 450, 6, linear(c, 0, 0, 0, 6, '#170800ba', '#ffe1aa62', '#ffffff00'))
  fill(c, 442, 0, 8, 596, linear(c, 442, 0, 450, 0, '#fffbeb40', '#59250f24', '#090400db'))
  for (const x of [6, 9, 25, 29, 35]) fill(c, x, 8, 1.4, 580, gold)
  for (const y of [28, 46, 102, 172, 416, 488, 548, 567]) {
    fill(c, 1, y - 3, 27, 8, ink)
    fill(c, 1, y - 4, 27, 6, linear(c, 0, y - 4, 0, y + 2, ink, light, '#653113'))
    fill(c, 2, y + 6, 24, 0.9, gold)
  }
  for (const i of [0, 4, 12, 16, 25]) {
    const w = i === 12 ? 3 : 1
    border(c, 46 + i, 18 + i, 385 - i * 2, 560 - i * 2, '#030300a6', w + 1)
    border(c, 46 + i, 17 + i, 385 - i * 2, 560 - i * 2, gold, w)
  }
  for (const side of [-1, 1])
    for (const up of [-1, 1]) {
      c.save()
      c.translate(side < 0 ? 415 : 63, up < 0 ? 560 : 35)
      c.scale(side, up)
      const corner = metal(c, -10, 20, 127, 65)
      path(c, 'M0 0H98Q65 15 63 39C48 25 25 45 32 60Q8 68 0 94Z', corner, ink, 1.4)
      path(c, 'M6 6H68C52 12 50 25 48 28C32 21 17 33 26 49Q12 54 6 68Z', cols[2], ink, 1.4)
      path(c, 'M9 46Q43 30 20 20C10 15 9 28 16 26C24 23 11 11 42 9Q29 12 32 26C8 34 9 46 9 46Z', corner)
      path(
        c,
        'M2 129Q4 67 41 69Q77 69 64 47C54 35 39 44 49 53C55 58 56 44 49 49M73 3C74 56 33 53 57 83C67 96 85 83 75 74C67 68 63 83 72 80Q63 61 107 53',
        null,
        corner,
        2
      )
      for (let a = 0; a < 12; a++) {
        c.save()
        c.translate(30, 29)
        c.rotate((a * PI) / 6)
        path(c, 'M0 0Q-4 -4 0 -12Q4 -4 0 0', corner, ink, 0.28)
        c.restore()
      }
      circle(c, 30, 29, 4, '#6e2315', light, 1.25)
      for (let i = 0; i < 4; i++) {
        let j = i * 6
        path(c, 'M' + (75 + j) + ' 12q2 -7 7 -7q-2 7 -7 7', corner)
      }
      c.restore()
    }
  const x = 238
  if (feature) {
    label(c, 'OS CASOS DE', x, 121, '600 17.5px Alegreya,serif', gold, 3.8)
    label(c, 'Sofia Holmes', x, 184, '62px UnifrakturMaguntia,Alegreya,serif', '#030b0b')
    label(
      c,
      'Sofia Holmes',
      x,
      181.5,
      '62px UnifrakturMaguntia,Alegreya,serif',
      linear(c, 90, 137, 395, 197, '#e6aa56', '#ffedb0', '#c58642', '#ffe5a5')
    )
    for (const k of [-1, 1]) {
      c.save()
      c.translate(x, 337)
      c.scale(k, 1)
      path(
        c,
        'M38 -115C115 -116 119 -77 142 -52Q116 -67 111 -57C105 -44 125 -42 122 -52M33 116C113 121 113 68 143 49Q111 69 111 53C105 36 126 44 120 52',
        null,
        gold,
        1.4
      )
      for (let i = 0; i < 38; i++)
        circle(c, 145 * sin(0.18 + i * 0.075), 125 * cos(0.18 + i * 0.075), i % 5 ? 1.04 : 2, gold)
      c.restore()
    }
    drawMedal(c, x, 331, 245, 2.3)
    label(c, 'VOLUME  I', x, 504, '600 16px Alegreya,serif', light, 3.1)
    path(c, 'M166 517H305M193 523H280', null, gold, 0.95)
  } else {
    for (const i of [103, 110, 135, 147]) circle(c, x, 296, i, null, gold, 1.55)
    for (let i = 0; i < 24; i++) star(c, x, 296, (i * TAU) / 24, i % 2 ? 66 : 122, 7, cols[3], gold, ink)
  }
  for (let i = 0; i < 1000; i++) {
    const x = r() * 448,
      y = r() * 596
    if (i % 3 === 0)
      path(c, 'M' + x + ' ' + y + 'l' + (r() * 5 - 1) + ' ' + (r() * 6 - 2), null, '#ffbc5742', 0.51)
    else circle(c, x, y, r() * 1.15, i % 2 ? '#29130565' : '#eab76c48')
  }
  texture(c, tex.skin, 0, 0, 450, 596, 0.73, 0.42, 'overlay')
  return c.canvas
}
function page(front) {
  const c = surface(BW, BH, 1.7)
  aged(c, BW, BH)
  for (const pad of [18, 22, 29])
    border(c, pad, pad, BW - 2 * pad, BH - 2 * pad, '#66391c', pad === 22 ? 1.8 : 0.7)
  c.save()
  c.beginPath()
  c.rect(30, 30, BW - 60, BH - 60)
  c.clip()
  if (front) {
    const ink = '#362112'
    label(c, 'CADERNO DE INVESTIGAÇÃO', 215, 78, '600 14px Alegreya,serif', ink, 2.4)
    label(c, 'Londres', 215, 165, '90px UnifrakturMaguntia,Alegreya,serif', ink)
    path(c, 'M97 183H333M135 187H295', null, ink, 0.88)
    c.save()
    c.translate(215, 332)
    c.beginPath()
    c.ellipse(0, 0, 104, 124, 0, 0, TAU)
    c.strokeStyle = '#4f2d17'
    c.lineWidth = 1.9
    c.stroke()
    c.clip()
    fill(c, -111, -127, 222, 254, linear(c, -50, -130, 4, 145, '#9e7643', '#f6dda4', '#926139'))
    for (let v = -110; v < 93; v += 3) path(c, 'M-110 ' + v + 'l240 -34', null, '#4f301951', 0.69)
    c.drawImage(tex.tower, -113, -113, 216, 280)
    for (let i = 0; i < 90; i++) fill(c, i * 2.5 - 110, 90 - 18 * sin(i * i), 2.6, 60, '#3a1e0e')
    c.restore()
    for (const v of [0, 5, 9]) {
      c.beginPath()
      c.ellipse(215, 332, 104 + v, 124 + v, 0, 0, TAU)
      c.strokeStyle = '#513118'
      c.lineWidth = 0.81
      c.stroke()
    }
    label(c, 'Sofia Holmes', 215, 510, '44px AlexBrush,serif', '#582c15')
  } else {
    c.drawImage(tex.sea, 0, 0, 430, 568)
    fill(c, 0, 0, 430, 568, '#f1cca063')
    compass(c, 218, 274, 0.96, 0.67)
    label(c, 'Ex libris', 215, 113, '47px AlexBrush,serif', '#773c1d')
    label(c, 'S O F I A   H O L M E S', 215, 466, '600 18px Alegreya,serif', '#4c2615')
  }
  c.restore()
  return c.canvas
}
function volume(c, x, y, rot, w, tone) {
  const h = w * 1.34
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.save()
  shadow(c, '#090200ed', 38, 12, 25)
  fill(c, -w / 2, -h / 2 + 14, w, h, '#150902')
  c.restore()
  for (let i = 18; i >= 0; i--) {
    fill(c, -w / 2 + i * 0.19, -h / 2 + i, w - 4, h, i % 3 ? '#b98b56' : '#57360e')
  }
  c.drawImage(tone, -w / 2, -h / 2, w, h)
  c.restore()
}
function desk() {
  const W = 2190,
    H = 1730,
    c = surface(W, H, 0.79)
  c.translate(970, 855)
  const r = random(7)
  texture(c, tex.wood, -970, -855, W, H, 1.6)
  for (let y = -830; y < 900; y += 220) {
    fill(c, -970, y, W, 8, linear(c, 0, y, 0, y + 8, '#0c0405a1', '#160701e6', '#d2823742'))
    for (let i = 0; i < 470; i++) {
      const xx = r() * 2020 - 940,
        yy = y + r() * 215
      path(
        c,
        'M' +
          xx +
          ' ' +
          yy +
          'q' +
          r() * 32 +
          ' ' +
          (r() * 3 - 1) +
          ' ' +
          r() * 95 +
          ' ' +
          (r() * 5 - 2.5),
        null,
        i % 3 ? '#1609054f' : '#eda25b2f',
        r() * 1.4
      )
    }
  }
  fill(c, -970, -855, W, H, radial(c, 36, -85, 785, '#ff9b2b4a', '#59220738', '#0e0404bd'))
  const red = leather(false, 1),
    blue = leather(false, 2)
  volume(c, -550, -379, -0.61, 289, red)
  volume(c, -552, -423, -0.49, 277, blue)
  volume(c, -596, 251, -0.58, 270, red)
  volume(c, -610, 224, -0.69, 247, blue)
  volume(c, 820, -225, 0.45, 313, blue)
  place(c, tex.sea, 730, 358, 528, 438, -0.29, 17)
  place(c, tex.chart, 790, 530, 526, 365, 0.45, 19)
  place(c, tex.glass, 608, 300, 227, 194, -0.21, 12)
  place(c, tex.flowers, 603, -335, 263, 449, -0.16, 9)
  place(c, tex.butterfly, -234, 423, 163, 130, -0.39, 10)
  return c.canvas
}
function timepiece() {
  const c = surface(460, 500, 1.3)
  c.translate(10, 18)
  for (let j = 0; j < 46; j++) {
    let k = j / 45,
      x = 10 + 282 * k + 49 * sin(k * TAU),
      y = 18 + 239 * k + 54 * sin(k * PI * 3)
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(239 + 510 * cos(k * PI * 3), 282 + 308 * cos(k * TAU)))
    c.scale(1, j % 2 ? 0.68 : 1)
    c.beginPath()
    c.ellipse(0, 0, 8.45, 5.35, 0, 0, TAU)
    c.lineWidth = 4.3
    c.strokeStyle = '#200904'
    c.stroke()
    c.lineWidth = 2.5
    c.strokeStyle = metal(c, -7, -6, 7, 4)
    c.stroke()
    c.restore()
  }
  place(c, tex.watch, 321, 345, 206, 250, -0.24, 9)
  return c.canvas
}
