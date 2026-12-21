// A arte é desenhada uma vez. Só a câmera, a malha, as luzes e a tinta mudam a cada quadro.
const $ = (id) => document.getElementById(id),
  cnv = $('filme'),
  g = cnv.getContext('2d', { alpha: false })
const { sin, cos, PI, abs, min, max, pow, sqrt, exp, hypot } = Math,
  TAU = 2 * PI
const limit = (x) => min(1, max(0, x)),
  mix = (a, b, t) => a + (b - a) * t,
  ramp = (a, b, t) => limit((t - a) / (b - a))
function smooth(a, b, t) {
  let v = ramp(a, b, t)
  return v * v * (3 - 2 * v)
}
function ease(a, b, t) {
  let v = ramp(a, b, t)
  return v * v * v * (v * (v * 6 - 15) + 10)
}
function random(seed) {
  let a = seed
  return () => {
    a ^= a << 13
    a ^= a >>> 17
    a ^= a << 5
    return (a >>> 0) / 4294967296
  }
}
function surface(w, h, scale = 1) {
  let c = document.createElement('canvas')
  c.width = Math.round(w * scale)
  c.height = Math.round(h * scale)
  let q = c.getContext('2d')
  q.scale(scale, scale)
  return q
}
function stops(grad, colors) {
  colors.forEach((v, i) =>
    Array.isArray(v) ? grad.addColorStop(...v) : grad.addColorStop(i / (colors.length - 1), v)
  )
  return grad
}
const linear = (c, x, y, X, Y, ...cols) => stops(c.createLinearGradient(x, y, X, Y), cols)
const radial = (c, x, y, r, ...cols) => stops(c.createRadialGradient(x, y, 0, x, y, r), cols)
function circle(c, x, y, r, fill, stroke, width = 1) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
function path(c, d, fill, stroke, w = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke(p)
  }
  return p
}
function border(c, x, y, w, h, color, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.strokeRect(x, y, w, h)
}
function fill(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function shadow(c, color, blur, dx = 0, dy = 0) {
  const dist = c.getTransform()
  const r = hypot(dist.a, dist.b)
  c.shadowColor = color
  c.shadowBlur = blur * r
  c.shadowOffsetX = dx * r
  c.shadowOffsetY = dy * r
}
function label(c, txt, x, y, font, color, k = 0, align = 'center') {
  c.save()
  c.font = font
  c.fillStyle = color
  c.textAlign = align
  if (!k) c.fillText(txt, x, y)
  else {
    const chars = Array.from(txt),
      widths = chars.map((ch) => c.measureText(ch).width),
      w = widths.reduce((a, b) => a + b) + k * (chars.length - 1)
    c.textAlign = 'left'
    let u = x - (align === 'center' ? w / 2 : align === 'right' ? w : 0)
    chars.forEach((ch, i) => {
      c.fillText(ch, u, y)
      u += widths[i] + k
    })
  }
  c.restore()
}
function place(c, img, x, y, w, h, rot = 0, glow = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  if (glow) shadow(c, '#140601cc', glow, glow * 0.34, glow * 0.6)
  c.drawImage(img, -w / 2, -h / 2, w, h)
  c.restore()
}
const tex = {}
const BW = 430,
  BH = 568,
  chartW = BW * 2 // Uma página e a largura da prancha dupla.
const pin = { x: 222, y: 175 }
const track =
  'M708 434 Q714 402 674 398 L544 375 Q521 372 512 345 L500 302 Q492 269 467 268 L372 266 L353 225 Q344 206 302 221 L240 246 Q225 248 222 223 L222 197'

function drawMedal(c, x, y, size, depth, light = 0) {
  c.save()
  c.translate(x, y)
  c.scale(size / 400, size / 400)
  c.drawImage(tex.ring, -200, -200, 400, 400)
  const count = min(2, Math.ceil(depth))
  for (let j = 0; j <= count; j++) {
    const v = count ? j / count : 0
    c.drawImage(tex.edge, -200 - depth * 0.18 * v, -200 - depth * v, 400, 400)
  }
  c.translate(-depth * 0.18, -depth)
  c.drawImage(tex.medal, -200, -200, 400, 400)
  if (light > 0 && light < 1) {
    c.save()
    let x = mix(-209, 209, light)
    c.clip(new Path2D('M118 0A118 118 0 1 1 -118 0A118 118 0 1 1 118 0Z'))
    fill(
      c,
      -150,
      -150,
      300,
      300,
      linear(c, x - 44, -12, x + 44, 12, '#ffd47100', '#ffdb8834', '#fff1b996', '#ffc56020', '#e8a25100')
    )
    c.restore()
  }
  c.restore()
}

function titleCard(c, v) {
  c.save()
  c.globalAlpha *= v
  c.translate(0, 199 + 12 * (1 - v))
  let k = 6 + (1 - v) * 5
  label(c, 'SOFIA HOLMES', 0, 2.1, '600 57px Alegreya,Georgia,serif', '#ffe7b4', k)
  label(c, 'SOFIA HOLMES', 0, 0, '600 57px Alegreya,Georgia,serif', '#36170c', k)
  label(c, 'O  C O N V I T E', 0, 36, '600 16px Alegreya,Georgia,serif', '#632614', 1)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, 'M85 31L182 30L102 32Z', '#613515')
    path(c, 'M70 31l7 -3 5 3 -5 3Z', '#5a2010')
    c.restore()
  }
  c.restore()
}
