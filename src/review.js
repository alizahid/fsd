import './appearance'
import { openMap } from './map-data'
const el = (id) => document.getElementById(id)
const options = new URLSearchParams(location.search)
const slug = encodeURIComponent(options.get('city') || 'faisalabad')
const data = await openMap(slug)
const { radius, origin, name, sheets } = await data.read('sheets.json')
const size = 2 * radius + 1,
  viewer = '/?city=' + slug + '&'
const image = data.url('atlas.webp')
const [lon, lat] = origin
const styles = {
  lanes: 'Dense lanes',
  garden: 'Garden streets',
  campus: 'Campus streets',
  works: 'Workshop district',
  mixed: 'Mixed streets',
  village: 'Village streets',
  fields: 'Field edges',
}
const coords = (id) => id.split('_').map(Number)
const ids = Object.keys(sheets).sort(
  (a, b) => coords(a)[1] - coords(b)[1] || coords(a)[0] - coords(b)[0],
)
const buttons = new Map()
const label = (id) => sheets[id].labels[0] || sheets[id].sites[0]?.[0] || styles[sheets[id].style]
el('name').textContent = name + ' · Block review'
el('total').textContent = 'City Atlas  /  ' + ids.length + ' map sheets'
el('map').querySelector('img').src = image
el('back').href = viewer
for (const region of [...new Set(ids.map((id) => sheets[id].region))].sort())
  el('region').add(new Option(region[0].toUpperCase() + region.slice(1), region))
