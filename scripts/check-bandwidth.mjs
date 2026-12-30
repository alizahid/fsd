// Measure actual browser response body bytes from a local Vite production preview.
import { createRequire } from 'node:module'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({
  preview: { host: '127.0.0.1', port: 4203, strictPort: true },
})
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const url = 'http://127.0.0.1:4203/'
  for (const [label, path] of [
    ['Home', ''],
    ['Street', '?camera=2794,3793,-1.18,0.161,16,2.96'],
    ['District', '?camera=3700,-2000,-0.32,0.76,1150,0'],
    ['Whole city', '?camera=0,0,0,1.570786,29000,0'],
    ['Block review', 'blocks.html?inspect=latest#4_-2/11/3523'],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(url + path)
    if (path.startsWith('blocks')) await page.waitForSelector('#visitHouse')
    else {
      await page.waitForSelector('#loader', { state: 'hidden' })
      await page.waitForSelector('canvas#map')
    }
    await page.waitForLoadState('networkidle')
    const resources = await page.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map(
        (r) => [new URL(r.name).pathname, r.encodedBodySize],
      ),
    )
    const bytes = resources.reduce((a, [, b]) => a + b, 0)
    const tiles = resources.filter(([name]) => /\/-?\d+_-?\d+[.-]/.test(name))
    console.log(label, bytes, 'bytes,', tiles.length, 'tiles')
    assert.deepEqual(errors, [])
    if (label === 'Home' || label === 'Street') {
      assert(tiles.length > 0 && bytes < 1000000)
      assert(!resources.some(([k]) => /\/(overview|atlas|plots|sheets)[.-]/.test(k)))
    }
    if (label === 'Whole city') assert.equal(tiles.length, 0)
    if (label === 'Block review') assert(!resources.some(([k]) => k.includes('/plots-')))
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
