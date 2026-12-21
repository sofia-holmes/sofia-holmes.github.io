const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { strict: assert } = require('node:assert')
const { chromium, webkit } = require('playwright-core')
const safari = process.argv.includes('--webkit')
const arquivo = process.env.SOFIA_SAIDA || path.join(__dirname, 'aberturas-sofia.html')
async function main() {
  const browser = await (safari ? webkit : chromium).launch({
    headless: true,
    executablePath: safari ? undefined : process.env.CHROMIUM_PATH || undefined,
  })
  const errors = [],
    requests = []
  try {
    for (const mobile of [true, false]) {
      const page = await browser.newPage({
        viewport: { width: mobile ? 360 : 1366, height: 780 },
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: mobile ? 'no-preference' : 'reduce',
      })
      page.on('pageerror', (err) => errors.push(err.message))
      page.on('request', (req) => {
        if (/^https?:/.test(req.url())) requests.push(req.url())
      })
      await page.route(/^https?:/, (route) => route.abort())
      // O teste controla o instante de cada toque. Isso evita que renderização lenta
      // transforme uma tentativa de pausar em uma repetição depois do fim.
      const initial = new Date('2026-01-01T12:00:00Z')
      await page.clock.install({ time: initial })
      await page.clock.pauseAt(new Date(+initial + 5000))
      await page.goto(pathToFileURL(arquivo).href)
      await page.waitForSelector('#carrega[hidden]', { state: 'attached', timeout: 15000 })
      const input = page.locator('#tempo')
      const action = async (selector) => {
        const bounds = await page.locator(selector).boundingBox()
        assert.ok(bounds, selector)
        const x = bounds.x + bounds.width / 2,
          y = bounds.y + bounds.height / 2
        if (mobile) await page.touchscreen.tap(x, y)
        else await page.mouse.click(x, y)
        await page.clock.runFor(48)
      }
      if (mobile) {
        await page.clock.runFor(64)
        assert.ok(Number(await input.inputValue()) > 0 && Number(await input.inputValue()) < 500)
        await action('#acao')
        assert.equal(await page.locator('#acao').getAttribute('aria-label'), 'Reproduzir')
      } else {
        assert.equal(await input.inputValue(), '5800')
        assert.equal(await page.locator('#acao').getAttribute('aria-label'), 'Rever abertura')
      }
      for (const width of mobile ? [320, 360, 390, 412] : [728, 1366]) {
        await page.setViewportSize({ width, height: 780 })
        await page.clock.runFor(48)
        const state = await page.evaluate(() => {
          const box = document.querySelector('canvas').getBoundingClientRect()
          return [
            document.documentElement.scrollWidth <= innerWidth,
            box.width > 288,
            box.height > 310,
            [...document.querySelectorAll('button:not([hidden])')].every((el) => {
              const rect = el.getBoundingClientRect()
              return (
                rect.width >= 44 &&
                rect.height >= 44 &&
                rect.left >= 0 &&
                rect.right <= innerWidth + 0.1 &&
                el.scrollWidth <= el.clientWidth + 1
              )
            }),
          ]
        })
        assert.ok(state.every(Boolean), 'Layout com largura ' + width + ': ' + JSON.stringify(state))
      }
      const lengths = [5800, 4800, 5200]
      for (const [i, duration] of lengths.entries()) {
        await action('[data-filme="' + i + '"]')
        assert.equal(await input.getAttribute('max'), String(duration))
        if (!mobile) {
          assert.equal(await input.inputValue(), '0')
          await input.press('ArrowRight')
          assert.equal(await input.inputValue(), '100')
        }
        const signatures = await page.evaluate((ms) => {
          const input = document.querySelector('input'),
            c = document.querySelector('canvas')
          const small = document.createElement('canvas')
          small.width = 48
          small.height = 48
          const ctx = small.getContext('2d', { willReadFrequently: true })
          return [0.05, 0.35, 0.55, 0.75, 1].map((t) => {
            input.value = ms * t
            input.dispatchEvent(new Event('input'))
            ctx.drawImage(c, 0, 0, 48, 48)
            const pixels = ctx.getImageData(0, 0, 48, 48).data
            let total = 0,
              hi = 0,
              lo = 255
            for (let j = 0; j < pixels.length; j += 4) {
              const r = pixels[j]
              total += r
              hi = Math.max(hi, r)
              lo = Math.min(lo, r)
            }
            if (hi - lo < 32) throw Error('Quadro sem desenho em ' + ms * t + ' ms')
            return total
          })
        }, duration)
        assert.equal(new Set(signatures).size, 5)
        await action('#repetir')
        await page.clock.runFor(64)
        assert.ok(Number(await input.inputValue()) > 0 && Number(await input.inputValue()) < 500)
        await action('#pular')
        assert.equal(await input.inputValue(), String(duration))
        assert.ok(await page.locator('#pular').isHidden())
      }
      await page.close()
    }
    assert.deepEqual(requests, [])
    assert.deepEqual(errors, [])
    console.log(
      (safari ? 'WebKit' : 'Chromium') +
        ' OK · 3 aberturas, 6 larguras, toque, teclado, movimento reduzido e uso offline.'
    )
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