for (const id of ids) {
  const b = document.createElement('button')
  const [x, z] = coords(id)
  b.title = label(id) + ' · ' + id
  b.setAttribute('aria-label', b.title)
  if (sheets[id].sites.length) b.className = 'site'
  Object.assign(b.style, {
    left: (100 * (x + radius)) / size + '%',
    top: (100 * (z + radius)) / size + '%',
    width: 100 / size + '%',
    height: 100 / size + '%',
  })
  b.onclick = () => show(id)
  el('map').append(b)
  buttons.set(id, b)
}
let active, cell, plots, chosenHouse
const trace = el('traces')
const field = el('field')
let latest = options.get('inspect') === 'latest'
let houseMode = latest || options.get('inspect') === 'houses'
const houseStyles = {
  o: ['old', 'Older masonry', '#94405b'],
  b: ['brick', 'Exposed brick', '#c45524'],
  t: ['terrace', 'Urban terraces', '#2469ac'],
  y: ['court', 'Courtyard homes', '#29764d'],
  v: ['villa', 'Modern villas', '#008991'],
  c: ['classic', 'Classical details', '#7748a5'],
  p: ['plain', 'Simple fronts', '#786127'],
}
const palette = {
  approach: ['Check street access', '#992b83'],
  plot: ['Fitted house', '#bc4812'],
  rows: ['Residential roofs', '#346d9d'],
  works: ['Large sheds', '#604677'],
  green: ['Lawn', '#328944'],
  trees: ['Tree line', '#055c47'],
  grove: ['Grove', '#577828'],
  court: ['Court', '#a02b6a'],
  earth: ['Open ground', '#87642a'],
  path: ['Path', '#693f2a'],
}
// Use the rendered tile as a line map while inspecting a sheet. This
// allows the roof and road outlines to stay legible on larger displays.
let requested, layer, tile, mix
function svg(name, attrs, parent = trace) {
  const g = document.createElementNS(trace.namespaceURI, name)
  for (const [k, v] of Object.entries(attrs)) g.setAttribute(k, v)
  parent.append(g)
  return g
}
function loadMap(key) {
  if (requested === key) return
  requested = key
  layer = tile = mix = null
  data
    .read(key + '.json')
    .then((data) => {
      if (key !== requested) return
      tile = data
      const [x, z] = coords(key)
      layer = document.createElementNS(trace.namespaceURI, 'g')
      layer.setAttribute('transform', 'translate(' + (500 - x * 1000) + ' ' + (500 - z * 1000) + ')')
      const grouped = new Map()
      function add(p, colour, width = 0) {
        const k = colour + ' ' + width
        if (!grouped.has(k)) grouped.set(k, [])
        grouped.get(k).push('M' + p.join(' ') + (width ? '' : 'Z'))
      }
      for (const [k, p] of tile.g) add(p, ['#b9cea8', '#c9d8ad', '#81baca'][k])
      for (const [, p, kind] of tile.b) add(p, kind === 1 ? '#cfc3af' : '#afa89d')
      for (const [w, p] of tile.r)
        add(p, w < -2 ? '#74aabc' : w === -2 ? '#887867' : '#fffcf4', Math.abs(w))
      for (const [k, paths] of grouped) {
        const [color, w] = k.split(' ')
        const shape = document.createElementNS(trace.namespaceURI, 'path')
        shape.setAttribute('d', paths.join(''))
        shape.setAttribute('fill', +w ? 'none' : color)
        if (+w) {
          shape.setAttribute('stroke', color)
          shape.setAttribute('stroke-width', w)
        }
        layer.append(shape)
      }
      paint()
    })
    .catch(() => {
      if (key !== requested) return
      requested = undefined
      el('mixCount').textContent = 'House map unavailable'
      el('mixHelp').textContent = 'Reopen this sheet to try again.'
    })
}
// Fitted houses have an exact model centre and a street-facing rotation.
// For irregular roofs, frame the full footprint from the recorded street bearing.
function houseCamera(fit, p) {
  let [, bearing, x, z, w, d, yaw] = fit
  if (fit.length === 2) {
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity
    for (let i = 0; i < p.length; i += 2) {
      left = Math.min(left, p[i])
      right = Math.max(right, p[i])
      top = Math.min(top, p[i + 1])
      bottom = Math.max(bottom, p[i + 1])
    }
    x = (left + right) / 2
    z = (top + bottom) / 2
    w = right - left
    d = bottom - top
  }
  const distance = Math.max(43, Math.round(Math.hypot(w, d) * 1.65))
  return [Math.round(x), Math.round(z), yaw ?? bearing, 0.54, distance, 3.7]
}
function drawHouses() {
  const group = document.createElementNS(trace.namespaceURI, 'g')
  group.setAttribute('transform', layer.getAttribute('transform'))
  const counts = {}
  const points = new Map()
  const ids = (tile.doors ?? []).slice(latest ? sheets[active].earlier : 0)
  const selected = new Set(ids)
  const studies = new Map()
  const [tx, tz] = coords(active)
  for (const fit of tile.h ?? []) {
    const i = fit[0]
    if (latest && !selected.has(i)) continue
    const code = latest ? tile.plans[i][0] : tile.designs[i]
    const [, label, color] = houseStyles[code]
    const p = tile.b[i][1]
    const camera = houseCamera(fit, p)
    const center = [camera[0] - tx * 1000 + 500, camera[1] - tz * 1000 + 500]
    const plan = selected.has(i) ? tile.plans[i] : null
    if (plan) {
      // Frame the closer street side with room for the two neighbouring houses.
      const depth = fit.length === 8 ? fit[5] : 9
      camera[0] += Math.round(Math.sin(camera[2]) * depth * 0.28)
      camera[1] += Math.round(Math.cos(camera[2]) * depth * 0.28)
      camera[3] = 0.51
      camera[4] = Math.max(29, Math.round(camera[4] * 0.68))
      camera[5] = tile.b[i][0] < 5.25 ? 2.7 : 3.7
    }
    const caption = plan
      ? houseStyles[plan[0]][1] + ' · ' + (plan[4] === 'L' ? 'Left' : 'Right') + ' gate'
      : label + ' mix'
    const link = svg(
      'a',
      {
        href: viewer + 'camera=' + camera.join(','),
        'aria-label': caption + ' · Open house in 3D',
        tabindex: -1,
      },
      group,
    )
    points.set(link, center)
    const roof = svg(
      'polygon',
      {
        points: p.join(' '),
        fill: color,
        stroke: '#efe5cf',
        'stroke-width': 0.55,
        'data-design': code,
        'data-index': i,
      },
      link,
    )
    if (plan) {
      roof.setAttribute('data-individual', plan.slice(0, 5))
      studies.set(i, { link, caption })
      svg('title', {}, link).textContent = caption + ' · Individual design'
    }
    counts[code] = (counts[code] ?? 0) + 1
  }
  return { group, counts, points, studies, ids }
}

