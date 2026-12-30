// South Faisalabad. Source notes, including discrepancies in reported
// Gateway dimensions, are kept in docs/south.md.
import type { Batch } from '../geometry'
import { site } from './kohinoor'

const pi = Math.PI
const steel = '#415161',
  white = '#f7f4ec',
  stone = '#d9cabb'
type Point = [number, number]

export function gateway(b: Batch) {
  // Main frontage faces Satiana Road. The right-hand return faces Main Blvd.
  const { box, put, panel, plant, lamp, car, person, rng, pick } = site(b, 266, pi - 0.735)
  const sand = '#d2b38e',
    coffee = '#79503d',
    mahogany = '#633f31'
  const blue = ['#536d7c', '#486779', '#405d6d', '#557485', '#708692']
  const windows = (
    x: number,
    y: number,
    z: number,
    n: number,
    spacing: number,
    h: number,
    angle = 0,
  ) => {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    box(steel, x, y, z, spacing * n, h, 0.4, angle)
    for (let i = 0; i < n; i++) {
      const t = (i - (n - 1) / 2) * spacing
      box(
        pick(blue),
        x + c * t + s * 0.23,
        y,
        z - s * t + c * 0.23,
        spacing - 0.12,
        h - 0.12,
        0.12,
        angle,
      )
      box(
        '#91a7a8',
        x + c * t + s * 0.3,
        y + h * 0.32,
        z - s * t + c * 0.3,
        spacing - 0.13,
        h * 0.17,
        0.04,
        angle,
      )
    }
  }
  // Six above-ground bands, an extended corner bay and a recessed central lift core.
  box(stone, -0.36, 9.98, -1.1, 65.8, 20, 39.4)
  box(sand, -0.55, 3.79, -0.4, 67.9, 7.57, 41.93)
  for (const s of [-1, 1]) {
    const u = s * 18.72 - 0.42
    box(coffee, u, 14.09, 19, 25.69, 12.47, 1.8)
    for (let j = 0; j < 4; j++) {
      const y = 9.36 + j * 3.08
      windows(u, y, 20.04, 10, 2.42, 2.44)
      box(sand, u, y - 1.37, 20.35, 25.83, 0.37, 1.86)
    }
    for (let j = -2; j <= 2; j++) box(stone, u + j * 5.91, 13.84, 20.64, 0.45, 12.62, 0.71)
    box(sand, u, 20.51, 19.53, 26.12, 0.83, 3.84)
    box(white, u, 20.97, 19.53, 26.38, 0.18, 4.22)
    box(coffee, 32.15 * s - 0.36, 13.92, -1, 1.96, 12.73, 38.01)
    for (let j = 0; j < 4; j++) {
      const y = 9.36 + j * 3.08
      windows(33.21 * s - 0.36, y, -1, 14, 2.57, 2.45, (s * pi) / 2)
      box(sand, 33.37 * s - 0.36, y - 1.36, -1, 1.42, 0.36, 37.25)
    }
    for (let j = -3; j <= 3; j++) box(sand, 33.41 * s - 0.36, 13.84, j * 5.9 - 1, 0.76, 12.43, 0.48)
    box(stone, 33.02 * s - 0.36, 20.48, -1, 2.48, 0.92, 38.84)
    for (const z of [-20.01, 17.99]) {
      box(sand, 31.75 * s - 0.36, 13.75, z, 3.48, 13.83, 4.42)
      for (const j of [-1, 0, 1]) box(coffee, 33.54 * s - 0.36, 13.78, z + j, 0.23, 12.94, 0.43)
    }
    for (let j = 0; j < 5; j++) {
      const y = 5.75 + j * 3.1
      windows(s * 17.9, y, -20.93, 11, 2.39, 2.37, pi)
      box(white, s * 17.9, y + 1.31, -21.32, 27.1, 0.17, 1.34)
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (7 + j * 4.41)
      box(white, x, 2.82, -21.12, 2.6, 4.62, 0.92)
      for (let k = 0; k < 7; k++) box('#839099', x, 1 + k * 0.54, -21.63, 2.43, 0.31, 0.12)
    }
  }

  // Front lobby, two sets of doors, canopy and metal slats on either side.
  box(mahogany, -0.36, 11.78, 18.47, 11.92, 23.56, 4.6)
  for (let j = 0; j < 5; j++) windows(-0.36, 8.71 + j * 3.01, 20.87, 5, 1.92, 2.85)
  for (const s of [-1, 1]) {
    box(stone, s * 5.55 - 0.36, 11.75, 21.17, 0.9, 23.5, 1.31)
    for (let j = 0; j < 6; j++)
      box(mahogany, s * (6.47 + j * 0.51) - 0.36, 7.43, 21.57, 0.27, 14.87, 0.85)
  }
  box(stone, -0.36, 23.46, 20.09, 13.53, 0.56, 3.6)
  box(mahogany, -0.36, 21.22, 21.89, 18.73, 3.46, 0.87)
  panel('GATEWAY TOWERS', -0.36, 21.22, 22.39, 18.51, 3.01, mahogany, '#ffe4af')
  windows(-0.36, 3.57, 20.88, 6, 1.65, 4.34)
  for (const x of [-2.1, 1.38]) {
    box(steel, x, 3.13, 21.29, 3.28, 3.62, 0.19)
    for (const s of [-1, 1]) {
      box('#7595a2', x + s * 0.79, 3.13, 21.4, 1.39, 3.29, 0.12)
      box('#d3cfbc', x + s * 0.25, 3.09, 21.53, 0.09, 0.88, 0.13)
    }
  }
  box(stone, -0.36, 0.76, 22, 11, 1.46, 2.61)
  for (let j = 0; j < 8; j++)
    box(j % 2 ? '#d2ccc6' : '#e3dacf', -0.36, 1.27 - j * 0.15, 23.38 + j * 0.38, 11, 0.34, 0.41)
  box(steel, -0.36, 5.91, 22.82, 12.22, 0.45, 5.77)
  box('#a7bbb7', -0.36, 6.16, 22.82, 12.29, 0.14, 5.79)
  for (const x of [-5.9, 5.15]) {
    put('drum', white, x, 3.14, 25.18, 0.28, 5.85, 0.28)
    put('box', steel, x, 1.83, 24.87, 0.11, 0.14, 3.46, 0, 0.38)
  }

  // Corner restaurant, mobile trade arcade and side glazing.
  windows(-20.8, 3.05, 20.74, 11, 2.28, 4.51)
  panel('MOBILE TRADE CENTER', -20.8, 6.47, 21.29, 25.49, 2.37, steel)
  windows(20.6, 3.05, 20.74, 10, 2.43, 4.51)
  windows(33.48, 3.05, 6.36, 11, 2.39, 4.51, pi / 2)
  box('#982e22', 20.81, 6.27, 20.94, 25.69, 2.65, 0.97)
  panel("HARDEE'S", 21.5, 6.21, 21.5, 15.8, 2.57, '#982e22')
  panel("HARDEE'S", 34.13, 6.21, 6.24, 25.68, 2.57, '#982e22', white, pi / 2)
  for (let i = 0; i < 5; i++) {
    const a = (2 * pi * i) / 5
    put(
      'box',
      '#ffc638',
      11.59 + Math.sin(a) * 0.63,
      6.25 + Math.cos(a) * 0.63,
      21.61,
      0.67,
      1.39,
      0.14,
      0,
      0,
      -a,
    )
  }
  for (let i = 0; i < 15; i++) {
    put('box', i % 2 ? white : '#b94b34', 9.3 + i * 1.62, 5.05, 22.05, 1.63, 0.2, 2.41, 0, 0.28)
  }
  // Roof service lane with back-to-back condensers and skylights.
  box('#c0c1bd', -0.39, 20, -0.7, 62.44, 0.27, 37.09)
  for (const s of [-1, 1]) {
    box(stone, 23 * s, 21.92, -13, 9.42, 3.72, 9.91)
    box(white, 23 * s, 23.89, -13, 9.83, 0.25, 10.3)
    box(steel, 23 * s, 21.6, -8, 1.94, 2.84, 0.15)
    for (const k of [-1, 1]) put('drum', '#ced1cc', 23 * s + k * 1.97, 25, -13, 2.92, 2.01, 2.92)
    for (let j = 0; j < 6; j++) {
      box('#66757c', s * 15, 20.83, -14 + j * 5.05, 4.15, 1.39, 3.8)
      box(white, s * 15, 21.57, -14 + j * 5.05, 4.31, 0.17, 3.93)
      put('drum', steel, s * 15, 21.76, -14 + j * 5.05, 2.66, 0.21, 2.66)
    }
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        put('box', '#345772', s * (20.6 + i * 2.47), 21.03, -5.37 + j * 4.61, 2.31, 0.15, 4.4, 0, 0.28)
        box(steel, s * (20.6 + i * 2.47), 20.72, -6.63 + j * 4.61, 0.16, 1.22, 0.14)
      }
    put('box', '#8aa4ad', s * 3.24, 21.34, 0.43, 6.82, 0.41, 29, 0, 0, -s * 0.31)
    for (let j = 0; j < 10; j++)
      put('box', white, s * 3.24, 21.57, -13 + j * 3.04, 6.98, 0.21, 0.17, 0, 0, -s * 0.31)
  }
  // Stay within the mapped service lanes and outside the turning slip.
  box('#999a99', -2, 0.11, 31, 57, 0.17, 10)
  box('#d3cdc1', -0.46, 0.11, 24.2, 69, 0.2, 6.31)
  box('#b1ada6', 39, 0.1, -1, 10, 0.18, 39)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = s * (7.96 + j * 2.81)
      box(white, x + 1.36, 0.21, 32.15, 0.093, 0.025, 5.23)
      if (rng() > 0.17) car(x, 32.15)
    }
    lamp(s * 22.74, 26.52)
    for (const i of [10, 21, 31]) {
      const x = s * i
      box('#a9927f', x, 0.51, 25, 2.13, 0.85, 1.55)
      plant(x, 25, i === 31 ? 5.77 : 3.64)
    }
  }
  for (let j = 0; j < 11; j++) if (j !== 5) car(40.43, -17 + j * 3.09, pi / 2)
  for (let j = 0; j < 9; j++) {
    const u = 3.4 + j * 0.91
    for (const s of [-1, 1])
      put('drum', '#354044', u, 0.46, 43.22 + 0.71 * s, 0.65, 0.18, 0.65, 0, 0, pi / 2)
    box(steel, u, 0.92, 43.22, 0.39, 0.31, 1.51)
    box(j % 2 ? '#894431' : '#465059', u, 0.73, 43.4, 0.43, 0.47, 0.76)
    box(steel, u, 1.16, 42.64, 0.72, 0.12, 0.11)
  }
  for (let j = 0; j < 22; j++) person(-27 + rng() * 55, 26.92 + rng() * 1.73)
}

