import { Batch } from '../geometry'
import { site } from './kohinoor'

// Local +z points towards the public face. Frames and evidence in docs/madina-north.md.
type Frame = ReturnType<typeof site>
const sides = [-1, 1]
const limestone = '#e9d9b7',
  ivory = '#ffefce',
  ochre = '#ae874f',
  ink = '#37454a',
  green = '#34634a'
const pi = Math.PI

// Recessed half-round glazing, with a separate ring of masonry and panel bars.
function arch(
  f: Frame,
  x: number,
  y: number,
  z: number,
  w: number,
  height: number,
  stone: string,
  glass: string,
) {
  const { box, put } = f
  const radius = w / 2
  box(glass, x, y + height / 2, z, w, height, 0.18)
  put('disk', glass, x, y + height, z, w, 0.18, w, 0, pi / 2)
  for (const s of sides)
    box(stone, x + s * (radius + 0.115), y + height / 2, z + 0.11, 0.23, height, 0.33)
  for (let i = 0; i < 22; i++) {
    const a = ((i + 0.5) * pi) / 22
    put(
      'box',
      stone,
      x + (radius + 0.115) * Math.cos(a),
      y + height + (radius + 0.115) * Math.sin(a),
      z + 0.11,
      0.23,
      ((radius + 0.27) * pi) / 22,
      0.32,
      0,
      0,
      a,
    )
  }
  for (const i of [-1, 0, 1]) box(ink, x + i * w * 0.235, y + height / 2, z + 0.12, 0.072, height, 0.076)
  box(ink, x, y + height, z + 0.12, w, 0.097, 0.084)
}

