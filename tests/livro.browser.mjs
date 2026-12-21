import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createParty } from './festa-ficticia.mjs'

// Testes opcionais com Playwright. O navegador lê a pasta docs sem abrir uma porta.
const { chromium, webkit } = createRequire(import.meta.url)('playwright-core')
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium
const fixture = {
  data: '2032-02-29', hora: '14:15', local: 'Salão de festas do condomínio',
  rua: 'Rua de exemplo, nº 10', bairro: 'Centro', cidade: 'Cidade de exemplo',
  uf: 'MG', cep: '00000-000', telefone: '5500000000000'
}
const presentes = { roupas: 'Tamanho P', sapatos: 'Número 20', ideias: ['Bola de praia', 'Lápis de cor', 'Livros de aventura'] }
const mapa = {
  ruas: 'M500 60 850 300', avenidas: 'M495 200 900 200', acessos: 'M760 131 790 160',
  trilhos: 'M650 0 620 330', referencias: 'M520 40 580 40 580 90Z',
  destino: 'M750 131 760 121 770 131Z', rotulos: [['Rua do Teste', 620, 80, 0, 14]]
}

async function preparePage(t, width, height, mode, motion = 'reduce') {
  const party = await createParty(t)
  const invitation = await party.seal({ ...fixture, presentes, mapa })
  const hash = mode ? invitation[mode].hash : ''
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
    if (url.pathname === '/index.html') {
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: invitation.source })
    }
    const path = fileURLToPath(new URL('../docs' + url.pathname, import.meta.url))
    return route.fulfill({ path })
  })
  return { page, url: 'http://localhost/index.html' + hash, invitation }
}

async function openPage(t, width, height, mode, motion) {
  const { page, url } = await preparePage(t, width, height, mode, motion)
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  if (mode) await page.waitForSelector(mode === 'direct' ? '#detalhes:not([hidden])' : '#sigilo:not([hidden])', { state: 'attached' })
  return page
}

async function watchAngles(page) {
  return page.locator('#horas, #minutos').evaluateAll(hands => Object.fromEntries(hands.map(hand => {
    // No WebKit, a rotação original do SVG em <defs> não aparece no estilo computado.
    if (!hand.style.transform) return [hand.id, hand.transform.baseVal.getItem(0).angle]
    const { a, b } = new DOMMatrix(getComputedStyle(hand).transform)
    const degrees = Math.atan2(b, a) * 180 / Math.PI
    return [hand.id, Math.round((degrees + 360) * 10) / 10 % 360]
  })))
}

