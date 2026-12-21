import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

// Testes opcionais com Playwright. O navegador lê a pasta docs sem abrir uma porta.
const { chromium, webkit } = createRequire(import.meta.url)('playwright-core')
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium
const fixture = {
  data: '2032-02-29', hora: '14:15', local: 'Salão de festas do condomínio',
  rua: 'Rua de exemplo, nº 10', bairro: 'Centro', cidade: 'Cidade de exemplo',
  uf: 'MG', cep: '00000-000', telefone: '5500000000000'
}
const guest = '#dados=' + Buffer.from(JSON.stringify(fixture)).toString('base64url')
const direct = guest + '&mostrarDados=TRUE'

async function openPage(t, width, height, hash, motion = 'reduce') {
  const executablePath = engine === chromium ? process.env.CHROMIUM_PATH : undefined
  const browser = await engine.launch({ executablePath })
  t.after(() => browser.close())
  const mobile = width < 700
  const page = await browser.newPage({
    viewport: { width, height }, reducedMotion: motion, hasTouch: mobile, isMobile: mobile, locale: 'pt-BR'
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  t.after(() => assert.deepEqual(errors, []))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.host !== 'localhost') return route.abort()
    const path = fileURLToPath(new URL('../docs' + url.pathname, import.meta.url))
    return route.fulfill({ path })
  })
  await page.goto('http://localhost/index.html' + hash)
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function checkFit(page) {
  const result = await page.evaluate(() => {
    const q = s => document.querySelector(s)
    const rect = s => q(s).getBoundingClientRect()
    const failures = []
    const sheet = rect('.convite')
    const art = rect('.cena')
    const root = document.documentElement
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) failures.push('rolagem')
    if (sheet.left < 1 || sheet.right >= innerWidth || sheet.top < 1 || sheet.bottom >= innerHeight)
      failures.push('folha')
    const contents = 'h1, #sigilo, #recado, #data, .local, .acao'
    for (const el of document.querySelectorAll('.voltar-capa, .cena button, ' + contents)) {
      const box = el.getBoundingClientRect()
      if (!box.width) continue
      const id = el.id || el.className || el.tagName
      if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth)
        failures.push(id)
      if (el.matches(contents) && (box.bottom > sheet.bottom + 1 || box.top < sheet.top - 1))
        failures.push('fora do papel: ' + id)
      if (el.matches('.voltar-capa, .acao') && box.height < 44) failures.push('toque: ' + id)
      const center = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      if (el.matches('button, a') && !el.contains(center)) failures.push('obstruído: ' + id)
    }
    return {
      failures,
      leftPage: art.right <= sheet.left + 1,
      size: [innerWidth, innerHeight],
      layout: [sheet, art, rect('h1'), rect('.p-cartografia'), rect('.p-borboleta')]
        .map(b => [b.x, b.y, b.width, b.height].map(Math.round))
    }
  })
  assert.deepEqual(result.failures, [], JSON.stringify(result))
  return result
}

test('a virada mantém a mesma folha e a mesma escala das gravuras, sem segunda expansão', async t => {
  const page = await openPage(t, 360, 628, '', 'no-preference')
  assert.equal(await page.locator('.cena button:enabled').count(), 0)
  const before = await page.evaluate(() => {
    const q = s => document.querySelector(s)
    return [q('.cena').offsetWidth, q('.convite').offsetHeight]
  })
  await page.locator('.encadernado').tap()
  await page.locator('.mesa[data-estado="aberto"]').waitFor()
  const after = await page.evaluate(() => {
    const q = s => document.querySelector(s)
    return [
      q('.cena').offsetWidth, q('.convite').offsetHeight,
      !!q('.volume .convite'), q('.cena').getAnimations().length
    ]
  })
  assert.deepEqual(after, [...before, true, 0])
  assert.equal(await page.locator('.cena button:enabled').count(), 10)
  await checkFit(page)
  const map = page.locator('.p-cartografia')
  const first = await map.screenshot()
  await page.locator('.p-lupa').tap()
  await page.locator('.continuar').tap()
  assert.ok(first.equals(await map.screenshot()), 'o mapa mudou ao tocar na página')
})

test('revelar os dados e reiniciar preservam o enquadramento e a interação das pistas', async t => {
  const page = await openPage(t, 320, 568, guest)
  const tap = selector => page.locator(selector).tap()
  await tap('.encadernado')
  assert.equal(await page.locator('#sigilo').isVisible(), true)
  const before = await checkFit(page)
  for (const id of ['lupa', 'relogio', 'borboleta', 'selo']) {
    await tap('.p-' + id)
    await tap('.continuar')
  }
  assert.equal(await page.locator('#detalhes').isVisible(), true)
  assert.deepEqual(await checkFit(page), before)
  await tap('.voltar-capa')
  assert.equal(await page.locator('.cena button:enabled').count(), 0)
  await tap('.encadernado')
  await tap('.p-lupa')
  await tap('#recomecar')
  await tap('.continuar')
  assert.equal(await page.locator('#detalhes').isVisible(), false)
  assert.deepEqual(await checkFit(page), before)
})

const formats = {
  'girar o celular e voltar ao retrato': [
    [390, 844, false], [667, 375, true], [568, 320, true], [320, 568, false]
  ],
  'redimensionar a janela do computador': [
    [1366, 768, true], [768, 1024, true], [412, 740, false], [360, 628, false]
  ]
}

for (const [name, sizes] of Object.entries(formats)) {
  test('modo direto cabe ao ' + name, async t => {
    const [initialWidth, initialHeight] = sizes[0]
    const page = await openPage(t, initialWidth, initialHeight, direct)
    const activate = selector => initialWidth < 700
      ? page.locator(selector).tap()
      : page.locator(selector).click()
    await activate('.encadernado')
    assert.equal(await page.locator('#detalhes').isVisible(), true)
    let previousLayout
    for (const [width, height, two] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForFunction(two => !!document.querySelector('.guarda .capa') === two, two)
      assert.equal((await checkFit(page)).leftPage, two)
      if (two !== previousLayout) {
        await activate('.p-cartografia')
        await activate('#exame[open] .fechar')
        previousLayout = two
      }
    }
  })
}