export function boulevard(b: Batch) {
  const f = site(b, 641, -2.32)
  const { box, put, panel, car, person, plant, rng } = f
  box('#baa998', -3.5, 0.09, -8, 56, 0.15, 61)
  // Lower entertainment wing behind the restaurant frontage.
  box('#ccba98', -18.8, 3.24, -10.6, 23.4, 6.48, 60)
  box('#9e988c', -18.8, 6.52, -10.6, 23.72, 0.16, 60.23)
  for (const side of sides) box(limestone, -18.8 + side * 11.6, 6.95, -10.6, 0.29, 0.94, 60)
  for (let j = 0; j < 8; j++) {
    const x = -29 + j * 2.81
    box('#44626a', x, 2.73, 19.45, 2.43, 4.78, 0.18)
    box(ochre, x, 2.73, 19.58, 0.065, 4.81, 0.05)
    box(ivory, x - 1.32, 2.9, 19.51, 0.28, 5.66, 0.4)
  }
  box('#292e3c', -19, 5.89, 19.59, 23, 1.41, 0.39)
  panel('BOULEVARD LANES', -19, 5.89, 19.81, 14.3, 1.21, '#292e3c', '#f8dd9b')
  for (let i = 0; i < 7; i++) box('#a29680', -30.56, 3.2, 14 - 7.6 * i, 0.32, 6.47, 0.57)
  for (let j = 0; j < 10; j++)
    for (let k = 0; k < 3; k++)
      put('box', '#526c81', -27.6 + 1.45 * j, 7.33, -34 + 2.4 * k, 1.37, 0.13, 2.12, 0, 0.18)
  // Three cream arches, flanked by two narrow bays of recessed windows.
  const cx = 6.6
  box(limestone, cx, 7.39, -14.52, 26.9, 14.78, 37)
  box('#d1bda1', cx, 14.89, -14.52, 27.25, 0.23, 37.3)
  for (const x of [-5.7, -1.4, 14.6, 18.9]) {
    box(ivory, x, 7.85, 4.24, 0.71, 14.19, 0.67)
    box(ochre, x, 14.44, 4.63, 0.73, 0.19, 0.18)
  }
  for (const side of sides) {
    const x = cx + 10.2 * side
    box(ink, x, 2.91, 4.01, 3.3, 3.89, 0.24)
    box('#735f47', x, 4.35, 4.21, 3.3, 1.18, 0.14)
    for (let i = 0; i < 4; i++) box(ivory, x - 0.98 + i * 0.61, 4.23, 4.31, 0.41, 0.16, 0.11)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++) {
        const z = -29 + i * 4.12
        box('#725e4e', cx + 13.46 * side, 8.25 + j * 3.8, z, 0.12, 2.55, 1.93)
        box('#445d61', cx + 13.54 * side, 8.25 + j * 3.8, z, 0.07, 2.34, 1.76)
        box(ivory, cx + 13.61 * side, 6.98 + j * 3.8, z, 0.27, 0.14, 2.2)
      }
  }
  for (let i = 0; i < 20; i++) box('#d5c4a4', cx, 5.92 + i * 0.43, 3.99, 26.97, 0.023, 0.051)
  for (let i = -1; i <= 1; i++)
    arch(f, cx + i * 5, 0.83, 4.07, 3.43, 2.5, ivory, i ? '#536b70' : '#3c3833')
  panel('BOULEVARD', cx, 5.65, 4.29, 5.5, 0.76, limestone, '#845f2d')
  for (const y of [8.43, 12.35]) {
    for (const [dx, w] of [
      [-10.24, 2.15],
      [-5, 3.19],
      [0, 3.19],
      [5, 3.19],
      [10.24, 2.15],
    ]) {
      const x = cx + dx
      box('#9f835c', x, y, 4.064, w + 0.31, 2.82, 0.16)
      box('#364e59', x, y, 4.17, w, 2.6, 0.13)
      box('#5a6b6a', x, y + 0.73, 4.25, w, 1.11, 0.04)
      box(ink, x, y, 4.29, 0.096, 2.68, 0.052)
      box(ivory, x, y - 1.36, 4.33, w + 0.39, 0.16, 0.33)
      if (Math.abs(dx) > 8)
        for (let k = -4; k <= 4; k++) box(ink, x + k * 0.235, y - 0.91, 4.51, 0.047, 0.94, 0.052)
    }
  }
  box(ivory, cx, 6.33, 4.71, 15.5, 0.27, 1.89)
  box(ivory, cx, 7.17, 5.54, 15.39, 0.15, 0.25)
  for (let j = -30; j <= 30; j++)
    box(j % 10 ? limestone : ivory, cx + j * 0.25, 6.78, 5.54, j % 10 ? 0.106 : 0.31, 0.79, 0.2)
  for (const y of [14.49, 14.96, 15.26]) box(ivory, cx, y, 4.13, 27.6, 0.2, 0.95)
  // The roof terrace is set back from the cornice.
  for (const side of sides) box(ivory, cx + side * 13.25, 15.43, -14.46, 0.25, 1.16, 36.98)
  box(ivory, cx, 15.43, 3.81, 26.56, 1.14, 0.24)
  box(limestone, cx, 16.23, -26, 15.4, 2.65, 11.7)
  box('#ac9980', cx, 17.62, -26, 15.66, 0.18, 11.91)
  for (const s of sides)
    for (let j = 0; j < 4; j++) {
      box(ink, cx + s * 6, 16.34, -16 + j * 4.17, 0.12, 2.79, 0.12)
    }
  for (let j = 0; j < 19; j++) box('#845839', cx, 17.77, -16.3 + j * 0.79, 12.85, 0.16, 0.28)
  for (let k = 0; k < 5; k++)
    box(ivory, cx, 0.49 - k * 0.074, 5.14 + k * 0.36, 15.31, 0.75 - k * 0.148, 1.04)
  box('#ab9986', cx, 0.38, 4.69, 24, 0.71, 1.64)
  for (let j = 0; j < 8; j++) {
    const x = cx + ((j % 4) - 1.5) * 4.75,
      z = 9.88 + Math.floor(j / 4) * 3.82
    if (j % 4 === 1 && j >= 4) continue
    box(ink, x, 0.68, z, 0.14, 0.86, 0.14)
    box('#805835', x, 1.11, z, 1.5, 0.113, 1.23)
    for (const s of sides) {
      box('#dbc2a2', x + s * 1.04, 0.64, z, 0.6, 0.13, 0.59)
      box('#745742', x + s * 1.26, 1.04, z, 0.12, 0.78, 0.56)
      box(ink, x + s * 1.04, 0.39, z, 0.36, 0.46, 0.4)
    }
  }
  for (const s of sides)
    for (let i = 0; i < 5; i++) {
      const x = cx + s * 11.76,
        z = 7 + 2.09 * i
      put('drum', '#a7704e', x, 0.51, z, 0.9, 0.78, 0.9)
      put('bush', '#547740', x, 1.56, z, 1.66, 2, 1.39)
    }
  for (let j = 0; j < 5; j++) car(-4 + j * 5.35, 20.6, 0.22)
  for (let j = 0; j < 8; j++) person(-3 + 19 * rng(), 14.63 + 2.1 * rng())
  for (const x of [-4.8, 20.6]) plant(x, 16.79, 4.9)
  qabristan(b)
}