export function pepsi(b: Batch) {
  const { put, box, panel, strip, plant, fill, lamp, rng } = site(b, 1973)
  const blue = '#16518a',
    cobalt = '#15447e',
    roof = '#bcc3c3',
    brick = '#b17750'
  // The industrial parcel is triangular. Most sheds follow the adjacent
  // residential grid. The visitor gate and loading sheds face Samundri Road.
  const lot: Point[] = [
    [-40, 63.3],
    [-39.2, -132.7],
    [82.72, 66.25],
  ]
  fill(lot, '#a8a59d', 0.11)
  function wall(a: Point, c: Point) {
    strip(a, c, '#d7cdbb', 1.19, 0.44, 2.31)
    strip(a, c, blue, 0.58, 0.54, 0.92)
    strip(a, c, white, 2.39, 0.59, 0.17)
    const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 6.35)
    for (let i = 0; i < n; i++) {
      const t = i / n,
        x = a[0] + t * (c[0] - a[0]),
        z = a[1] + t * (c[1] - a[1])
      box(blue, x, 1.26, z, 0.78, 2.49, 0.78)
    }
  }
  wall(lot[0], lot[1])
  wall(lot[0], lot[2])
  wall(lot[1], [38.5, -5.85])
  wall([48.61, 10.66], lot[2])

  function shed(x: number, z: number, w: number, d: number, h: number, n: number, tint: string) {
    box('#b0b9b9', x, h * 0.5, z, w, h, d)
    for (const s of [-1, 1]) {
      const face = x + (s * w) / 2
      box(blue, face, h * 0.79, z, 0.37, 1.28, d)
      box('#e1ded2', face, h * 0.16, z, 0.42, h * 0.32, d)
      for (let i = 0; i <= d - 2; i += 4) {
        box(white, face, h * 0.49, z + i - d / 2 + 0.5, 0.65, h, 0.29)
      }
      for (let j = 0; j < n; j++) {
        const u = x - w / 2 + ((j + 0.5) * w) / n,
          a = w / n / 4,
          theta = Math.atan2(1.5, 2 * a)
        box(tint, u, h + 0.31, z, w / n - 0.1, 0.72, d)
        put(
          'box',
          tint,
          u + s * a,
          h + 0.86,
          z,
          Math.hypot(2 * a, 1.5) + 0.55,
          0.29,
          d + 0.91,
          0,
          0,
          -s * theta,
        )
        for (let k = 1; k < d - 1; k += 3.24) {
          put(
            'box',
            k % 3 < 1 ? '#dfe6e4' : '#8d9b9f',
            u + s * a,
            h + 1.05,
            z - d / 2 + k,
            Math.hypot(2 * a, 1.5) + 0.5,
            0.14,
            0.17,
            0,
            0,
            -s * theta,
          )
        }
        box(blue, u, h * 0.94, z + (s * d) / 2, w / n, 0.78, 0.57)
        if (s === 1) {
          for (let k = 0; k < 3; k++) {
            const v = z + d * (k - 1) * 0.26
            put('drum', steel, u, h + 1.79, v, 1.53, 0.61, 1.53)
            put('cone', white, u, h + 2.34, v, 2.16, 0.69, 2.16)
          }
          box(steel, u, 2.46, z + d / 2, Math.min(4.32, w / n - 1.73), 4.86, 0.26)
          for (let l = 0; l < 8; l++)
            box('#90999b', u, 0.73 + l * 0.54, z + d / 2 + 0.16, Math.min(4.07, w / n - 1.88), 0.4, 0.12)
        }
      }
    }
  }
  // Roof clusters from Overture Buildings, split at ridges.
  shed(-25.2, -64.74, 20, 31.6, 10.7, 2, roof)
  shed(-8.84, -59.14, 10.68, 22.59, 9.4, 1, '#77a0b2')
  shed(-5.44, -40.86, 15.24, 13, 9.37, 1, '#77a0b2')
  shed(-24.8, -32.09, 20.6, 18.08, 7.18, 2, roof)
  shed(6.66, -10.53, 13.25, 25.09, 7.1, 1, '#89a6b7')
  shed(-13.49, 25.95, 27.31, 17.32, 7.9, 2, roof)
  shed(10.66, 24.82, 15.31, 16.71, 7.36, 1, roof)
  shed(9.93, 50.68, 75.14, 19.95, 9.24, 7, '#94a8b0')
  // Workshop services and a bank of cylindrical process vessels.
  for (const [x, z] of [
    [-29, -96],
    [-21, -86],
    [-31, -87],
    [-30, -14],
    [-21, -14],
  ]) {
    put('drum', '#bbc5c5', x, 6.79, z, 6.4, 13.12, 6.4)
    put('cone', '#d7e1dd', x, 14.07, z, 6.52, 1.89, 6.52)
    for (const y of [1, 5, 9, 13.39]) put('drum', steel, x, y, z, 6.58, 0.17, 6.58)
    box(steel, x + 3.27, 6.57, z, 0.14, 13, 0.72)
  }
  put('drum', '#d1ccb9', -33, 12, -45, 2.37, 24, 2.37)
  for (let j = 0; j < 3; j++) put('drum', '#b95a45', -33, 16 + j * 3, -45, 2.49, 1.49, 2.49)
  box(steel, -15, 6.14, -48, 1.52, 0.76, 53)
  box(white, -15, 6.52, -48, 1.22, 0.22, 53)
  // Blue-and-white offices and a low brick store room along the access lane.
  box('#ecebe3', 24.69, 5.6, -8, 16.23, 11.2, 15.41)
  for (const y of [2.43, 6.01, 9.61]) {
    box('#506b76', 24.73, y, -0.18, 14.44, 1.91, 0.22)
    box('#43616c', 32.86, y, -8, 0.22, 1.91, 14.37)
    box(blue, 24.65, y - 1.22, -0.04, 16.61, 0.48, 0.65)
    box(blue, 33, y - 1.22, -8, 0.65, 0.48, 15.59)
    for (let j = 0; j < 7; j++) {
      box(white, 17.1 + 2.43 * j, y, -0.05, 0.17, 2.11, 0.17)
      box(white, 32.97, y, -15.13 + j * 2.36, 0.14, 2.11, 0.17)
    }
  }
  box(blue, 24.72, 11.5, -8, 17.13, 0.56, 16.03)
  box(white, 24.72, 11.84, -8, 16.94, 0.21, 15.87)
  for (let j = 0; j < 3; j++)
    put('box', '#44647b', 24.62, 12.69, -12.93 + j * 4.7, 14, 0.11, 3.73, 0, 0.26)
  panel('PUNJAB BEVERAGES', 24.76, 11.4, 0.23, 16.44, 2.11, blue)
  panel('PEPSI', 33.42, 11.4, -8, 14.94, 2.82, blue, white, pi / 2)
  box(brick, 38.8, 3.19, 26.4, 12.49, 6.29, 18.84)
  box(roof, 38.8, 6.46, 26.4, 13.19, 0.25, 19.29)
  for (let j = 0; j < 3; j++) {
    box(steel, 45.1, 3.9, 20 + j * 6, 0.22, 2.37, 4.07)
    box(white, 45.52, 5.16, 20 + j * 6, 1.21, 0.21, 4.55)
  }
  box(blue, 38.8, 3.43, 16.91, 8.68, 4.17, 0.26)
  for (let j = 0; j < 7; j++) box(steel, 38.8, 1.65 + j * 0.55, 16.74, 8.38, 0.16, 0.11)
  for (const z of [18.41, 34.4]) for (const x of [33.61, 44.02]) box(white, x, 3.29, z, 0.44, 6.36, 0.44)
  panel('PBC', 45.21, 4.02, 26.42, 5.16, 2.49, cobalt, white, pi / 2)
  // Road-facing gate. The edge of the property is at a different bearing.
  const angle = 2.123
  const gate = (along: number, out: number): Point => [
    43.58 + Math.cos(angle) * along + Math.sin(angle) * out,
    2.43 - Math.sin(angle) * along + Math.cos(angle) * out,
  ]
  for (const s of [-1, 1]) {
    const [x, z] = gate(s * 9.27, 0)
    box(blue, x, 3.46, z, 1.88, 6.89, 2.24, angle)
    box(white, x, 6.96, z, 2.33, 0.36, 2.51, angle)
    for (let j = 0; j < 6; j++)
      box(steel, x + s * (j - 3) * 0.26, 1.69, z - (j - 3) * 0.15, 0.12, 3.39, 0.12)
    const [u, v] = gate(s * 7.36, -4.34)
    lamp(u, v)
  }
  const [x, z] = gate(0, 0.92)
  box(white, 43.58, 6.49, 2.43, 19.51, 2.81, 1.62, angle)
  panel('WELCOME TO PBC', x, 6.49, z, 19.34, 2.53, blue, white, angle)

  // Stacked returnable crates and a pair of delivery trucks in the forecourt.
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) {
      const x = -9 + i * 2.53,
        z = -8 + j * 2.19
      const n = 2 + Math.floor(rng() * 4),
        c = i % 3 === 1 ? '#24795d' : cobalt
      for (let k = 0; k < n; k++) {
        box(c, x, 0.49 + 0.76 * k, z, 2.36, 0.74, 2.06)
        box('#90abaf', x, 0.83 + 0.76 * k, z, 2.38, 0.071, 2.07)
      }
    }
  for (const [x, z] of [
    [-25, 6],
    [23, 20],
  ]) {
    box('#323e4c', x, 0.99, z, 3.12, 0.62, 9.4)
    box(cobalt, x, 2.85, z - 1.44, 3.14, 3.19, 6.89)
    box(white, x, 2.41, z + 3.46, 3.07, 2.63, 2.66)
    box('#34526a', x, 2.88, z + 4.81, 2.86, 1, 0.18)
    box(blue, x, 1.39, z + 4.89, 2.93, 0.64, 0.23)
    for (const s of [-1, 1]) {
      panel('PEPSI', x + s * 1.61, 2.88, z - 1.43, 6.56, 2.27, cobalt, white, (s * pi) / 2)
      for (const off of [-3.51, -2.14, 3.47])
        put('drum', '#303943', x + 1.44 * s, 0.75, z + off, 1.36, 0.53, 1.36, 0, 0, pi / 2)
    }
  }
  for (let i = 0; i < 6; i++) plant(-36, -20 + i * 14, 5 + rng() * 3)
  // Narrow linear park between the frontage street and Samundri Road.
  strip([-65, -258], [101, 27], '#d5b788', 0.155, 2.44, 0.086)
  for (let j = 0; j < 15; j++) lamp(-61 + 10.88 * j, -256 + 18.67 * j)
}
