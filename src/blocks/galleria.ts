// Lyallpur Galleria I, East Canal Road. Dimensions and source notes in docs/galleria.md.
import type { Batch } from '../geometry'
import { sign } from '../signs'

type V = [number, number, number]
const yaw = -2.28725747 // OSM long axis points towards the canal.
const ca = Math.cos(yaw),
  sa = Math.sin(yaw)
const pi = Math.PI,
  turn = 2 * pi
const white = '#fffaf0',
  pearl = '#edeae2',
  stone = '#d7d4c9',
  shade = '#c0bbaf'
const gold = '#c5994c',
  bronze = '#947041',
  glass = '#3d595d',
  sky = '#66929f'
const dark = '#283b42',
  ash = '#667173',
  red = '#ae5341',
  clay = '#c76648'
const signs = ['#427983', '#a34839', '#48475c', '#487362', '#835435', '#a55f7b', '#265469', '#b17537']

// The pin sits above the clock, 38.5 m in front of the footprint center.
// In the local frame +Z faces the canal, +X is to the viewer's right.
function local(x: number, y: number, z: number): V {
  return [ca * x + sa * (z - 38.5), y, ca * (z - 38.5) - sa * x]
}
export function galleria(b: Batch) {
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) => b.add('box', c, ...local(x, y, z), w, h, d, yaw + a, pitch, roll)
  const round = (c: string, x: number, y: number, z: number, w: number, h: number, d = w, pitch = 0) =>
    b.add('drum', c, ...local(x, y, z), w, h, d, yaw, pitch)
  const disc = (c: string, x: number, y: number, z: number, w: number, h: number, d = w, pitch = 0) =>
    b.add('disk', c, ...local(x, y, z), w, h, d, yaw, pitch)
  const label = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg: string,
    a = 0,
  ) => sign(b, text, ...local(x, y, z), w, h, yaw + a, bg, fg)
  function rod(c: string, [x1, y1, z1]: V, [x2, y2, z2]: V, size: number) {
    const x = x2 - x1,
      y = y2 - y1,
      z = z2 - z1
    box(
      c,
      x1 + x / 2,
      y1 + y / 2,
      z1 + z / 2,
      size,
      size,
      Math.hypot(x, y, z),
      Math.atan2(x, z),
      -Math.atan2(y, Math.hypot(x, z)),
    )
  }
  function pediment(x: number, y: number, z: number, w: number, h: number, d: number) {
    const r = w / 2
    for (const f of [0, d]) {
      b.tri(local(x - r, y, z - f), local(x + r, y, z - f), local(x, y + h, z - f), pearl)
    }
    for (const s of [-1, 1]) {
      b.quad(
        local(x + s * r, y, z),
        local(x, y + h, z),
        local(x, y + h, z - d),
        local(x + s * r, y, z - d),
        stone,
      )
      const thickness = w * 0.014
      box(
        white,
        x + (s * r) / 2,
        y + h / 2,
        z - d / 2,
        Math.hypot(h, r) + thickness,
        thickness,
        d + 0.25,
        0,
        0,
        -s * Math.atan2(h, r),
      )
    }
    box(white, x, y, z - d / 2, w + 0.3, w * 0.017, d + 0.4)
  }

  // A shallow arched opening and a raised voussoir above it.
  function windowBay(x: number, y: number, z: number, w: number, h: number, c: string, trim = white) {
    const r = w / 2
    box(c, x, y + (h - r) / 2, z, w, h - r, 0.16)
    round(c, x, y + h - r, z, w, 0.16, w, pi / 2)
    box(trim, x, y, z + 0.03, w + 0.28, 0.13, 0.31)
    for (const s of [-1, 1]) box(trim, x + s * (r + 0.05), y + (h - r) / 2, z, 0.12, h - r, 0.34)
    for (let i = 0; i < 8; i++) {
      const t = (pi * (i + 0.5)) / 8
      box(
        trim,
        x + Math.cos(t) * (r + 0.04),
        y + h - r + Math.sin(t) * (r + 0.04),
        z,
        0.14,
        r * 0.45,
        0.33,
        0,
        0,
        t,
      )
    }
  }

  // Ribbed, graduated shells keep the drum and lantern visible at street level.
  function dome(x: number, y: number, z: number, r: number, h: number, color: string, count = 20) {
    const vertex = (i: number, j: number) =>
      local(
        x + r * Math.cos((j * pi) / 10) * Math.sin((i * turn) / count),
        y + h * Math.sin((j * pi) / 10),
        z + r * Math.cos((j * pi) / 10) * Math.cos((i * turn) / count),
      )
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 5; j++) {
        b.quad(
          vertex(i, j),
          vertex(i + 1, j),
          vertex(i + 1, j + 1),
          vertex(i, j + 1),
          i % 2 ? color : color === red ? clay : '#805448',
          0.92,
        )
      }
  }
  function cupola(x: number, y: number, z: number, r: number) {
    round(white, x, y, z, 2 * r, 0.2 * r)
    round(dark, x, y + 0.44 * r, z, 1.38 * r, 0.89 * r)
    for (let i = 0; i < 10; i++) {
      const a = (i * turn) / 10
      round(
        white,
        x + r * 0.82 * Math.cos(a),
        y + 0.46 * r,
        z + r * 0.82 * Math.sin(a),
        0.14 * r,
        0.92 * r,
      )
    }
    round(pearl, x, y + 0.92 * r, z, 2 * r, 0.12 * r)
    dome(x, y + r, z, r * 0.96, r * 0.81, red)
    round(white, x, y + 1.94 * r, z, 0.46 * r, 0.36 * r)
    b.add('cone', gold, ...local(x, y + 2.38 * r, z), 0.43 * r, 0.65 * r, 0.43 * r)
  }
  function pavilionRoof(x: number, z: number) {
    const corner = (i: number, top: boolean) =>
      local(
        x + (i === 0 || i === 3 ? -1 : 1) * (top ? 2.25 : 11.5),
        top ? 28.8 : 25,
        z + (i < 2 ? -1 : 1) * (top ? 2.25 : 12.7),
      )
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4
      b.quad(corner(i, false), corner(k, false), corner(k, true), corner(i, true), red, 0.96)
      // Narrow hip ridges and terracotta courses along each pitch.
      for (let j = 1; j < 10; j++) {
        const a = corner(i, false),
          p = corner(k, false),
          d = corner(i, true),
          e = corner(k, true)
        const lerp = (a: V, d: V, t: number): V => [
          a[0] + t * (d[0] - a[0]),
          a[1] + t * (d[1] - a[1]) + 0.018,
          a[2] + t * (d[2] - a[2]),
        ]
        const t = j / 10
        b.quad(lerp(a, d, t), lerp(p, e, t), lerp(p, e, t + 0.009), lerp(a, d, t + 0.009), '#c57657')
      }
      rod(
        clay,
        [x + (i < 2 ? -11.5 : 11.5), 25, z + (i % 2 ? -12.7 : 12.7)],
        [x + (i < 2 ? -2.25 : 2.25), 28.8, z + (i % 2 ? -2.25 : 2.25)],
        0.22,
      )
    }
    box(pearl, x, 28.88, z, 4.65, 0.3, 4.65)
    cupola(x, 29.23, z, 1.86)
  }

  // Larger rear volume, service roof and the recessed middle of the atrium.
  box(stone, 0, 12.32, -15.25, 61.1, 24.64, 68.5)
  box(pearl, 0, 10.35, 23, 61.1, 20.7, 8)
  for (const s of [-1, 1]) {
    const x = 20.1 * s
    box(pearl, x, 29.2, -2, 20.9, 9.65, 31)
    box(white, x, 34.1, -2, 21.55, 0.48, 31.45)
    box(stone, x, 34.44, -2, 20.3, 0.25, 30.45)
    box(pearl, x, 36, -6, 18.2, 3.3, 15)
    box(white, x, 37.8, -6, 18.6, 0.44, 15.6)
    for (const j of [-1, 1]) {
      box(white, x + 9 * j, 31.2, 13.6, 0.42, 5.85, 0.43)
      box(glass, x + 4.3 * j, 30, 13.6, 1.7, 2.6, 0.19)
      box(white, x + 4.3 * j, 28.7, 13.62, 2.15, 0.15, 0.4)
    }
    // Balconies, horizontal seams and deeply shaded side bays.
    for (const z of [-46, -38, -30, -22, -14, -6, 2, 10, 18, 26, 34, 42]) {
      const top = z >= -14 && z <= 10 ? 33.8 : 24.5
      box(pearl, s * 30.64, top / 2, z - 2, 0.4, top, 0.6)
      for (let j = 0; j < 6; j++) {
        const y = 3.7 + j * 5
        if (y + 2.8 > top) continue
        const color = j < 3 ? shade : (j + z) % 3 === 0 ? glass : sky
        box(color, s * 30.65, y, z, 0.26, 2.93, 3.1)
        box(white, s * 30.83, y - 1.57, z, 0.65, 0.23, 3.5)
        box(pearl, s * 30.83, y, z, 0.25, 3.1, 0.14)
        if (j >= 3) {
          box(ash, s * 31.11, y - 0.65, z, 0.13, 0.13, 3.45)
          for (const k of [-1, 0, 1]) box(ash, s * 31.11, y - 1.1, z + k * 1.6, 0.12, 0.9, 0.12)
        }
      }
    }
    for (const h of [1.15, 14, 20.7, 24.35]) {
      box(white, s * 30.62, h, -2.4, 0.82, 0.42, 94)
    }
    for (const z of [-44, -29]) {
      box(shade, x, 25.18, z, 15, 1, 8.5)
      for (const j of [-1, 0, 1]) {
        const u = x + 4.8 * j
        box(white, u, 26.3, z, 4, 1.9, 6.6)
        for (const k of [-1, 1]) {
          round(ash, u, 27.36, z + 1.55 * k, 2.85, 0.25)
          for (let n = 0; n < 3; n++) box(stone, u, 27.56, z + 1.55 * k, 0.17, 0.09, 2.65, (n * pi) / 3)
          round(white, u, 27.67, z + 1.55 * k, 0.63, 0.29)
        }
      }
    }
    for (let j = 0; j < 5; j++) {
      const z = -12 + j * 3.1
      box(glass, x, 38.72, z, 13.84, 0.2, 2.65, 0, 0.2)
      for (let n = -3; n <= 3; n++) box('#99a6a3', x + n * 2, 38.8, z, 0.08, 0.16, 2.67, 0, 0.2)
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 5.25
    for (let j = 0; j < 5; j++) {
      const y = j * 4.7 + 2.5
      box(j < 3 ? shade : glass, x, y, -49.59, 3.95, 2.78, 0.19)
      box(pearl, x, y + 1.48, -49.72, 4.3, 0.18, 0.56)
      box(pearl, x, y, -49.76, 0.16, 2.85, 0.15)
    }
  }
  // Central ribbed roof and ring of windows, visible over the clock tower.
  disc(pearl, 0, 24.36, 12, 20.2, 8.0)
  for (let j = 0; j < 22; j++) {
    const a = (turn * j) / 22
    box(dark, 10.09 * Math.sin(a), 26.15, 12 + 10.09 * Math.cos(a), 1.75, 2.98, 0.21, a)
  }
  disc(white, 0, 28.38, 12, 20.85, 0.48)
  dome(0, 28.54, 12, 10.1, 4.54, '#594846', 36)
  disc(pearl, 0, 33, 12, 8.13, 0.47)
  disc(dark, 0, 35, 12, 6.82, 3.93)
  for (let j = 0; j < 14; j++) {
    const a = (turn * j) / 14
    round(white, 3.64 * Math.sin(a), 35, 12 + 3.64 * Math.cos(a), 0.36, 4.07)
  }
  disc(white, 0, 37, 12, 8.18, 0.43)
  dome(0, 37.17, 12, 3.98, 3.05, '#584837')
  cupola(0, 40.22, 12, 0.97)

  // The front wings are each four bays wide with five gilded columns.
  for (const s of [-1, 1]) {
    const x = s * 19.75
    box(pearl, x, 12.4, 33.9, 21.61, 24.8, 28.2)
    box(stone, x, 0.61, 49.1, 21.3, 1.22, 2.95)
    box(white, x, 1.4, 49.04, 21.72, 0.4, 3.3)
    for (let j = 0; j < 15; j++) {
      const u = (j - 7) * 1.32
      box(glass, x + u, 23.64, 48.09, 0.81, 1.31, 0.22)
      for (const t of [-1, 1]) box(glass, x + t * 10.82, 23.64, 34 + u, 0.21, 1.31, 0.82)
    }
    for (const y of [22.77, 24.74]) {
      box(white, x, y, 34, 22.42, 0.35, 28.8)
    }
    // Windows inside the deep recess, between the clock and the porticos.
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const z = 28.3 + 5.1 * j,
          y = 9.1 + 5.2 * i
        box(sky, s * 8.86, y, z, 0.26, 3.3, 2.16)
        box(white, s * 8.81, y + 1.65, z, 0.48, 0.3, 2.51)
        box(white, s * 8.81, y - 1.65, z, 0.48, 0.24, 2.51)
        box(white, s * 8.81, y, z, 0.33, 3.3, 0.13)
      }
    for (let j = 0; j < 5; j++) {
      const u = x + (j - 2) * 4.76
      box(white, u, 1.77, 49.52, 1.66, 0.52, 1.69)
      round(pearl, u, 9.75, 49.51, 1.31, 15.44)
      for (const [y, d, h, c] of [
        [2.15, 1.63, 0.35, white],
        [2.47, 1.48, 0.22, stone],
        [16.72, 1.44, 0.25, gold],
        [17.14, 1.68, 0.55, bronze],
        [17.57, 1.87, 0.31, gold],
      ] as const) {
        round(c, u, y, 49.51, d, h)
      }
      for (let k = -1; k <= 1; k++)
        box(gold, u + 0.46 * k, 17.16, 50.26, 0.25, 0.57, 0.29, 0, 0, -k * 0.32)
      box(white, u, 17.86, 49.5, 1.98, 0.29, 2.04)
      if (j === 4) continue
      const p = u + 2.38
      windowBay(p, 13.31, 48.15, 2.35, 3.76, glass)
      box(white, p, 15.87, 48.31, 2.42, 0.13, 0.17)
      box(gold, p, 12.56, 48.2, 1.73, 0.24, 0.2)
      windowBay(p, 2.37, 48.15, 2.18, 9.36, stone)
      const color = signs[j + (s === 1 ? 4 : 0)]
      box(color, p, 6.32, 48.28, 1.93, 7.73, 0.15)
      // Display posters with contrasting geometric prints.
      for (const t of [-1, 1]) {
        box('#f6d9a8', p, 6.7 + t * 0.58, 48.397, 1.04, 1.04, 0.035, 0, 0, pi / 4)
        box(color, p, 6.7 + t * 0.58, 48.43, 0.6, 0.6, 0.036, 0, 0, pi / 4)
      }
      box(white, p, 8.91, 48.36, 1.34, 0.22, 0.06)
      box(white, p, 4.11, 48.36, 1.47, 0.18, 0.06)
      box(white, p, 3.65, 48.36, 0.92, 0.14, 0.06)
    }
    box(white, x, 19.49, 49.12, 21.74, 3.02, 2.98)
    box(stone, x, 20.91, 49.16, 22.32, 0.22, 3.41)
    label('LYALLPUR GALLERIA', x, 19.49, 50.68, 20.6, 2.37, white, '#735837')
    pediment(x, 21.18, 51, 22.6, 2.63, 2.9)
    round(bronze, x, 22.19, 51.12, 0.85, 0.15, 0.85, pi / 2)
    round(gold, x, 22.19, 51.21, 0.5, 0.07, 0.5, pi / 2)
    pavilionRoof(x, 34.38)
  }

  // Central vestibule, paired loggias and projecting clock tower.
  box(white, 0, 3.62, 36.2, 18.12, 7.24, 19.3)
  box(pearl, 0, 16.6, 32.2, 8.5, 19.14, 13.5)
  for (const s of [-1, 1]) {
    box(pearl, s * 6.6, 12.46, 28.2, 4.58, 11.26, 2.92)
    for (const u of [5.9, 7.56]) windowBay(s * u, 10, 29.75, 0.97, 4.65, glass)
    cupola(s * 6.6, 18.2, 28.81, 2.08)
    box(white, s * 3.83, 16.3, 39, 0.97, 18.56, 0.84)
    for (const [y, w] of [
      [8, 1.26],
      [9.2, 1.12],
      [23.43, 1.28],
      [24.2, 1.44],
      [24.96, 1.62],
    ]) {
      box(pearl, s * 3.83, y, 39.25, w, 0.46, 0.91)
    }
    windowBay(s * 1.14, 15.35, 39.05, 1.57, 3.02, glass, stone)
    box(white, s * 1.14, 17.32, 39.19, 1.61, 0.12, 0.12)
  }
  box(white, 0, 14.98, 39.2, 4.82, 0.36, 0.85)
  box(stone, 0, 18.89, 39.16, 5.25, 0.28, 0.76)
  box(dark, 0, 9.22, 39.09, 3.16, 4.1, 0.24)
  box(gold, 0, 11.44, 39.2, 3.63, 0.27, 0.42)
  pediment(0, 11.7, 39.66, 4.74, 1.43, 0.72)
  for (const [y, w, c] of [
    [25.61, 9.6, pearl],
    [26.05, 10.15, white],
    [26.65, 10.54, pearl],
  ] as const)
    box(c, 0, y, 33.35, w, 0.44, 13.64)
  for (let i = -7; i <= 7; i++) box(white, i * 0.64, 25.24, 39.91, 0.32, 0.51, 0.55)
  // The published diameter of the dial is 12 ft.
  const clockY = 22.03
  disc(stone, 0, clockY, 39.15, 4.64, 0.39, 4.64, pi / 2)
  disc(bronze, 0, clockY, 39.4, 4.03, 0.22, 4.03, pi / 2)
  disc('#fff1bb', 0, clockY, 39.56, 3.66, 0.14, 3.66, pi / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    box(dark, 1.52 * Math.sin(a), clockY + 1.52 * Math.cos(a), 39.66, 0.1, 0.4, 0.07, 0, 0, -a)
  }
  rod(dark, [0, clockY, 39.75], [1.17, clockY + 0.65, 39.75], 0.14)
  rod(dark, [0, clockY, 39.77], [-0.78, clockY + 0.46, 39.77], 0.15)
  round(gold, 0, clockY, 39.8, 0.44, 0.17, 0.44, pi / 2)
  box(pearl, 0, 30.39, 33.78, 7.88, 7.41, 8.42)
  for (let i = -1; i <= 1; i++) {
    windowBay(i * 1.55, 27.85, 38.06, 1.18, 3.89, glass)
    box(white, i * 1.55, 29.59, 38.21, 1.23, 0.14, 0.13)
  }
  box(white, 0, 33.24, 33.7, 8.44, 0.57, 9.19)
  for (const s of [-1, 1]) {
    box(white, s * 3.62, 30.17, 38.24, 0.85, 6.42, 0.61)
    box(white, s * 3.66, 34.14, 37.64, 0.85, 1.45, 0.86)
    b.add('cone', gold, ...local(s * 3.66, 35.18, 37.64), 0.73, 1.1, 0.73)
  }
  round(white, 0, 33.71, 38.21, 2.68, 0.44, 2.68, pi / 2)
  round(stone, 0, 33.71, 38.47, 1.97, 0.17, 1.97, pi / 2)
  dome(0, 34.05, 33.49, 3.19, 2.71, red)
  cupola(0, 36.71, 33.49, 0.78)

  // Lower entrance, central hood and the raised landing above.
  box(glass, 0, 3.44, 46.06, 4.13, 4.59, 0.72)
  for (let i = -2; i <= 2; i++) box(gold, i * 0.985, 3.34, 46.5, 0.11, 4.35, 0.14)
  for (const s of [-1, 1]) {
    box(white, s * 2.34, 4.81, 46.13, 0.54, 7.37, 0.97)
    box(white, s * 2.32, 8.57, 46.19, 0.87, 0.36, 1.25)
    box(white, s * 2.34, 6.97, 43.03, 0.61, 0.36, 6.48)
  }
  box(white, 0, 5.74, 46.51, 4.81, 0.29, 0.31)
  for (let i = 0; i < 18; i++) {
    const a = (pi * (i + 0.5)) / 18
    box(white, 2.37 * Math.cos(a), 8.76 + 1.8 * Math.sin(a), 44.7, 0.56, 0.37, 4, 0, 0, a + pi / 2)
  }
  box(ash, 0, 7.21, 43.49, 17.54, 0.24, 8.36)
  box('#c7b098', 0, 0.12, 57.84, 64, 0.22, 17.38)
  for (let i = -6; i <= 6; i++)
    for (const z of [53.6, 58.27, 62.94]) {
      if (Math.abs(i) < 3 && z < 62) continue
      disc('#e0b789', 4.7 * i, 0.24, z, 4.35, 0.04)
      disc('#aa8b74', 4.7 * i, 0.28, z, 3.86, 0.05)
      disc('#efcc9c', 4.7 * i, 0.32, z, 3.42, 0.04)
      round('#c9976f', 4.7 * i, 0.36, z, 1.1, 0.04)
    }
  for (let i = 0; i < 6; i++) {
    const h = 0.46 + i * 0.18
    box(ash, 0, h / 2, 53.79 - i * 0.17, 20.1, h, 16.28 - i * 0.34)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      const t = j / 31,
        z = 59.68 - t * 12.04,
        h = 1.53 + 5.77 * t
      box(ash, s * 6.94, h / 2, z, 4.55, h, 0.41)
      box(stone, s * 6.94, h + 0.02, z + 0.16, 4.53, 0.06, 0.06)
      box(dark, s * 3.62, h / 2, z, 1.58, h, 0.41)
      box('#c09e60', s * 3.62, h + 0.03, z + 0.17, 1.56, 0.06, 0.06)
    }
    for (const dx of [2.7, 4.49, 9.26]) {
      const x = dx * s,
        c = dx > 9 ? white : glass
      rod(c, [x, 8.13, 47.5], [x, 2.35, 59.83], 0.48)
      rod(dx > 9 ? white : dark, [x, 8.42, 47.5], [x, 2.64, 59.83], 0.17)
      for (let j = 0; j <= 16; j++) box(c, x, 7.78 - j * 0.361, 47.5 + j * 0.77, 0.2, 1.02, 0.2)
      for (const [z, y] of [
        [47.5, 7.33],
        [59.83, 1.54],
      ]) {
        box(white, x, y + 0.64, z, 0.58, 1.31, 0.61)
        box(pearl, x, y + 1.44, z, 0.78, 0.25, 0.78)
      }
    }
    // Twin striped parking ramp canopies at the edges of the courtyard.
    box(dark, s * 28.75, 0.98, 53.25, 4, 1.81, 9.7)
    for (let i = 0; i < 14; i++) {
      const angle = (i - 6.5) * 0.072
      box(
        i % 2 ? '#9e3f34' : '#f7c7aa',
        s * 28.75 + 4.54 * Math.sin(angle),
        -1.14 + 4.54 * Math.cos(angle),
        53.81,
        0.35,
        0.19,
        10.62,
        0,
        0,
        -angle,
      )
    }
    for (const dz of [49.3, 54.1, 58.54])
      for (const side of [-1, 1]) round(pearl, s * 28.75 + side * 2.01, 1.62, dz, 0.16, 2.95)
    for (let k = 0; k < 7; k++) {
      const x = s * (11.4 + k * 2.22)
      box(pearl, x, 0.59, 51.53, 2.08, 0.62, 0.77)
      b.add('bush', k % 2 ? '#618443' : '#789e59', ...local(x, 1, 51.53), 2.18, 0.96, 1.04, yaw)
    }
    for (const j of [0, 1, 2, 3]) {
      const x = s * (11.2 + 5.78 * j),
        z = 65.2
      box(white, x, 1.15, z, 0.43, 1.82, 0.45)
      round(gold, x, 2.25, z, 0.59, 0.31)
      if (j < 3) {
        for (const h of [0.79, 1.82]) box(pearl, x + s * 2.91, h, z, 5.89, 0.13, 0.13)
        for (let k = 1; k < 10; k++) box(pearl, x + s * 0.58 * k, 1.3, z, 0.074, 1.22, 0.074)
      }
    }
  }
  // Arrival area and security desk beside the service loop.
  box('#98ada8', 18, 1.66, 62.29, 7.38, 2.64, 3.65)
  box(white, 18, 3.14, 62.29, 8.33, 0.37, 4.31)
  for (let i = 0; i < 5; i++) box(pearl, 14.44 + 1.78 * i, 1.63, 64.24, 0.16, 2.65, 0.2)
  label('INFORMATION', 18, 3.19, 64.5, 5.64, 0.68, glass, white)
  // The service lane cuts obliquely across the frontage. Follow its two
  // kerbs with a wedge of paving and a planted island on the Canal Road side.
  const near = (x: number) => 68.07 + 0.1364 * x
  const far = (x: number) => 71.8 + 0.1364 * x
  b.quad(
    local(-12, 0.22, 66.4),
    local(-12, 0.16, near(-12)),
    local(31, 0.16, near(31)),
    local(31, 0.22, 66.4),
    '#d2bdad',
  )
  for (const x of [-2.1, -1.05, 0, 1.05, 2.1]) box(white, x, 0.098, near(x) + 1.86, 0.58, 0.02, 3.4)
  b.quad(
    local(-2.86, 0.13, far(-2.86)),
    local(-2.86, 0.1, 81.45),
    local(2.86, 0.1, 82.14),
    local(2.86, 0.13, far(2.86)),
    '#d2bdad',
  )
  for (const [x0, x1] of [
    [-16, -2.8],
    [2.8, 26.4],
  ]) {
    const mid = (x0 + x1) / 2
    box(stone, mid, 0.12, far(mid) + 4.83, x1 - x0, 0.22, 9.4, -0.1356)
    box('#95a462', mid, 0.21, far(mid) + 4.83, x1 - x0 - 0.52, 0.11, 8.91, -0.1356)
    for (let x = x0 + 1.25; x < x1 - 0.95; x += 1.4) {
      for (const d of [1.2, 8.27])
        b.add(
          'bush',
          d > 8 ? '#698a52' : '#7b9d54',
          ...local(x, 0.54, far(x) + d),
          1.54,
          0.72,
          1.27,
          yaw,
        )
    }
    for (const x of [x0 + 2.95, x1 - 2.95]) {
      const z = far(x) + 4.7
      round(pearl, x, 0.44, z, 2.54, 0.39)
      b.add('bush', '#70914b', ...local(x, 1.1, z), 2.56, 1.87, 2.56)
    }
  }
  for (const x of [-10.7, 10.7]) {
    for (const z of [57.21, 61.86]) {
      round(ash, x, 1.78, z, 0.17, 3.04)
      round(bronze, x, 3.22, z, 0.45, 0.18)
      round('#feebad', x, 3.61, z, 0.45, 0.62)
      b.add('cone', bronze, ...local(x, 4.12, z), 0.83, 0.51, 0.83)
    }
  }
  for (const x of [-8, -5.6, -3.2, 3.2, 5.6, 8]) {
    b.add('cone', '#d46333', ...local(x, 0.59, 64.66), 0.51, 0.7, 0.51)
    round(white, x, 0.63, 64.66, 0.28, 0.16)
  }
}
