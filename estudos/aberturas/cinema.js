/* CAMERA */
// O ponto de foco e a escala usam coordenadas físicas do livro. Os dois enquadramentos
// preservam o mesmo alvo mesmo quando a pessoa vira o telefone durante a animação.
const filmLen = [5.8, 4.8, 5.2],
  pxRatio = () => Math.min(2, window.devicePixelRatio || 1)
let W = 0,
  H = 0,
  rb = 1,
  wide = false
function resize(preciso = !running) {
  const b = cnv.getBoundingClientRect()
  W = Math.round(b.width)
  H = Math.round(b.height)
  wide = W > H * 1.09
  rb = preciso ? min(pxRatio(), sqrt(930000 / (W * H))) : min(taxa, pxRatio(), sqrt(325000 / (W * H)))
  if (cnv.width !== Math.round(W * rb)) cnv.width = Math.round(W * rb)
  if (cnv.height !== Math.round(H * rb)) cnv.height = Math.round(H * rb)
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'low'
}
function deskAt(c) {
  c.drawImage(tex.desk, -970, -855, 2190, 1730)
}
function view(c, x, y, k, a = 0, tilt = 1) {
  c.translate(W * 0.5, H * 0.5)
  c.scale(k, k * tilt)
  c.rotate(a)
  c.translate(-x, -y)
}
function papers(c, side) {
  c.save()
  c.scale(side, 1)
  fill(c, -2, -BH / 2 - 9, 456, BH + 49, '#0e0401a4')
  fill(c, 0, -296, 445, 607, '#071b19')
  border(c, 2, -294, 442, 601, '#875120', 2)
  fill(
    c,
    3,
    -279,
    433,
    579,
    linear(c, 0, 280, 0, 302, '#2d1206', '#7d3a10', '#e6ae50', '#512307', '#d79d48')
  )
  for (let i = 15; i >= 0; i--) {
    const v = i / 15
    const tone = ['#422410', '#f8dfa3', '#c58431', '#c7965c', '#f4b869', '#9d712e', '#654121'][i % 7]
    fill(c, BW - 1, -284 + i * 1.18, 1 + v * 6, BH, tone)
    fill(c, 0, 283 + i * 1.18, BW + v * 6, 1.7, tone)
  }
  c.restore()
}
function unroll(c, t, rigid, front, back, cameraX) {
  const w = rigid ? 445 : BW,
    h = rigid ? 594 : BH,
    steps = rigid ? 39 : 66
  if (t <= 0.001) {
    c.drawImage(front, 0, -h / 2, w, h)
    return
  }
  if (t >= 0.999) {
    c.drawImage(back, -w, -h / 2, w, h)
    return
  }
  // Integra uma malha ao longo da largura da folha. O arco muda sem esticar o papel.
  // Projeção central dos dois extremos de cada faixa e iluminação pela normal local.
  const ang = t * PI,
    bend = rigid ? 0 : sin(ang) * 1.11,
    roll = sin(ang),
    eye = 1510
  let xx = 0,
    zz = 0
  function project(u) {
    const k = eye / (eye - zz),
      x = cameraX + (xx - cameraX) * k,
      dy = -zz * 0.19
    return { u, x, z: zz, y: dy - k * h * 0.5, h: k * h }
  }
  let p = project(0),
    spans = []
  for (let j = 1; j <= steps; j++) {
    const u = (j - 0.5) / steps,
      angle = ang + bend * (0.73 - 1.58 * u + 0.19 * sin(PI * u))
    xx += (cos(angle) * w) / steps
    zz += (sin(angle) * w) / steps
    let q = project(j / steps)
    spans.push({ p, q, angle, z: (p.z + q.z) * 0.5 })
    p = q
  }
  // A sombra acompanha a altura e o perfil da página, inclusive ao passar pela vertical.
  const end = xx + zz * 0.48,
    alpha = (rigid ? 0.68 : 0.42) * Math.pow(roll, 0.55)
  c.save()
  c.beginPath()
  c.rect(-449, -297, 900, 601)
  c.clip()
  c.scale(end < 0 ? -1 : 1, 1)
  c.globalAlpha = alpha
  const reach = abs(end) + 54 + roll * 44
  fill(c, -7, -302, reach + 7, 604, linear(c, 0, 0, reach, 0, '#1e0c01d9', '#3b1909dc', '#3b100300'))
  c.restore()
  spans.sort((a, b) => a.z - b.z)
  for (const strip of spans) {
    let { p, q, angle } = strip
    let forward = p.x < q.x
    if (!forward) {
      let tmp = p
      p = q
      q = tmp
    }
    const dest = q.x - p.x
    if (dest < 0.001) continue
    const src = forward ? front : back,
      textureU = forward ? p.u : 1 - p.u
    const sw = src.width / steps,
      sx = max(0, min(src.width - sw, textureU * src.width))
    const sy = (p.y + q.y) * 0.5,
      hh = (p.h + q.h) * 0.5
    const f = abs(cos(angle)) * 0.6 + (forward ? -1 : 1) * sin(angle) * 0.31 + 0.4
    c.drawImage(src, sx, 0, sw, src.height, p.x - 0.48, sy, dest + 0.96, hh)
    const dim = forward ? max(0, 1 - f) : max(0, 1 - f) * 0.87
    if (dim > 0.012)
      fill(c, p.x - 0.21, sy, dest + 0.42, hh, 'rgba(43,14,4,' + min(0.78, dim * 0.79) + ')')
    const sheen = max(0, 1 - abs(angle - 2.33) * 2.1) * roll
    if (sheen > 0.02) fill(c, p.x - 0.18, sy, dest + 0.36, hh, 'rgba(255,227,152,' + sheen * 0.28 + ')')
  }
  const tip = project(1)
  fill(c, tip.x - (rigid ? 4 : 1), tip.y, rigid ? 7 : 1.6, tip.h, rigid ? '#5f3718' : '#ffe4ae')
  if (rigid) fill(c, tip.x - 3, tip.y + 2, 2, tip.h - 4, '#d99c52')
}
function pencil(c, t) {
  const to = smooth(2.32, 3.52, t)
  if (to <= 0) return
  c.save()
  c.translate(-BW, -BH / 2)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.save()
  c.setLineDash([715 * to, 1000])
  path(c, track, null, '#8a190acc', 3.2)
  c.restore()
  const ink = smooth(3.37, 3.98, t)
  if (t > 3.59) {
    c.save()
    c.globalAlpha = smooth(3.59, 4.22, t)
    c.translate(pin.x, pin.y)
    c.rotate(-0.086)
    fill(c, -24.8, -11.75, 49.6, 22.5, linear(c, -12, -11, 19, 10, '#f1d7a7', '#ebcd93', '#ead09e'))
    border(c, -24, -11, 48, 21, '#6b3317', 0.7)
    label(c, '221B', 0, 5, 'bold 16px Alegreya,Georgia,serif', '#48200d', 0.9)
    c.restore()
  }
  if (ink > 0) {
    c.save()
    c.translate(pin.x, pin.y)
    c.rotate(-0.154)
    c.setLineDash([262 * ink, 515])
    path(
      c,
      'M22 20C-10 30 -43 12 -39 -4C-36 -24 18 -23 34 -11C59 9 4 28 -29 11C-47 1 -17 -22 14 -18',
      null,
      '#a01810ed',
      2.18
    )
    path(
      c,
      'M22 20C-12 32 -41 10 -41 -3C-37 -24 19 -25 35 -10C59 12 5 27 -31 9C-48 2 -16 -21 12 -16',
      null,
      '#b0311d9c',
      0.59
    )
    c.restore()
  }
  c.restore()
}
function atlas(c, t) {
  const lid = smooth(0.37, 1.72, t),
    leaf = smooth(1.32, 2.55, t),
    open = smooth(0.2, 2.25, t)
  const follow = smooth(2.25, 3.57, t),
    zoom = ease(3.32, 4.69, t),
    burst = ease(4.58, 5.55, t)
  const closedScale = min(W / 672, H / 747),
    openedScale = min(W / 1016, H / 781)
  let k = mix(closedScale, openedScale, open) * (1 + 0.027 * smooth(0, 0.45, t))
  const targetX = pin.x - BW,
    targetY = pin.y - BH / 2
  const magnify = min(W / 140, H / 99)
  const rotate = mix(-0.117, 0.034, open) - 0.053 * follow + 0.097 * zoom - 0.042 * burst
  let x = (wide ? 212 : 193) * (1 - open) + 8 * follow * (1 - zoom),
    y = -10 * (1 - open) + 6 * follow
  x = mix(x, targetX, smooth(3.07, 4.24, t))
  y = mix(y, targetY, smooth(3.08, 4.27, t))
  k *= 1 + 0.13 * follow
  k *= pow(magnify / k, zoom) * (1 + 0.055 * smooth(4.16, 4.72, t) + burst * 1.25)
  const tilt = 0.894 + 0.103 * open + 0.003 * zoom
  c.save()
  view(c, x, y, k, rotate, tilt)
  if (zoom < 0.68) {
    deskAt(c)
    place(
      c,
      tex.chain,
      (wide ? -213 : -149) - open * (wide ? 408 : 458),
      -174 - open * 62,
      wide ? 413 : 323,
      wide ? 449 : 351,
      0.08 - 0.14 * open
    )
    if (lid > 0.001) {
      const u = smooth(0.15, 1, lid)
      c.save()
      c.translate(-4, 0)
      c.scale(max(0.001, u), 1)
      if (u > 0.01) {
        fill(c, -445, -296, 446, 597, '#082624')
        border(c, -442, -294, 440, 590, '#bf8941', 2)
      }
      c.restore()
    }
    papers(c, 1)
    if (lid > 0.998) {
      papers(c, -1)
      c.drawImage(tex.inside, -BW, -BH / 2, BW, BH)
    }
  }
  if (leaf > 0.001)
    c.drawImage(
      tex.chart,
      tex.chart.width * 0.5,
      0,
      tex.chart.width * 0.5,
      tex.chart.height,
      0,
      -BH / 2,
      BW,
      BH
    )
  if (leaf >= 0.999)
    c.drawImage(tex.chart, 0, 0, tex.chart.width * 0.5, tex.chart.height, -BW, -BH / 2, BW, BH)
  if (leaf > 0.001 && leaf < 0.999) {
    unroll(c, leaf, false, tex.page, tex.left, x)
  } else if (leaf <= 0.001 && lid > 0.001) c.drawImage(tex.page, 0, -BH / 2, BW, BH)
  if (lid < 0.999) unroll(c, lid, true, tex.cover, tex.inside, x)
  if (lid > 0.001) {
    const sx = lid < 0.87 ? 0 : -94
    fill(
      c,
      sx,
      -BH / 2,
      94 - sx,
      BH,
      linear(
        c,
        -94,
        0,
        94,
        0,
        '#6d330100',
        [0.29, '#74380a24'],
        [0.45, '#4c20088d'],
        [0.5, '#210b02ed'],
        [0.53, '#401a0788'],
        [0.72, '#55230414'],
        '#ffedcd00'
      )
    )
    fill(c, 4, -BH / 2, 44, BH, linear(c, 4, 0, 48, 0, '#f7b85500', '#fff9d036', '#fff1cf00'))
  }
  pencil(c, t)
  c.restore()
  const flare = sin(zoom * PI)
  if (flare > 0.11) motionBlur(c, flare, 0.5, 0.5)
  warmLight(c, t, 0.92 - 0.69 * zoom)
  motes(c, t, 1 - zoom)
}
function seal(c, t) {
  const travel = smooth(-0.27, 1.69, t),
    rise = ease(0.66, 3.14, t),
    float = smooth(2.43, 4.21, t)
  const x = mix(-74, 29, travel) * (1 - rise),
    y = mix(-63, 31, travel) * (1 - rise) + 34 * rise
  const k =
    min(W / 569, H / 542) *
    pow(mix(8.75, 5.65, travel), 1 - rise) *
    (1 - 0.032 * float + 0.24 * ease(3.92, 4.8, t))
  const a = (-0.864 + 0.62 * travel) * (1 - rise) - 0.167 * sin(rise * PI) + 0.013 * (1 - float)
  c.save()
  view(c, x, y, k, a, 0.57 + 0.43 * rise)
  c.drawImage(tex.sea, -760, -690, 1520, 1380)
  drawMedal(c, 0, -21, 351, 1.45 + 8 * (1 - rise), ramp(0.04, 1.98, t))
  const title = smooth(2.27, 3.21, t)
  if (title > 0) titleCard(c, title)
  c.restore()
  warmLight(c, t, 0.4 + 0.35 * (1 - rise))
  motes(c, t, 0.42 * (1 - rise))
}

