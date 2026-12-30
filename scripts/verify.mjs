import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const finite = (p) => p.every(Number.isFinite)
const pairList = (pts, min = 6) => pts.length >= min && pts.length % 2 === 0 && finite(pts)
for (const file of readdirSync('cities').filter((f) => f.endsWith('.json'))) {
  const slug = file.slice(0, -5),
    config = read('cities/' + file),
    path = 'public/cities/' + slug + '/'
  const radius = config.radiusKm
  assert(radius > 0 && config.origin.length === 2 && finite(config.origin))
  const { tiles, counts, heights, roads, places, boundary, cuts, housing } = read(path + 'index.json')
  assert(existsSync(path + 'overview.png'))
  if (config.sentinel) assert(existsSync(path + 'land.webp'))
  if (config.boundaryWay)
    assert(
      pairList(boundary) && boundary.every((k) => Math.abs(k) <= radius * 1000),
      'city outline exceeds camera bounds',
    )
  const allIds = new Set(tiles)
  assert.equal(allIds.size, tiles.length)
  for (let x = -radius; x <= radius; x++)
    for (let z = -radius; z <= radius; z++)
      assert(allIds.has(x + '_' + z), 'missing tile ' + x + '_' + z)
  const blocks = (config.blocks ?? []).map((name) => read('blocks/' + name + '.json'))
  assert(existsSync(path + 'atlas.webp'))
  const { survey = {}, districts = {} } = read(path + 'index.json')
  const compiled = config.surveyRegions ? read(path + 'sheets.json').sheets : {}
  const reviewed = new Map()
  const directions = new Map()
  const lots = config.surveyRegions ? read(path + 'plots.json') : {}
  for (const [a, b] of config.ambiguousPlacePins ?? [])
    assert(!places.some(([, x, z]) => a === x && b === z))
  for (const zone of config.aerialRegions ?? []) {
    const aerial = read('surveys/' + slug + '/' + zone + '-aerial.json')
    const keys = Object.keys(compiled).filter((k) => compiled[k].region === zone)
    assert.deepEqual(Object.keys(aerial).sort(), keys.sort())
    for (const [key, [observation, ...marks]] of Object.entries(aerial)) {
      const s = compiled[key]
      assert(s.reference?.startsWith('https://server.arcgisonline.com/') && observation.length > 15, key)
      assert.equal(s.aerial, observation)
      assert.deepEqual(s.marks, marks)
      assert.equal(s.annotations, marks.length)
      assert.equal((lots[key] ?? []).length, s.plots, key)
      const plotted = lots[key] ?? []
      assert.equal(plotted.filter(([flag]) => flag).length, s.unconfirmed ?? 0, key)
      for (const [flag, yaw, ...polygon] of plotted) {
        assert([0, 1].includes(flag) && Number.isFinite(yaw) && pairList(polygon), key)
      }
      for (const [kind, ...p] of marks) {
        assert(['rows', 'works', 'trees', 'grove', 'court', 'green', 'earth', 'path'].includes(kind))
        assert(
          pairList(p, ['trees', 'path'].includes(kind) ? 4 : 6) && p.every((v) => v >= 0 && v <= 1000),
          key,
        )
      }
    }
  }
  for (const zone of config.surveyRegions ?? []) {
    for (const [key, [style, note]] of Object.entries(read('surveys/' + slug + '/' + zone + '.json'))) {
      assert(allIds.has(key) && !reviewed.has(key), key)
      assert(
        ['lanes', 'garden', 'works', 'campus', 'fields', 'village', 'mixed'].includes(style) &&
          note.trim().length > 20,
        key,
      )
      assert.equal(compiled[key]?.note, note, 'Refresh the review sheets')
      assert.equal(compiled[key]?.style, style)
      reviewed.set(key, style)
    }
  }
  const baseline = config.doorBaseline ? read('surveys/' + slug + '/' + config.doorBaseline) : null
  const studies = new Map()
  let individual = 0
  for (const region of config.doorRegions ?? []) {
    const records = read('surveys/' + slug + '/' + region + '-doors.json')
    for (const [key, [note, ...plans]] of Object.entries(records)) {
      assert(!studies.has(key) && reviewed.has(key) && note.trim(), key)
      assert.equal(compiled[key].doorNote, note, key)
      assert.equal(compiled[key].doorCount ?? 0, plans.length, key)
      assert.equal(new Set(plans.map((v) => v[0])).size, plans.length)
      if (baseline) {
        assert.equal(compiled[key].earlier, baseline[key].length, key)
        assert.deepEqual(
          plans.slice(0, compiled[key].earlier).map((v) => v[0]),
          baseline[key],
          key,
        )
      }
      studies.set(key, plans)
      individual += plans.length
    }
  }
  if (config.doorRegions) assert.deepEqual(new Set(studies.keys()), new Set(reviewed.keys()))
  const houseSheets = new Set()
  let zones = 0,
    residences = 0,
    irregularRooms = 0,
    onSheets = 0
  for (const region of config.houseRegions ?? []) {
    const records = read('surveys/' + slug + '/' + region + '-houses.json')
    for (const [key, study] of Object.entries(records)) {
      assert(!houseSheets.has(key) && reviewed.has(key), key)
      assert.deepEqual(compiled[key].houses, study, 'Refresh house layer for ' + key)
      houseSheets.add(key)
      zones += study.length - 2
    }
  }
  if (config.houseRegions) assert.deepEqual(houseSheets, new Set(reviewed.keys()))
  const districtCounts = {}
  function count(name, num = 1) {
    districtCounts[name] = (districtCounts[name] ?? 0) + num
  }
  assert.deepEqual([...reviewed.keys()].sort(), Object.keys(survey).sort())
  if (reviewed.size) {
    const totals = (field) => Object.values(survey).reduce((sum, r) => sum + r[field], 0)
    const plots = blocks.flatMap((b) => b.homes ?? [])
    for (const [height, outline, yaw] of plots) {
      assert(height > 0 && height < 9 && pairList(outline) && Number.isFinite(yaw))
      directions.set(outline.join(','), yaw)
    }
    assert.equal(directions.size, plots.length)
    assert.equal(totals('plots'), plots.length)
    assert.equal(totals('rows'), districts.rows)
    assert.equal(totals('rowHomes') + totals('rowShops'), districts.rowParts)
    assert.equal(totals('rowHomes') + plots.length, housing.explicitDirection)
    console.log(
      'City sheets',
      reviewed.size,
      'plotted homes',
      plots.length,
      'inferred homes',
      totals('rowHomes'),
    )
  }
  const landmarks = [...config.landmarks, ...blocks.flatMap((b) => b.places)]
  for (const tour of Object.values(config.tours ?? {})) {
    const ids = new Set()
    for (const stop of tour) {
      assert(landmarks.some((l) => l.model === stop.model))
      const id = stop.id ?? stop.model
      assert(!ids.has(id))
      ids.add(id)
      if (stop.id) assert(finite([stop.x, stop.z, stop.yaw, stop.tilt, stop.distance, stop.focusY]))
    }
  }

  assert.equal(new Set(landmarks.map((l) => l.model)).size, landmarks.length)
  if (config.placeOrder) {
    assert.deepEqual(
      [...config.placeOrder].sort(),
      landmarks.map((p) => p.model).sort(),
      'landmark shortcut order',
    )
  }
  if (config.collections) {
    const names = Object.values(config.collections).flatMap((ids) => ids.split(' '))
    assert.deepEqual(
      names.sort(),
      landmarks.map((p) => p.model).sort(),
      'each landmark belongs to one collection',
    )
  }
  for (const pose of Object.values({ ...config.neighborhoods, ...config.details })) {
    assert(pose.length === 6 && finite(pose) && pose[3] > 0 && pose[3] < Math.PI / 2 && pose[4] >= 14)
    assert(allIds.has(Math.round(pose[0] / 1000) + '_' + Math.round(pose[1] / 1000)))
  }
  const fitted = { outline: 0, compact: 0, villa: 0, entrances: 0 }
  for (const block of blocks)
    for (const p of [...block.masks, ...(block.treeMasks ?? [])]) assert(pairList(p))
  const crossings = blocks
    .flatMap((b) => b.crossings ?? [])
    .map((c) => ({ ...c, sides: new Set(), ramps: 0 }))
  for (const cut of cuts) assert(pairList(cut))
  let meshes = 0,
    segments = 0,
    trees = 0,
    signs = 0
  const provenance = [0, 0, 0]
  for (const id of tiles) {
    const {
      b,
      r,
      g,
      t,
      h: fronts = [],
      designs = '',
      plans = [],
      doors = [],
      rooms = [],
      aprons = [],
      profile,
      sites = [],
      solar = [],
      beds = [],
      surfaces = [],
    } = read(path + id + '.json')
    assert.equal(profile, reviewed.get(id), id)
    if (profile) assert.equal(compiled[id].parts, b.length)
    if (profile) assert.equal(surfaces.length, compiled[id].patches ?? 0, id)
    for (const [kind, outline] of surfaces)
      assert(['green', 'earth', 'court', 'path', 'grove'].includes(kind) && pairList(outline), id)
    for (const bed of beds) {
      const [x, z, yaw, vi] = bed
      assert(
        finite(bed) &&
          ['fields', 'village'].includes(profile) &&
          vi >= 0.3 &&
          vi <= 1 &&
          Math.abs(yaw) < 0.79,
      )
      assert.equal(Math.round(x / 1000) + '_' + Math.round(z / 1000), id)
    }
    for (const [kind, p, track] of sites) {
      assert(['park', 'cricket', 'soccer', 'basketball', 'burial'].includes(kind) && pairList(p))
      if (kind === 'park') assert(pairList(track))
      count(kind)
    }
    for (const [i, p] of solar) {
      assert(pairList(p) && b[i] && [2, 3, 4].includes(b[i][2]))
      count('roofArrays')
    }
    if (config.lowRiseHomes) {
      const expected = b.flatMap(([height, , kind, src], i) =>
        kind === 1 && !(src === 1 && height >= 9) ? [i] : [],
      )
      assert.deepEqual(
        fronts.map((f) => f[0]),
        expected,
        id + ' street assignments',
      )
      if (config.houseRegions) {
        const byIndex = new Map(fronts.map((f) => [f[0], f]))
        if (fronts.length) assert.equal(designs.length, b.length, id)
        for (let i = 0; i < designs.length; i++)
          assert(
            byIndex.has(i) ? /^[obvctyp]$/.test(designs[i]) : designs[i] === '-',
            id + ' design ' + i,
          )
        if (config.doorRegions) {
          const selected = studies.get(id) ?? []
          assert.deepEqual(
            doors,
            selected.map((v) => v[0]),
            id,
          )
          if (compiled[id])
            assert.equal(
              compiled[id].plottedDesigns ?? 0,
              doors.filter((i) => directions.has(b[i][1].join(','))).length,
              id + ' plotted home designs',
            )
          if (fronts.length) assert.equal(plans.length, b.length, id)
          for (const [i, plan] of plans.entries()) {
            const fit = byIndex.get(i)
            if (!fit) {
              assert.equal(plan, '', id)
              continue
            }
            assert.match(plan, /^[obvctyp][0-3][0-5][0-7][LR][0-5][012]+$/, id + ' ' + i)
            const p = b[i][1]
            // An explicit closing point contributes no extra outward wall.
            const sides = p.length / 2 - Number(p[0] === p.at(-2) && p[1] === p.at(-1))
            assert.equal(plan.length, 6 + (fit.length === 8 ? 4 : sides), id + ' ' + i)
          }
          for (const [i, x, z, style, v, m, d, side] of selected) {
            assert(byIndex.has(i) && (side === 1 || side === -1))
            assert.deepEqual(b[i][1].slice(0, 2), [x, z], id)
            assert.equal(
              plans[i].slice(0, 5),
              style + v + m + d + (side === 1 ? 'L' : 'R'),
              id + ' ' + i,
            )
          }
        }
        residences += fronts.length
        if (houseSheets.has(id)) onSheets += fronts.length
        const approaches = new Set()
        for (const [i, edge, gap] of aprons) {
          const p = b[i][1],
            end = (edge + 2) % p.length
          assert(
            !approaches.has(i) &&
              byIndex.get(i)?.length === 2 &&
              edge % 2 === 0 &&
              gap >= 0.6 &&
              gap <= 5.5 &&
              Math.hypot(p[end] - p[edge], p[end + 1] - p[edge + 1]) >= 4.5999,
            id + ' approach ' + i,
          )
          approaches.add(i)
        }
        const used = new Set()
        for (const room of rooms) {
          const [i, x, z, a, k] = room
          assert(
            [5, 7].includes(room.length) &&
              finite(room) &&
              (k === 1 || k === 0.82) &&
              byIndex.get(i)?.length === 2 &&
              !used.has(i),
            id,
          )
          used.add(i)
          const c = Math.cos(a),
            s = Math.sin(a)
          if (room.length === 7) {
            const [, , , , , px, pz] = room
            const du = (px - x) * c - (pz - z) * s,
              dv = (px - x) * s + (pz - z) * c
            assert(
              Math.abs(du) > 1.69 * k + 1.84 || Math.abs(dv) > 1.89 * k + 1.76,
              id + ' overlapping roof structures',
            )
            for (const u of [-1.54, 1.54])
              for (const v of [-1.46, 1.46])
                assert(inRing(b[i][1], px + c * u + s * v, pz - s * u + c * v), id + ' roof yard ' + i)
          }
          for (const u of [-1.69 * k, 1.69 * k])
            for (const v of [-1.89 * k, 1.89 * k])
              assert(inRing(b[i][1], x + c * u + s * v, z - s * u + c * v), id + ' stair enclosure ' + i)
        }
        irregularRooms += used.size
      }
      for (const fit of fronts) {
        assert(finite(fit) && Math.abs(fit[1]) <= 3.1416, id)
        if (directions.size) {
          const key = b[fit[0]][1].join(',')
          const yaw = directions.get(key)
          if (yaw !== undefined) {
            assert(Math.cos(fit[1] - yaw) > 0.99999, id + ' lost manual direction')
            if (fit.length === 8) assert(Math.cos(fit[6] - yaw) > 0.995, id + ' house faces wrong way')
            directions.delete(key)
          }
        }
        if (fit.length === 2) {
          fitted.outline++
          continue
        }
        const [i, , x, z, w, d, a] = fit
        assert(
          fit.length === 8 &&
            fit[7] >= 0 &&
            fit[7] <= 6 &&
            w >= 4.3 &&
            w <= 27 &&
            d >= 6 &&
            d <= 40 &&
            Math.abs(a) <= 3.1416,
          id,
        )
        if (fit[7] >= 0.6) fitted.entrances++
        const ring = b[i][1],
          c = Math.cos(a),
          s = Math.sin(a)
        for (const u of [-w / 2, w / 2])
          for (const v of [-d / 2, d / 2]) {
            assert(inRing(ring, x + c * u + s * v, z - s * u + c * v), id + ' footprint ' + i)
          }
        fitted[w >= 12 && w <= 24 && d >= 20 ? 'villa' : 'compact']++
      }
    }
    for (const [h, p, style, source, name] of b) {
      assert(
        h > 0 && h <= 75 && pairList(p) && [1, 2, 3, 4, 5].includes(style) && [0, 1, 2].includes(source),
        id,
      )
      provenance[source]++
      if (name) signs++
    }
    for (const [value, p] of g) assert(pairList(p) && [0, 1, 2].includes(value), id)
    for (const pt of t) assert(pt.length === 2 && finite(pt), id)
    for (const [width, p, ys = [], lanes, style] of r) {
      assert(Number.isFinite(width) && width !== 0 && pairList(p, 4), id)
      if (!ys.length) continue
      assert(ys.length * 2 === p.length && finite(ys) && Number.isInteger(lanes), id)
      if (style !== 1) continue
      for (const site of crossings) {
        for (let j = 0; j < ys.length; j++) {
          const dx = p[j * 2] - site.x,
            dz = p[j * 2 + 1] - site.z
          if (Math.hypot(dx, dz) > site.half + site.ramp + 20) continue
          if (ys[j] < -4) site.sides.add(Math.sign(dx + dz))
          if (ys[j] < -0.1 && ys[j] > -4) site.ramps++
        }
      }
    }
    meshes += b.length
    segments += r.length
    trees += t.length
  }
  if (config.lowRiseHomes) {
    if (config.houseRegions) console.log({ zones, residences, onSheets, irregularRooms, individual })
    for (const [kind, count] of Object.entries(fitted)) assert.equal(housing[kind] ?? 0, count)
    console.log('Residential buildings', housing)
  }
  assert.equal(directions.size, 0, 'Every plotted frontage must reach a tile')
  for (const [name, n] of Object.entries(districts))
    if (!['rows', 'rowParts'].includes(name)) assert.equal(n, districtCounts[name], name)
  assert(meshes > 0 && segments > 0)
  assert.deepEqual([meshes, trees, signs], [counts.meshes, counts.canopy, counts.signs])
  assert.deepEqual(provenance, [heights.fallback, heights.mapped, heights.temporal])
  if (config.heightManifests) assert(heights.temporal > 0)
  for (const c of crossings) {
    assert(c.sides.has(1) && c.sides.has(-1) && c.ramps >= 4, 'incomplete canal crossing at ' + c.x)
    assert(
      cuts.filter((p) =>
        p.some((x, i) => !(i % 2) && Math.hypot(x - c.x, p[i + 1] - c.z) < c.half + c.ramp + 24),
      ).length >= 2,
      'missing terrain cuts at ' + c.x,
    )
  }
  for (const { x, z, height, distance, yaw, model } of landmarks) {
    assert(model && finite([x, z, height, distance, yaw]) && distance > 0)
    assert(allIds.has(Math.round(x / 1000) + '_' + Math.round(z / 1000)))
  }
  for (const [name, x, z] of [...roads, ...places, ...config.streets, ...(config.districtLabels ?? [])])
    assert(name && finite([x, z]) && Math.max(Math.abs(x), Math.abs(z)) <= radius * 1000)
  console.log(slug, {
    tiles: tiles.length,
    meshes,
    segments,
    trees,
    signs,
    heights,
    roads: roads.length,
    places: places.length,
    views: landmarks.length,
    crossings: crossings.length,
  })
}

