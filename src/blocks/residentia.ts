// The front faces the curved slip road on the northwestern side of the complex.
import type { Batch } from '../geometry'
import { sign } from '../signs'

const angle = -2.289,
  c = Math.cos(angle),
  s = Math.sin(angle)
const stone = '#cec5b5',
  cream = '#e9dfcf',
  chalk = '#f9f3e8',
  glass = '#405968',
  shadow = '#37434a',
  gold = '#c99047',
  brick = '#b7775a',
  steel = '#687679'
const sides = [-1, 1]
const pos = (x: number, y: number, z: number): [number, number, number] => [
  x * c + z * s,
  y,
  z * c - x * s,
]
export function residentia(b: Batch) {
  const box = (
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) => b.add('box', color, ...pos(x, y, z), w, h, d, angle + a, pitch, roll)
  const drum = (
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = w,
    pitch = 0,
  ) => b.add('drum', color, ...pos(x, y, z), w, h, d, angle, pitch)
  const label = (
    text: string,
    bg: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    fg = chalk,
    a = 0,
  ) => sign(b, text, ...pos(x, y, z), width, height, angle + a, bg, fg)
  const roof = (x: number, z: number, w: number, d: number, h: number) => {
    box('#b5a894', x, h, z, w, 0.8, d)
    for (const t of sides) {
      box(stone, x + t * (w / 2 - 0.2), h + 0.85, z, 0.39, 1.16, d)
      box(cream, x, h + 0.85, z + t * (d / 2 - 0.2), w, 1.16, 0.39)
    }
  }
  // Arched openings, individually recessed behind pale precast archivolts.
  function arch(x: number, base: number, z: number, w: number, h: number, frame = cream) {
    const top = base + h - w / 2
    drum(frame, x, top, z, w + 0.68, 0.55, w + 0.68, Math.PI / 2)
    drum(shadow, x, top, z + 0.29, w, 0.19, w, Math.PI / 2)
    box(shadow, x, (base + top) / 2, z + 0.29, w, top - base, 0.19)
    for (const t of sides)
      box(frame, x + t * (w / 2 + 0.17), (base + top) / 2, z, 0.34, top - base, 0.58)
    box(cream, x, base, z, w + 0.86, 0.35, 0.92)
    box(steel, x, base + 0.5, z + 0.45, w, 1, 0.11)
    box(chalk, x, base + 1, z + 0.5, w, 0.1, 0.22)
  }
  // Stepped concrete frame, side elevations and brick infill. Keep the notch
  // at the site office, the eastern return and the deeper rear service block.
  function wing(x: number, z: number, w: number, d: number, levels: number) {
    const H = levels * 4.2,
      cols = Math.round(d / 6.5),
      bays = Math.round(w / 6.5)
    box('#b9947f', x, H / 2, z, w - 2.3, H, d - 2.3)
    for (let k = 0; k < levels; k++) {
      const y = k * 4.2
      box(stone, x, y + 0.19, z, w + 0.23, 0.4, d + 0.23)
      for (const t of sides) {
        const end = z + t * (d / 2 - 0.8)
        box(k > levels - 3 ? shadow : glass, x, y + 2.29, end, w - 1, 3.82, 0.39)
        const side = x + t * (w / 2 - 0.8)
        box(k > levels - 3 ? shadow : glass, side, y + 2.29, z, 0.39, 3.82, d - 1)
        for (let j = 0; j < cols; j++) {
          const u = z - d / 2 + ((j + 0.5) * d) / cols
          const closed = (j + Math.floor(k / 4)) % 6 < 2 && k < levels - 1
          box(
            closed ? brick : k < 5 ? stone : '#be8667',
            side + t * 0.27,
            y + (closed ? 2.25 : 1.13),
            u,
            0.56,
            closed ? 3.91 : 1.55,
            d / cols - 0.2,
          )
          if (!closed && k < levels - 1) box(stone, side + t * 0.37, y + 3, u, 0.47, 2.28, 0.34)
        }
      }
      box(k % 3 === 2 ? brick : '#ba8163', x, y + 1.16, z - d / 2 + 0.25, w - 1, 1.58, 0.46)
    }
    for (const t of sides) {
      for (let i = 0; i <= cols; i++)
        box(stone, x + t * (w / 2 - 0.24), H / 2, z - d / 2 + (i * d) / cols, 0.7, H, 0.51)
      for (let i = 0; i <= bays; i++)
        box(stone, x - w / 2 + (i * w) / bays, H / 2, z + t * (d / 2 - 0.24), 0.66, H, 0.7)
    }
    roof(x, z, w, d, H)
  }
  wing(-14, -44, 94, 66, 9)
  wing(50, -35, 34, 52, 8)
  wing(51, 3, 39, 24, 9)
  wing(45, 25.5, 29, 21, 9)
  wing(52.5, 53.8, 35, 35.6, 10)
  wing(-2, 10.6, 66, 44, 10)
  wing(-48, -3.6, 33, 72.4, 11)
  wing(-57.6, 45.6, 21.6, 27.6, 13)
  wing(2.5, 44.5, 65, 24, 9)
  // Rear light court, raised galleries and stair cores.
  for (const t of sides) {
    const x = -14 + t * 29.5
    box('#ad7659', x, 46.5, -43, 28, 17.5, 58)
    for (let k = 0; k <= 4; k++) {
      const y = 37.8 + k * 4.2
      box(stone, x, y, -43, 29, 0.41, 59)
      if (k < 4) {
        for (const a of sides) {
          box(shadow, x + a * 14.1, y + 2.66, -43, 0.39, 2.42, 57)
          box(glass, x, y + 2.66, -43 + a * 29.1, 27, 2.42, 0.41)
        }
      }
    }
    for (const a of sides) {
      for (let j = 0; j <= 9; j++) box(stone, x + a * 14.3, 46.5, -72 + (j * 58) / 9, 0.6, 17.4, 0.64)
      for (let j = 0; j <= 5; j++) box(stone, x - 14 + j * 5.6, 46.5, -43 + a * 29.3, 0.55, 17.4, 0.62)
    }
    roof(x, -43, 29.6, 59.4, 55.3)
    box('#bb8065', x, 58, -65, 10.8, 5.6, 11)
    roof(x, -65, 11.5, 11.5, 60.8)
    for (let j = 0; j < 7; j++) box(steel, x - 4.4 + j * 1.46, 58.7, -59.46, 1, 1.68, 0.22)
    for (let j = 0; j < 6; j++) {
      const z = -23 - j * 5.35
      box('#a7a8a0', x + 6, 56.74, z, 6.2, 2.19, 3.75)
      for (const a of sides) drum(steel, x + 6 + a * 1.46, 57.88, z, 2.1, 0.13)
    }
  }
  // Long ridge skylights over the covered gallery and central atrium.
  for (const [x, z, y, len, w] of [
    [-14, -44, 38.25, 47, 21],
    [0, 7, 42.45, 29, 29],
    [51, -28, 34.05, 23, 17],
  ]) {
    for (const t of sides) {
      box('#718d96', x + (t * w) / 4, y + 1.66, z, w * 0.53, 0.33, len, 0, 0, -t * Math.atan(6.6 / w))
      for (let k = -4; k <= 4; k++)
        box(
          cream,
          x + (t * w) / 4,
          y + 1.86,
          z + (k * len) / 8,
          w * 0.53,
          0.28,
          0.36,
          0,
          0,
          -t * Math.atan(6.6 / w),
        )
    }
    for (const t of sides)
      b.tri(
        pos(x - w / 2, y, z + (t * len) / 2),
        pos(x, y + 3.4, z + (t * len) / 2),
        pos(x + w / 2, y, z + (t * len) / 2),
        stone,
      )
  }
  // Tall projecting office corner with a deep double cornice.
  const ex = -57.6
  box(stone, ex, 26, 59.5, 21.85, 52, 1.1)
  for (const y of [16.8, 25.2, 33.6, 37.8, 46.2, 50.4, 54.6]) {
    const w = y > 44 ? 27 : 24
    box(cream, ex, y, 45.9, w, 0.83, w + 7)
    box(y > 44 ? steel : gold, ex, y + 0.53, 45.9, w + 0.32, 0.28, w + 7.25)
  }
  for (let j = -2; j <= 2; j++) {
    arch(ex + j * 3.71, 26, 60.1, 2.67, Math.abs(j) < 2 ? 10.4 : 6.78)
    arch(ex + j * 3.71, 39, 60.1, 2.5, 5.58)
    arch(ex + j * 3.71, 47.3, 60.1, 2.06, 2.35)
  }
  box(shadow, ex, 21, 59.95, 17.3, 6.99, 0.45)
  for (let j = -2; j <= 2; j++) box(cream, ex + j * 4.35, 21, 60.29, 0.8, 7.98, 0.91)
  box(chalk, ex, 11.5, 60.15, 17.5, 9.3, 0.72)
  box(shadow, ex, 11.5, 60.68, 16, 8.66, 0.5)
  for (const [i, t] of ['GATWALA', 'COMMERCIAL', 'HUB'].entries())
    label(t, shadow, ex, 14 - i * 2.5, 61.04, [11.7, 14.6, 5.8][i], 2.45)
  box(glass, ex, 3.44, 60.18, 12.6, 6.34, 0.6)
  box(cream, ex, 6.49, 64, 15.2, 0.76, 8.58)
  label('Shah Nawaz Associates', shadow, ex, 6.26, 68.42, 14.25, 1.45)
  for (const t of sides) box(cream, ex + t * 6.4, 3.3, 67.12, 0.92, 6.5, 0.93)
  for (let i = 0; i < 5; i++) box(stone, ex, 0.89 - i * 0.16, 66 + i * 0.9, 14.6, 1.7 - i * 0.31, 1)
  // Recessed entrance behind the two unequal street wings.
  box(glass, -38.4, 12.52, 33.3, 16.4, 25, 0.7)
  for (let i = 0; i <= 6; i++) box(cream, -46.5 + i * 2.7, 12.52, 33.8, 0.27, 25, 0.34)
  for (let i = 0; i <= 5; i++) box(cream, -38.4, 5 * i, 33.89, 16.5, 0.31, 0.51)
  label('SELFIE ART WORLD', '#a64333', -38.4, 13.6, 34.28, 16.9, 3.82)
  box('#a74431', -38.4, 6, 40, 17.2, 0.67, 13.26)
  for (const t of sides) box(stone, -38.4 + t * 7, 3, 45.6, 0.7, 6, 0.67)
  // Mosaic wall and the arcaded upper gallery from the published elevation.
  box(cream, 2.5, 18.8, 57.12, 65.4, 37.6, 1.3)
  for (let j = 0; j < 15; j++) {
    const x = -25.5 + j * 4
    arch(x, 1.28, 57.8, 2.38, 5.72)
    arch(x, 24.7, 57.8, 2.54, 7.5)
  }
  for (const y of [8, 22.6, 33.6, 37.8]) box(chalk, 2.5, y, 57.9, 66, 0.85, 2.6)
  const tiles = ['#aababe', '#506c7c', '#657d88', '#e5e2ce', '#7b9fab', '#49628d']
  for (let i = 0; i < 30; i++)
    for (let k = 0; k < 7; k++) {
      box(
        tiles[(i * i + 3 * i * k + 5 * k + Math.floor(i / 4)) % 6],
        -25.1 + 1.91 * i,
        9.73 + 1.87 * k,
        58.05,
        1.83,
        1.79,
        0.54,
      )
    }
  label('PIXEL PARK', '#253e63', 2.5, 15.4, 58.6, 31, 6, '#f3c245')
  for (const x of [-18, 23])
    label(x < 0 ? 'ROYAL MALL' : 'KARKHANO BAZAAR', shadow, x, 28.6, 58.57, 14.6, 4.17)
  // Ribbed brick eastern block and paired chhatris.
  for (let i = 0; i < 5; i++) {
    const x = 38.5 + i * 7
    box(brick, x, 14.67, 71.55, 6.46, 29.4, 0.31)
    for (let k = 0; k < 7; k++) {
      box(stone, x, k * 4.2, 71.68, 7, 0.42, 0.64)
      for (const a of sides)
        if (i % 2 === 0) box(shadow, x + a * 1.44, 2.7 + k * 4.2, 71.79, 1.71, 1.97, 0.25)
    }
    arch(x, 31, 71.62, 4.21, 8.68)
  }
  for (const x of [38.4, 66.3, -63, -52.2]) {
    const h = x > 0 ? 42 : 54.6,
      z = x > 0 ? 68.5 : 54
    box(cream, x, h + 3.2, z, 6.5, 6.4, 6.5)
    for (const t of sides) arch(x + t * 1.42, h + 0.56, z + 3.34, 1.83, 4.94)
    box(chalk, x, h + 6.4, z, 7.5, 0.63, 7.5)
    for (let k = 0; k < 8; k++)
      drum(k % 2 ? '#ce8445' : '#dc9354', x, h + 6.82 + k * 0.33, z, 6.58 * Math.cos(k * 0.185), 0.47)
    b.add('cone', gold, ...pos(x, h + 10.28, z), 1.16, 2.7, 1.16)
  }
  // Paved forecourt, slanted slip-road edge, parking, planting and lighting.
  const paving = '#c2b9aa'
  b.quad(pos(-71, 0.12, 31), pos(-71, 0.12, 82), pos(72, 0.12, 116), pos(72, 0.12, 31), paving)
  b.quad(pos(-46, 0.13, 83), pos(-46, 0.13, 92), pos(46, 0.13, 131), pos(46, 0.13, 95), paving)
  box('#ae9e8d', 2.5, 0.24, 64.8, 63, 0.28, 13)
  for (let j = 0; j < 6; j++) {
    const x = -21 + j * 9
    drum(stone, x, 0.63, 68, 3.8, 0.79)
    drum('#789154', x, 1.07, 68, 3.56, 0.23)
    drum('#946c4d', x, 5.5, 68, 0.68, 9)
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5
      box(
        k % 2 ? '#5d8544' : '#7b9b4d',
        x + Math.sin(a) * 1.51,
        10.27 - (k % 2),
        68 + Math.cos(a) * 1.51,
        0.93,
        0.49,
        4.54,
        a,
        0.33 - (k % 2) * 0.54,
      )
    }
    drum(steel, x + 4.2, 3.78, 68, 0.21, 7.4)
    drum('#f7dc95', x + 4.2, 7.6, 68, 0.67, 1.15)
    b.add('cone', steel, ...pos(x + 4.2, 8.4, 68), 0.93, 0.65, 0.93)
  }
  for (let i = 0; i < 21; i++) {
    const x = -16 + i * 3.92
    box(chalk, x, 0.159, 84, 0.15, 0.04, 6.3)
    if (i === 20 || i % 3 === 0) continue
    const paint = [cream, '#a54937', '#f8f6ed', '#477a85', '#536472'][i % 5]
    box(paint, x + 1.92, 0.81, 84, 2.14, 0.95, 4.52)
    box(glass, x + 1.92, 1.46, 84, 1.87, 0.72, 2.96)
    box(paint, x + 1.92, 1.86, 84, 1.86, 0.17, 2.62)
    for (const t of sides)
      for (const u of sides) box(shadow, x + 1.92 + t, 0.47, 84 + u * 1.44, 0.35, 0.7, 0.76)
  }
}
