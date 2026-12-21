// Gera uma demonstração portátil. Não abre uma porta e não executa o JS do site.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright-core')
const resolve = (...parts) => path.join(__dirname, ...parts)
const dir = process.env.SOFIA_DOCS || resolve('..', '..', 'docs')
const source = (file) => fs.readFileSync(resolve(file), 'utf8')
const docs = (file) => fs.readFileSync(path.join(dir, file), 'utf8')
const fonts = [
  ['Alegreya', 'alegreya-latin.woff2', '100 900'],
  ['AlexBrush', 'alex-brush-400-latin.woff2', '400'],
  ['UnifrakturMaguntia', 'unifrakturmaguntia-400-latin.woff2', '400'],
]
function face([name, file, weight]) {
  const data = fs.readFileSync(path.join(dir, 'fonts', file), 'base64')
  return (
    '@font-face{font-family:' +
    name +
    ';font-weight:' +
    weight +
    ';font-display:swap;src:url(data:font/woff2;base64,' +
    data +
    ') format("woff2")}'
  )
}
function template(fontCss, data, js) {
  return source('molde.html')
    .replace('/* FONTES */', () => fontCss)
    .replace('/* GRAVURAS */', () => data)
    .replace('/* ANIMACAO */', () => js)
}
async function draw(page, hd) {
  // Somente definições vetoriais públicas, sem a área do convite que contém o lacre.
  const svg = docs('index.html').match(/<svg class="gravuras"[^>]*>\s*<defs>([\s\S]*?)<\/defs>/)?.[1]
  if (!svg || /<(script|image|foreignObject)|data-lacre|https?:\/\//i.test(svg))
    throw Error('Confira a coleção de desenhos SVG.')
  const defs = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .trim()
  const art = ['desenho.js', 'materiais.js', 'mapas.js', 'brasao.js', 'livro.js'].map(source).join('\n')
  const parts =
    'window.oficina={tex,material,medal,mapDrawing,seascape,buildInvite,leather,page,timepiece,desk,engravings};'
  await page.setContent(
    template(fonts.map(face).join('\n'), 'const defs=' + JSON.stringify(defs) + ';', art + '\n' + parts)
  )
  return page.evaluate(async (hd) => {
    const {
      tex,
      material,
      medal,
      mapDrawing,
      seascape,
      buildInvite,
      leather,
      page,
      timepiece,
      desk,
      engravings,
    } = window.oficina
    await Promise.all([
      engravings(),
      ...[
        '400 20px Alegreya',
        '600 20px Alegreya',
        '400 20px AlexBrush',
        '400 20px UnifrakturMaguntia',
      ].map((font) => document.fonts.load(font)),
    ])
    tex.paper = material('paper')
    tex.skin = material('skin')
    tex.wood = material('wood')
    medal()
    tex.chart = mapDrawing()
    tex.sea = seascape()
    tex.invite = buildInvite()
    tex.cover = leather()
    tex.page = page(true)
    tex.inside = page(false)
    tex.chain = timepiece()
    tex.desk = desk()
    // Largura em pixels e qualidade WebP das superfícies. Nenhum quadro animado é salvo.
    const config = {
      desk: [1230, 0.67],
      chain: [372, 0.74],
      cover: [610, 0.8],
      inside: [434, 0.68],
      page: [475, 0.69],
      chart: [1536, 0.75],
      sea: [1080, 0.67],
      edge: [452, 0.65],
      medal: [900, 0.8],
      ring: [700, 0.76],
      invite: [880, 0.8],
    }
    const images = {}
    for (const [name, [width, quality]] of Object.entries(config)) {
      const img = tex[name]
      if (hd) {
        images[name] = img.toDataURL('image/webp', 0.9)
        continue
      }
      const c = document.createElement('canvas')
      c.width = width
      c.height = Math.round((width * img.height) / img.width)
      const ctx = c.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, c.height)
      images[name] = c.toDataURL('image/webp', quality)
    }
    return images
  }, hd)
}
async function main() {
  const hd = process.argv.includes('--hd')
  const dest = path.resolve(
    process.env.SOFIA_SAIDA || resolve(hd ? 'aberturas-sofia-hd.html' : 'aberturas-sofia.html')
  )
  if (!dest.endsWith('.html') || dest.startsWith(path.resolve(dir) + path.sep))
    throw Error('A saída da prévia precisa ser um HTML fora de docs.')
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
  })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route(/^https?:/, (route) => route.abort())
    const images = await draw(page, hd)
    if (errors.length) throw new Error(errors.join('\n'))
    const licenses = fonts.map(([name]) => docs('fonts/OFL-' + name + '.txt')).join('\n')
    const code = ['desenho.js', 'cinema.js', 'controles.js'].map(source).join('\n')
    const out = template(face(fonts[0]), 'const images=' + JSON.stringify(images) + ';', code).replace(
      '<!-- OFL -->',
      () => '<!--\n' + licenses.replace(/--/g, '– –') + '\n-->'
    )
    fs.writeFileSync(dest, out)
    console.log(dest, Math.round(Buffer.byteLength(out) / 1024) + ' KiB')
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
