// The tower and KFC share the original D Ground mesh. This pass completes
// their immediate street edges without superimposing duplicate shells.
import type { Batch } from '../geometry'
import { site } from './kohinoor'

const white = '#f9f3e5',
  steel = '#344450',
  blue = '#36617a',
  sand = '#d5c6b2',
  tint = '#226f69',
  gold = '#deb370'
const pi = Math.PI

export function paradise(b: Batch) {
  const { box, put, person, car, panel, fill, plant, lamp } = site(b, 1443)
  // The two frames differ by (124.527, -124.700) in the People's Colony grid.
  // The satellite height field also captures the crown on adjacent strips of
  // the same merged footprint. Continue the retail podium along that return.
  box('#cfb89c', -2.45, 7.93, -8, 13.7, 15.86, 68)
  box('#b7aa99', -2.45, 15.98, -8, 13.92, 0.33, 68.5)
  for (let level = 0; level < 4; level++) {
    const y = level * 3.93 + 1.99
    box(tint, -9.38, y, -8, 0.18, 3.34, 67.6)
    box(tint, -2.45, y, 26.06, 13.69, 3.34, 0.17)
    for (let j = -41; j < 26; j += 3.67) box(gold, -9.56, y, j, 0.32, 3.76, 0.19)
    for (let j = -9; j < 4; j += 3.29) box(gold, j, y, 26.24, 0.23, 3.76, 0.27)
    box(white, -9.51, y + 1.85, -8, 0.72, 0.38, 68)
    box(white, -2.45, y + 1.85, 26.21, 14.31, 0.38, 0.69)
  }
  for (let j = -35; j < 15; j += 8) box('#eae5d9', -1, 16.92, j, 4.46, 1.63, 3.75)
  const x = 17.47
  box('#cdc9be', 14, 0.13, 25, 31.5, 0.2, 16)
  for (let j = 0; j < 4; j++)
    box(sand, x, 0.29 + j * 0.108, 24.97 - j * 0.38, 13.81 - j * 0.52, 0.14, 1.57)
  for (const s of [-1, 1]) {
    box(gold, x + s * 4.87, 2.61, 24.84, 0.31, 5.03, 0.31)
    for (let j = 0; j < 4; j++) box(white, x + s * (0.46 + j), 2.45, 24.04, 0.072, 4.31, 0.12)
    box(blue, x + s * 2, 2.52, 24, 3.81, 4.52, 0.06)
    person(x + s * 3, 27.74)
    for (let j = 0; j < 2; j++) box('#d1aa6d', x + s * 11.62, 40.3, -35 + j * 4.16, 0.23, 2.4, 0.25)
    for (let j = 0; j < 4; j++) {
      const y = 1.87 + j * 3.62
      box(tint, x + s * 10.48, y, 19.98, 5.62, 3.26, 0.24)
      box(gold, x + s * 10.48, y + 1.69, 20.04, 5.89, 0.26, 0.43)
      for (const t of [-1, 0, 1]) box(gold, x + s * 10.48 + t * 1.67, y, 20.17, 0.13, 3.36, 0.18)
    }
  }
  panel('PARADISE', x, 5.7, 25.82, 10, 1.7, tint, white)
  box(tint, x, 5.7, 25.56, 10.12, 1.8, 0.5)
  for (let i = 0; i < 5; i++) car(1.14 + i * 2.68, 30, 0.16)
  for (let i = 0; i < 3; i++) car(22.8 + i * 2.62, 30, 0.16)
  for (const u of [3.1, 28.62]) {
    lamp(u, 25)
    plant(u, 20.98, 4.86)
  }
  box('#aca598', x, 40.21, -29, 20, 0.21, 13.3)
  for (let i = 0; i < 2; i++) {
    const z = -35 + i * 4.16
    box(gold, x, 41.42, z, 23.28, 0.2, 0.22)
    for (let j = -2; j <= 2; j++)
      put('box', '#35546b', x + j * 4.32, 41.63, z, 4.16, 0.12, 3.97, 0, 0.12)
  }
  // Masjid Technical High School. The mapped rectangular prayer hall is
  // rotated within a second OSM building outline denoting the compound.
  const angle = 0.614
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const mosque = (a: number, d: number) => [65.93 + c * a - s * d, 15.48 + s * a + c * d] as const
  fill(
    [
      [48, -3],
      [77, -3.4],
      [92.4, 7.2],
      [97.4, 26.45],
      [60.8, 27.8],
      [49.5, 19],
    ],
    '#d2d1c9',
    0.19,
  )
  box('#d2d0c8', 65.93, 4.78, 15.48, 21.6, 9.56, 19.94, -angle)
  box(white, 65.93, 9.62, 15.48, 22.25, 0.36, 20.7, -angle)
  box('#b9b6b3', 65.93, 9.84, 15.48, 21.16, 0.19, 19.58, -angle)
  const teal = '#326d65'
  for (let face = 0; face < 4; face++) {
    const yaw = -angle + (face * pi) / 2,
      k = Math.cos(yaw),
      m = Math.sin(yaw)
    const w = face % 2 ? 19.96 : 21.61,
      edge = face % 2 ? 10.86 : 10.04
    const X = 65.93 + edge * m,
      Z = 15.48 + edge * k
    for (const y of [1.22, 5.43, 9.16, 10.06]) box(white, X, y, Z, w + 0.26, 0.25, 0.47, yaw)
    box(teal, X, 9.86, Z, w, 0.22, 0.31, yaw)
    for (let i = -2; i <= 2; i++) {
      const u = X + (k * i * w) / 5,
        v = Z - (m * i * w) / 5
      box('#b4b4af', u + k * w * 0.093, 5, v - m * w * 0.093, 0.41, 9.42, 0.48, yaw)
      for (const y of [2.61, 6.63]) {
        const door = face === 0 && y < 3
        box(blue, u, door ? 1.78 : y, v, 2.09, door ? 3.28 : 2.27, 0.17, yaw)
        put('drum', blue, u, y + 1.09, v, 2.09, 0.17, 2.09, yaw, pi / 2)
        box(white, u + 0.11 * m, y + 0.38, v + 0.11 * k, 0.096, 3.11, 0.1, yaw)
        box(white, u + 0.14 * m, y + 1.09, v + 0.14 * k, 2.32, 0.13, 0.21, yaw)
        for (const h of [-1, 1]) box(white, u + 1.14 * k * h, y, v - 1.14 * m * h, 0.2, 2.38, 0.28, yaw)
      }
    }
  }
  const [a, d] = mosque(0, 10.46)
  panel('جامع مسجد ٹیکنیکل ہائی سکول', a, 5.38, d, 12.29, 1.42, teal, white, -angle)
  for (let j = 0; j < 3; j++) {
    const [u, v] = mosque(0, 11.35 - j * 0.33)
    box(sand, u, 0.24 + j * 0.11, v, 10.43, 0.2, 1.42, -angle)
  }
  const tx = 52.37,
    tz = 23.04
  const tier = (y: number, w: number, h: number, col: string) => put('drum', col, tx, y, tz, w, h, w)
  tier(5.9, 3.67, 11.8, white)
  tier(17.47, 2.51, 11.52, '#d2cec1')
  for (const y of [7.91, 10.83, 21.72]) {
    tier(y, 4.86, 0.34, white)
    tier(y + 0.47, 4.47, 0.64, teal)
    tier(y + 0.88, 4.69, 0.17, gold)
  }
  tier(23.92, 2.17, 2.6, white)
  for (let i = 0; i < 8; i++) {
    const yaw = (i * pi) / 4
    box(teal, tx + 1.07 * Math.sin(yaw), 23.97, tz + 1.07 * Math.cos(yaw), 0.47, 1.56, 0.13, yaw)
    box(white, tx + 1.26 * Math.sin(yaw), 16.71, tz + 1.26 * Math.cos(yaw), 0.24, 9.3, 0.18, yaw)
  }
  tier(25.25, 3.37, 0.29, white)
  put('cone', teal, tx, 27.43, tz, 3.25, 4.19, 3.25)
  tier(29.9, 0.13, 1.31, gold)
  put('ball', gold, tx, 30.6, tz, 0.53, 0.53, 0.53)
  box(white, 85, 2.21, 20.2, 14.13, 4.42, 8.07)
  box(teal, 85, 4.49, 20.2, 14.64, 0.27, 8.52)
  for (let i = 0; i < 5; i++) box(blue, 79.5 + i * 2.69, 2.12, 24.28, 1.69, 2.77, 0.17)
  for (const u of [78, 85, 93]) plant(u, 25.95, 5.4)
  for (let i = 0; i < 3; i++) person(59 + i * 2.1, 26.3 + i)
  // Police service kiosk on the island opposite Paradise.
  box('#c3beb1', 16.4, 0.17, 62.1, 14, 0.22, 16.4, 0.29)
  box(white, 18.12, 2.61, 62.7, 7.01, 5.22, 13.11, 0.29)
  box(white, 13.51, 2.57, 59.92, 8.08, 5.14, 4.47, 0.29)
  box(blue, 16.42, 4.53, 56.16, 10.71, 1.64, 0.54, 0.29)
  box(steel, 17.98, 5.3, 62.56, 7.53, 0.27, 13.85, 0.29)
  panel('POLICE KHIDMAT MARKAZ', 16.42, 4.53, 55.83, 10.68, 1.36, blue, white, pi + 0.29)
  for (let i = 0; i < 3; i++) box(blue, 14 + i * 2.06, 2.19, 56.91 - i * 0.615, 1.65, 2.61, 0.34, 0.29)
  // Consecutive narrow retail plots south of KFC.
  for (let j = 0; j < 2; j++) {
    const v = 76.31 + j * 11.03,
      brand = j ? '#c95127' : '#262934'
    box(white, 86.11, 6.21, v, 21.13, 12.42, 8.17)
    box(steel, 86.11, 12.52, v, 21.32, 0.31, 8.39)
    box('#b7babc', 91.21, 13.61, v, 5.73, 2.34, 5.2)
    for (let i = 0; i < 3; i++) {
      box(blue, 75.5, i * 4.14 + 1.68, v, 0.24, 3.35, 7.87)
      box(brand, 75.3, i * 4.14 + 3.66, v, 0.44, 1.14, 8.25)
      for (const n of [-1, 0, 1]) box(white, 75.27, i * 4.14 + 1.71, v + n * 1.89, 0.19, 3.31, 0.11)
    }
    panel(j ? 'NDURE' : 'GOLD’S GYM', 75.01, 4, v, 8.24, 1.96, brand, j ? white : '#e9ce78', -pi / 2)
    for (let i = 0; i < 2; i++) car(69.18, v + i * 3 - 1.5, -1.34)
  }
  // The independently located Hotel One and the cinema occupy the edge
  // of the school grounds 270 m northeast of the tower.
  const hx = 210.78,
    hz = -178.41,
    red = '#a4513a'
  box('#c2b8aa', hx + 4, 0.14, hz - 17.23, 62, 0.21, 32.59)
  box(red, hx + 15.5, 5.18, hz - 19, 41.03, 10.36, 30.68)
  box(white, hx + 15.5, 10.44, hz - 19, 41.72, 0.34, 31.28)
  box('#a9a49d', hx + 15.5, 10.66, hz - 19, 40.6, 0.2, 30.21)
  box(red, hx + 15.5, 11.84, hz - 22, 13, 2.34, 8)
  box(white, hx + 15.5, 13.12, hz - 22, 13.6, 0.26, 8.76)
  for (let i = 0; i < 11; i++)
    for (const y of [2.67, 7.55]) {
      const u = hx - 2.26 + i * 3.55
      box(steel, u, y, hz - 3.51, 2.16, 2.78, 0.31)
      box(sand, u, y, hz - 3.32, 0.1, 2.78, 0.15)
      box(sand, u, y + 1.51, hz - 3.21, 2.56, 0.25, 0.92)
      if (i < 8) {
        box(steel, hx - 5.06, y, hz - 7 - i * 3.25, 0.2, 2.56, 1.98)
        box(sand, hx - 5.26, y + 1.44, hz - 7 - i * 3.25, 0.86, 0.21, 2.43)
      }
    }
  box(white, hx + 4, 5.43, hz - 1.91, 14.52, 0.39, 4.42)
  box(white, hx + 4, 6.42, hz + 0.23, 14.21, 2.48, 0.27)
  panel('HOTEL ONE', hx + 4, 6.49, hz + 0.38, 14.14, 2.25, white, '#aa7442')
  for (let i = 0; i < 5; i++) car(hx - 20 + i * 2.81, hz - 9, -0.42)
  for (let i = 0; i < 4; i++) plant(hx + 12 + 7 * i, hz - 1.35, 6.43)
  box(steel, hx - 17.51, 4.45, hz - 29.61, 17.13, 8.9, 12.62)
  box('#cb3539', hx - 17.51, 5.92, hz - 23.21, 17.43, 3.91, 0.4)
  panel('CINEPAX', hx - 17.51, 5.91, hz - 22.96, 16.21, 3.42, '#cb3539', white)
  for (let i = 0; i < 6; i++) box(blue, hx - 23.87 + 2.48 * i, 1.88, hz - 23.04, 2.3, 3.39, 0.53)
}