function stepHouse(dir) {
  if (!mix?.studies.size) return
  const ids = mix.ids
  const pos = ids.indexOf(chosenHouse)
  const next = pos === -1 ? (dir === 1 ? 0 : ids.length - 1) : (pos + dir + ids.length) % ids.length
  chosenHouse = ids[next]
  const { link } = mix.studies.get(chosenHouse)
  const square = (v) => Math.max(0, Math.min(4, Math.floor(v / 200)))
  const [x, z] = mix.points.get(link)
  focusCell(square(x) + 5 * square(z), true)
}
el('previousHouse').onclick = () => stepHouse(-1)
el('nextHouse').onclick = () => stepHouse(1)

function individualPanel() {
  if (!mix.studies.size) return
  el('individual').hidden = false
  const chosen = mix.studies.get(chosenHouse)
  const n = mix.studies.size
  el('visitHouse').hidden = !chosen
  el('previousHouse').hidden = !chosen || n < 2
  el('nextHouse').hidden = !!chosen && n < 2
  el('nextHouse').textContent = chosen ? 'Next →' : 'Find first →'
  el('houseTitle').textContent = chosen
    ? mix.ids.indexOf(chosenHouse) + 1 + ' / ' + n + ' · ' + chosen.caption
    : n + ' individual ' + (n === 1 ? 'design' : 'designs') + ' · Dark outlines'
  if (!chosen) return
  el('visitHouse').href = chosen.link.getAttribute('href')
  const [x, z] = mix.points.get(chosen.link)
  // Keep the selection ring inside the map at the edge of a 200 m cell.
  if (cell !== undefined) {
    const view = trace.viewBox.baseVal
    const inset = (start, point) =>
      Math.max(-16, Math.min(816, point - 24, Math.max(start, point - 176)))
    view.x = inset(view.x, x)
    view.y = inset(view.y, z)
  }
  for (const [stroke, width] of [
    ['white', 3],
    ['#152f32', 1.35],
  ]) {
    svg('circle', {
      cx: x,
      cy: z,
      r: 13,
      stroke,
      'stroke-width': width,
      fill: 'none',
      'pointer-events': 'none',
    })
  }
}
// One tab stop for the whole sheet, even when there are thousands of links.
function focusRoof(from, dx = 0, dz = 0) {
  const view = trace.viewBox.baseVal
  const r = view.width / 2
  const cx = view.x + r
  const cz = view.y + r
  const [x, z] = mix.points.get(from) ?? [cx, cz]
  let closest,
    best = Infinity
  for (const [link, [u, v]] of mix.points) {
    if (Math.abs(u - cx) > r || Math.abs(v - cz) > r) continue
    if (from && dx * (u - x) + dz * (v - z) <= 0) continue
    const score = (u - x) ** 2 + (v - z) ** 2 + 4 * (dz * (u - x) - dx * (v - z)) ** 2
    if (score < best) {
      closest = link
      best = score
    }
  }
  if (from && !closest) return
  mix.cursor?.setAttribute('tabindex', '-1')
  mix.cursor = closest
  closest?.setAttribute('tabindex', '0')
  if (from) closest.focus({ preventScroll: true })
}
trace.onkeydown = (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
  if (!step || !mix?.points.has(e.target)) return
  e.preventDefault()
  focusRoof(e.target, ...step)
}
function legendItem(label, color) {
  const item = document.createElement('span')
  item.textContent = label
  item.style.setProperty('--ink', color)
  el('legend').append(item)
}
function paintMix(study) {
  el('fullSheet').hidden = cell === undefined
  el('mixCount').textContent = 'Loading house outlines…'
  el('mixHelp').textContent = ''
  el('individual').hidden = true
  if (!tile) return
  mix ??= drawHouses()
  trace.append(mix.group)
  individualPanel()
  const selected = mix.studies.get(chosenHouse)
  if (selected) {
    mix.cursor?.setAttribute('tabindex', '-1')
    mix.cursor = selected.link
    mix.cursor.setAttribute('tabindex', '0')
  } else focusRoof()
  const n = latest ? mix.ids.length : (tile.h?.length ?? 0)
  const base = Object.values(houseStyles).find(([name]) => name === study[1])
  el('mixCount').textContent = n
    ? n.toLocaleString('en') + (n === 1 ? ' footprint' : ' footprints') + ' · ' + base[1] + ' by default'
    : 'No house footprints on this sheet'
  if (latest) {
    el('mixCount').textContent = n
      ? n + ' new designs · ' + (tile.doors?.length ?? 0) + ' total on this sheet'
      : 'No new designs on this sheet'
    el('mixHelp').textContent =
      'Only the latest selections are coloured. Colours show each chosen style. The shapes and floor counts come from the existing map.'
  }
  if (!n) return
  if (!latest)
    el('mixHelp').textContent =
      'Select a coloured roof for 3D. Colours estimate the local mix. Counts cover the full sheet.' +
      (cell === undefined ? ' Choose a 200 m square in the small grid to zoom in.' : '')
  for (const [code, [, label, color]] of Object.entries(houseStyles)) {
    if (mix.counts[code]) legendItem(label + ' · ' + mix.counts[code].toLocaleString('en'), color)
  }
}
function paint() {
  const current = sheets[active]
  const houses = !field.hidden && houseMode && !!current.houses
  el('layers').hidden = !current.houses
  el('latest').hidden = current.earlier === undefined
  el('latest').setAttribute('aria-pressed', String(houses && latest))
  el('houseMix').setAttribute('aria-pressed', String(houses && !latest))
  el('aerialLayer').setAttribute('aria-pressed', String(!houses))
  el('mixInfo').hidden = el('houseReading').hidden = !houses
  el('reading').hidden = houses
  el('aerialNote').hidden = !houses || !current.aerial
  el('aerialNote').textContent = current.aerial || ''
  el('note').textContent = houses ? current.houses[0] : current.aerial || current.note
  el('doorNote').hidden = !houses || !current.doorNote
  el('doorNote').textContent = current.doorNote || ''
  el('context').hidden = !current.aerial && !houses
  if (field.hidden) return
  trace.replaceChildren()
  el('legend').replaceChildren()
  trace.setAttribute('role', houses ? 'group' : 'img')
  trace.setAttribute(
    'aria-label',
    houses
      ? 'House mix, north up. Select a coloured roof to open it in 3D.'
      : 'Aerial observations and fitted house outlines on a one kilometre map',
  )
  trace.style.backgroundPosition = sub.style.backgroundPosition
  trace.style.backgroundSize = sub.style.backgroundSize
  loadMap(active)
  if (layer) trace.append(layer)
  trace.style.backgroundImage = layer ? 'none' : sub.style.backgroundImage
  const zoom = houses && cell !== undefined && !!layer
  trace.setAttribute(
    'viewBox',
    zoom ? [(cell % 5) * 200, Math.floor(cell / 5) * 200, 200, 200].join(' ') : '0 0 1000 1000',
  )
  if (houses) paintMix(current.houses)
  else paintAerial(current)
  if (zoom) return
  for (let i = 200; i < 1000; i += 200)
    svg('path', {
      d: 'M' + i + ' 0v1000M0 ' + i + 'h1000',
      stroke: '#133c35',
      'stroke-opacity': 0.44,
      'stroke-width': 2,
      'pointer-events': 'none',
      'stroke-dasharray': '8 6',
    })
  if (cell !== undefined)
    svg('rect', {
      x: (cell % 5) * 200 + 3,
      y: Math.floor(cell / 5) * 200 + 3,
      width: 194,
      height: 194,
      'pointer-events': 'none',
      fill: '#ffffff28',
      stroke: '#ae3a18',
      'stroke-width': 6,
    })
}
let loadingPlots = false
function paintAerial(current) {
  if (!plots && !loadingPlots && current.plots) {
    loadingPlots = true
    data
      .read('plots.json')
      .then((result) => {
        plots = result
        if (!houseMode || !sheets[active].houses) paint()
      })
      .catch(() => {
        loadingPlots = false
        el('note').textContent = 'Could not load plotted homes. Reopen this sheet to retry.'
      })
  }
  const used = new Set()
  function mark(kind, p) {
    used.add(kind)
    const color = palette[kind][1],
      line = kind === 'trees' || kind === 'path'
    return svg(line ? 'polyline' : 'polygon', {
      points: p.join(' '),
      stroke: color,
      fill: line ? 'none' : color,
      'fill-opacity': ['plot', 'approach'].includes(kind) ? 0.72 : 0.34,
      'stroke-width': line ? 6 : ['plot', 'approach'].includes(kind) ? 1.4 : 3,
      'stroke-linejoin': 'round',
    })
  }
  for (const [kind, ...p] of current.marks) mark(kind, p)
  const [tx, tz] = coords(active)
  for (const [flagged, yaw, ...p] of plots?.[active] ?? []) {
    const house = mark(flagged ? 'approach' : 'plot', p)
    const x = (p.reduce((sum, v, i) => sum + (i % 2 ? 0 : v), 0) * 2) / p.length
    const z = (p.reduce((sum, v, i) => sum + (i % 2 ? v : 0), 0) * 2) / p.length
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    const d = Math.max(...p.map((v, i) => (i % 2 ? 0 : (v - x) * dx + (p[i + 1] - z) * dz)))
    svg('path', {
      d: 'M' + (x + dx * d - 2 * dz) + ' ' + (z + dz * d + 2 * dx) + 'l' + 4 * dz + ' ' + -4 * dx,
      stroke: '#fff1ba',
      'stroke-width': 2,
      'pointer-events': 'none',
    })
    house.style.cursor = 'pointer'
    house.onclick = (e) => {
      e.stopPropagation()
      location.href =
        viewer +
        'camera=' +
        [Math.round(tx * 1000 + x - 500), Math.round(tz * 1000 + z - 500), yaw, 0.5, 43, 3.7].join(',')
    }
  }
  for (const k of used) legendItem(...palette[k])
}
trace.onclick = (e) => {
  if (e.target.closest('a')) return
  if (houseMode && sheets[active].houses && cell !== undefined) return focusCell()
  const b = trace.getBoundingClientRect()
  const c =
    Math.min(4, Math.floor((5 * (e.clientX - b.left)) / b.width)) +
    5 * Math.min(4, Math.floor((5 * (e.clientY - b.top)) / b.height))
  if (sub.children[c]) focusCell(cell === c ? undefined : c)
}
function saveLayer() {
  const url = new URL(location.href)
  if (field.hidden) url.searchParams.delete('inspect')
  else url.searchParams.set('inspect', latest ? 'latest' : houseMode ? 'houses' : 'aerial')
  history.replaceState(null, '', url)
}
el('fullSheet').onclick = () => focusCell()
for (const id of ['houseMix', 'aerialLayer', 'latest']) {
  el(id).onclick = () => {
    if (latest !== (id === 'latest')) mix = null
    latest = id === 'latest'
    houseMode = id !== 'aerialLayer'
    saveLayer()
    focusCell(id === 'latest' ? undefined : cell)
  }
}
el('inspect').onclick = () => {
  field.hidden = !field.hidden
  el('map').hidden = !field.hidden
  el('inspect').textContent = field.hidden ? 'Inspect sheet' : 'City grid'
  el('inspect').setAttribute('aria-pressed', String(!field.hidden))
  // Preserve hash-only sheet navigation in the original aerial view.
  if (field.hidden || houseMode) saveLayer()
  paint()
}
const sub = el('sub')
sub.style.backgroundImage = 'url(' + image + ')'
sub.style.backgroundSize = 100 * size + '%'
for (let i = 0; i < 25; i++) {
  const b = document.createElement('button')
  b.title = 'Row ' + (1 + Math.floor(i / 5)) + ', column ' + ((i % 5) + 1)
  b.setAttribute('aria-label', b.title)
  b.onclick = () => {
    focusCell(cell === i ? undefined : i)
    if (!el('mixInfo').hidden) trace.scrollIntoView({ block: 'nearest' })
  }
  sub.append(b)
}
function focusCell(i, keepHouse = false) {
  if (!keepHouse) chosenHouse = undefined
  cell = i
  const full = i === undefined
  const [a, b] = coords(active)
  const x = a * 1000 + (full ? 0 : ((i % 5) - 2) * 200)
  const z = b * 1000 + (full ? 0 : (Math.floor(i / 5) - 2) * 200)
  // The outermost tile centre still has a half kilometre of map on either side.
  for (const [n, btn] of [...sub.children].entries()) btn.setAttribute('aria-pressed', String(n === i))
  el('extent').textContent = full ? 'Full 1 km sheet' : '200 m · ' + sub.children[i].title
  const camera = viewer + 'camera=' + x + ',' + z
  const scale = Math.max(1, innerHeight / innerWidth)
  el('scene').href = camera + ',-0.32,0.76,' + (full ? 1150 : 230) + ',0'
  el('plan').href = camera + ',0,1.570786,' + Math.round(scale * (full ? 1590 : 323)) + ',0'
  el('sat').href =
    'https://www.google.com/maps/@' +
    (lat - z / 110880).toFixed(6) +
    ',' +
    (lon + x / (111320 * Math.cos((lat * Math.PI) / 180))).toFixed(6) +
    ',' +
    (full ? 16 : 19) +
    'z/data=!3m1!1e3'
  paint()
  const suffix = chosenHouse === undefined ? '' : '/' + chosenHouse
  history.replaceState(null, '', '#' + active + (full ? '' : '/' + i + suffix))
}
function show(id, i, roof) {
  if (active) buttons.get(active).setAttribute('aria-pressed', 'false')
  active = id
  const sheet = sheets[id]
  buttons.get(id).setAttribute('aria-pressed', 'true')
  el('matches').value = id
  const [x, z] = coords(id)
  sub.style.backgroundPosition =
    (100 * (x + radius)) / (size - 1) + '% ' + (100 * (z + radius)) / (size - 1) + '%'
  el('tag').textContent = sheet.region + ' / ' + id + ' / ' + styles[sheet.style]
  el('title').textContent = sheet.labels.slice(0, 1).join(' · ') || label(id)
  el('gis').textContent = sheet.note
  el('source').hidden = !sheet.reference
  if (sheet.reference) el('source').href = sheet.reference
  const stats = [sheet.parts.toLocaleString('en') + ' base building parts']
  if (sheet.annotations) stats.push(sheet.annotations + ' aerial features')
  if (sheet.doorCount) stats.push(sheet.doorCount + ' individual designs')
  if (sheet.plots)
    stats.push(
      sheet.plots +
        ' plotted homes' +
        (sheet.plottedDesigns ? ' (' + sheet.plottedDesigns + ' with individual designs)' : ''),
    )
  if (sheet.unconfirmed) stats.push(sheet.unconfirmed + ' frontages with uncertain street access')
  if (sheet.rowHomes)
    stats.push(
      sheet.rowHomes +
        ' homes inferred from ' +
        sheet.rows +
        ' merged ' +
        (sheet.rows === 1 ? 'roof' : 'roofs'),
    )
  el('stats').textContent = stats.join(' · ')
  el('links').replaceChildren()
  for (const [name, model] of sheet.sites) {
    const a = document.createElement('a')
    a.href = viewer + 'place=' + model
    a.textContent = name + ' ↗'
    el('links').append(a)
  }
  chosenHouse = roof
  focusCell(i, roof !== undefined)
}
function filter() {
  const term = el('search').value.trim().toLowerCase(),
    region = el('region').value
  const list = el('matches')
  list.replaceChildren()
  for (const id of ids) {
    const s = sheets[id]
    const match =
      (!region || s.region === region) &&
      [id, s.note, s.aerial, s.houses?.[0], s.doorNote, ...s.labels, ...s.sites.flat()]
        .join(' ')
        .toLowerCase()
        .includes(term)
    buttons.get(id).disabled = !match
    if (match) list.add(new Option(label(id) + ' · ' + id, id))
  }
  const empty = list.length === 0
  el('prev').disabled = el('next').disabled = list.disabled = empty
  if (empty) {
    list.add(new Option('No matches', ''))
    return
  }
  if (!active || buttons.get(active).disabled) show(list.value)
  else list.value = active
}
el('region').onchange = el('search').oninput = filter
el('matches').onchange = (e) => show(e.target.value)
for (const [id, step] of [
  ['prev', -1],
  ['next', 1],
])
  el(id).onclick = () => {
    const list = el('matches')
    show(list.options[(list.selectedIndex + step + list.length) % list.length].value)
  }
function readLocation() {
  const [key, n, roof] = location.hash.slice(1).split('/')
  if (buttons.has(key) && buttons.get(key).disabled) {
    el('search').value = ''
    el('region').value = ''
  }
  filter()
  show(
    buttons.has(key) ? key : buttons.has('4_0') ? '4_0' : ids[0],
    Number.isInteger(+n) && +n >= 0 && +n < 25 ? +n : undefined,
    houseMode && buttons.has(key) && Number.isInteger(+roof) && +roof >= 0 ? +roof : undefined,
  )
}
readLocation()
window.addEventListener('hashchange', readLocation)
if (options.has('inspect')) el('inspect').click()
