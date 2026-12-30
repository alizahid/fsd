import { Batch, random, tree } from '../geometry'
import { sign } from '../signs'

// Both sites follow the rotated People's Colony street grid. In this frame +x runs
// southeast along Jaranwala Road and +z points out of the shops toward the road.
type Point = [number, number]
const tau = Math.PI * 2
const white = '#f8f4e7'
const steel = '#354556'
const concrete = '#d9d4c9'

export function site(b: Batch, seed: number, bearing = -0.735) {
  const cos = Math.cos(bearing),
    sin = Math.sin(bearing)
  const rng = random(seed)
  const at = (x: number, z: number): Point => [cos * x + sin * z, cos * z - sin * x]
  const pick = (colors: string[]) => colors[Math.floor(rng() * colors.length)]
  function put(
    kind: Parameters<Batch['add']>[0],
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    const [u, v] = at(x, z)
    b.add(kind, color, u, y, v, w, h, d, yaw + bearing, pitch, roll)
  }
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) {
    put('box', color, x, y, z, w, h, d, yaw)
  }
  function disk(color: string, x: number, y: number, z: number, width: number, h: number) {
    put('disk', color, x, y, z, width, h, width)
  }
  function panel(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg = white,
    yaw = 0,
  ) {
    const [u, v] = at(x, z)
    sign(b, text, u, y, v, w, h, bearing + yaw, bg, fg)
  }
  function plant(x: number, z: number, h: number) {
    const [u, v] = at(x, z)
    tree(b, u, v, h, rng)
  }
  function strip(a: Point, e: Point, color: string, y: number, width: number, h: number) {
    const dx = e[0] - a[0],
      dz = e[1] - a[1]
    box(color, a[0] + dx / 2, y, a[1] + dz / 2, Math.hypot(dx, dz) + 0.04, h, width, Math.atan2(-dz, dx))
  }
  function fill(points: Point[], color: string, y: number) {
    b.polygon(
      points.flatMap(([x, z]) => at(x, z)),
      y,
      color,
    )
  }
  function lamp(x: number, z: number) {
    put('drum', steel, x, 3.1, z, 0.13, 6.2, 0.13)
    box(steel, x, 6.17, z, 2.4, 0.14, 0.14)
    for (const s of [-1, 1]) {
      box('#506571', x + s * 1.31, 6.15, z, 0.84, 0.24, 0.46)
      box('#fff1b7', x + s * 1.31, 6.02, z, 0.75, 0.06, 0.4)
    }
  }
  function person(x: number, z: number) {
    const h = 1.52 + rng() * 0.31
    const cloth = pick(['#254766', '#eee6d2', '#c9463d', '#53877c', '#fff4d4', '#805372', '#b78c4e'])
    const skin = pick(['#b5784c', '#885032', '#cc9068'])
    for (const d of [-0.11, 0.11]) box(steel, x + d, h * 0.24, z + d * 0.6, 0.17, h * 0.46, 0.17)
    put('drum', cloth, x, h * 0.59, z, 0.47, h * 0.5, 0.35)
    put('ball', skin, x, h * 0.91, z, 0.36, 0.4, 0.36)
    put('ball', rng() > 0.3 ? '#372e2c' : cloth, x, h * 0.98, z, 0.37, 0.23, 0.38)
  }
  function car(x: number, z: number, yaw = 0) {
    const paint = pick([white, white, '#d0d3d2', '#334454', '#abbec5', '#277784', '#a04439', '#b0ae9a'])
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    const length = 3.6 + rng() * 0.9
    box('#393e44', x, 0.44, z, 1.7, 0.4, length - 0.35, yaw)
    box(paint, x, 0.89, z, 1.86, 0.7, length, yaw)
    box('#315065', x, 1.36, z, 1.7, 0.58, length * 0.67, yaw)
    box(paint, x, 1.66, z, 1.67, 0.12, length * 0.52, yaw)
    for (const s of [-1, 1]) {
      box(
        '#b22620',
        x + s * 0.59 * dz + (length * dx) / 2,
        1,
        z - s * 0.59 * dx + (length * dz) / 2,
        0.48,
        0.16,
        0.08,
        yaw,
      )
      box(paint, x + s * 0.84 * dz, 1.4, z - s * 0.84 * dx, 0.08, 0.53, 0.12, yaw)
    }
  }
  return { at, rng, pick, put, box, disk, panel, plant, strip, fill, lamp, car, person }
}

