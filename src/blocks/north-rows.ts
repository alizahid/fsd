import { Batch } from '../geometry'
import { site } from './kohinoor'

// Khayaban's paired drives and the park boulevard use the same street grid.
const bearing = -0.726,
  pi = Math.PI
const pink = '#b18c74',
  buff = '#cfae8e',
  slate = '#504d4b',
  brown = '#7d5139',
  amber = '#f3a034',
  green = '#627e3d'
const pair = [-1, 1]
type Point = [number, number]
type Frame = ReturnType<typeof site>

function median(f: Frame, x: number, start: number, end: number) {
  const { box, put, rng } = f
  box('#d8c5a6', x, 0.14, (start + end) / 2, 6.41, 0.23, end - start)
  box('#91a456', x, 0.246, (start + end) / 2, 5.99, 0.097, end - start - 0.28)
  for (let i = start + 1; i < end - 0.34; i += 1.52)
    for (const s of pair) {
      put('bush', rng() > 0.5 ? '#67873c' : green, x + 1.96 * s, 0.76, i, 1.39, 0.98, 1.67)
      if (rng() < 0.22) put('ball', '#ca7566', x + 1.96 * s, 1.18, i, 0.74, 0.24, 1.17)
    }
  for (let i = start + 3; i < end; i += 22) {
    put('drum', '#6f716f', x, 3.91, i, 0.144, 7.57, 0.144)
    box('#717674', x, 7.71, i, 6.07, 0.14, 0.14)
    for (const s of pair) {
      box('#6f716f', x + 3.66 * s, 7.72, i, 1.29, 0.18, 0.44)
      box('#fff5bf', x + 3.66 * s, 7.59, i, 0.99, 0.08, 0.4)
      put('box', '#787a76', x + 0.82 * s, 7.24, i, 1.91, 0.092, 0.089, 0, 0, 0.53 * s)
    }
  }
}

// The lettering and centre arch were checked against the paired gate photographs.
export function khayaban(b: Batch) {
  const f = site(b, 218, bearing)
  const { box, put, panel, plant, car, person } = f
  box('#bfb6a6', 0, 0.06, 0, 19.31, 0.132, 9.7)
  for (const s of pair) {
    const x = s * 3.03
    box(pink, x, 4.61, 0, 2.68, 9.22, 2.33)
    box('#a08069', x, 4.48, 1.24, 1.57, 8.97, 0.26)
    for (const k of pair) {
      box(buff, x + 1.43 * k, 4.37, 0, 0.22, 8.73, 2.79)
      box('#795c4b', x + 0.983 * k, 4.63, 1.19, 0.36, 7.08, 0.2)
      for (let j = 0; j < 34; j++)
        box('#ac8e77', x + 0.983 * k, 1.21 + j * 0.205, 1.32, 0.33, 0.054, 0.069)
      box('#ad9478', x + 0.975 * k, 4.51, 1.36, 0.053, 6.74, 0.064)
    }
    box('#524339', x, 9.52, 0.92, 0.114, 0.68, 0.12)
    box('#f5e2b9', x, 9.86, 1.02, 0.51, 0.3, 0.23)
    const word = s < 0 ? 'KHAYABAN' : 'GARDENS'
    Array.from(word).forEach((letter, i) => {
      const y = 7.36 - i * (5.16 / (word.length - 1))
      panel(letter, x, y, 1.41, 0.943, 0.968, '#a08069', amber)
    })
    box(buff, s * 7.02, 5.27, 0, 5.29, 0.75, 1.28)
    box(slate, s * 7.02, 4.84, 0, 5.26, 0.156, 1.19)
    box('#ad8971', s * 9.52, 2.99, 0, 0.73, 5.98, 1.79)
    box(buff, s * 8.72, 5.72, 0, 0.65, 0.6, 1.41)
    box('#876851', s * 8.33, 3, -0.15, 0.34, 5.92, 1.61)
    for (let k = 0; k < 2; k++) {
      const u = s * (4.71 + k * 3.34)
      box(brown, u, 1.11, 0, 0.13, 2.23, 0.13)
      box(brown, u, 1.05, -1.15, 0.12, 0.12, 2.36)
      for (let j = 0; j < 10; j++) box('#85523a', u, 0.98, -0.26 * j, 0.06, 1.73, 0.056)
    }
    for (let k = 0; k < 12; k++) {
      const t = (k + 0.5) / 12
      const u = s * (0.055 + t * 1.944),
        y = 6.97 - t * t * 1.34
      put('box', '#e9d9be', u, y, 0.01, 0.24, 0.19 + 0.33 * t, 0.71, 0, 0, -s * Math.atan(1.37 * t))
    }
    for (let k = 0; k < 6; k++)
      box(k % 2 ? '#ecb848' : '#414449', x + (k - 2.5) * 0.475, 0.265, 2.05, 0.48, 0.38, 0.28)
    box('#9ca056', x, 0.29, 1.75, 2.64, 0.27, 0.59)
    for (let j = -2; j <= 2; j++) put('bush', green, x + 0.5 * j, 0.682, 1.85, 0.65, 0.78, 0.61)
    plant(s * 10.69, -3.81, 4.8)
  }
  box(buff, 0, 7.92, 0, 5.01, 0.87, 1.72)
  box(slate, 0, 7.49, 0, 5.08, 0.18, 1.8)
  box(pink, 0, 8.65, 0, 3.79, 0.66, 1.55)
  box(buff, 0, 8.96, 0, 3.96, 0.14, 1.72)
  for (const s of pair) {
    box(brown, 1.39 * s, 1.11, -1.26, 0.088, 2.15, 2.33)
    for (const h of [0.4, 1.89]) box('#b58c53', 1.39 * s, h, -1.35, 0.11, 0.084, 2.73)
    for (let i = 0; i < 12; i++) box('#a26e41', 1.39 * s, 1.11, -i * 0.235, 0.056, 2.12, 0.06)
  }
  median(f, -0.13, -56.1, -12.9)
  median(f, -0.47, -118, -77)
  car(6.15, -15, 0.02)
  car(-5.98, -26, pi)
  person(1.11, -3.74)
  person(-7.21, -1.55)
}