async function checkFit(page) {
  const result = await page.evaluate(() => {
    const q = s => document.querySelector(s)
    const rect = s => q(s).getBoundingClientRect()
    const failures = []
    const sheet = rect('.convite')
    const envelope = rect('.p-envelope')
    if (Math.abs(envelope.left - sheet.left) > 1 || Math.abs(envelope.bottom - sheet.bottom) > 1)
      failures.push('carta lacrada fora do canto da folha')
    const art = rect('.cena')
    const root = document.documentElement
    const lens = q('.p-lupa')
    const perched = !lens.matches('[data-marca], [data-resolvido]')
    const visible = selector => getComputedStyle(q(selector)).visibility === 'visible'
    if (visible('.p-borboleta') === perched || visible('.asas') !== perched) failures.push('borboleta duplicada ou ausente')
    if (perched) {
      const b = rect('.asas')
      const x = b.left + b.width / 2, y = b.top + b.height / 2
      if (!lens.contains(document.elementFromPoint(x, y))) failures.push('pouso fora da lupa')
    }
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) failures.push('rolagem')
    if (sheet.left < 1 || sheet.right >= innerWidth || sheet.top < 1 || sheet.bottom >= innerHeight)
      failures.push('folha')
    const contents = 'h1, #sigilo, #recado, #data, .local, .acao'
    for (const el of document.querySelectorAll('button[data-objeto], ' + contents)) {
      const box = el.getBoundingClientRect()
      if (!box.width || (perched && el.matches('.p-borboleta'))) continue
      const id = el.id || el.className || el.tagName
      if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth)
        failures.push(id)
      if (el.matches(contents) && (box.bottom > sheet.bottom + 1 || box.top < sheet.top - 1))
        failures.push('fora do papel: ' + id)
      if (el.matches('.acao, .p-envelope') && box.height < 44) failures.push('toque: ' + id)
      const center = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      if (el.matches('button, a') && !el.contains(center)) failures.push('obstruído: ' + id)
    }
    if (!q('#detalhes').hidden) {
      const upper = rect('#whatsapp')
      const left = rect('#mapa')
      const right = rect('#dica-presente')
      if (!right.width || Math.abs(left.y - right.y) > 1 || left.right + 4 > right.left ||
          upper.bottom + 4 > left.top || Math.abs(left.left - upper.left) > 1 ||
          Math.abs(right.right - upper.right) > 1) failures.push('disposição das ações')
      const illustration = art.right <= sheet.left + 1
        ? sheet.height : parseFloat(getComputedStyle(q('.convite'), '::before').height)
      if (sheet.bottom - right.bottom < illustration * .172) failures.push('ações sobre as flores')
      if (envelope.top < left.bottom) failures.push('carta lacrada sobre as ações')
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

test('a primeira imagem é a capa, mesmo com os dados atrasados e ao recarregar a carta aberta', async t => {
  const { page, url } = await preparePage(t, 360, 628, 'direct')
  // O primeiro quadro incorreto já teria sumido se esperássemos o evento load.
  await page.addInitScript(() => {
    window.cartaAntesDaCapa = false
    const check = () => {
      const sheet = document.querySelector('.convite')
      if (sheet?.getClientRects().length && !sheet.closest('.mesa') && getComputedStyle(sheet).visibility === 'visible') {
        window.cartaAntesDaCapa = true
      }
      if (!document.querySelector('.mesa[data-estado="fechado"]')) requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  })
  for (const reload of [false, true]) {
    let release
    const pending = new Promise(resolve => { release = resolve })
    await page.route('**/dados.js', async route => {
      await pending
      await route.fallback()
    }, { times: 1 })
    const options = { waitUntil: 'commit' }
    try {
      if (reload) await page.reload(options)
      else await page.goto(url, options)
      await page.waitForFunction(() => document.readyState !== 'loading')
      assert.equal(await page.locator('.convite:not(.mesa .convite)').isVisible(), false, 'a carta apareceu antes da capa')
      await page.locator('.mesa[data-estado="fechado"] .encadernado').waitFor()
      assert.equal(await page.evaluate(() => window.cartaAntesDaCapa), false)
      assert.equal(await page.locator('#detalhes').isVisible(), false)
      assert.ok(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('.encadernado') !== null))
    } finally {
      release()
    }
    await page.locator('#detalhes:not([hidden])').waitFor({ state: 'attached' })
    assert.equal(await page.locator('.mesa').getAttribute('data-estado'), 'fechado')
    await page.locator('.encadernado').tap()
    await page.locator('.mesa[data-estado="aberto"] #detalhes').waitFor()
  }
})

test('se a animação falhar, a capa simples só revela a carta depois do toque', async t => {
  const { page, url } = await preparePage(t, 320, 568, 'direct')
  const summary = page.locator('.capa-simples summary')
  for (const resource of ['livro.js', 'livro.css']) {
    await page.goto('about:blank')
    await page.route('**/' + resource, route => route.abort(), { times: 2 })
    await page.goto(url)
    await page.locator('#detalhes:not([hidden])').waitFor({ state: 'attached' })
    assert.equal(await summary.isVisible(), true)
    assert.equal(await page.locator('.convite').isVisible(), false)
    assert.match(await summary.evaluate(el => getComputedStyle(el, '::after').backgroundImage), /capa-sofia-holmes\.jpg/)
    await summary.tap()
    assert.equal(await page.locator('#dica-presente').isVisible(), true)
    await page.reload()
    assert.equal(await summary.isVisible(), true)
    assert.equal(await page.locator('.convite').isVisible(), false)
  }
})

test('sem dados válidos as 11 peças ficam inativas, inclusive após a rotação e na capa simples', async t => {
  const { page, url } = await preparePage(t, 360, 628, '')
  const pieces = page.locator('button[data-objeto]')
  async function checkLocked() {
    assert.equal(await pieces.count(), 11)
    assert.equal(await page.locator('button[data-objeto]:enabled').count(), 0)
    await pieces.evaluateAll(objects => objects.forEach(button => button.click()))
    assert.equal(await page.locator('#exame').isVisible(), false)
    assert.equal(await page.locator('#detalhes').isVisible(), false)
    assert.equal(await page.locator('#sigilo').isVisible(), false)
    assert.equal(await page.locator('.p-lupa[data-marca], .p-lupa[data-resolvido]').count(), 0)
    assert.deepEqual(await watchAngles(page), { horas: 135, minutos: 180 })
  }
  await page.goto(url)
  await page.locator('.encadernado').tap()
  await page.locator('#recado').waitFor()
  await checkLocked()
  await page.setViewportSize({ width: 684, height: 360 })
  await page.locator('.guarda .capa').waitFor()
  await checkLocked()
  await page.evaluate(() => { location.hash = 'dados=***&mostrarDados=TRUE' })
  await page.locator('#recado').filter({ hasText: /Não foi possível/ }).waitFor()
  await checkLocked()
  await page.route('**/livro.js', route => route.abort())
  await page.goto(url + '?mostrarDados=TRUE')
  await page.locator('.capa-simples summary').click()
  await checkLocked()
})

test('a troca de link fecha as pistas e só habilita as peças do convite válido', async t => {
  const { page, url, invitation } = await preparePage(t, 390, 844, 'guest')
  const change = hash => page.evaluate(value => { location.hash = value }, hash)
  const enabled = page.locator('button[data-objeto]:enabled')
  await page.goto(url)
  await page.locator('.encadernado').tap()
  await page.locator('.p-lupa').tap()
  await page.locator('#exame[open].com-pista').waitFor()
  await change('')
  await page.locator('#recado').waitFor()
  assert.equal(await enabled.count(), 0)
  assert.equal(await page.locator('#exame').isVisible(), false)
  assert.equal(await page.locator('.p-lupa').getAttribute('data-marca'), null)
  assert.equal(await page.locator('.p-cartografia use').getAttribute('href'), '#cartografia')
  await change(invitation.direct.hash)
  await page.locator('#detalhes').waitFor()
  assert.equal(await enabled.count(), 11)
  assert.equal(await page.locator('#entrega').isVisible(), false)
  await page.locator('.p-cartografia').tap()
  await page.locator('#abrir-mapa').waitFor()
  await change('dados=***')
  await page.locator('#recado').waitFor()
  assert.equal(await enabled.count(), 0)
  assert.equal(await page.locator('#exame').isVisible(), false)
  assert.equal(await page.locator('#abrir-mapa').getAttribute('href'), null)
  assert.equal(await page.locator('#rua').textContent(), '')
  await change(invitation.guest.hash)
  await page.locator('#sigilo').waitFor()
  assert.equal(await page.locator('.p-lupa .asas').isVisible(), true)
  assert.equal(await page.locator('#marca-destino').getAttribute('display'), 'none')
})

test('retirar os dados durante o voo impede a abertura atrasada da pista', async t => {
  const page = await openPage(t, 390, 844, 'guest', 'no-preference')
  await page.locator('.encadernado').tap()
  await page.locator('.mesa[data-estado=aberto]').waitFor()
  await page.locator('.p-lupa').evaluate(lens => {
    lens.click()
    const tracks = document.querySelector('.voo').getAnimations()
    for (const track of tracks) track.pause()
    window.flightEnded = Promise.allSettled(tracks.map(track => track.finished))
    location.hash = ''
  })
  await page.locator('#recado').waitFor()
  await page.evaluate(() => window.flightEnded)
  assert.equal(await page.locator('#exame').isVisible(), false)
  assert.equal(await page.locator('.p-lupa').isDisabled(), true)
  assert.equal(await page.locator('.p-lupa').getAttribute('data-marca'), null)
})

test('a borboleta pousa na lupa, mexe as asas a cada cinco segundos e voa sem deslocar a folha', async t => {
  const page = await openPage(t, 360, 628, 'guest', 'no-preference')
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
  assert.equal(await page.locator('#dica-presente').isVisible(), false)
  await checkFit(page)
  assert.deepEqual(await watchAngles(page), { horas: 67.5, minutos: 90 })
  const map = page.locator('.p-cartografia')
  const first = await map.screenshot()
  const beats = await page.locator('.p-lupa .asa').evaluateAll(wings => wings.map(wing => {
    const [beat] = wing.getAnimations()
    beat.pause()
    const span = time => {
      beat.currentTime = time
      return Math.abs(new DOMMatrix(getComputedStyle(wing).transform).m11)
    }
    return [span(4900), span(5250), span(6000), span(10250)]
  }))
  assert.equal(beats.length, 2)
  for (const [start, firstBeat, rest, secondBeat] of beats) {
    assert.ok(start > .99 && firstBeat < .8 && rest > .99 && secondBeat < .8)
  }
  const perched = await page.locator('.asas').boundingBox()
  // Registra a decolagem no evento de toque, sem depender da velocidade do navegador.
  await page.locator('.p-lupa').evaluate(lens => {
    lens.addEventListener('click', () => {
      const drawing = document.querySelector('.voo')
      window.decolou = drawing.contains(document.querySelector('.asas')) &&
        drawing.getAnimations().length > 0 && !document.querySelector('#exame').open
    }, { once: true })
  })
  await page.touchscreen.tap(perched.x + perched.width / 2, perched.y + perched.height / 2)
  assert.equal(await page.evaluate(() => window.decolou), true)
  await page.locator('#exame[open]').waitFor()
  assert.equal(await page.locator('.asas').isVisible(), false)
  assert.equal(await page.locator('.p-borboleta').isVisible(), true)
  assert.equal(await page.locator('#pista').textContent(), 'Dou voltas sem sair do lugar.')
  await page.locator('.continuar').tap()
  await checkFit(page)
  assert.ok(first.equals(await map.screenshot()), 'o mapa mudou ao tocar na página')
})

test('a carta do rodapé amplia o envelope e o lacre sem resolver a pista do selo postal', async t => {
  const page = await openPage(t, 390, 844, 'guest')
  const envelope = page.locator('.p-envelope')
  assert.ok(await envelope.isDisabled())
  await page.locator('.encadernado').tap()
  assert.equal(await page.locator('#envelope image').count(), 2)
  await envelope.tap()
  const image = page.locator('#exame[open] .ampliacao use')
  assert.equal(await image.getAttribute('href'), '#envelope')
  assert.equal(await page.locator('#exame .ampliacao').getAttribute('viewBox'), '0 0 1000 620')
  assert.equal(await page.locator('#nome-objeto').textContent(), 'Carta lacrada')
  assert.ok(await page.locator('#pista').isHidden())
  await page.keyboard.press('Escape')
  await page.locator('.p-envelope:focus').waitFor()
  for (const id of ['lupa', 'relogio', 'borboleta']) {
    await page.locator('.p-' + id).tap()
    await page.locator('.continuar').tap()
  }
  await envelope.press('Enter')
  assert.equal(await image.getAttribute('href'), '#envelope')
  assert.match(await page.locator('#etapa').textContent(), /Pista 3 de 3/)
  assert.ok(await page.locator('#detalhes').isHidden())
  await page.locator('.continuar').tap()
  await page.locator('.p-selo').tap()
  assert.equal(await image.getAttribute('href'), '#distintivo')
})

test('só o botão de detalhes da entrega revela o endereço, a data e o destino no mapa', async t => {
  const page = await openPage(t, 320, 568, 'guest')
  const tap = selector => page.locator(selector).tap()
  const follow = page.getByRole('button', { name: 'Seguir a pista', exact: true })
  await tap('.encadernado')
  assert.equal(await page.locator('#sigilo').isVisible(), true)
  assert.equal(await page.locator('#dica-presente').isVisible(), false)
  assert.deepEqual(await watchAngles(page), { horas: 67.5, minutos: 90 })
  assert.equal(await page.locator('.asas').evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  const before = await checkFit(page)
  for (const id of ['lupa', 'relogio']) {
    await tap('.p-' + id)
    await follow.tap()
  }
  await page.reload()
  await tap('.encadernado')
  await page.locator('.p-lupa[data-marca="2"]').waitFor()
  assert.deepEqual(await checkFit(page), before)
  await tap('.p-borboleta')
  await follow.tap()
  await tap('.p-selo')
  const award = page.locator('#exame[open].resolvido')
  assert.equal(await award.locator('.ampliacao use').getAttribute('href'), '#distintivo')
  assert.equal(await award.getByRole('button').count(), 2)
  assert.equal(await page.locator('#detalhes').isHidden(), true)
  assert.equal(await page.locator('#marca-destino').getAttribute('display'), 'none')
  assert.equal(await page.locator('#rotulos-mapa text').count(), 0)
  assert.equal(await page.locator('#abrir-mapa').getAttribute('href'), null)
  await tap('#exame .fechar')
  assert.match(await page.locator('#sigilo').textContent(), /lupa/i)
  assert.equal(await page.locator('#detalhes').isHidden(), true)
  await page.reload()
  await tap('.encadernado')
  await page.locator('.p-lupa[data-resolvido]').waitFor()
  assert.equal(await page.locator('#detalhes').isHidden(), true)
  await tap('.p-lupa')
  await award.getByRole('button', { name: 'Ver os detalhes da entrega', exact: true }).tap()
  await page.locator('#detalhes:focus').waitFor()
  assert.equal(await page.locator('#detalhes').isVisible(), true)
  assert.equal(await page.locator('#entrega').isVisible(), true)
  assert.match(await page.locator('#entrega').textContent(), /Entregue o distintivo à Sofia Holmes/)
  assert.equal(await page.locator('#data').getAttribute('datetime'), fixture.data + 'T' + fixture.hora)
  assert.equal(await page.locator('#hora').textContent(), '14h15')
  assert.equal(await page.locator('#rua').textContent(), fixture.rua + ' · ' + fixture.bairro)
  assert.equal(await page.locator('#marca-destino').getAttribute('display'), 'inline')
  assert.equal(await page.locator('#rotulos-mapa text').textContent(), mapa.rotulos[0][0])
  await tap('.p-cartografia')
  assert.equal(await page.locator('#abrir-mapa').isVisible(), true)
  assert.equal(await page.locator('#abrir-mapa').getAttribute('href'), await page.locator('#mapa').getAttribute('href'))
  await tap('#exame .fechar')
  assert.deepEqual(await checkFit(page), before)
  await tap('#dica-presente')
  assert.equal(await page.locator('#presentes[open] .fechar:focus').count(), 1)
  assert.deepEqual(await page.locator('.tamanhos dd').allTextContents(), [presentes.roupas, presentes.sapatos])
  assert.deepEqual(await page.locator('#ideias li').allTextContents(), presentes.ideias)
  await tap('#presentes .fechar')
  assert.equal(await page.locator('#presentes').isVisible(), false)
  await page.locator('#dica-presente:focus').waitFor()
  assert.equal(await page.locator('.p-lupa[data-resolvido]').count(), 1)
  // Ao reabrir o livro na mesma aba, a lupa permite rever o distintivo.
  await page.reload()
  await tap('.encadernado')
  await page.locator('#detalhes').waitFor()
  assert.equal(await page.locator('#entrega').isVisible(), true)
  await tap('.p-lupa')
  assert.equal(await award.locator('#nome-objeto').textContent(), 'Mistério resolvido!')
  await tap('#exame .fechar')
  await page.locator('.p-lupa[data-resolvido]:focus').waitFor()
  assert.equal(await page.locator('#detalhes').isVisible(), true)
  assert.equal(await page.locator('#dica-presente').isVisible(), true)
  assert.deepEqual(await checkFit(page), before)
})

test('trocar de convite fecha o bilhete e preserva o endereço sem dicas', async t => {
  const page = await openPage(t, 1024, 768, 'direct')
  await page.locator('.encadernado').press('Enter')
  await page.locator('#dica-presente').press('Space')
  await page.locator('#presentes[open]').waitFor()
  const plain = Buffer.from(JSON.stringify(fixture)).toString('base64url')
  await page.evaluate(hash => { location.hash = hash }, 'dados=' + plain + '&mostrarDados=TRUE')
  await page.locator('#presentes').waitFor({ state: 'hidden' })
  await page.locator('#detalhes').waitFor()
  assert.equal(await page.locator('#dica-presente').isVisible(), false)
  assert.equal(await page.locator('#ideias li').count(), 0)
  const map = await page.locator('#mapa').boundingBox()
  const primary = await page.locator('#whatsapp').boundingBox()
  assert.ok(Math.abs(map.width - primary.width) < 1 && map.y >= primary.y + primary.height + 4)
})

const formats = {
  'girar o celular e voltar ao retrato': [
    [390, 844, false], [667, 375, true], [568, 320, true], [568, 266, true],
    [480, 320, true], [320, 480, false], [320, 568, false]
  ],
  'redimensionar a janela do computador': [
    [1366, 768, true], [768, 1024, true], [412, 740, false], [360, 628, false]
  ]
}

for (const [name, sizes] of Object.entries(formats)) {
  test('modo direto cabe ao ' + name, async t => {
    const [initialWidth, initialHeight] = sizes[0]
    const page = await openPage(t, initialWidth, initialHeight, 'direct')
    const activate = selector => initialWidth < 700
      ? page.locator(selector).tap()
      : page.locator(selector).click()
    await activate('.encadernado')
    assert.equal(await page.locator('#detalhes').isVisible(), true)
    assert.equal(await page.locator('#entrega').isVisible(), false)
    assert.equal(await page.locator('#marca-destino').getAttribute('display'), 'inline')
    let previousLayout
    for (const [width, height, two] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForFunction(two => !!document.querySelector('.guarda .capa') === two, two)
      assert.equal((await checkFit(page)).leftPage, two)
      if (two !== previousLayout) {
        await activate('.p-cartografia')
        await activate('#exame[open] .fechar')
        await activate('#dica-presente')
        assert.ok(await page.locator('#presentes[open]').evaluate(d =>
          d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1))
        await page.keyboard.press('Escape')
        await page.locator('#presentes').waitFor({ state: 'hidden' })
        previousLayout = two
      }
    }
  })
}