export function kohinoor(b: Batch) {
  const { rng, pick, put, box, panel, plant, lamp, car, person } = site(b, 417)
  const bottle = '#006742',
    gold = '#f5c74d',
    aluminium = '#bdc3c1'
  const glass = ['#35596b', '#3d6574', '#4c788a', '#4f7881', '#395e6e']

  // Set each volume back independently. The narrow service slots between plots
  // and two-sided parapets keep the shops legible when viewed from above.
  function shell(x: number, front: number, w: number, h: number, d: number, color: string) {
    const z = front - d / 2
    box(color, x, h / 2, z, w, h, d)
    box('#a6a6a2', x, h + 0.03, z, w, 0.1, d)
    for (const s of [-1, 1]) {
      box(color, x, h + 0.46, z + s * (d / 2 - 0.16), w, 0.92, 0.32)
      box(white, x, h + 0.94, z + s * (d / 2 - 0.16), w + 0.1, 0.13, 0.46)
      const end = x + s * (w / 2 - 0.18)
      box(color, end, h + 0.46, z, 0.36, 0.92, d)
      box(white, end, h + 0.94, z, 0.5, 0.13, d)
      for (let level = 3; level < h - 1.2; level += 3.65) {
        for (let j = 4; j < d - 2; j += 5.5) {
          box(steel, end + s * 0.2, level, front - j, 0.12, 1.74, 2.9)
          box(aluminium, end + s * 0.22, level, front - j, 0.16, 1.72, 0.12)
          box(white, end + s * 0.47, level + 0.98, front - j, 0.97, 0.2, 3.35)
        }
        box('#5c7180', x, level, front - d, w - 4, 1.5, 0.14)
        for (let a = 2; a < w - 1; a += 4.2)
          box(color, x - w / 2 + a, level, front - d - 0.12, 0.36, 1.7, 0.24)
      }
    }
    // Plant rooms, condenser grilles, raised water tanks and tilted panel rails.
    for (const s of [-1, 1]) {
      const u = x + s * (w * 0.34)
      box('#c6c0af', u, h + 1.67, front - d + 6, 7.5, 3.4, 9)
      box(white, u, h + 3.47, front - d + 6, 7.95, 0.23, 9.4)
      box(steel, u, h + 1.23, front - d + 10.55, 1.6, 2.45, 0.15)
      for (const dx of [-1.63, 1.63]) {
        put('drum', '#d3d8d0', u + dx, h + 4.48, front - d + 6, 2.5, 1.8, 2.5)
        put('drum', '#587483', u + dx, h + 5.41, front - d + 6, 2.2, 0.14, 2.2)
      }
      for (let j = 0; j < 4; j++) {
        const v = z + j * 3.65 - 5
        box('#e0e1da', u, h + 0.8, v, 4.3, 1.47, 3.1)
        box('#60676b', u, h + 0.84, v + 1.54, 3.96, 0.97, 0.09)
        for (const k of [-1, 1]) put('drum', '#576267', u + k, h + 1.57, v, 1.64, 0.1, 1.64)
      }
    }
    const n = Math.floor((w * (x > 58 ? 0.36 : 0.43)) / 2)
    for (let j = 0; j < (x < 0 ? 4 : 6); j++)
      for (let i = 0; i < n; i++) {
        const px = x + (i - (n - 1) / 2) * 2,
          pz = z + j * 4 - (x < 0 ? 6 : 11)
        put('box', aluminium, px, h + 0.95, pz, 2, 0.17, 3.36, 0, 0.26)
        put('box', '#34516c', px, h + 1.06, pz, 1.88, 0.09, 3.24, 0, 0.26)
        if (j === 0 || j === 3) box(steel, px, h + 0.47, pz, 0.12, 0.98, 0.15)
      }
    box('#768a91', x, h + 0.37, front - 10, w * 0.6, 0.68, 5)
    for (let i = 0; i < w * 0.6; i += 2.25)
      box('#c4e0df', x - w * 0.3 + i + 0.7, h + 0.74, front - 10, 1.64, 0.1, 4.8)
  }

  function glazing(x: number, y: number, z: number, w: number, h: number, n: number) {
    box(steel, x, y, z, w, h, 0.3)
    for (let i = 0; i < n; i++) {
      const p = x - w / 2 + ((i + 0.5) * w) / n
      box(pick(glass), p, y, z + 0.17, w / n - 0.14, h - 0.17, 0.11)
      box('#86a1a8', p, y + h * 0.33, z + 0.232, w / n - 0.18, h * 0.16, 0.04)
    }
    box(white, x, y - h * 0.5, z + 0.19, w + 0.16, 0.17, 0.67)
  }
  function steps(x: number, z: number, w: number) {
    for (let i = 0; i < 6; i++)
      box(i % 2 ? '#d9d5d0' : '#c9c4bc', x, 0.22 + i * 0.165, z + (5 - i) * 0.4, w, 0.39, 0.42)
    for (const side of [-1, 1]) {
      const u = x + (side * w) / 2
      put('box', steel, u, 1.56, z + 1, 0.09, 0.11, 2.56, 0, 0.39)
      for (let j = 0; j <= 2; j++) box(steel, u, 1.48 - j * 0.41, z + j, 0.083, 0.91, 0.083)
    }
  }

  // Center Point Plaza. Two adjoining mapped volumes flank the entrance.
  shell(-17.7, 0, 36.4, 15.85, 62, '#d4c9b4')
  shell(31.8, -1.45, 53, 17.5, 63.4, '#d5cfbf')
  box(white, 4, 0.13, 7, 96, 0.24, 12)
  for (let x = -42; x < 51; x += 2.3) box('#bbbcb5', x, 0.26, 6, 0.043, 0.04, 10)
  for (const [x, w, z] of [
    [-17.7, 35.5, 0.51],
    [31.8, 52.2, -0.94],
  ]) {
    glazing(x, 3.26, z, w, 5.37, Math.round(w / 2))
    for (const y of [8.55, 12.44]) glazing(x, y, z, w, 3.63, Math.round(w / 2.8))
    for (const level of [6.23, 10.38, 14.7]) box(white, x, level, z, w + 0.64, 0.51, 1.93)
    for (let i = -w / 2; i < w / 2 + 0.2; i += w / 6) {
      box(concrete, x + i, 7.6, z + 0.4, 0.87, 14.9, 0.9)
      box(white, x + i, 7.6, z + 0.88, 0.55, 14.9, 0.18)
    }
    box(bottle, x, 6, z + 1.03, w, 0.8, 0.36)
    box(gold, x, 6.47, z + 1.05, w, 0.17, 0.45)
  }

  // Recessed vestibule, broad green fascia, gold reveal and cantilevered canopy.
  box('#ddd8c6', 2, 10.6, -4, 22, 21.2, 14)
  box('#1a393e', 2, 5.15, 3.05, 17.9, 9.6, 1.32)
  glazing(2, 4.5, 3.8, 15.8, 6.1, 9)
  for (let i = 0; i < 5; i++) {
    const u = 2 + (i - 2) * 2.63
    box('#233f46', u, 3.1, 4.05, 2.49, 3.5, 0.22)
    box('#507785', u, 3.19, 4.21, 2.15, 3.25, 0.14)
    box(aluminium, u, 3.07, 4.34, 0.11, 3.45, 0.13)
    box(gold, u, 2.84, 4.39, 2.27, 0.14, 0.06)
  }
  for (const s of [-1, 1]) {
    const u = 2 + s * 10.2
    box(white, u, 10.6, 3, 0.95, 21.4, 2.96)
    box(bottle, u, 10.6, 4.5, 0.29, 21, 0.14)
    box('#7b857e', 2 + s * 7.83, 3.46, 7.1, 0.34, 5.15, 0.32)
    for (let j = 0; j < 4; j++) box(white, 2 + s * (9.6 + j * 0.68), 14.9, 3.62, 0.28, 11.6, 1.15)
  }
  box('#a3b8ac', 2, 6.05, 5.8, 19.8, 0.5, 5.56)
  box(bottle, 2, 6.1, 8.59, 19.92, 0.63, 0.21)
  box(gold, 2, 6.48, 8.55, 19.94, 0.14, 0.24)
  box(concrete, 2, 0.62, 5.25, 19.48, 1.31, 2.55)
  steps(2, 6.59, 18.6)
  box(bottle, 2, 14, 4.05, 22.85, 12.66, 1.21)
  for (const y of [7.74, 20.26]) box(gold, 2, y, 4.72, 23, 0.24, 0.28)
  panel('AL-FATAH', 2, 14.9, 4.73, 22.42, 5.23, bottle)
  panel('SINCE 1941', 2, 11.21, 4.74, 13.6, 1.79, bottle, gold)
  panel('CENTER POINT', 2, 21.36, 3.24, 16.75, 1.94, steel)
  box(white, 2, 22.41, 3, 18.62, 0.19, 1.1)
  for (const u of [-24, 28]) {
    box(white, u, 11.11, 2, 17.61, 8, 0.59)
    box('#ecd2b7', u, 11.11, 2.34, 16.99, 7.41, 0.16)
    // A pair of graphic advertising boards on the window band.
    for (let j = -1; j < 2; j++) {
      const tone = ['#d65f43', '#417984', '#d39322'][j + 1]
      box(tone, u + j * 5, 10.14, 2.45, 4.18, 4.67, 0.08)
      box(white, u + j * 5, 12.87, 2.47, 2.61, 0.79, 0.09)
      box('#e5b891', u + j * 5, 10.25, 2.54, 3.25, 1.5, 0.045)
    }
  }
  panel('SITTINGS', -24, 4.92, 1.94, 13.8, 1.72, steel)

  // Do Burj retail frontage. Storefront order follows mapped shop nodes.
  shell(-116, 0.36, 90, 18.8, 61.8, '#b8b9b6')
  for (const h of [10.3, 14.41, 17.43]) glazing(-116, h, 0.79, 89, 2.74, 34)
  for (let i = 0; i <= 10; i++) box('#d9d8d1', -160 + i * 8.8, 12.72, 1.29, 0.84, 12.55, 1.47)
  for (const h of [8.2, 12.47, 16, 19.81]) box(white, -116, h, 1, 90.4, 0.38, 2.44)
  const stores = [
    ['IDEAS', '#323945'],
    ['ALKARAM', '#335459'],
    ['BATA', '#c63935'],
    ['DO BURJ', '#303947'],
    ['KHAADI', '#bc6628'],
    ['KAYSERIA', '#753c54'],
  ]
  for (const [i, [text, tone]] of stores.entries()) {
    const x = -153.5 + 15 * i
    glazing(x, 3.61, 1, 14, 4.9, 7)
    panel(text, x, 6.87, 1.88, 14.13, 2.16, tone)
    box(tone, x, 7.98, 1.33, 14.45, 0.21, 1.78)
    box('#e1dccf', x, 0.68, 1.91, 14, 1.19, 1.8)
    steps(x, 2.95, 11.84)
  }
  for (let i = 0; i < 9; i++) {
    const x = -155.58 + i * 9.89
    for (const d of [-1, 1]) put('box', white, x, 10.37, 2.04, 10.48, 0.27, 0.27, 0, 0, d * 0.369)
  }
  // RCG's three vertical fashion boards.
  shell(78, -1.14, 31.7, 20.35, 61.9, '#aeb7b7')
  glazing(78, 3.03, -0.74, 30.5, 5.46, 13)
  panel('RCG', 78, 6.91, 0.26, 31, 3.03, '#342735', '#efded2')
  for (const [i, bg] of ['#b3c9d4', '#d8aa6f', '#9199ac'].entries()) {
    const x = 68 + i * 10
    box(white, x, 14.65, -0.55, 10, 12.43, 0.88)
    box(bg, x, 14.65, 0.08, 9.75, 11.86, 0.4)
    const cloth = ['#27313e', '#f5ecdf', '#766983'][i]
    put('disk', '#b0785a', x, 17.64, 0.38, 1.65, 0.14, 1.65, 0, Math.PI / 2)
    put('disk', '#3f3331', x, 18.2, 0.39, 1.63, 0.17, 1.63, 0, Math.PI / 2)
    put('cone', cloth, x, 14.46, 0.49, 5.69, 6.77, 0.25)
    for (const q of [-1, 1])
      put('box', cloth, x + q * 1.64, 15.36, 0.45, 0.84, 3.49, 0.19, 0, 0, q * 0.42)
    if (i === 1) put('box', '#f4c229', x, 14.54, 0.72, 1.24, 6.66, 0.1, 0, 0, -0.52)
    panel(['MOTIFZ', 'STYLE', 'EDENROBE'][i], x, 10.16, 0.48, 9.06, 1.64, cloth)
  }
  shell(118, -1, 36.8, 12.8, 63.7, '#b67c58')
  for (const h of [2.63, 9.1]) glazing(118, h, -0.8, 35.7, 4.62, 15)
  for (const [i, label] of ['BURGER KING', 'PIZZA HUT'].entries()) {
    const x = 109 + i * 18
    panel(label, x, 5.7, 0.13, 17.95, 2.28, i ? '#a4272a' : '#d06132')
    put('box', i ? '#ab392f' : '#e0af53', x, 7.45, 0.66, 17.7, 0.32, 3.06, 0, 0.24)
    for (let j = -2; j <= 2; j++) box('#ddc4a0', x + j * 3.44, 9.91, 0.15, 0.24, 6.12, 1.13)
  }

  // Preserve the service lanes between the visitor car park and Jaranwala Rd.
  for (const [a, end, z] of [
    [-159, -72, 9],
    [-41, 49, 19.49],
    [52, 126, 18.41],
  ]) {
    box('#8b8d8c', (a + end) / 2, 0.095, z, end - a, 0.19, 6.45)
    for (let i = a + 0.4; i < end - 2.53; i += 2.82) {
      box(white, i, 0.21, z, 0.092, 0.027, 5.36)
      if (rng() > 0.28) car(i + 1.41, z, (rng() - 0.5) * 0.09)
    }
    for (let x = a + 2; x < end; x += 19) {
      lamp(x, z - 3.45)
      box('#aa886c', x + 1, 0.52, z - 3.38, 1.58, 1, 1.4)
      plant(x + 1, z - 3.4, 4.4 + rng() * 2.03)
    }
  }
  for (const origin of [-29, 25, 76, 107]) {
    for (let i = 0; i < 8; i++) {
      const x = origin + i * 1.07,
        z = 7.41 + rng() * 0.36
      for (const k of [-1, 1])
        put('drum', '#353942', x, 0.42, z + k * 0.61, 0.61, 0.15, 0.61, Math.PI / 2, 0, Math.PI / 2)
      box(pick(['#af3430', steel, '#437793']), x, 0.76, z, 0.41, 0.54, 1.17)
      box('#262d35', x, 1.01, z + 0.21, 0.44, 0.19, 0.81)
      box(steel, x, 1.24, z - 0.51, 0.67, 0.12, 0.13)
    }
  }
  for (let i = 0; i < 41; i++) person(-37 + rng() * 81, 9.45 + rng() * 1.63)
  for (let i = 0; i < 24; i++) person(57 + rng() * 72, 3.4 + rng() * 2.42)
}

