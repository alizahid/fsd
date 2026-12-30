import { Batch, random, tree } from '../geometry'

type Point = [number, number]
type Vertex = [number, number, number]
const pi = Math.PI
const bearing = -Math.atan2(420, 476)
const iron = '#374e4f',
  teak = '#a26a48',
  sand = '#ead7b6'
const sides = [-1, 1]

// Match the surveyed boulevard frame in blocks/abdullah.ts. Unlike the
// place models these gardens are inserted directly into the city batch.
export function greens(b: Batch) {
  garden(b, -72, -249.5, 156, 49, 0, 'amina')
  garden(b, 203, 86, 140, 56, pi / 2, 'east')
  garden(b, -149.5, 520, 109, 40, 0, 'southwest')
}

// Always measure along the longer garden axis. Keep trees, walks and seating
// close to the edges so the three central lawns remain open.
function garden(
  b: Batch,
  u: number,
  v: number,
  length: number,
  width: number,
  turn: number,
  kind: 'amina' | 'east' | 'southwest',
) {
  const x0 = 8586 + Math.cos(bearing) * u + Math.sin(bearing) * v
  const z0 = -3477 - Math.sin(bearing) * u + Math.cos(bearing) * v
  const yaw = bearing - turn,
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const east = kind === 'east',
    south = kind === 'southwest'
  const randomValue = random(east ? 1971 : south ? 551 : 1260)
  const pick = (colors: string[]) => colors[Math.floor(randomValue() * colors.length)]
  const X = length / 2,
    Z = width / 2
  const point = (x: number, z: number, y: number): Vertex => [x0 + c * x + s * z, y, z0 - s * x + c * z]
  const add = (
    k: Parameters<Batch['add']>[0],
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
  ) => {
    const [xx, , zz] = point(x, z, y)
    b.add(k, color, xx, y, zz, w, h, d, yaw + a, pitch)
  }
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) =>
    add('box', color, x, y, z, w, h, d, a)
  const stem = (color: string, x: number, y: number, z: number, w: number, h: number) =>
    add('drum', color, x, y, z, w, h, w)
  const grass = east ? '#89aa5e' : south ? '#8eae62' : '#92b366'
  const paving = east ? '#ba8264' : south ? '#d8bd93' : '#d0a98a'
  box(grass, 0, 0.094, 0, length - 0.22, 0.162, width - 0.22)

  // Construct parallel edges along the rounded path, including a narrow
  // curb on each side. Use a continuous ribbon to avoid cracks at bends.
  function contour(inset: number, extra: number): Vertex[] {
    const radius = (east ? 19 : south ? 5.1 : 8) + extra
    const cx = X - inset - radius + extra,
      cz = Z - inset - radius + extra
    const n = east ? 14 : south ? 1 : 7
    const path: Vertex[] = []
    for (let i = 0; i < 4; i++) {
      const a = i === 1 || i === 2 ? -cx : cx,
        d = i >= 2 ? -cz : cz
      for (let k = 0; k <= n; k++) {
        const t = ((i + k / n) * pi) / 2
        path.push(point(a + radius * Math.cos(t), d + radius * Math.sin(t), 0.213))
      }
    }
    return path
  }
  const inset = east ? 5.4 : south ? 4.92 : 5.3
  const half = east ? 1.25 : south ? 0.88 : 1.05
  const track = Z - inset
  const end = X - inset
  const bands = [-half - 0.18, -half, half, half + 0.18].map((delta) => contour(inset, delta))
  for (let j = 1; j < bands.length; j++) {
    const a = bands[j - 1],
      e = bands[j]
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length
      b.quad(a[i], e[i], e[k], a[k], j === 2 ? paving : sand)
    }
  }
  function connector(a: Point, e: Point, w: number) {
    const dx = e[0] - a[0],
      dz = e[1] - a[1]
    box(paving, a[0] + dx / 2, 0.206, a[1] + dz / 2, Math.hypot(dx, dz), 0.051, w, Math.atan2(-dz, dx))
  }
  function canopy(x: number, z: number, h: number) {
    const [xx, , zz] = point(x, z, 0)
    tree(b, xx, zz, h, randomValue)
  }
  function palm(x: number, z: number, h: number) {
    stem('#966c45', x, h * 0.5, z, 0.34, h)
    stem('#79653f', x, h - 0.29, z, 0.7, 0.83)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4
      add(
        'ball',
        i % 2 ? '#527b42' : '#72943d',
        x + 1.09 * Math.sin(a),
        h + (i % 2 ? -0.23 : 0.34),
        z + 1.09 * Math.cos(a),
        0.85,
        0.41,
        2.76,
        a,
        i % 2 ? 0.37 : -0.34,
      )
    }
  }
  function lantern(x: number, z: number) {
    stem(iron, x, 1.91, z, 0.119, 3.63)
    stem(iron, x, 0.46, z, 0.29, 0.71)
    stem(iron, x, 3.71, z, 0.52, 0.11)
    stem('#fff0c8', x, 4, z, 0.47, 0.51)
    add('cone', iron, x, 4.41, z, 0.83, 0.39, 0.83)
  }
  function seat(x: number, z: number, side: number) {
    for (const t of sides) box(iron, x + 0.82 * t, 0.45, z, 0.11, 0.56, 0.59)
    for (const t of sides) box(teak, x, 0.74, z + 0.158 * t, 2.17, 0.12, 0.28)
    for (const t of sides) box(teak, x, 1.12 + t * 0.13, z + 0.347 * side, 2.17, 0.215, 0.086)
    for (const t of sides) box(iron, x + 0.82 * t, 0.94, z + 0.39 * side, 0.096, 0.96, 0.096)
  }
  function flowerbed(x: number, z: number, w: number) {
    box('#bda388', x, 0.273, z, w, 0.25, 1.14)
    box('#59803d', x, 0.49, z, w - 0.18, 0.34, 1)
    const color = pick(['#d96266', '#f5af47', '#d87a9e', '#f5e5b6'])
    for (let i = 0; i < 8; i++) {
      add(
        'ball',
        i % 3 === 0 ? '#789b49' : color,
        x + ((i - 3.5) * (w - 0.61)) / 8,
        0.697,
        z + randomValue() * 0.26 - 0.13,
        0.58,
        0.41,
        0.53,
      )
    }
  }
  function walker(x: number, z: number) {
    const cloth = pick(['#cd846a', '#f2e7d8', '#405e6e', '#dca13b', '#6c4967'])
    for (const t of sides) box(lead, x + 0.127 * t, 0.55, z + 0.092 * t, 0.18, 0.68, 0.16)
    add('drum', cloth, x, 1.19, z, 0.51, 0.87, 0.41)
    add('ball', '#a67652', x, 1.78, z, 0.39, 0.43, 0.39)
    add('ball', randomValue() < 0.41 ? cloth : iron, x, 1.89, z, 0.41, 0.25, 0.4)
  }
  const lead = '#394951'

  // East Ayesha has long curved ends, informal groups of shade trees and
  // seating alcoves in the four gaps outside the bends.
  if (east) {
    for (const t of sides) {
      connector([t * end, 0], [t * (X - 0.17), 0], 3.12)
      for (const k of sides) {
        canopy(t * 59.4, k * 18.71, 7.42)
        canopy(t * 64.76, k * 14.5, 6.73)
        canopy(t * 55.8, k * 23.81, 5.38)
        box('#e0c8aa', t * 54.17, 0.2, k * 19.29, 6.38, 0.084, 3.12)
        seat(t * 54.48, k * 19.42, k)
        lantern(t * 56.68, k * 18.86)
        flowerbed(t * 54.14, k * 21.11, 5.68)
        for (let j = 0; j < 4; j++)
          canopy(t * (7 + j * 11.34 + randomValue() * 1.34), k * 18, 5.78 + randomValue() * 2.38)
        for (const a of [13, 35.62]) lantern(t * a, k * (track - 2.04))
        palm(t * 58.4, k * 6, 5.53 + randomValue())
      }
      connector([0, t * track], [0, t * (Z - 0.18)], 2.66)
      add('disk', sand, 0, 0.226, t * track, 4.72, 0.054, 4.72)
      add('disk', paving, 0, 0.257, t * track, 4.29, 0.052, 4.29)
      for (const h of [-1, 1]) seat(h * 7.19, t * (track + 2.13), t)
    }
    for (const x of [-37, -35.9, 22, 26]) walker(x, -track + 0.24)
    for (const x of [11, 13]) walker(x, track - 0.26)
  } else if (south) {
    // The smaller OSM park has a clipped east boundary. Keep its path and
    // planting well inside the two diagonal parcel edges.
    for (const t of sides) {
      connector([t * end, 0], [t * (X - 0.22), 0], 2.32)
      for (const a of [-36, -16, 13, 33]) {
        const z = t * (track - 3.5)
        canopy(a + randomValue(), z, 6.7 + randomValue() * 1.32)
        canopy(a + 5, z + 0.82 * t, 4.7 + randomValue())
        seat(a + 2.54, t * (track - 2.11), -t)
      }
      for (const x of [-41, -9, 27]) lantern(x, t * (track - 2.1))
      for (const x of [-4.81, 7.33]) flowerbed(x, t * (track - 2.51), 5.06)
      for (const k of sides) {
        canopy(t * 44.32, k * 7.51, 6.8)
        add('disk', sand, t * 42.3, 0.225, k * 2.03, 3.44, 0.13, 3.44)
        add('disk', '#537e47', t * 42.3, 0.346, k * 2.03, 3.04, 0.23, 3.04)
        for (let j = 0; j < 7; j++)
          add(
            'ball',
            j % 2 ? '#d25561' : '#dd8f93',
            t * 42.3 + 1.09 * Math.sin((j * pi * 2) / 7),
            0.63,
            k * 2.03 + 1.09 * Math.cos((j * pi * 2) / 7),
            0.74,
            0.52,
            0.79,
          )
      }
    }
    connector([2.7, -track], [2.7, -Z + 0.2], 2.74)
    connector([2.7, track], [2.7, Z - 0.2], 2.74)
    for (const x of [-25, 12, 14]) walker(x, track)
  } else {
    // The Amina approach lines up with the terminating north street. Short
    // palm rows frame the entrance, with the rest of the lawn left clear.
    for (const t of sides) {
      connector([-16.8, t * track], [-16.8, t * (Z - 0.18)], 3.44)
      connector([t * end, 0], [t * (X - 0.17), 0], 2.39)
      for (const x of [-65, -53, -41, -29, -5, 7, 19, 31, 43, 55, 65]) {
        canopy(
          x + 0.74 * (randomValue() - 0.5),
          t * (track - 3.92 - randomValue() * 0.43),
          5.8 + randomValue() * 2.32,
        )
      }
      for (const x of [-59, -35, 1, 25, 49]) {
        seat(x, t * (track - 2.45), -t)
        lantern(x + 2.13, t * (track - 2.25))
      }
      for (const k of sides) {
        palm(-16.8 + k * 4.19, t * 15.42, 6.04 + randomValue())
        flowerbed(-16.8 + k * 6.58, t * 17, 7.16)
        canopy(t * 68.14, k * 8.1, 6.13)
        lantern(t * 68.9, k * 3.18)
      }
    }
    for (const x of [-54, -53, -4, 8]) walker(x, track - 0.23)
    for (const x of [39, 40, -17]) walker(x, -track + 0.25)
  }
}