// Tests for the checked-in pilot work without the original GIS download cache.
const site = read('src/housing/abdullah-site.json')
const [boundary] = read('blocks/abdullah.json').masks
function within(x, z) {
  return inRing(boundary, x, z)
}
function inRing(boundary, x, z) {
  let inside = false
  for (let i = 0, j = boundary.length - 2; i < boundary.length; j = i, i += 2) {
    if (
      boundary[i + 1] > z !== boundary[j + 1] > z &&
      x <
        ((boundary[j] - boundary[i]) * (z - boundary[i + 1])) / (boundary[j + 1] - boundary[i + 1]) +
          boundary[i]
    )
      inside = !inside
  }
  return inside
}
const rects = [],
  styles = new Set()
let homes = 0,
  singles = 0
const bearing = Math.atan2(420, 476),
  cos = Math.cos(bearing),
  sin = Math.sin(bearing)
for (const [u, v, face, w, d, design, variant, floors, seed, evidence, gap] of site.plots) {
  assert(finite([u, v, w, d, variant, floors, seed, evidence, gap]))
  assert(['E', 'W', 'N', 'S'].includes(face) && gap >= 2.5 && gap < 20)
  const [a, b] = 'EW'.includes(face) ? [d / 2, w / 2] : [w / 2, d / 2]
  for (const x of [u - a, u + a])
    for (const y of [v - b, v + b])
      assert(within(8586 + x * cos - y * sin, -3477 + x * sin + y * cos), 'plot beyond neighborhood')
  for (const r of rects)
    assert(Math.abs(u - r.u) >= a + r.a || Math.abs(v - r.v) >= b + r.b, 'overlapping plots')
  rects.push({ u, v, a, b })
  if (design === 'open') {
    assert.equal(floors, 0)
    continue
  }
  assert([1, 2].includes(floors) && evidence >= 56)
  if (design === 'estate') {
    assert(w >= 36 && w <= 58 && d >= 54 && d <= 72 && [0, 1].includes(variant) && floors === 2)
  } else {
    assert(['modern', 'classic'].includes(design) && [0, 1, 2].includes(variant))
    assert(w >= 12 && w <= 24 && d >= 20 && d <= 40)
  }
  styles.add(design + variant)
  homes++
  if (floors === 1) singles++
}
assert(styles.size === 8 && homes > 0 && singles > 0 && homes < site.plots.length)
for (const line of site.lanes) assert(pairList(line, 4))
for (const x of [8, 9])
  for (const z of [-4, -3]) {
    const tile = read('public/cities/faisalabad/' + x + '_' + z + '.json')
    for (const [, p] of tile.b) {
      let a = 0,
        b = 0
      for (let j = 0; j < p.length; j += 2) {
        a += p[j]
        b += p[j + 1]
      }
      assert(!within((a * 2) / p.length, (b * 2) / p.length), 'generic building inside Abdullah Gardens')
    }
  }