function walk(f: Frame, points: Point[], width: number, colour: string, height: number) {
  // A closed Catmull-Rom spline through a handful of overhead landmarks.
  const n = points.length
  function sample(i: number, t: number): Point {
    const blend = (axis: number) => {
      const a = points[(i + n - 1) % n][axis],
        b = points[i][axis],
        c = points[(i + 1) % n][axis],
        d = points[(i + 2) % n][axis]
      return (
        0.5 *
        (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      )
    }
    return [blend(0) - 4, blend(1) + 9.8]
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 11; i++) {
      const start = sample(j, i / 11),
        end = sample(j, (i + 1) / 11)
      f.strip(start, end, colour, height, width, 0.086)
      f.disk(colour, start[0], height, start[1], width, 0.086)
    }
}

export function khayabanPark(b: Batch) {
  const f = site(b, 122, bearing)
  const { box, plant, person, rng, put, car } = f
  box('#caba9d', 0, 0.074, 0, 97.2, 0.124, 71.21)
  box('#92b365', 0, 0.132, 0, 95.45, 0.076, 69.59)
  walk(
    f,
    [
      [-31, -10],
      [-30, -23],
      [-23, -30],
      [-10, -32],
      [3, -32],
      [21, -29],
      [30, -19],
      [39, -3],
      [38, 10],
      [23, 12],
      [4, 12],
      [-13, 9],
      [-24, 0],
    ],
    2.26,
    '#d8c299',
    0.211,
  )
  walk(
    f,
    [
      [21, -29],
      [32, -38],
      [41, -34],
      [46, -21],
      [43, -9],
      [34, -1],
      [24, 3],
      [20, -5],
      [21, -18],
    ],
    1.38,
    '#d1b892',
    0.221,
  )
  f.strip([-47, -7], [-34, -5], '#d8c299', 0.211, 2.21, 0.086)
  f.strip([20, 22], [20, 35], '#d8c299', 0.211, 2.21, 0.086)
  // Low hedges with breaks toward both paths.
  for (const s of pair) {
    for (let i = -6; i <= 6; i++) {
      const x = i * 6.9
      if (s > 0 && i === 3) continue
      plant(x, s * 32.2, 2.85 + rng() * 3.38)
      if (i % 2 === 0) put('bush', '#6b8d42', x + 0.5 * s, 0.72, s * 33.5, 5.2, 1.3, 1.71)
    }
    for (let j = -4; j <= 4; j++) {
      if (s < 0 && j === -1) continue
      plant(45.35 * s, j * 6.55, 3.69 + rng() * 2.98)
    }
    for (let j = 0; j < 4; j++) {
      const x = -19 + j * 10
      box('#865735', x, 0.74, s * 18.69, 2.5, 0.148, 0.59)
      box('#865735', x, 1.14, s * 18.39, 2.5, 0.63, 0.13)
      for (const k of pair) box(slate, x + 0.98 * k, 0.48, s * 18.69, 0.16, 0.48, 0.58)
      f.lamp(x + 3.33, s * 17.77)
    }
  }
  for (let j = 0; j < 9; j++) person(-16 + j * 3.76, -21.61 + rng())
  for (let j = 0; j < 4; j++) person(-3.81 + j * 4.13, 21.31 + rng())
  // The divided street continues past the park. Leave all crossings open.
  for (const [lo, hi] of [
    [-118, -57],
    [-42, 46],
    [60, 143],
  ]) {
    box('#cdbb98', (lo + hi) / 2, 0.132, 45.96, hi - lo, 0.18, 6.19)
    box('#8f9f5f', (lo + hi) / 2, 0.217, 45.96, hi - lo - 0.56, 0.11, 5.77)
    for (let x = lo + 2; x < hi - 1; x += 5.72) put('bush', '#617e45', x, 0.89, 45.86, 3.48, 1.32, 2.76)
    for (let x = lo + 9; x < hi - 1; x += 24) {
      put('drum', '#545858', x, 3.62, 45.95, 0.151, 7.31, 0.151)
      box('#585b5a', x, 7.17, 45.95, 0.14, 0.16, 8.41)
      for (const s of pair) box('#f7e6b2', x, 7.13, 45.95 + 4.58 * s, 0.51, 0.18, 1.36)
    }
  }
  car(11.4, 39.84, pi / 2)
  car(-33.32, 52.8, -pi / 2)
  car(69, 39.6, pi / 2)
}
