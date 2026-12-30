// Requires a local production build, Playwright and Chrome, like gallery.mjs.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 4199, strictPort: true } })
try {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      hasTouch: true,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (v) => (window.link = v) },
      })
    })
    const wait = (ms) => page.waitForTimeout(ms)
    const url = 'http://127.0.0.1:4199/'
    const pose = async () => {
      await wait(260)
      await page.click('#layers')
      await page.click('#copy-view')
      const c = await page.evaluate(() =>
        new URL(window.link).searchParams.get('camera').split(',').map(Number),
      )
      await page.click('#layers')
      console.log(c.map((a) => a.toFixed(3)).join())
      return c
    }
    await page.goto(url + '?camera=3890,155,0,1.570786,225,0')
    await page.waitForSelector('#loader', { state: 'hidden' })
    async function checkCanvas() {
      const measurements = await page.locator('canvas#map').evaluate((c) => {
        const r = c.getBoundingClientRect()
        return {
          display: [r.x, r.y, r.width, r.height],
          visible: [0, 0, innerWidth, innerHeight],
          buffer: [c.width, c.height],
          ratio: Math.min(2, devicePixelRatio),
        }
      })
      // Looking only at the saved pose would miss a Retina canvas extending
      // beyond the screen with its visual centre in the bottom-right corner.
      assert.deepEqual(measurements.display, measurements.visible)
      assert.deepEqual(
        measurements.buffer,
        measurements.visible.slice(2).map((v) => Math.floor(v * measurements.ratio)),
      )
    }
    await checkCanvas()
    const p = await pose()
    await page.mouse.move(705, 407)
    await page.mouse.down()
    await page.mouse.move(795, 476, { steps: 5 })
    await page.mouse.up()
    const q = await pose()
    assert(Math.abs(q[0] - p[0] + (90 * 225 * 0.66919) / 800) < 0.02)
    await page.mouse.move(820, 510)
    await page.mouse.wheel(0, -150)
    const r = await pose()
    assert(Math.abs(r[0] - q[0] - ((225 - r[4]) * 180 * 0.66919) / 800) < 0.03)
    await page.mouse.dblclick(877, 370)
    const d = await pose()
    assert(Math.abs(d[4] / r[4] - 0.5) < 0.005)
    await page.mouse.move(600, 450)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(735, 360, { steps: 5 })
    await page.mouse.up({ button: 'right' })
    const sh = await pose()
    assert(sh[3] < 1.4 && Math.abs(sh[2]) > 0.3)
    const client = await page.context().newCDPSession(page)
    async function touch(type, positions) {
      await client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: positions.map(([x, y], i) => ({ x, y, id: i + 1 })),
      })
      await wait(50)
    }
    await touch('touchStart', [
      [520, 370],
      [740, 370],
    ])
    await touch('touchMove', [
      [445, 370],
      [815, 370],
    ])
    await touch('touchEnd', [])
    const z = await pose()
    assert(Math.abs(sh[3] - z[3]) < 0.001 && z[4] < 0.7 * sh[4])
    await touch('touchStart', [
      [500, 370],
      [730, 370],
    ])
    await touch('touchMove', [
      [500, 395],
      [730, 395],
    ])
    await touch('touchMove', [
      [500, 470],
      [730, 470],
    ])
    await touch('touchEnd', [])
    const w = await pose()
    assert(w[3] < z[3] - 0.2)
    await touch('touchStart', [
      [500, 370],
      [730, 370],
    ])
    await touch('touchMove', [
      [520, 310],
      [710, 430],
    ])
    await touch('touchEnd', [])
    const v = await pose()
    assert(Math.abs(v[2] - w[2]) > 0.25)
    await page.touchscreen.tap(680, 350)
    await page.touchscreen.tap(680, 350)
    const tap = await pose()
    assert(Math.abs(tap[4] / v[4] - 0.5) < 0.005, 'single double-tap zoom')
    await page.goto(url + '?camera=0,0,0,1.570786,35200,0')
    await wait(2600)

    await page.mouse.move(704, 423)
    await page.mouse.wheel(0, -235)
    const a = await pose()
    assert(a[4] > 15000 && a[4] < 30000)
    // Verify both axes in all quadrants at a fractional scale with a
    // non-default viewport, then zoom back out at the centre with the buttons.
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1000,
      height: 700,
      deviceScaleFactor: 1.25,
      mobile: false,
    })
    await page.goto(url + '?camera=0,0,0,1.570786,6800,0')
    await page.waitForSelector('#loader', { state: 'hidden' })
    await checkCanvas()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    let start = await pose()
    const metersPerPixel = (2 * Math.tan((37 * Math.PI) / 360)) / 700
    for (const [dx, dy, delta] of [
      [-247, -135, 110],
      [225, -158, -110],
      [238, 125, 90],
      [-222, 142, -90],
      [0, 0, -85],
    ]) {
      await page.mouse.move(500 + dx, 350 + dy)
      await page.mouse.wheel(0, delta)
      await wait(530)
      const end = await pose()
      assert(Math.sign(end[4] - start[4]) === Math.sign(delta))
      const scale = (start[4] - end[4]) * metersPerPixel
      assert(
        Math.hypot(start[0] + dx * scale - end[0], start[1] + dy * scale - end[1]) < 0.03,
        'off-centre zoom moved the map point',
      )
      start = end
    }
    await page.click('#minus')
    await wait(640)
    const button = await pose()
    assert(button[4] > start[4] && Math.hypot(start[0] - button[0], start[1] - button[1]) < 0.03)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await client.send('Emulation.clearDeviceMetricsOverride')
    const panelColor = () => page.locator('#city').evaluate((el) => getComputedStyle(el).backgroundColor)
    await page.emulateMedia({ colorScheme: 'light' })
    const light = await panelColor()
    await page.emulateMedia({ colorScheme: 'dark' })
    const dark = await panelColor()
    assert.notEqual(light, dark)
    await page.click('#light')
    await page.click('[data-appearance=light]')
    assert.equal(await panelColor(), light)
    await page.click('#moods button:has-text("Sunset")')
    assert.equal(await page.innerText('#moods [aria-pressed=true]'), 'Sunset')
    assert.equal(await panelColor(), light)
    await page.goto(url + 'blocks.html#4_0/3')
    await page.waitForSelector('#links a')
    assert.equal(
      await page.locator('aside').evaluate((el) => getComputedStyle(el).backgroundColor),
      light,
    )
    assert.equal(await page.locator('#map button').count(), 248)
    assert((await page.locator('#scene').getAttribute('href')).includes('camera=4200,-400,'))
    await page.click('#inspect')
    await page.waitForSelector('#traces polygon[stroke="#bc4812"]')
    assert(await page.locator('#map').isHidden())
    assert(
      (await page.locator('#source').getAttribute('href')).startsWith(
        'https://server.arcgisonline.com/',
      ),
    )
    await page.locator('#traces').click({ position: { x: 10, y: 10 } })
    assert((await page.locator('#scene').getAttribute('href')).includes('camera=3600,-400,'))
    await page.goto(url + 'blocks.html#5_1')
    await page.waitForFunction(() => document.querySelector('#matches').value === '5_1')
    await page.waitForSelector('#traces g')
    await page.waitForSelector('#traces polygon[stroke="#bc4812"]', { state: 'attached' })
    assert((await page.locator('#traces polygon[stroke="#bc4812"]').count()) > 500)
    await page.click('#houseMix')
    const roofs = page.locator('#traces polygon[data-design]')
    await roofs.first().waitFor({ state: 'attached' })
    const sheet = JSON.parse(readFileSync('public/cities/faisalabad/5_1.json', 'utf8'))
    assert.equal(await roofs.count(), sheet.h.length)
    assert.equal(await roofs.first().getAttribute('data-design'), sheet.designs[sheet.h[0][0]])
    const chosen = page.locator('#traces polygon[data-individual]')
    assert.equal(await chosen.count(), sheet.doors.length)
    for (const [btn, pos] of [
      ['nextHouse', 0],
      ['nextHouse', 1],
      ['previousHouse', 0],
      ['previousHouse', sheet.doors.length - 1],
    ]) {
      await page.click('#' + btn)
      const i = sheet.doors[pos]
      const roof = page.locator('#traces polygon[data-index="' + i + '"]')
      assert.equal(await roof.getAttribute('data-individual'), sheet.plans[i].slice(0, 5))
      assert.equal(
        await page.getAttribute('#visitHouse', 'href'),
        await roof.locator('..').getAttribute('href'),
      )
      assert((await page.textContent('#houseTitle')).startsWith(pos + 1 + ' / '))
      assert.equal(await page.locator('#traces circle').count(), 2)
    }
    const lastHouse = await page.getAttribute('#visitHouse', 'href')
    await page.reload()
    await page.waitForSelector('#visitHouse')
    assert.equal(await page.getAttribute('#visitHouse', 'href'), lastHouse)
    await page.setViewportSize({ width: 390, height: 844 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.click('#fullSheet')
    assert(await page.isHidden('#visitHouse'))
    const survey = JSON.parse(readFileSync('public/cities/faisalabad/sheets.json', 'utf8'))
    const added = sheet.doors.slice(survey.sheets['5_1'].earlier)
    assert(added.length && added.length < sheet.doors.length)
    await page.click('#latest')
    assert.equal(await roofs.count(), added.length)
    assert.equal(await chosen.count(), added.length)
    assert.equal(await page.locator('#traces polygon[data-index="' + sheet.doors[0] + '"]').count(), 0)
    await page.click('#nextHouse')
    const firstNew = page.locator('#traces polygon[data-index="' + added[0] + '"]')
    assert.equal(await firstNew.getAttribute('data-design'), sheet.plans[added[0]][0])
    const newLink = await firstNew.locator('..').getAttribute('href')
    assert.equal(await page.getAttribute('#visitHouse', 'href'), newLink)
    assert.equal(new URL(page.url()).searchParams.get('inspect'), 'latest')
    await page.reload()
    await page.waitForSelector('#visitHouse')
    assert.equal(await page.getAttribute('#visitHouse', 'href'), newLink)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.click('#houseMix')
    assert.equal(await roofs.count(), sheet.h.length)
    await page.click('#fullSheet')
    await page.click('#aerialLayer')
    await page.click('#inspect')
    assert(await page.locator('#map').isVisible())
    await page.fill('#search', 'Samanabad Sports Complex')
    await page.waitForSelector('#links a[href*=samanabad]')
    await page.setViewportSize({ width: 390, height: 844 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.goto(url + 'blocks.html?inspect#5_-4')
    await page.waitForSelector('#traces g')
    await page.waitForSelector('#traces polygon[stroke="#992b83"]', { state: 'attached' })
    const flagged = page.locator('#traces polygon[stroke="#992b83"]')
    await flagged.first().waitFor()
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await flagged.first().evaluate((el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    await page.waitForURL(/camera=/)
    const view = new URL(page.url()).searchParams.get('camera').split(',').map(Number)
    assert(Math.round(view[0] / 1000) === 5 && Math.round(view[1] / 1000) === -4 && view[4] === 43)
    await page.goto(url + 'blocks.html?inspect=houses#2_-12/0')
    await roofs.first().waitFor({ state: 'attached' })
    const edge = await page.getAttribute('#scene', 'href')
    assert(edge.includes('camera=1600,-12400,'))
    await page.goto(new URL(edge, url).href)
    await page.waitForSelector('#layers')
    assert.equal((await pose())[1], -12400)
    await page.goto(url + '?place=madinay&view=west-homes')
    await page.waitForSelector('#tour')
    assert.equal(await page.inputValue('#tour select'), 'west-homes')
    await page.click('#tour [data-next]')
    assert.equal(await page.inputValue('#tour select'), 'east-homes')
    console.log('Touch, pointer, overview, block links and Madina tour passed')
    assert(!errors.length)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