function qabristan(b: Batch) {
  const { fill, strip, plant, box, rng } = site(b, 817, -0.74)
  const x = 28.99,
    z = 202.35
  const plan: [number, number][] = [
    [-62, -64],
    [74, -64],
    [74, 36],
    [54, 57],
    [-60, 50],
    [-74, 10],
    [-74, -32],
  ]
  const boundary = plan.map(([u, v]): [number, number] => [x + u, z + v])
  fill(boundary, '#b09f7c', 0.1)
  for (let j = 0; j < boundary.length; j++)
    strip(boundary[j], boundary[(j + 1) % boundary.length], '#aa7961', 0.92, 0.32, 1.77)
  for (let i = 0; i < 19; i++)
    for (let j = 0; j < 19; j++) {
      const u = x - 54.6 + 6.05 * i + rng(),
        v = z - 51 + 5.2 * j + rng()
      if (rng() < 0.37 || Math.abs(u - x) < 2) continue
      box('#c8b89b', u, 0.28, v, 2.32, 0.34, 1.01, 0.16)
      box('#d6c8ae', u - 1.01, 0.62, v + 0.166, 0.19, 0.89, 0.78, 0.16)
    }
  for (let j = 0; j < 109; j++) plant(x - 60 + 124 * rng(), z - 59 + 101 * rng(), 4.8 + rng() * 6.12)
}

function bench(f: Frame, x: number, z: number, angle: number) {
  const { box } = f
  box('#875237', x, 0.69, z, 2.12, 0.15, 0.6, angle)
  box('#9a6442', x + 0.27 * Math.sin(angle), 1.14, z + 0.27 * Math.cos(angle), 2.12, 0.69, 0.12, angle)
  for (const s of sides)
    box(
      ink,
      x + s * 0.87 * Math.cos(angle),
      0.41,
      z - s * 0.87 * Math.sin(angle),
      0.12,
      0.54,
      0.5,
      angle,
    )
}