const dust = (() => {
  const r = random(678)
  return Array.from({ length: 76 }, () => [r(), r(), r(), r()])
})()
function motes(c, t, v) {
  if (v < 0.01) return
  c.save()
  c.globalCompositeOperation = 'source-over'
  for (const [x, y, r, phase] of dust) {
    const q = sin(phase * 62 + t * 0.66),
      xx = W * (x + 0.012 * q + phase * t * 0.009),
      yy = H * (y - r * t * 0.016) + t * 1.4
    const l = exp(-((xx / W + (yy / H) * 0.56 - 0.65) ** 2) * 7),
      sz = 0.52 + 1.83 * pow(r, 5)
    c.globalAlpha = limit(v * (0.12 + 0.73 * l) * (0.63 + 0.36 * sin(t * 1.38 + phase * 54)))
    circle(c, xx, yy, sz, '#ffebb2')
    if (r > 0.82) {
      c.globalAlpha *= 0.13
      circle(c, xx, yy, sz * 2.25, '#ffe5b0')
    }
  }
  c.restore()
}
function warmLight(c, t, v) {
  if (!tex.sun) {
    const q = surface(240, 176)
    fill(
      q,
      0,
      0,
      240,
      176,
      linear(
        q,
        0,
        0,
        204,
        64,
        '#f4ac4b00',
        [0.18, '#ffc26818'],
        [0.21, '#ffcf8342'],
        [0.34, '#f2bd631f'],
        [0.42, '#ffeab73b'],
        [0.47, '#fbd67911'],
        [0.6, '#ffd68302'],
        '#e4b45e00'
      )
    )
    fill(
      q,
      0,
      0,
      240,
      176,
      linear(
        q,
        43,
        0,
        213,
        101,
        '#4a20093d',
        [0.32, '#82420a00'],
        [0.54, '#592c0b0d'],
        [0.61, '#44140045'],
        [0.67, '#30180a68'],
        [0.83, '#6a331226'],
        '#2a0d07aa'
      )
    )
    tex.sun = q.canvas
  }
  c.save()
  c.globalAlpha = v
  c.drawImage(tex.sun, W * (-0.12 + 0.048 * sin(t * 0.83)), 0, W * 1.24, H)
  c.restore()
}
function vignette(c, strength) {
  if (!tex.shade) {
    const q = surface(196, 196)
    q.translate(98, 98)
    q.scale(98, 98)
    fill(
      q,
      -1,
      -1,
      2,
      2,
      radial(
        q,
        -0.045,
        -0.017,
        1.41,
        '#34160000',
        [0.42, '#27130103'],
        [0.62, '#200d031b'],
        [0.8, '#1f100963'],
        '#0b0604eb'
      )
    )
    tex.shade = q.canvas
  }
  c.save()
  c.globalAlpha = strength
  c.drawImage(tex.shade, 0, 0, W, H)
  c.restore()
}
let blurBuffer, transition
function buffer(b) {
  if (!b || b.canvas.width !== cnv.width || b.canvas.height !== cnv.height) {
    b = surface(cnv.width, cnv.height)
    b.setTransform(cnv.width / W, 0, 0, cnv.height / H, 0, 0)
  }
  return b
}
function motionBlur(c, v, u, y) {
  blurBuffer = buffer(blurBuffer)
  blurBuffer.drawImage(cnv, 0, 0, W, H)
  c.save()
  c.translate(W * u, H * y)
  for (let i = 1; i <= 5; i++) {
    let zoom = 1 - i * 0.022 * v
    c.globalAlpha = v / (1 + i * 0.9)
    c.drawImage(blurBuffer.canvas, -W * u * zoom, -H * y * zoom, W * zoom, H * zoom)
  }
  c.restore()
}
function invitation(c, f) {
  c.save()
  c.translate(W / 2, H / 2)
  let fit = min(W / 1024, H / 1210)
  if (wide) {
    const scale = max(W / 1640, H / 1110)
    c.save()
    c.scale(scale, scale)
    deskAt(c)
    place(c, tex.chain, -703, -274, 482, 526, -0.11)
    c.restore()
    fit *= 0.957
  } else {
    const k = max(W / 1240, H / 1250)
    c.save()
    c.scale(k, k)
    c.drawImage(tex.sea, -760, -690, 1520, 1380)
    c.restore()
  }
  c.scale(fit * (1 + 0.048 * (1 - f)), fit * (1 + 0.048 * (1 - f)))
  c.rotate(-0.023 * (1 - f))
  c.save()
  if (f > 0.99 && wide) shadow(c, '#170801ce', 17, 4, 13)
  c.drawImage(tex.invite, -512, -605, 1024, 1210)
  c.restore()
  border(c, -512, -605, 1024, 1210, '#805128a3', 2)
  c.restore()
}
function reveal(c, t) {
  if (t <= 0) return
  if (t >= 0.9999) {
    invitation(c, 1)
    return
  }
  transition = buffer(transition)
  transition.clearRect(0, 0, W, H)
  invitation(transition, t)
  transition.save()
  transition.globalCompositeOperation = 'destination-in'
  const m = hypot(W, H),
    r = m * 0.82 * t,
    b = m * 0.32
  const mask = stops(
    transition.createRadialGradient(W * 0.5, H * 0.5, max(0.001, r - b), W * 0.5, H * 0.5, r + 0.05),
    ['#000', [0.55, '#000b'], '#0000']
  )
  fill(transition, 0, 0, W, H, mask)
  transition.restore()
  c.save()
  c.globalAlpha = smooth(0, 0.21, t)
  c.drawImage(transition.canvas, 0, 0, W, H)
  c.restore()
}
function draw(i, t) {
  if (W <= 0 || H <= 0) return
  g.setTransform(cnv.width / W, 0, 0, cnv.height / H, 0, 0)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  fill(g, 0, 0, W, H, '#200c04')
  const end = filmLen[i],
    blend = smooth(end - 0.99, end - 0.075, t)
  if (i === 2) {
    caseBook(g, t)
    return
  }
  if (blend < 0.9999) {
    if (i === 0) atlas(g, t)
    else seal(g, t)
  }
  reveal(g, blend)
  vignette(g, mix(i === 0 ? 0.87 : 0.66, wide ? 0.56 : 0.21, blend))
}

