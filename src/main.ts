import './appearance'
import './style.css'
import { openMap } from './map-data'
import {
  createIcons,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Sun,
  Sunset,
  Moon,
  Layers,
  Plus,
  Minus,
  Play,
  Pause,
  Scan,
  Info,
  X,
  Check,
  MapPin,
  Map as MapIcon,
} from 'lucide'
import { cities, city, slug, type Index } from './cities'
import { createViewer, $, type Mood } from './viewer'
import { art } from './art'

const icons = {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Sun,
  Sunset,
  Moon,
  Layers,
  Plus,
  Minus,
  Play,
  Pause,
  Scan,
  Info,
  X,
  Check,
  MapPin,
  Map: MapIcon,
}
const drawIcons = () =>
  createIcons({ icons, nameAttr: 'data-icon', attrs: { 'stroke-width': 1.9, width: 20, height: 20 } })
const icon = (name: string) => '<i data-icon="' + name + '"></i>'
document.title = city.name + ' · City Atlas'
$('#city strong').textContent = city.name
$('#city small').textContent = city.region
$('kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
let open: HTMLElement | undefined
function close() {
  if (open) {
    open.hidden = true
    open = undefined
    document
      .querySelectorAll('[aria-expanded=true]')
      .forEach((b) => b.setAttribute('aria-expanded', 'false'))
  }
}
const input = $<HTMLInputElement>('#finder input')
for (const [btn, menu] of Object.entries({
  city: 'cities',
  light: 'lighting',
  layers: 'options',
  info: 'about',
  search: 'finder',
})) {
  const button = $('#' + btn),
    panel = $('#' + menu)
  button.setAttribute('aria-controls', menu)
  button.setAttribute('aria-expanded', 'false')
  button.onclick = () => {
    const previous = open
    close()
    if (panel === previous) return
    open = panel
    button.setAttribute('aria-expanded', 'true')
    panel.hidden = false
    if (btn === 'search') {
      input.value = ''
      input.dispatchEvent(new Event('input'))
      panel.scrollTop = 0
      input.focus()
    }
  }
}
$('[data-close]').onclick = close
document.addEventListener('pointerdown', (e) => {
  if (open && !open.parentElement?.contains(e.target as Node)) close()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') close()
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    $('#search').click()
  }
})
$('#cities').innerHTML =
  `<h3>City overview</h3><button id="overview" aria-label="Jump to a point on the city map"><img draggable="false" alt="" loading="lazy"><span></span></button><p>Choose a point or landmark · ${city.radiusKm * 2} km across</p><h3>Cities</h3>`