export function saeed(b: Batch) {
  const f = site(b, 402, -0.71)
  const { box, put, plant, lamp, person, rng, panel, car } = f
  box('#8faf62', 0, 0.105, 0, 45.6, 0.09, 62)
  for (const s of sides) {
    box('#d6b47f', s * 18.6, 0.16, 0, 2.3, 0.13, 52.69)
    box('#d6b47f', 0, 0.16, s * 26.1, 39.5, 0.13, 2.3)
    box('#997051', 0, 0.47, s * 30.6, 45, 0.65, 0.38)
    for (const k of sides) box('#a07755', s * 22.41, 0.47, k * 16, 0.33, 0.68, 28.6)
    for (let i = -4; i <= 4; i++) {
      if (!i) continue
      plant(s * 20.98, i * 6.27, 4.04 + 3.63 * rng())
      put('bush', green, s * 20.92, 0.84, i * 6.27 - 1.84, 1.84, 1.46, 2.43)
    }
    for (let i = -3; i <= 3; i++) plant(i * 5.49, s * 29.27, 5.4 + 2.7 * rng())
    for (let j = -1; j <= 1; j++) bench(f, 16 * s, 18 * j, (s * pi) / 2)
    for (const k of sides) lamp(s * 15.29, k * 23.22)
    car(69 + s * 1.06, s * 20, 0.03)
  }
  box('#dcc79f', 0, 0.16, 0, 45.7, 0.15, 2.65)
  // A compact shaded play court, leaving the south lawn clear.
  box('#cc9861', -1, 0.173, -13, 23.8, 0.14, 15.93)
  for (let i = 0; i < 2; i++) {
    const x = -7 + i * 8.12
    for (const s of sides)
      for (const k of sides) box('#416e8b', x + s * 1.54, 1.87, -14 + k * 1.53, 0.18, 3.35, 0.18)
    put('cone', '#5183a8', x, 4.13, -14, 6.44, 1.45, 6.44, pi / 4)
    box('#dc8835', x, 1.73, -14, 3.32, 0.23, 3.31)
    put('box', '#d8643a', x, 1.08, -10.5, 1.41, 0.13, 4.28, 0, 0.392)
    for (let j = 0; j < 6; j++) box('#dfb242', x, 1.7 - j * 0.26, -15.8 - j * 0.291, 1.25, 0.15, 0.34)
  }
  box('#ffd263', -3, 2.81, -14, 4.9, 0.14, 0.14)
  box('#88613a', -3, 1.68, -14, 4.92, 0.16, 1.67)
  for (let j = 0; j < 10; j++) box('#ffb15c', -5.02 + 0.45 * j, 2.22, -13.22, 0.078, 1.16, 0.078)
  panel('Saeed Colony Park', 22.51, 1.31, 5, 4.2, 1.21, green, ivory, pi / 2)
  for (const z of [3, 7]) box(ink, 22.37, 0.84, z, 0.12, 1.6, 0.12)
  for (let i = 0; i < 9; i++) person(-18.51, -25 + 6.2 * i)
  // Street services on the restored lane.
  for (const z of [-65, -35, -5, 25]) {
    const x = 66.31 - z * 0.023
    box('#9e9079', x, 3.67, z, 0.23, 7.27, 0.21)
    box(ink, x, 7.1, z, 2.12, 0.13, 0.13)
    for (const k of sides) put('drum', '#845736', x + k * 0.64, 7.29, z, 0.19, 0.3, 0.19)
  }
}