console.log('Abdullah Gardens', { plots: rects.length, homes, singles, styles: styles.size })

const pilot = read('blocks/abdullah.json')
const sites = Object.fromEntries(pilot.places.map((p) => [p.model, p]))
const entrance = sites.abdullah
assert(
  Math.hypot(entrance.x - (8586 - 229 * cos - 2.6 * sin), entrance.z - (-3477 - 229 * sin + 2.6 * cos)) <
    0.02,
  'gate moved off the avenue',
)
assert(Math.cos(entrance.yaw + bearing + Math.PI / 2) > 0.99, 'gate camera must look down the avenue')
const [lon, lat] = read('cities/faisalabad.json').origin
for (const [key, n, e] of [
  ['mcdonalds', 31.4547781, 73.1620497],
  ['kfc', 31.45576, 73.1646977],
]) {
  const { x, z, yaw } = sites[key]
  assert(
    Math.hypot(x - (e - lon) * 111320 * Math.cos((lat * Math.PI) / 180), z - (lat - n) * 110880) < 1,
  )
  assert(Math.cos(yaw + 2.75) > 0.9)
}
assert(!sites.hortons && !read('blocks/residentia.json').places.length)
const index = read('public/cities/faisalabad/index.json')
assert(
  !index.places.some(([name]) =>
    /^(Gatwala Residentia|Gatwala Commercial Hub|Tim Hortons)$/i.test(name),
  ),
)

const grid = read('docs/faisalabad-abdullah-grid.geojson')
const cells = new Set()
for (const { properties: p, geometry: g } of grid.features) {
  assert(!cells.has(p.key))
  cells.add(p.key)
  assert.equal(g.type, 'Polygon')
  assert.deepEqual(g.coordinates[0][0], g.coordinates[0].at(-1))
  for (const view of [p.plan, p.oblique]) {
    const pose = new URL(view).searchParams.get('camera').split(',').map(Number)
    assert(pose.length === 6 && finite(pose))
    const [x, z] = pose
    assert(Math.abs(lon + x / (111320 * Math.cos((lat * Math.PI) / 180)) - p.center[0]) < 1e-6)
    assert(Math.abs(lat - z / 110880 - p.center[1]) < 1e-6)
  }
}
for (const p of pilot.places)
  assert(
    cells.has('faisalabad/' + Math.floor(p.x / 200) + '/' + Math.floor(p.z / 200)),
    p.name + ' missing from worksheet',
  )
console.log('Review cells', cells.size)
