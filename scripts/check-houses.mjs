import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

// Load the same code as the viewer without creating a browser or a WebGL context.
const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
})
globalThis.location = new URL('http://localhost/')
try {
  const { rowHouse } = await vite.ssrLoadModule('/src/housing/row.ts')
  const { design, frame, mumty, roofYard } = await vite.ssrLoadModule('/src/housing/craft.ts')
  const { Batch } = await vite.ssrLoadModule('/src/geometry.ts')
  const { buildHouse } = await vite.ssrLoadModule('/src/housing/streets.ts')
  const { streetEdge, domesticWall, homeHeight } = await vite.ssrLoadModule('/src/housing/fringe.ts')
  let halfWidth,
    halfDepth,
    count = 0,
    parts = 0,
    approaches = 0
  let individual = 0
  const families = new Set()
  const batch = {
    add(kind, color, x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0) {
      assert(kind && color && Number.isFinite(x + y + z + w + h + d + yaw + pitch + roll))
      assert(w > 0 && h > 0 && d > 0 && y >= 0, [w, h, d, y].join())
      // All these examples are axis-aligned, except sun panels and rotated trim.
      const dx = w * Math.abs(Math.cos(roll)) + h * Math.abs(Math.sin(roll))
      const dz = d * Math.abs(Math.cos(pitch)) + h * Math.abs(Math.sin(pitch))
      assert(
        Math.abs(x) + dx / 2 <= halfWidth && Math.abs(z) + dz / 2 <= halfDepth,
        [kind, x, z, dx, dz, halfWidth, halfDepth].join(),
      )
      parts++
    },
  }
  for (const code of 'obvtcpy')
    for (let i = 0; i < 72; i++) {
      const seed = (Math.imul(i + 1, 2654435761) ^ code.charCodeAt(0)) >>> 0
      const look = design(code, seed)
      families.add(look.style + look.variant)
      assert.deepEqual(look, design(code, seed))
      for (const w of [4.3, 5.77, 9.26, 11.99, 18, 27])
        for (const d of [6, 7.3, 12, 27, 40])
          for (const floors of [1, 2]) {
            halfWidth = w / 2 + 0.16
            halfDepth = d / 2 + 0.38
            const entry = rowHouse(
              batch,
              { w, d, seed, x: 0, z: 0, yaw: 0, floors, variant: i % 3 },
              look,
              true,
            )
            assert(Math.abs(entry.centres[0]) + entry.width / 2 < w / 2)
            count++
          }
      for (const k of [0.82, 1]) {
        halfWidth = 1.69 * k
        halfDepth = 1.89 * k
        mumty(frame(batch, 0, 0, 0), look, 0, 4, 0, k, true, true)
      }
      halfWidth = 1.54
      halfDepth = 1.46
      roofYard(frame(batch, 0, 0, 0), look, 4, true)
    }
  assert.equal(families.size, 28)
  const read = (name) => JSON.parse(readFileSync('public/cities/faisalabad/' + name + '.json', 'utf8'))
  for (const id of read('index').tiles) {
    const { b, h = [], aprons = [], doors = [], plans, designs, profile } = read(id)
    if (doors.length) {
      const fits = new Map(h.map((f) => [f[0], f]))
      const gaps = new Map(aprons.map(([i, , d]) => [i, d]))
      for (const i of doors) {
        const [height, p, , source] = b[i]
        const seed = Math.round(p[0] * 19337 + p[1] * 3779) >>> 0
        const fit = fits.get(i)
        const model = new Batch()
        const look = design(designs[i], seed, plans[i])
        const rise = homeHeight(height, source)
        const label = id + ' house ' + i
        assert.equal(look.walls, plans[i].slice(6))
        assert.equal(look.mirror, plans[i][4] === 'L' ? 1 : -1)
        if (fit.length === 8) {
          const [, , x, z, w, d, yaw, clearance] = fit
          const drive = buildHouse(
            model,
            {
              x,
              z,
              w,
              d,
              yaw,
              clearance,
              seed,
              look,
              mirror: look.mirror,
              floors: rise < 5.25 ? 1 : 2,
              variant: look.variant % 3,
            },
            2,
            profile,
          )
          assert(Math.sign(drive.centres[0]) === -look.mirror, label)
        } else {
          const front = streetEdge(p, fit[1])
          assert(front, label)
          domesticWall(model, front, front, rise, look.trim, () => 0.5, look, gaps.get(i) ?? 0, seed)
        }
        assert(model.instances.get('box')?.length >= 19 * 10, label)
        for (const values of model.instances.values()) assert(values.every(Number.isFinite), label)
        assert(model.vertices.every(Number.isFinite), label)
        individual++
      }
    }
    const bearings = new Map(h)
    for (const [i, edge] of aprons) {
      assert.equal(streetEdge(b[i][1], bearings.get(i))?.i, edge, id + ' frontage ' + i)
      approaches++
    }
  }
  console.log('House geometry checks', { count, parts, approaches, individual })
} finally {
  await vite.close()
}