// Terceiro ensaio. Uma única órbita da superfície do metal até a página do convite.
function caseBook(c, t) {
  const pan = smooth(-0.23, 1.6, t),
    pull = ease(0.32, 2.46, t),
    lid = smooth(2.27, 3.73, t)
  const opening = smooth(2.05, 3.92, t),
    settle = ease(3.47, 5.15, t)
  const back = min(W / 666, H / 758),
    spread = min(W / 1018, H / 781),
    pageFit = min(W / 436, H / 527)
  const start = min(W / 86, H / 67),
    k0 = start * pow(back / start, pull)
  const k = mix(mix(k0, spread, opening), wide ? min(W / 958, H / 630) : pageFit, settle)
  let cx = mix(204 + 47 * pan, wide ? 212 : 194, pull),
    cy = mix(-10 + 51 * pan, -9, pull)
  cx = mix(mix(cx, 0, opening), wide ? 0 : 215, settle)
  cy *= 1 - opening
  const tilt = mix(0.56, 0.905, pull) + 0.095 * opening
  const a = -0.134 - (1 - pull) * (0.973 - 0.67 * pan) + 0.153 * opening - 0.019 * settle
  c.save()
  view(c, cx, cy, k, a, tilt)
  if (pull > 0.23) {
    deskAt(c)
    place(
      c,
      tex.chain,
      (wide ? -213 : -149) - opening * (wide ? 408 : 458),
      -174 - opening * 62,
      wide ? 413 : 323,
      wide ? 449 : 351,
      0.08 - 0.14 * opening
    )
    papers(c, 1)
  }
  if (lid > 0.001) {
    const useLeft = smooth(0.59, 0.984, lid)
    if (useLeft > 0) {
      c.save()
      c.globalAlpha = useLeft
      papers(c, -1)
      c.restore()
    }
    fill(c, 0, -284, 430, 568, '#d7ae73')
    c.drawImage(tex.invite, 0, -254.05, 430, 508.1)
    fill(c, 0, -284, 430, 31, linear(c, 0, -284, 0, -253, '#9b632d', '#e7c088', '#e9cb98'))
    fill(c, 0, 253, 430, 31, linear(c, 0, 253, 0, 284, '#e3bf8a', '#deb276', '#966332'))
    for (const v of [268, 273, -268, -273]) fill(c, 16, v, 397, 1.33, '#85501f')
    border(c, 0, -284, 430, 568, '#75491c', 1.6)
  }
  if (lid < 0.0011) {
    c.drawImage(tex.cover, 0, -297, 445, 594)
    // O relevo coincide com a impressão na capa no final do recuo.
    const fade = 1 - smooth(0.83, 1, pull)
    if (fade > 0) {
      c.save()
      c.globalAlpha = fade
      drawMedal(
        c,
        (238 * 445) / 450,
        (331 * 594) / 596 - 297,
        245,
        8.5 * (1 - pull) + 2,
        ramp(-0.18, 1.63, t)
      )
      c.restore()
    }
  } else {
    unroll(c, lid, true, tex.cover, tex.inside, cx)
    if (lid > 0.68)
      fill(
        c,
        -75,
        -282,
        126,
        564,
        linear(
          c,
          -75,
          0,
          51,
          0,
          '#672e0200',
          [0.36, '#58210820'],
          [0.53, '#39150382'],
          [0.592, '#270c00d9'],
          [0.68, '#6d36044c'],
          '#d8ac5d00'
        )
      )
  }
  c.restore()
  warmLight(c, t, 0.48 + 0.37 * pull - 0.66 * settle)
  motes(c, t, (0.64 + 0.3 * pull) * (1 - settle))
  vignette(c, 0.69 - 0.4 * settle)
}
