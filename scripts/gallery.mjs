import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { preview } from 'vite'

// Run after npm run build. Playwright and Chrome are only needed for capture.
const slug = process.argv[2] ?? 'faisalabad'
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const cfg = read('cities/' + slug + '.json')
const places = [
  ...cfg.landmarks,
  ...(cfg.blocks ?? []).flatMap((k) => read('blocks/' + k + '.json').places),
]
const byId = new Map(places.map((p) => [p.model, p.name]))
const sections = Object.entries(cfg.collections ?? { Landmarks: [...byId.keys()].join(' ') }).map(
  ([title, ids]) => ({
    title,
    items: ids
      .split(' ')
      .filter(Boolean)
      .map((id) => ({ name: byId.get(id), id, url: 'place=' + id })),
  }),
)
const poses = (key, table) =>
  Object.entries(table ?? {}).map(([name, v], i) => ({
    name,
    id: key + i,
    url: 'camera=' + v.join(','),
  }))
const details = poses('detail-', cfg.details)
const streets = poses('street-', cfg.neighborhoods)
sections[0].items.splice(1, 0, ...details)
if (streets.length) sections.splice(3, 0, { title: 'Residential streets', items: streets })
for (const stops of Object.values(cfg.tours ?? {})) {
  for (const { model, id, title } of stops) {
    if (!id) continue
    const section = sections.find(({ items }) => items.some((item) => item.id === model))
    section.items.push({
      name: title,
      id: model + '-' + id,
      url: 'place=' + model + '&view=' + id,
      model,
      view: id,
    })
  }
}
const views = sections.flatMap((s) => s.items)
const out = slug === 'faisalabad' ? 'docs' : 'docs/' + slug
mkdirSync(out + '/views', { recursive: true })
async function capture() {
  const { chromium } = createRequire(import.meta.url)('playwright')
  const server = await preview({ preview: { host: '127.0.0.1', port: 4199, strictPort: true } })
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true })
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.goto('http://127.0.0.1:4199/?city=' + slug)
    await page.waitForSelector('#loader', { state: 'hidden', timeout: 20000 })
    await page.waitForTimeout(900)
    await page.screenshot({ path: out + '/' + slug + '.png' })
    await page.addStyleTag({
      content:
        'header,#tour,nav,#dock,#info,#scale,#labels{visibility:hidden!important} footer{color:#143b39;text-shadow:0 1px 2px white} footer a{color:inherit}',
    })
    for (const { name, id, url, model, view } of views) {
      if (process.argv.length > 3 && !process.argv.slice(3).includes(id)) continue
      console.log(id)
      if (view) {
        await page.locator('#places [data-place="' + model + '"]').evaluate((el) => el.click())
        await page.locator('#tour select').evaluate((el, value) => {
          el.value = value
          el.dispatchEvent(new Event('change'))
        }, view)
        assert.equal(new URL(page.url()).searchParams.get('view'), view)
      } else if (byId.has(id)) {
        await page.locator('#places [data-place="' + id + '"]').evaluate((el) => el.click())
        assert.equal(await page.locator('#places [aria-pressed=true]').getAttribute('data-place'), id)
      } else {
        await page.locator('#search').evaluate((el) => el.click())
        await page
          .getByText(name + (streets.some((s) => s.id === id) ? ' · Houses' : ''), { exact: true })
          .evaluate((el) => el.click())
        assert.equal(new URL(page.url()).searchParams.get('camera'), url.slice(7))
      }
      await page.waitForTimeout(1030)
      await page.waitForLoadState('networkidle')
      await page.evaluate(
        () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))),
      )
      assert.deepEqual(errors, [])
      assert.equal(await page.locator('#error').textContent(), '')
      await page.screenshot({ path: out + '/views/' + id + '.jpg', quality: 93 })
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
if (!process.argv.includes('--html')) await capture()

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const origin = 'http://127.0.0.1:5173/?' + (slug === 'faisalabad' ? '' : 'city=' + slug + '&')
const nav = sections.map(({ title }, i) => `<a href="#s${i}">${escape(title)}</a>`).join('')
const gallery = sections
  .map(
    ({ title, items }, i) =>
      `<section id="s${i}"><h2><small>${String(i + 1).padStart(2, '0')}</small>${escape(title)}</h2><div class="grid">${items
        .map(
          ({ id, url, name }) => `
<figure id="${id}"><a class="photo" href="views/${id}.jpg"><img src="views/${id}.jpg" alt="${escape(name)}" loading="lazy" width="1440" height="900"></a>
<figcaption>${escape(name)}<a href="${escape(origin + url)}" aria-label="Explore ${escape(name)} in 3D">Explore ↗</a></figcaption></figure>`,
        )
        .join('')}</div></section>`,
  )
  .join('')
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${cfg.name} · City Atlas</title>
<style>
*{box-sizing:border-box}
body{font:16px/1.5 system-ui,sans-serif;margin:auto;padding:3vh 4vw 6vh;max-width:1640px;background:#faf8f1;color:#193d35}
h1,h2,p,figure{margin:0}
figure{scroll-margin-top:20px}
figure:target{outline:2px solid #ae4728;outline-offset:6px;border-radius:10px}
h1{font-size:clamp(48px,6.6vw,104px);letter-spacing:-.065em;line-height:1.22;font-weight:650}
[lang=ur]{font-size:.66em;letter-spacing:normal;color:#af5138;font-weight:400;margin-inline:.23em}
header{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;border-top:1px solid #b8c6b6;padding-top:1.1em}
small{color:#ae4728;letter-spacing:.12em;text-transform:uppercase;font-weight:700;font-size:12px}
p{margin:.9em 0 1.3em;max-width:74ch;color:#466059}
nav{display:flex;flex-wrap:wrap;gap:8px 22px;border-bottom:1px solid #b8c6b6;padding:0 0 22px;font-size:14px}
h2{display:flex;align-items:baseline;gap:14px;font-size:clamp(24px,3vw,40px);letter-spacing:-.05em;font-weight:600;padding:32px 0 16px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
#s0 figure:first-child {grid-column:span 2;grid-row:span 2;display:flex;flex-direction:column}
#s0 figure:first-child .photo{flex:1}
#s0 figure:first-child img{height:100%;object-fit:cover}
img{display:block;width:100%;height:auto;border-radius:10px}
a{color:#16634f;text-underline-offset:4px;text-decoration-color:#a5bbac;font-weight:600}
a:hover{color:#ae4728;text-decoration-color:currentColor}
.photo:hover img{outline:3px solid #bc5537;outline-offset:3px}
figcaption{display:flex;gap:10px;justify-content:space-between;align-items:baseline;font-weight:650;padding-top:9px}
figcaption a{font-size:13px;white-space:nowrap}
footer{font-size:13px;margin-top:3em;border-top:1px solid #b8c6b6;padding-top:1em}
@media(max-width:950px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}#s0 figure:first-child{grid-row:auto}}
@media(max-width:620px){.grid{grid-template-columns:1fr}#s0 figure:first-child{grid-column:auto}header{gap:4px}nav{font-size:13px;gap:9px 16px}p{font-size:15px}}
</style></head>
<body id="top"><header><h1>${cfg.name} <span dir="rtl" lang="ur">${cfg.native}</span></h1><small>City Atlas · ${views.length} views</small></header>
<p>Open a picture at full size or choose Explore to visit that spot on the local 3D map. Buildings follow mapped footprints. Individual house designs, heights and street planting are estimates.</p>
<nav>${nav}${cfg.surveyRegions ? '<a href="http://127.0.0.1:5173/blocks.html?city=' + slug + '">Review city blocks ↗</a>' : ''}</nav>${gallery}
<footer><a href="#top">Back to top ↑</a><p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a> · Google Open Buildings · Microsoft · Contains modified Copernicus Sentinel data (2026)</p></footer>
</body></html>`
writeFileSync(out + '/gallery.html', html)