export function quba(b: Batch) {
  const f = site(b, 351, -0.71)
  const { box, plant, person, lamp, disk, put, panel, car, rng } = f
  const x = -7.2,
    z = 12.55
  f.fill(
    [
      [-43.25, -15.84],
      [29.8, -15.47],
      [28.1, 42.95],
      [-36.69, 41.58],
      [-44.1, 31.9],
    ],
    '#91ab55',
    0.118,
  )
  for (const s of sides) {
    box('#d5bd8d', x, 0.164, z + s * 24.2, 66.52, 0.132, 2.19)
    box('#d5bd8d', x + s * 32.2, 0.164, z, 2.2, 0.132, 50.26)
    for (let j = -5; j <= 5; j++) {
      if (!j) continue
      const u = x + 6.05 * j
      plant(u, z + s * 26.72, 5 + 5.24 * rng())
      put('bush', green, u + 1.3, 0.86, z + s * 26.67, 2.1, 1.8, 1.35)
    }
    for (let i = -3; i <= 3; i++) {
      if (!i) continue
      plant(x + s * 34.69, z + i * 6.49, 4.8 + 3.81 * rng())
    }
    for (const i of [-1, 1]) {
      lamp(x + s * 6, z + i * 4.2)
      bench(f, x + s * 14, z + i * 2.28, i > 0 ? 0 : pi)
      bench(f, x + s * 3.1, z + i * 14, (s * pi) / 2)
      for (let j = 0; j < 3; j++)
        plant(x + s * (18 + rng() * 9), z + i * (8 + 10 * rng()), 4.18 + 3.33 * rng())
    }
  }
  box('#e5d4b2', x, 0.163, z, 72.68, 0.15, 2.83)
  box('#e5d4b2', x, 0.163, z, 2.72, 0.15, 56.7)
  disk('#ccb48e', x, 0.214, z, 12.22, 0.133)
  disk('#ab7350', x, 0.58, z, 6.2, 0.77)
  disk('#659143', x, 0.99, z, 5.83, 0.08)
  for (let j = 0; j < 18; j++) {
    const a = (pi * j) / 9
    put(
      'bush',
      j % 3 ? '#ae533b' : '#e7bc48',
      x + 2.27 * Math.sin(a),
      1.17,
      z + 2.27 * Math.cos(a),
      1.18,
      0.83,
      0.98,
    )
  }
  plant(x, z, 5.74)
  for (let j = 0; j < 8; j++) person(x + 10 + 2.67 * j, z - 0.65 + rng())
  for (let j = 0; j < 10; j++) person(x + 0.48 - rng(), z - 22 + 4.47 * j)
  for (const v of [-1, 1]) box(ink, x + v * 2.41, 1.07, -14.9, 0.12, 1.81, 0.12)
  panel('QUBA PARK', x, 1.75, -15, 5.32, 1.1, green, ivory, pi)
  car(-46.1, -6)
  car(-46.7, 37)
  // The mosque faces the small lane across the northwest side of Quba Park.
  const m = site(b, 394, pi / 2 - 0.71)
  const mx = -26.81
  m.box('#c8bca3', mx, 0.36, -65, 24, 0.63, 29)
  m.box('#efe4ca', mx, 3.69, -66.41, 21.15, 6.58, 22.81)
  m.box(ivory, mx, 7.08, -66.41, 21.51, 0.42, 23.27)
  m.box('#d6c6ab', mx, 4.97, -53.42, 22.12, 0.53, 3.62)
  for (let j = -2; j <= 2; j++) {
    const u = mx + 4.12 * j
    arch(m, u, 0.74, -54.81, 3.38, 2.07, ivory, '#38585b')
    m.box('#dbcfb5', u, 5.86, -54.98, 3.44, 1, 0.28)
    for (let i = -4; i <= 4; i++) m.box(green, u + i * 0.338, 5.86, -54.82, 0.16, 0.64, 0.083)
  }
  for (let j = 0; j < 6; j++) m.box(ivory, mx - 10.3 + 4.12 * j, 2.66, -51.75, 0.46, 4.42, 0.48)
  for (let j = 0; j < 3; j++) m.box('#c6b79d', mx, 0.54 - j * 0.162, -51.58 + j * 0.41, 9.3, 0.38, 0.56)
  m.panel('مسجد قباء', mx, 5.19, -51.47, 6.11, 1.13, green)
  for (const s of sides) {
    m.box(ivory, mx + s * 10.48, 7.65, -66.4, 0.22, 1.05, 22.98)
    for (let i = 0; i < 5; i++) {
      m.box('#43605a', mx + s * 10.61, 3.56, -57.87 - i * 4.08, 0.15, 3.72, 1.84)
      m.box(ivory, mx + s * 10.71, 5.56, -57.87 - i * 4.08, 0.44, 0.24, 2.06)
    }
  }
  m.disk('#c6af8b', mx, 7.79, -67.7, 10.05, 1.26)
  m.put('bush', '#fffbec', mx, 8.48, -67.7, 9.76, 6.65, 9.76)
  m.put('cone', ochre, mx, 12.11, -67.7, 0.54, 1.89, 0.54)
  const u = mx - 9.3,
    v = -56.68
  m.disk(ivory, u, 7.51, v, 2.4, 14.52)
  for (const h of [6.28, 9.84, 13.74, 14.91]) {
    m.disk(green, u, h, v, 3.23, 0.29)
    m.disk(ivory, u, h + 0.24, v, 3.04, 0.23)
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    m.box('#417468', u + 1.18 * Math.sin(a), 11.8, v + 1.18 * Math.cos(a), 0.49, 2.83, 0.097, a)
  }
  m.put('bush', ivory, u, 15.72, v, 2.96, 2.83, 2.96)
  m.put('cone', ochre, u, 17.76, v, 0.33, 1.88, 0.33)
}
