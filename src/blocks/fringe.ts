import { Batch } from '../geometry'
import { site } from './kohinoor'

type Point = [number, number]
const west = -Math.PI / 2,
  blue = '#074ca0',
  yellow = '#ffdc39',
  sky = '#7899a9',
  graphite = '#445962',
  aluminium = '#c9cfd0',
  white = '#f5f4e8',
  glass = '#3a6074'

// Sargodha Road cuts across this parcel at an angle. Coordinates follow the
// warehouse walls in scripts/fringe.py, with the camera on the west facade.
export function metro(b: Batch) {
  const f = site(b, 1974, -0.36)
  const point = (u: number, v: number): Point => [u - 93, v + 16]
  const box = (
    color: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) => f.box(color, u - 93, y, v + 16, w, h, d, yaw)
  const car = (u: number, v: number, yaw = 0) => f.car(u - 93, v + 16, yaw)
  const plant = (u: number, v: number, h: number) => f.plant(u - 93, v + 16, h)
  const fill = (points: Point[], color: string) =>
    f.fill(
      points.map(([u, v]) => point(u, v)),
      color,
      0.059,
    )
  const panel = (
    text: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    bg: string,
    fg: string,
    bearing = west,
  ) => f.panel(text, u - 93, y, v + 16, w, h, bg, fg, bearing)
  fill(
    [
      [-71, -66],
      [61, -66],
      [61, -126],
      [208, -126],
      [208, 62],
      [18, 52],
    ],
    '#b7b3a9',
  )
  // Main hall, southern extension, service strip and roof plant
  box(blue, 141.5, 6.25, -22.5, 93, 12.5, 109)
  box('#d5d5cf', 141.5, 12.48, -22.5, 92.6, 0.15, 108.6)
  box('#b8bbbc', 179.5, 5.4, 39.1, 17, 10.8, 14.2)
  for (let v = -74; v < 32; v += 4.6) box('#c5c7c5', 141.5, 12.58, v, 92, 0.07, 0.17)
  for (let v = -75; v < 32; v += 2.3) {
    box('#2361af', 94.94, 6.26, v, 0.17, 12.49, 0.22)
    box('#315b83', 188.03, 5.76, v, 0.19, 11.45, 0.23)
  }
  for (let u = 98; u < 188; u += 5.45) {
    box('#d5d7da', u, 13.1, -72, 4.55, 1.3, 4.92)
    for (const dx of [-1, 1]) f.disk('#667381', u - 93 + dx, 13.78, -56, 1.7, 0.15)
    box('#265788', u, 6.1, 32, 0.29, 12.2, 0.24)
  }
  for (const v of [-64, -40, -34, 2, 9, 16]) {
    box(graphite, 188.23, 2.4, v, 0.45, 4.78, 5.8)
    box('#a6aba9', 188.5, 2.34, v, 0.15, 4.42, 5.35)
    box(aluminium, 189.5, 4.93, v, 3, 0.2, 6.2)
  }
  // Detached shed beyond the northern service court.
  box('#c0b7a6', 173.4, 2.15, -103.6, 51, 4.3, 29)
  for (let v = -115; v < -90; v += 6) {
    box('#d8d8cf', 173.5, 4.41, v, 52.3, 0.23, 5.9)
    box('#a0a5a1', 173.5, 4.59, v - 2.9, 52.3, 0.22, 0.14)
  }
  for (let u = 148; u < 199; u += 5) box(graphite, u, 2.1, -89.1, 0.27, 4.26, 0.44)
  for (let i = 0; i < 15; i++) plant(207, -105 + i * 11, 4 + f.rng() * 2.9)
  for (let i = 0; i < 12; i++) plant(63 + i * 6.2, -124 + f.rng() * 5, 4.9 + f.rng() * 3)
  // Clear glazed entrance and the large blue blade over the pedestrian end of the canopy.
  box(graphite, 94.37, 2.55, 17.8, 1.33, 5.1, 27)
  for (let v = 5.5; v < 31; v += 2.2) {
    box(v % 3 > 1 ? glass : sky, 93.59, 2.54, v, 0.26, 4.71, 2.1)
    box(aluminium, 93.42, 2.56, v - 1.07, 0.13, 4.85, 0.12)
  }
  box(aluminium, 93.43, 3.3, 17.64, 0.23, 0.1, 26.8)
  box(white, 90.97, 5.23, 18, 7.93, 0.31, 27.6)
  for (let v = 4.5; v <= 31; v += 3.7)
    f.put('box', aluminium, -2, 6.43, v + 16, 7.89, 0.09, 0.1, 0, 0, 0.32)
  for (const v of [8.8, 27.3]) f.put('drum', '#bbc0bf', -5.75, 7.07, v + 16, 1.12, 14.14, 1.12)
  box(blue, 87.13, 10.98, 18, 1.22, 6.1, 21.15)
  panel('METRO', 86.48, 11, 18, 20.7, 5.88, blue, yellow)
  panel('METRO', 141, 9, 32.23, 28, 6.4, blue, yellow, 0)
  for (let v = 8; v < 31; v += 2) {
    box('#818d98', 83.8, 0.55, v, 0.33, 0.92, 0.33)
    box(yellow, 83.8, 0.99, v, 0.34, 0.16, 0.34)
    if (f.rng() < 0.58) f.person(-13 + f.rng() * 11, v + 16)
  }
  // Four pitched parking roofs, each carried by its own open steel frame.
  for (let i = 0; i < 4; i++) {
    const u = 46.1 + i * 12.6
    for (const side of [-1, 1]) {
      f.put(
        'box',
        side === 1 ? '#c6c8c6' : '#e4e4de',
        u - 93 + side * 3.15,
        4.8,
        -8.7,
        6.38,
        0.19,
        69.45,
        0,
        0,
        -side * 0.135,
      )
      box('#a4a9ad', u + side * 6.21, 4.32, -24.7, 0.22, 0.39, 69.5)
    }
    for (let v = -58.6; v <= 10; v += 8.5) {
      box(graphite, u - 6.04, 2.16, v, 0.26, 4.3, 0.26)
      box(aluminium, u, 4.09, v, 12.6, 0.21, 0.23)
      if (i === 3) box(graphite, u + 6, 2.16, v, 0.26, 4.3, 0.26)
      if (f.rng() > 0.24) car(u - 3.3, v + 1.42, west)
    }
  }
  // Narrow planted islands divide the open parking runs. Leave the mapped
  // driveway on the north side clear of bollards and parking bays.
  for (const [v, start, end] of [
    [-52, -15, 30],
    [-24, -31, 31],
    [-12, -24, 31],
    [14, -5, 70],
    [35, 13, 73],
  ]) {
    for (let u = start; u < end; u += 16) {
      box('#ddd8c7', u, 0.17, v, 8, 0.26, 3.44)
      box('#92965f', u, 0.29, v, 7.65, 0.12, 3.1)
      plant(u - 2, v, 3.55 + f.rng() * 1.2)
      if (f.rng() > 0.6) f.lamp(u - 91, v + 16)
    }
    for (let u = start; u < end; u += 2.95) {
      box(white, u, 0.091, v + 4.5, 0.135, 0.043, 5.11)
      if (f.rng() > 0.74) car(u + 1.45, v + 4.5)
    }
  }
  // Forecourt pylon addresses approaching traffic. The driveway joins an
  // independently mapped lane, so the sign sits off the lane centre.
  box('#878f97', -8, 7.3, 4, 0.83, 14.6, 0.83)
  box(blue, -8, 13.3, 4, 0.82, 3.5, 10, -0.59)
  for (const angle of [-0.59, Math.PI - 0.59])
    panel(
      'METRO',
      -8 + Math.cos(angle) * 0.48,
      13.3,
      4 - Math.sin(angle) * 0.48,
      10,
      3.44,
      blue,
      yellow,
      angle - west,
    )
  // Toyota Lyallpur Motors. The connected service bays are lower and deeper than
  // the glazed showroom. The photograph from above shows two dark arrays.
  fill(
    [
      [-141, 60],
      [-29, 60],
      [11, 126],
      [-141, 126],
    ],
    '#bbb8af',
  )
  box('#d9d6cf', -93.5, 3.49, 78.3, 92.4, 6.98, 27.6)
  box('#f0ede3', -93.5, 7, 78.3, 93, 0.24, 28.1)
  for (let u = -136; u < -52; u += 6.55) {
    box('#adb0ae', u, 7.18, 78, 0.16, 0.13, 27.7)
    box('#51616a', u, 2.14, 92.2, 5.15, 4.28, 0.34)
    for (let y = 1; y < 4; y += 0.66) box('#76868b', u, y, 92.4, 5.15, 0.08, 0.1)
  }
  box('#e2dfd9', -34.1, 4.51, 78.3, 26.5, 9.02, 27.6)
  box(glass, -34.05, 3.24, 78.33, 26.87, 6.47, 27.83)
  for (let v = 65; v < 93; v += 2.63) box(aluminium, -20.56, 3.28, v, 0.26, 6.4, 0.133)
  for (let u = -47; u < -19; u += 2.6) box(aluminium, u, 3.28, 92.29, 0.127, 6.46, 0.25)
  box('#c82429', -20.6, 6.47, 78.3, 0.48, 0.38, 28.2)
  box('#c82429', -34, 6.47, 92.28, 27, 0.38, 0.48)
  box(white, -19.7, 4.94, 79, 2.68, 0.39, 9)
  panel('TOYOTA', -20.8, 7.85, 78, 11, 2.31, white, '#c5252a', -west)
  panel('LYALLPUR MOTORS', -34, 7.87, 92.21, 20.5, 2.17, white, graphite, 0)
  for (const [u, h] of [
    [-122, 7.36],
    [-59.12, 7.36],
  ])
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 8; j++) box('#465f77', u + i * 2.24, h, 67 + j * 3.15, 2.13, 0.24, 2.97)
  for (const u of [-69, -115]) {
    box('#c6beb2', u, 2.5, 118, 14, 5, 13.8)
    box('#e2dfd7', u, 5.1, 118, 14.6, 0.28, 14.35)
  }
  for (let u = -133; u < -56; u += 3.22) {
    if (f.rng() > 0.4) car(u, 96.4)
    if (f.rng() > 0.42) car(u, 107.4)
  }
  for (let i = 0; i < 8; i++) plant(-135 + 15 * i, 125.45, 3.9 + f.rng() * 1.8)
}