// The D-shaped parcel is split into Radio Pakistan on the northwest and the
// public garden on the southeast. Coordinates follow the two OSM boundaries.
export function dground(b: Batch) {
  const { rng, pick, put, box, disk, panel, fill, strip, plant, lamp, car, person } = site(b, 10193)
  const park: Point[] = [
    [-80, -73],
    [48, -74],
    [127, -71],
    [137, -53],
    [142, -16],
    [129, 14],
    [113, 41],
    [98, 59],
    [79, 74],
    [65, 82],
    [36, 93],
    [5, 101],
    [-34, 102],
    [-79, 81],
  ]
  const pbc: Point[] = [
    [-178, -71],
    [-80, -73],
    [-79, 81],
    [-107, 70],
    [-120, 60],
    [-149, 28],
    [-165, 3],
    [-175, -30],
  ]
  const walk: Point[] = [
    [-71, -58],
    [-67, -65],
    [119, -65],
    [127, -54],
    [133, -19],
    [122, 11],
    [107, 35],
    [92, 52],
    [73, 66],
    [50, 78],
    [30, 85],
    [4, 92],
    [-31, 94],
    [-63, 79],
    [-70, 72],
    [-71, -58],
  ]
  const brick = '#b27957',
    path = '#e8d7b3'
  fill(park, '#92b363', 0.13)
  fill(pbc, '#9db770', 0.12)

  function boundary(poly: Point[], high: boolean, omit: number) {
    for (let i = 0; i < poly.length; i++) {
      if (i === omit) continue
      const a = poly[i],
        e = poly[(i + 1) % poly.length]
      if (high) strip(a, e, '#d2ae84', 0.94, 0.38, 1.79)
      else {
        strip(a, e, '#e0c38b', 0.28, 0.46, 0.45)
        for (const y of [0.73, 1.27]) strip(a, e, '#305140', y, 0.12, 0.1)
      }
      const n = Math.ceil(Math.hypot(a[0] - e[0], a[1] - e[1]) / (high ? 7 : 4))
      for (let j = 0; j < n; j++) {
        const x = a[0] + ((e[0] - a[0]) * j) / n,
          z = a[1] + ((e[1] - a[1]) * j) / n
        box(
          high ? brick : '#476249',
          x,
          high ? 1 : 0.76,
          z,
          high ? 0.55 : 0.19,
          high ? 2 : 1.34,
          high ? 0.55 : 0.19,
        )
      }
    }
  }
  boundary(pbc, true, -1)
  boundary(park, false, 11)
  const paths: Point[][] = [
    walk,
    [
      [1, -74],
      [1, 101],
    ],
    [
      [-71, 7],
      [131, 7],
    ],
    [
      [-14, 5],
      [-42, 27],
      [-51, 51],
      [-59, 78],
    ],
    [
      [17, 12],
      [69, -23],
      [116, -36],
      [137, -41],
    ],
    [
      [17, 2],
      [58, 38],
      [69, 62],
      [78, 73],
    ],
  ]
  for (let j = 0; j < paths.length; j++) {
    const p = paths[j]
    const w = j === 0 ? 4.4 : j > 2 ? 2.6 : 5
    for (let i = 1; i < p.length; i++) {
      const y = 0.146 + j * 0.011
      strip(p[i - 1], p[i], j ? path : '#cd9264', y, w, 0.022)
      disk(j ? path : '#cd9264', p[i][0], y, p[i][1], w, 0.036)
    }
  }
  // Plaza, circular fountain and a ring of clipped hedges.
  disk('#ead4b0', 1, 0.22, 7, 47, 0.09)
  disk('#c8926f', 1, 0.27, 7, 34, 0.08)
  disk('#f4e1bc', 1, 0.34, 7, 31, 0.1)
  disk('#d7b694', 1, 0.66, 7, 20, 0.78)
  disk('#6ab9bf', 1, 1.05, 7, 18, 0.13)
  for (let i = 0; i < 36; i++) {
    const a = (tau * i) / 36,
      x = Math.sin(a),
      z = Math.cos(a)
    if (i % 9 > 1 && i % 9 < 8)
      put('bush', i % 3 ? '#538749' : '#739b44', 1 + x * 21, 0.94, 7 + z * 21, 3.95, 1.67, 2.4, a)
    if (i % 3 === 0) {
      put('drum', '#c2f3ed', 1 + x * 5, 2.44, 7 + z * 5, 0.18, 3.3, 0.17, a, 0.49)
      put('bush', '#ddf9ef', 1 + x * 5.81, 3.91, 7 + z * 5.81, 0.54, 0.54, 0.54)
    }
    if (i % 9 === 4) {
      const u = 1 + x * 14,
        v = 7 + z * 14
      box('#8c5b3e', u, 0.95, v, 5, 0.31, 1.18, a)
      box('#916348', u + x * 0.42, 1.41, v + z * 0.42, 5, 0.84, 0.23, a)
      for (const s of [-1, 1]) box(steel, u + z * 1.91 * s, 0.63, v - x * 1.91 * s, 0.31, 0.65, 0.93, a)
    }
  }
  disk(white, 1, 1.86, 7, 3.9, 1.71)
  disk(white, 1, 2.74, 7, 5.21, 0.4)
  disk('#c9f1ea', 1, 4.36, 7, 0.49, 3.81)
  put('bush', '#c6ecea', 1, 6.4, 7, 1.48, 1.2, 1.37)
  // Miniature monuments in separate lawns.
  for (const [x, z] of [
    [-33, -25],
    [49, -32],
    [29, 50],
  ]) {
    disk('#e6c79b', x, 0.31, z, 24, 0.34)
    disk('#76914b', x, 0.51, z, 20, 0.15)
    disk('#f2daa9', x, 0.65, z, 16, 0.23)
    for (let i = 0; i < 20; i++) {
      const a = (tau * i) / 20
      put(
        'ball',
        pick(['#da643f', '#ed9864', '#f3c255', '#ad3f62']),
        x + Math.sin(a) * 9,
        0.98,
        z + Math.cos(a) * 9,
        1.8,
        0.92,
        1.8,
      )
    }
  }
  // Connect the monument plinths to the intersecting walks.
  strip([-24, -24], [1, -24], path, 0.23, 2.76, 0.046)
  strip([48, -22], [50, -10], path, 0.23, 2.76, 0.046)
  strip([18, 50], [1, 50], path, 0.23, 2.76, 0.046)
  // Minar-e-Pakistan, with its flared base and ring balconies.
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    box(white, -33, 1.12, -25, 13.5, 0.9, 5, a)
    put(
      'box',
      white,
      -33 + 3.28 * Math.sin(a),
      3.78,
      -25 + 3.28 * Math.cos(a),
      0.67,
      6.21,
      0.61,
      a,
      -0.64,
    )
  }
  put('cone', '#e7e5cd', -33, 9.87, -25, 5.55, 17, 5.55)
  put('drum', white, -33, 12, -25, 1.91, 12.35, 1.91)
  for (const [y, w] of [
    [6, 5.38],
    [8.12, 4.1],
    [12.7, 3.8],
    [15.93, 3.5],
    [17.6, 2.7],
  ]) {
    disk('#417061', -33, y, -25, w, 0.74)
    disk(white, -33, y + 0.48, -25, w + 0.2, 0.31)
  }
  put('cone', white, -33, 18.96, -25, 2.05, 2.36, 2.05)
  put('drum', steel, -33, 20.79, -25, 0.14, 2.43, 0.14)
  // Mazar-e-Quaid.
  box(white, 49, 1.04, -32, 12, 0.75, 12)
  box('#f9f7e7', 49, 4.38, -32, 9.5, 6.3, 9.5)
  box('#f1dfc6', 49, 7.62, -32, 9.88, 0.33, 9.88)
  put('bush', white, 49, 7.91, -32, 7.72, 6.83, 7.72)
  for (let j = 0; j < 4; j++) {
    const a = (tau * j) / 4,
      u = 49 + 4.78 * Math.sin(a),
      v = -32 + 4.78 * Math.cos(a)
    box('#627379', u, 3.58, v, 2.83, 4.44, 0.13, a)
    put('drum', '#627379', u, 5.62, v, 2.83, 0.16, 2.83, a, Math.PI / 2)
  }
  // Gateway on the southern lawn.
  for (const s of [-1, 1]) {
    box(brick, 29 + 4.33 * s, 4.49, 50, 3.4, 7.68, 3.65)
    box(white, 29 + 4.33 * s, 8.43, 50, 4.16, 0.46, 4.1)
    put('bush', '#ba674d', 29 + 4.33 * s, 8.88, 50, 3.7, 3.72, 3.71)
    box('#704631', 29 + 4.33 * s, 4.34, 51.86, 1.56, 4.9, 0.21)
  }
  box(brick, 29, 7.65, 50, 6.48, 1.53, 3.35)
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * (i + 0.5)) / 14
    put('box', white, 29 + 2.92 * Math.cos(a), 4.74 + 2.87 * Math.sin(a), 50, 0.66, 0.74, 3.78, 0, 0, a)
  }
  // Trees along the outer boundary and in the grass between the footpaths.
  const outer: Point[] = [
    [-75, -65],
    [121, -69],
    [131, -50],
    [137, -18],
    [126, 12],
    [109, 39],
    [91, 59],
    [64, 76],
    [35, 88],
    [8, 96],
    [-32, 99],
    [-75, 77],
    [-75, -65],
  ]
  for (let j = 1; j < outer.length; j++) {
    const a = outer[j - 1],
      e = outer[j],
      n = Math.ceil(Math.hypot(a[0] - e[0], a[1] - e[1]) / 9)
    for (let i = 0; i < n; i++) {
      const x = a[0] + ((e[0] - a[0]) * i) / n,
        z = a[1] + ((e[1] - a[1]) * i) / n
      if (Math.abs(x) < 7 || Math.abs(z - 7) < 4) continue
      plant(x, z, 5 + rng() * 7)
      if (i % 3 === 1) lamp(x + 1.46, z)
    }
  }
  for (const [x, z] of [
    [-49, -42],
    [-22, -49],
    [-55, -9],
    [23, -44],
    [83, -49],
    [109, -18],
    [101, 22],
    [80, 42],
    [22, 71],
    [-28, 66],
    [-20, 39],
    [-53, 19],
  ]) {
    for (let i = 0; i < 4; i++) plant(x + rng() * 13 - 6, z + rng() * 9 - 4, 4 + rng() * 6)
  }
  // The formal paths alternate shaded seating and small flowering beds.
  for (const x of [-53, -34, -18, 18, 44, 58, 83, 99, 114]) {
    const z = -61
    box('#886042', x, 0.77, z, 3.42, 0.27, 1.01)
    box('#926445', x, 1.15, z + 0.38, 3.42, 0.76, 0.24)
    for (const dx of [-1.39, 1.39]) box(steel, x + dx, 0.36, z, 0.33, 0.74, 0.67)
    box('#60864a', x, 0.53, z + 2, 8, 0.93, 1.56)
    for (let i = 0; i < 8; i++)
      put('ball', pick(['#f2b439', '#e49341', '#c84452']), x - 3.6 + i, 0.99, z + 2, 1.17, 0.66, 0.83)
  }
  for (const s of [-1, 1]) {
    for (const [z0, count] of [
      [-58, 7],
      [33, 13],
    ]) {
      for (let i = 0; i < count; i++) {
        const z = z0 + i * 4.56
        if ([50, -24].some((c) => Math.abs(c - z) < 2.6)) continue
        put('bush', i % 2 ? '#467645' : '#76a247', 1 + s * 4.18, 1.13, z, 1.85, 2.19, 3.01)
        if (i % 4 === 0) lamp(1 + s * 6.21, z)
      }
    }
  }
  // Open-sided gazebo with octagonal roof and perimeter benches.
  const gx = 80,
    gz = 22
  disk(path, gx, 0.31, gz, 16, 0.32)
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8,
      x = gx + Math.sin(a) * 5.35,
      z = gz + Math.cos(a) * 5.35
    put('drum', '#97653e', x, 2.6, z, 0.42, 4.51, 0.42)
    if (i % 2 === 0)
      box(
        '#986a41',
        gx + Math.sin(a + 0.39) * 4.27,
        1.08,
        gz + Math.cos(a + 0.39) * 4.27,
        3.81,
        0.34,
        0.94,
        a + 0.39,
      )
  }
  put('cone', '#396f55', gx, 6.89, gz, 15.43, 4.86, 15.43)
  put('cone', '#65a361', gx, 7.27, gz, 13.74, 4.92, 13.74)
  put('ball', '#dba650', gx, 9.94, gz, 0.86, 0.96, 0.86)
  strip([gx, 15], [gx, 7], path, 0.22, 2.61, 0.036)
  for (let i = 0; i < 37; i++) {
    const z = rng() > 0.5 ? 40 + rng() * 52 : -58 + rng() * 35
    person(i % 2 ? 1 + rng() * 3 - 1.5 : rng() * 174 - 61, i % 2 ? z : -65 + rng() * 2)
  }
  box('#405a47', 1, 2.05, 101.48, 17.7, 3.21, 0.74)
  panel('D GROUND', 1, 2.05, 101.96, 17, 2.69, '#375846')
  for (const s of [-1, 1]) box(white, 1 + 9 * s, 1.95, 101.48, 0.61, 3.66, 1.23)

  // Radio Pakistan's OSM polygon describes the entire compound, including grass.
  // Reconstruct the smaller broadcast studios from Microsoft footprint clusters.
  box('#b5ad9b', -128, 0.22, -10, 69, 0.14, 7.2)
  box('#bcaf98', -159, 0.22, -41, 6.4, 0.15, 60)
  for (const [x, z, w, d, h] of [
    [-143.7, -29, 19.7, 18, 7.9],
    [-125, -24, 9.56, 24, 9.24],
    [-107, -30.2, 18.37, 16.17, 7.9],
    [-118.5, -26.1, 4.15, 9, 4.77],
    [-166, -29, 8.7, 10.8, 4.1],
    [-162, -19, 6.7, 8.7, 4.1],
    [-170, -46.1, 6, 17.72, 3.77],
  ]) {
    box('#b97450', x, h * 0.5, z, w, h, d)
    for (const edge of [-1, 1]) {
      const face = z + edge * d * 0.5
      for (let i = -w / 2 + 2; i < w * 0.5 - 0.6; i += 3.45) {
        for (let y = 2.47; y < h; y += 3.52) {
          box(steel, x + i, y, face, 2.26, 1.95, 0.21)
          box(white, x + i, y, face + edge * 0.17, 0.12, 1.98, 0.19)
          box(white, x + i, y + 1.09, face, 2.8, 0.18, 1.61)
        }
      }
    }
    box(white, x, h, z, w + 0.63, 0.33, d + 0.63)
    box('#b4b5b1', x, h + 0.18, z, w - 0.83, 0.22, d - 0.83)
    box('#afb8b6', x, h + 0.98, z, 2.6, 1.69, 2.15)
  }
  box('#486457', -125, 9.23, -12.03, 18.67, 2.5, 0.76)
  panel('RADIO PAKISTAN', -125, 9.28, -11.58, 18.17, 2.22, '#294f44')
  for (let i = 0; i < 7; i++) if (i !== 3) car(-149 + 6 * i, -3)
  for (let i = 0; i < 9; i++) plant(-165 + i * 9.6, -58 + rng() * 5, 7 + rng() * 6)
  for (const [x, z] of [
    [-147, 18],
    [-128, 37],
    [-112, 57],
    [-99, 54],
    [-87, 62],
    [-87, 34],
    [-89, 17],
    [-92, -9],
    [-87, -40],
    [-141, 7],
  ])
    plant(x, z, 7 + rng() * 5.51)
  // Slender red and white FM lattice mast with a beacon.
  for (let i = 0; i < 10; i++) {
    const y = 2.8 + i * 5.48,
      c = i % 2 ? '#c84436' : white
    for (let k = 0; k < 4; k++) {
      const a = (tau * k) / 4,
        x = -117 + 1.55 * Math.sin(a),
        z = 14 + 1.55 * Math.cos(a)
      box(c, x + 1.55 * Math.cos(a), y, z - 1.55 * Math.sin(a), 0.29, 5.57, 0.29)
      put('box', c, x, y, z, 0.17, 6.34, 0.17, a, 0, (i % 2 ? 1 : -1) * 0.51)
      box(c, x, y + 2.73, z, 3.2, 0.21, 0.22, a)
    }
  }
  box(white, -117, 55, 14, 4.17, 0.44, 4.17)
  put('drum', steel, -117, 57.22, 14, 0.28, 4.5, 0.28)
  put('bush', '#cf413c', -117, 59.47, 14, 0.82, 0.82, 0.82)

  // Two opposite corners of the junction beyond the park. Paradise's rounded
  // curtain wall is a stylised reading of the developer's published design.
  const brass = '#cf9a53',
    green = '#236865'
  box('#b6a787', 142, 20.05, -137.4, 25.4, 40.1, 51.6)
  box('#d5c3a9', 142, 8, -132.7, 27.4, 15.9, 55.8)
  for (let j = 0; j < 11; j++) {
    const base = j * 3.62,
      shade = pick(['#2e736d', '#417e78', '#2e686a', '#26706e'])
    const r = j < 4 ? 12.5 : 11.6
    put('disk', shade, 142, base + 1.85, -114.5, 2 * r, 3.62, 2 * r)
    put('disk', j % 3 ? brass : concrete, 142, base + 3.54, -114.5, 2 * r + 0.42, 0.29, 2 * r + 0.42)
    for (let k = -5; k <= 5; k++) {
      const a = (k * Math.PI) / 11
      box('#e3c99c', 142 + r * Math.sin(a), base + 1.83, -114.5 + r * Math.cos(a), 0.17, 3.48, 0.19, a)
    }
    for (const side of [-1, 1]) {
      const x = 142 + side * (j < 4 ? 13.78 : 12.78)
      box(green, x, base + 1.78, -137.4, 0.21, 2.87, 48.8)
      for (let i = 0; i < 12; i++)
        box(brass, x + side * 0.14, base + 1.81, -159 + i * 4.16, 0.32, 3.56, 0.22)
      box(white, x, base + 3.55, -137.4, 0.57, 0.2, 50)
    }
  }
  box(steel, 142, 41.17, -136, 11, 2.81, 17)
  for (const x of [134, 150]) put('drum', concrete, x, 41.7, -149, 3.65, 3.11, 3.65)
  box(green, 142, 39.61, -102.11, 22.31, 3.68, 1.26)
  panel('PARADISE TOWER', 142, 39.6, -101.35, 22, 3.34, green, '#ffdfa7')
  box(green, 142, 2.5, -101.8, 8.6, 5, 2.11)
  box(brass, 142, 5.17, -101, 12, 0.46, 4.2)

  // KFC's three red-and-white levels face the north-south branch of D Ground Road.
  box('#ecede5', 210, 6.42, -60, 21.5, 12.83, 11.8)
  for (let i = 0; i < 3; i++) {
    const h = i * 4.21
    box('#385463', 199.2, h + 1.81, -60, 0.26, 3.3, 11.6)
    box('#385463', 210, h + 1.81, -66, 21.28, 3.3, 0.22)
    for (let j = -2; j <= 2; j++) box(white, 199.05, h + 1.81, -60 + j * 2.01, 0.2, 3.21, 0.14)
    box('#ba292b', 199, h + 3.76, -60, 0.64, 0.98, 12.04)
    box('#ba292b', 210, h + 3.76, -66, 21.62, 0.98, 0.61)
    panel('KFC', 198.48, h + 3.79, -60, 5.71, 1.56, '#be272a', white, -Math.PI / 2)
  }
  for (let i = 0; i < 11; i++) box(i % 2 ? white : '#be272a', 198.11, 3.07, -65 + i, 2.46, 0.29, 1)
  box(steel, 209, 14, -60, 10.42, 2.33, 6.22)
  box('#be272a', 202.16, 14.26, -60, 0.6, 2.9, 10.41)
  panel('FUN AREA', 201.78, 14.25, -60, 10.39, 2.61, '#be272a', '#ffdf64', -Math.PI / 2)
}