for (const [id, c] of Object.entries(cities)) {
  const a = document.createElement('a')
  a.href = '?city=' + id
  a.innerHTML =
    c.name + ' <span lang="ur" dir="rtl">' + c.native + '</span>' + (id === slug ? icon('check') : '')
  $('#cities').append(a)
}
async function start() {
  const data = await openMap(slug)
  $<HTMLImageElement>('#overview img').src = data.url('overview.png')
  const index = await data.read<Index>('index.json')
  const viewer = createViewer(index, data)
  $('#overview').onclick = (e) => {
    const rect = $('#overview').getBoundingClientRect()
    const size = 2000 * city.radiusKm
    if (e.detail === 0) viewer.locate(0, 0)
    else
      viewer.locate(
        size * ((e.clientX - rect.x) / rect.width - 0.5),
        size * ((e.clientY - rect.y) / rect.height - 0.5),
      )
    close()
  }
  for (const p of city.landmarks) {
    const dot = document.createElement('i')
    dot.className = 'overview-dot'
    dot.title = p.name
    dot.style.left = 50 + p.x / (city.radiusKm * 20) + '%'
    dot.style.top = 50 + p.z / (city.radiusKm * 20) + '%'
    dot.onclick = (e) => {
      e.stopPropagation()
      viewer.jump(p)
      close()
    }
    $('#overview').append(dot)
  }
  const count = index.counts
  const total = (count.osm ?? 0) + (count.ms ?? 0) + (count.google ?? 0) + (count.msExtra ?? 0)
  $('#about').innerHTML = `<h2>${city.name} <span lang="ur" dir="rtl">${city.native}</span></h2>
    <p>Open search to browse all ${city.landmarks.length} featured places${city.neighborhoods ? ' and sample residential streets' : ''}. Press play to orbit any view. Drag or press Esc to stop.</p>
    <p>Explore ${4 * city.radiusKm ** 2} km² around ${city.landmarks[0]?.name ?? 'the city center'}. Drag to pan. Scroll or double-click to zoom at the pointer. Right-drag or Shift-drag to rotate and tilt around the point you grabbed. The +/− buttons zoom at the centre. On touchscreens, pinch, twist or slide two fingers vertically. Double-tap to zoom.</p>
    <p>${total.toLocaleString('en')} source footprints before custom replacements. Heights use mapped tags where available, followed by <a href="https://sites.research.google/gr/open-buildings/temporal/" target="_blank" rel="noopener">Google Open Buildings Temporal</a> estimates for ${index.heights.temporal.toLocaleString('en')} building parts. Other heights, facades, ramp depths and planting are illustrative. Residential facades and gate directions are inferred from footprints and nearby streets. Individual models and roads can differ from what is on the ground.</p>
    ${city.blocks?.includes('abdullah') ? '<p>Select Madina Town or Abdullah Gardens for a street-level tour. <a href="/blocks.html" target="_blank" rel="noopener">Review all city blocks</a>. The streets and roof clusters guide the placement of homes. Lot lines, floor counts, individual façades and some connecting lanes are estimates.</p>' : ''}
    <p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> via Geofabrik, ODbL. Additional map data from <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">Overture Maps</a>, including Google Open Buildings, ODbL and places, <a href="/APACHE.txt" target="_blank">Apache 2.0</a> and CDLA. Contains modified Copernicus Sentinel data (2026). Footprints by <a href="https://github.com/microsoft/GlobalMLBuildingFootprints" target="_blank" rel="noopener">Microsoft</a>, <a href="/CDLA.txt" target="_blank" rel="noopener">CDLA Permissive 2.0</a>.</p>`
  if (!city.landmarks.length) $('#places').hidden = true
  const short: Record<string, string> = {
    gulshanMadina: 'Gulshan-e-Madina',
    universityTown: 'University Town',
    gmHospital: 'GM Hospital',
    gct: 'GCT Faisalabad',
    modelBazaar: 'Model Bazaar',
    rehmatRows: 'Rehmat Park',
    garvaish: 'Garvaish Hotel',
    edenbilal: 'Bilal Mosque',
    najaf: 'Al Najaf',
    lasalle: 'La Salle',
    innerRing: 'Jinnah Colony',
    iqbalTank: 'Iqbal Water Tank',
    ghosia: 'Masjid Ghosia',
    canalLake: 'Canal Park',
    madinay: 'Madina · Block Y',
    parkRowWest: 'Madina · Park row',
    hockey: 'Hockey Stadium',
    pessi: 'Social Security',
    samanabad: 'Sports Complex',
    samHospital: 'General Hospital',
    metro: 'METRO',
    edencircle: 'Eden Circle',
    khayabanPark: 'Khayaban Park',
    edenmosque: 'Al Haq Mosque',
    fgs: 'FGS',
    dps: 'DPS',
    gulbergRows: 'Gulberg',
    madinapark: 'Madina Park',
    boulevard: 'Boulevard Mall',
  }
  city.landmarks.forEach((place, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', place.name)
    button.innerHTML = art(place.model) + '<span>' + (short[place.model] ?? place.name) + '</span>'
    button.dataset.place = place.model
    button.title = place.name
    button.setAttribute('aria-pressed', String(i === 0))
    button.onclick = () => viewer.jump(place)
    $('#places').append(button)
  })
  const strip = $('#places')
  const dock = $('#dock')
  const updateDock = () => {
    $('#back').toggleAttribute('disabled', strip.scrollLeft < 2)
    $('#forward').toggleAttribute(
      'disabled',
      strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2,
    )
  }
  if (city.landmarks.length < 2) dock.hidden = true
  strip.onscroll = updateDock
  strip.onwheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault()
      strip.scrollLeft += e.deltaY
    }
  }
  for (const [id, direction] of [
    ['#back', -1],
    ['#forward', 1],
  ] as const)
    $(id).onclick = () =>
      strip.scrollBy({ left: direction * strip.clientWidth, behavior: 'smooth' })
  window.addEventListener('resize', updateDock)
  updateDock()
  const selected = city.landmarks.find(
    (p) => p.model === new URLSearchParams(location.search).get('place'),
  )
  const camera = new URLSearchParams(location.search).get('camera')
  if (camera) viewer.restoreCamera(camera)
  else if (selected) viewer.jump(selected, new URLSearchParams(location.search).get('view') ?? undefined)
  else {
    const key = new URLSearchParams(location.search).get('at')
    const place =
      key && [...city.streets, ...index.roads, ...index.places].find(([, x, z]) => key === x + ',' + z)
    if (place) viewer.locate(place[1], place[2], place[0])
  }
  const copy = $('#copy-view')
  $('#layers').addEventListener('click', () => {
    const links = viewer.reviewLinks()
    $<HTMLAnchorElement>('#satellite').href = links.satellite
    $<HTMLAnchorElement>('#panorama').href = links.panorama
    copy.textContent = 'Copy camera link'
  })
  copy.onclick = async () => {
    const { url } = viewer.reviewLinks()
    try {
      await navigator.clipboard.writeText(url)
      copy.textContent = 'Link copied'
    } catch {
      window.prompt('Copy this camera link', url)
    }
  }
  for (const [name, symbol] of Object.entries({ Daylight: 'sun', Sunset: 'sunset', Twilight: 'moon' })) {
    const button = document.createElement('button')
    button.innerHTML = icon(symbol) + name + icon('check')
    button.setAttribute('aria-pressed', String(symbol === 'sun'))
    button.onclick = () => {
      $('#moods [aria-pressed=true]').setAttribute('aria-pressed', 'false')
      button.setAttribute('aria-pressed', 'true')
      $('#light').innerHTML = icon(symbol)
      drawIcons()
      viewer.light(name as Mood)
      close()
    }
    $('#moods').append(button)
  }
  input.oninput = () => {
    const clean = (s: string) =>
      s
        .toLowerCase()
        .replaceAll('bazaar', 'bazar')
        .replace(/[^\p{L}\p{N}]/gu, '')
    const results = $('#results'),
      term = clean(input.value)
    const aliases: Record<string, string> = {
      tower: 'ghanta ghar گھنٹہ گھر',
      gate: 'qaiseri gate قیصری گیٹ',
      fountain: 'gumti گمٹی',
    }
    results.replaceChildren()
    function add(name: string, fn: () => void, shape: string) {
      const btn = document.createElement('button')
      btn.innerHTML = icon(shape)
      btn.append(document.createTextNode(name))
      btn.onclick = () => {
        close()
        fn()
        $('#map').focus()
      }
      results.append(btn)
    }
    const closeups = Object.entries(city.details ?? {})
    const showDetail = ([name, pose]: [string, number[]]) =>
      add(name, () => viewer.restoreCamera(pose.join(',')), 'map')
    const streets = Object.entries(city.neighborhoods ?? {})
    const showStreet = ([name, pose]: [string, number[]]) =>
      add(name + ' · Houses', () => viewer.restoreCamera(pose.join(',')), 'map')
    if (!term) {
      const heading = (title: string) => {
        const label = document.createElement('h3')
        label.textContent = title
        results.append(label)
      }
      if (closeups.length) {
        heading('Closer looks')
        closeups.forEach(showDetail)
      }
      const unused = new Map(city.landmarks.map((p) => [p.model, p]))
      const listing = (id: string) => {
        const p = unused.get(id)
        if (!p) return
        add(p.name, () => viewer.jump(p), 'map-pin')
        results.lastElementChild!.querySelector('i')!.outerHTML = art(id)
        unused.delete(id)
      }
      for (const [title, ids] of Object.entries(city.collections ?? {})) {
        heading(title)
        ids.split(' ').forEach(listing)
      }
      if (unused.size) heading('Landmarks')
      for (const id of unused.keys()) listing(id)
      if (streets.length) heading('Residential streets')
      streets.forEach(showStreet)
      drawIcons()
      return
    }
    const seen = new Set<string>()
    const labels = city.landmarks.map((p) =>
      [p.name, ...(p.aliases ?? []), aliases[p.model] ?? ''].map(clean),
    )
    const found = city.landmarks.map((p, i) => ({
      p,
      score: labels[i].some((s) => s === term)
        ? 3
        : labels[i][0].startsWith(term)
          ? 2
          : labels[i].some((s) => s.includes(term))
            ? 1
            : 0,
    }))
    for (const { p, score } of found.sort((a, b) => b.score - a.score)) {
      if (results.childElementCount >= 10) break
      if (!term || score) {
        add(p.name, () => viewer.jump(p), 'map-pin')
        seen.add(clean(p.name))
      }
    }
    if (term) {
      for (const detail of closeups) {
        if (clean(detail[0]).includes(term) && results.childElementCount < 10) showDetail(detail)
      }
      for (const street of streets) {
        if (clean(street[0] + ' houses').includes(term) && results.childElementCount < 10)
          showStreet(street)
      }
      const list = [...city.streets, ...index.roads, ...index.places]
      const sorted = list
        .map(([name, x, z, cat, ur]) => {
          const n = clean(name)
          const score =
            n === term
              ? 4
              : n.startsWith(term)
                ? 3
                : n.includes(term)
                  ? 2
                  : ur && clean(ur).includes(term)
                    ? 1
                    : 0
          return { name, n, x, z, score, cat }
        })
        .filter((p) => p.score > 0)
        .sort((a, b) => b.score - a.score)
      for (const { name, n, x, z, cat } of sorted) {
        if (results.childElementCount >= 10) break
        if (!seen.has(n)) {
          add(name, () => viewer.locate(x, z, name), cat ? 'map-pin' : 'map')
          seen.add(n)
        }
      }
    }
    if (!results.children.length) results.innerHTML = '<p>No matching places or streets</p>'
    drawIcons()
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') document.querySelector<HTMLButtonElement>('#results button')?.click()
  }
  drawIcons()
}
start().catch((e) => {
  console.error(e)
  $('#loader').hidden = true
  $('#error').textContent =
    'The city could not load. Check your connection and WebGL support, then refresh.'
})
