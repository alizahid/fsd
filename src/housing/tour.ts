import { city, type Place } from '../cities'
import { bearing, world } from './index'

// Offsets follow the district axes. Each view has a stable, shareable key.
function view(
  id: string,
  title: string,
  model: string,
  u: number,
  v: number,
  angle: number,
  distance: number,
  tilt: number,
  focusY: number,
) {
  return { id, title, model, ...world(u, v), yaw: bearing + angle, distance, tilt, focusY }
}
const gardens = [
  view('gate', 'Main gate', 'abdullah', -229, 2.6, -1.4, 49, 0.226, 4),
  view('junction', 'Gate and turn', 'abdullah', -243, -28, -1.97, 172, 0.84, 1),
  view('approach', 'Abdullah Gardens Road', 'abdullah', -335, -67, -1.63, 206, 0.56, 3),
  ...city.landmarks
    .filter((p) => ['mcdonalds', 'kfc'].includes(p.model))
    .map((p) => ({ ...p, id: p.model, title: p.name })),
  view('square', 'Sitara Square', 'mcdonalds', -861, 77, -2.43, 214, 0.76, 2),
  view('returns', 'Side and rear walls', 'ayesha', -130, 115, 0.67, 67, 0.46, 4),
  view('edge', 'Beyond the park', 'ayesha', -232, 551, -1.7, 150, 0.52, 4),
  view('terraces', 'Avenue terraces', 'ayesha', -141, 76, -1.24, 44, 0.25, 3.84),
  view('park', 'Ayesha park', 'ayesha', -39, 75, 2.02, 218, 0.64, 3),
  view('park-row', 'Park-facing homes', 'ayesha', -79, 119, 1.83, 44, 0.26, 3.7),
  view('mosque', 'Mosque courtyard', 'ayesha', -23, 141, 0.25, 70, 0.32, 8),
  view('lawns', 'Garden compounds', 'ayesha', 285, 122, -0.33, 157, 0.73, 4),
  view('roofs', 'Rooftops', 'ayesha', -180, 432, 0.8, 125, 0.95, 4),
  view('lane', 'Ayesha side street', 'ayesha', -209, 410, 0.01, 52, 0.078, 2.45),
  view('amina', 'Amina Block', 'amina', -88, -339, 0.32, 165, 0.58, 4),
  view('arcades', 'Amina verandas', 'amina', -77, -353, -1.95, 28, 0.26, 3.9),
  view('aerial', 'Above the avenue', 'ayesha', -97, 108, -0.78, 316, 0.54, 3),
  view('plan', 'Neighborhood plan', 'abdullah', 60, 135, 0, 2180, Math.PI / 2 - 0.00001, 0),
]
export function tour(visit: (p: Place, key?: string) => void, redraw: () => void) {
  const el = document.querySelector<HTMLElement>('#tour')!
  const select = el.querySelector('select')!
  const menus = new Map<string, typeof gardens>()
  if (city.blocks?.includes('abdullah')) menus.set('Abdullah Gardens', gardens)
  for (const [title, list] of Object.entries(city.tours ?? {})) {
    menus.set(
      title,
      list.map((item) => {
        const p = city.landmarks.find((place) => place.model === item.model)!
        return { ...p, ...item, title: item.title ?? p.name, id: item.id ?? p.model }
      }),
    )
  }
  let stops: typeof gardens = []
  function render(title: string, items: typeof gardens) {
    stops = items
    el.querySelector('small')!.textContent = title
    el.setAttribute('aria-label', title + ' tour')
    select.replaceChildren()
    const prefix = title + ' · '
    for (const [i, s] of stops.entries()) {
      const label = s.title.startsWith(prefix) ? s.title.slice(prefix.length) : s.title
      select.add(new Option(String(i + 1).padStart(2, '0') + '   ' + label, s.id))
    }
  }
  function go(index: number) {
    const s = stops[(index + stops.length) % stops.length]
    visit(
      city.landmarks.find((p) => p.model === s.model)!,
      s.id,
    )
  }
  select.onchange = () => go(select.selectedIndex)
  el.querySelector<HTMLButtonElement>('[data-prev]')!.onclick = () => go(select.selectedIndex - 1)
  el.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => go(select.selectedIndex + 1)
  el.querySelector<HTMLButtonElement>('[data-dismiss]')!.onclick = () => {
    el.hidden = true
    redraw()
  }
  return {
    el,
    nearby(x: number, z: number) {
      return stops.some((stop) => Math.hypot(x - stop.x, z - stop.z) < 950)
    },
    show(p: Place, key?: string) {
      const menu = [...menus].find(([, list]) => list.some((s) => s.model === p.model))
      if (!menu) {
        el.hidden = true
        return
      }
      if (menu[1] !== stops) render(...menu)
      const defaultId =
        ({ abdullah: 'gate', ayesha: 'park' } as Record<string, string>)[p.model] ?? p.model
      const stop =
        stops.find((s) => s.model === p.model && s.id === key) ??
        stops.find((s) => s.model === p.model && s.id === defaultId)
      el.hidden = !stop
      if (!stop) return
      select.value = stop.id
      return stop
    },
  }
}
