import { Batch, random, tree } from '../geometry'
import { axes, passengerTrain } from './north'
import survey from '../../blocks/station.json'

const { PI, cos, sin, hypot } = Math
const angle = 0.855,
  brick = '#b45a42',
  deepBrick = '#873e33',
  cream = '#faf0d7',
  iron = '#34424b',
  green = '#226449',
  stone = '#dbd5c7'
type Site = ReturnType<typeof axes>

// The principal entrance faces the turning loop at the NE end of the hall.
function terminal(b: Batch, { box, add, point, label }: Site) {
  const hall = 20
  box(stone, 0, 0.53, 0.1, 105.3, 1.06, 13.8)
  box(brick, 0, 3.75, 0.2, 104.4, 5.45, 12.47)
  box(deepBrick, 0, 6.51, 0.2, 104.7, 0.42, 12.8)
  box(cream, 0, 6.86, 0.2, 105.5, 0.3, 13.55)
  box('#bfa490', 0, 7.05, 0.2, 104.2, 0.1, 12.44)
  for (const side of [-1, 1]) {
    const edge = 0.2 + side * 6.27
    box(deepBrick, 0, 7.28, edge, 104.44, 0.62, 0.32)
    for (let i = -50; i <= 50; i += 4) {
      if (i >= 10 && i <= 30) continue
      const isDoor = (i + 50) % 16 === 4
      const sill = isDoor ? 1 : 1.87
      const v = edge + side * 0.12
      add('disk', cream, i, 4.11, v, 2.62, 0.31, 2.62, 0, PI / 2)
      box(cream, i, (4.11 + sill) / 2, v, 2.62, 4.11 - sill, 0.29)
      const glass = isDoor ? '#254338' : '#385564'
      add('disk', glass, i, 4.11, v + side * 0.16, 2.03, 0.1, 2.03, 0, PI / 2)
      box(glass, i, (4.12 + sill) / 2, v + side * 0.16, 2.03, 4.12 - sill, 0.09)
      box('#efe2c8', i, 4.09, v + side * 0.26, 2.09, 0.1, 0.1)
      box('#efe2c8', i, (5.1 + sill) / 2, v + side * 0.26, 0.1, 5.1 - sill, 0.09)
      box(cream, i, sill, v + side * 0.22, 2.74, 0.2, 0.45)
      box(deepBrick, i - 1.9, 3.93, v, 0.38, 5.77, 0.33)
      box(cream, i - 1.9, 6.18, v, 0.56, 0.3, 0.47)
    }
  }
  for (const [u, w] of [
    [-43, 15],
    [-14, 22],
    [43, 16],
  ]) {
    for (const side of [-1, 1])
      add('box', '#a35940', u, 8.24, 0.25 + side * 3.34, w, 0.31, 7.21, 0, side * 0.3)
    box(deepBrick, u, 9.35, 0, w + 0.2, 0.26, 0.33)
  }

  // Tall vestibule, layered entrance arch and white pilasters.
  box(brick, hall, 6.38, -0.55, 21, 10.65, 14.5)
  for (const [v, side] of [
    [-7.8, -1],
    [6.7, 1],
  ]) {
    for (const d of [-1, 1]) {
      for (const dx of [6.1, 9.54]) {
        const u = hall + d * dx
        box(cream, u, 6.18, v, 0.88, 10.4, 1.37)
        for (const y of [1.6, 10.9, 11.52]) box('#f5e6cc', u, y, v, 1.36, 0.56, 1.66)
      }
      box('#713e34', hall + d * 7.81, 5.86, v + side * 0.18, 1.92, 7.97, 0.38)
      for (let i = 0; i < 7; i++)
        box('#e0ad84', hall + d * 7.81, 2.59 + i * 1.08, v + side * 0.42, 1.91, 0.17, 0.17)
    }
    for (const [diameter, offset, color] of [
      [10.4, 0.06, deepBrick],
      [9.45, 0.24, cream],
      [8.22, 0.41, '#293239'],
    ] as const) {
      add('disk', color, hall, 5.55, v + side * offset, diameter, 0.2, diameter, 0, PI / 2)
      box(color, hall, 3.23, v + side * offset, diameter, 4.67, 0.17)
    }
    for (let dx = -3; dx <= 3; dx++) {
      const h = Math.sqrt(4.12 ** 2 - dx * dx)
      box('#805644', hall + dx, 5.55 + h / 2, v + side * 0.58, 0.13, h, 0.13)
    }
    box(cream, hall, 5.45, v + side * 0.54, 8.53, 0.28, 0.34)
    box('#9d4c3a', hall, 11.34, v, 21.24, 0.81, 0.86)
    box(cream, hall, 11.89, v, 21.97, 0.42, 1.4)
    const p = (u: number, y: number): [number, number, number] => {
      const [x, z] = point(hall + u, v)
      return [x, y, z]
    }
    b.tri(p(-10.73, 11.94), p(10.73, 11.94), p(0, 16.36), brick)
    label('فیصل آباد', hall, 13.48, v + side * 0.11, 9.98, 2.43, brick, cream, side < 0 ? PI : 0)
    box(cream, hall, 10.96, v + side * 0.6, 11.72, 1.48, 0.35)
    label('RAILWAY STATION', hall, 10.96, v + side * 0.81, 11.37, 1.27, green, cream, side < 0 ? PI : 0)
  }
  for (const side of [-1, 1]) {
    add('box', deepBrick, hall + 5.53 * side, 14.11, -0.55, 12.02, 0.34, 15.58, 0, 0, -0.39 * side)
    for (const v of [-8.38, 7.27])
      add('box', cream, hall + 5.53 * side, 14.16, v, 12.15, 0.54, 0.52, 0, 0, -0.39 * side)
  }
  box('#ddba90', hall, 16.53, -0.55, 0.45, 0.48, 16.26)
  for (let i = 0; i < 5; i++)
    box(stone, hall, 0.3 + i * 0.17, -10.28 + i * 0.5, 20 - i * 0.56, 0.18, 2.6)
}

function palm({ add }: Site, u: number, v: number, h: number) {
  add('drum', '#846443', u, h / 2, v, 0.43, h, 0.43)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6,
      high = i % 2
    add(
      'ball',
      high ? '#80a44e' : '#527240',
      u + sin(a) * 1.22,
      h + high * 0.64,
      v + cos(a) * 1.22,
      0.96,
      0.52,
      3.9,
      a,
      high ? -0.42 : 0.34,
    )
  }
}

function forecourt(site: Site) {
  const { add, box } = site
  const u = 22,
    v = -35.1
  add('disk', stone, u, 0.21, v, 25, 0.34, 18.9)
  add('disk', '#8ca953', u, 0.42, v, 24, 0.17, 18.1)
  for (let i = 0; i < 28; i++) {
    const a = (i * PI) / 14
    add(
      'bush',
      i % 3 ? '#487743' : '#73914c',
      u + 10.8 * cos(a),
      0.96,
      v + 7.79 * sin(a),
      2.42,
      1.58,
      1.79,
      -a,
    )
  }
  for (const s of [-1, 1]) palm(site, u + s * 9.1, v + 2, 7.17)
  // Preserved steam locomotive on its display plinth.
  const black = '#242c30',
    red = '#c6402f'
  box(deepBrick, u, 0.85, v, 15.23, 0.87, 4.76)
  box(stone, u, 1.31, v, 15.52, 0.29, 5)
  box(black, u, 2.94, v, 13.47, 0.52, 2.72)
  box(red, u, 3.12, v, 13.78, 0.21, 2.98)
  add('disk', black, u + 1.38, 4.33, v, 2.16, 9.98, 2.16, PI / 2, PI / 2)
  for (const du of [-2.3, 0.04, 2.38, 4.72, 6.15])
    add('drum', '#545957', u + du, 4.33, v, 2.24, 0.12, 2.24, PI / 2, PI / 2)
  add('disk', red, u + 6.44, 4.33, v, 1.62, 0.27, 1.62, PI / 2, PI / 2)
  add('disk', black, u + 6.6, 4.33, v, 1.32, 0.14, 1.32, PI / 2, PI / 2)
  add('disk', cream, u + 6.72, 4.33, v, 0.85, 0.11, 0.85, PI / 2, PI / 2)
  add('disk', black, u + 6.79, 4.43, v - 0.09, 0.78, 0.09, 0.78, PI / 2, PI / 2)
  box(red, u + 6.62, 2.66, v, 0.22, 0.67, 3.25)
  add('drum', black, u + 5, 5.93, v, 0.84, 1.71, 0.84)
  add('drum', black, u + 5, 6.78, v, 1.19, 0.31, 1.19)
  add('drum', '#c29953', u + 5, 6.48, v, 0.92, 0.17, 0.92)
  for (const du of [-1.52, 1.6]) {
    add('drum', black, u + du, 5.6, v, 0.96, 0.62, 0.96)
    add('bush', black, u + du, 5.9, v, 1.03, 0.72, 1.03)
  }
  box(black, u - 4.96, 4.43, v, 3.76, 2.71, 3.01)
  box('#485058', u - 4.98, 5.85, v, 4.36, 0.26, 3.39)
  for (const side of [-1, 1]) {
    const z = v + side * 1.53
    box('#8eabb0', u - 4.88, 4.98, z, 2.57, 0.96, 0.11)
    box(black, u - 4.88, 4.98, z + side * 0.1, 0.16, 1.04, 0.15)
    site.label('3078', u - 4.93, 3.86, z + side * 0.06, 1.81, 0.79, red, cream, side > 0 ? 0 : PI)
    // NWR 3078 is a 4-4-0 with a two-axle leading bogie and two coupled driving axles.
    for (const du of [-4.15, -0.87, 3.38, 5.55]) {
      const d = du > 1 ? 1.29 : 2.03
      const y = 1.48 + d * 0.5
      add('drum', black, u + du, y, z - side * 0.32, d, 0.49, d, 0, PI / 2)
      add('drum', red, u + du, y, z, d * 0.89, 0.18, d * 0.89, 0, PI / 2)
      for (let k = 0; k < 5; k++)
        add('box', black, u + du, y, z + side * 0.12, d * 0.69, 0.08, 0.1, 0, 0, k * 0.2 * PI)
      add('drum', cream, u + du, y, z + side * 0.21, 0.3, 0.18, 0.3, 0, PI / 2)
    }
    box('#d7cdb9', u - 2.51, 2.49, z + side * 0.34, 3.63, 0.17, 0.17)
    box('#b5aca0', u + 1.2, 2.52, z + side * 0.28, 4.26, 0.16, 0.19)
    add('drum', black, u + 6.9, 2.69, v + side * 1.12, 0.6, 0.49, 0.6, PI / 2, PI / 2)
  }

  box('#cfc9bd', 0, 0.13, -12.71, 105, 0.26, 12.98)
  box('#c1b5a5', 0, 0.32, -8.11, 105, 0.13, 3.78)
  for (const x of [-48, -34, -20, -6, 6, 34, 47]) {
    box(cream, x, 0.49, -10.26, 3.4, 0.54, 1.83)
    box('#729452', x, 0.85, -10.26, 3.1, 0.22, 1.56)
    palm(site, x, -10.26, 7.9 + cos(x) * 1.4)
  }
  // Parked auto rickshaws and their waiting lane.
  for (let j = 0; j < 11; j++) {
    const x = j < 8 ? -47 + j * 6.9 : 33.5 + (j - 8) * 6.9
    const color = [green, '#e8a32c', '#467c9d', '#bd5942'][j % 4]
    box(color, x, 0.98, -15, 2.9, 0.88, 1.43)
    box('#303f45', x, 1.79, -15, 2.57, 0.76, 1.35)
    box('#e6c18a', x, 2.22, -15, 2.79, 0.2, 1.49)
    for (const dx of [-1.24, 0.44, 1.24]) box(color, x + dx, 1.79, -15, 0.09, 0.81, 1.41)
    for (const s of [-1, 1]) add('drum', iron, x - 0.89, 0.63, -15 + s * 0.64, 0.7, 0.36, 0.7, 0, PI / 2)
    add('drum', iron, x + 1.28, 0.63, -15, 0.7, 0.38, 0.7, 0, PI / 2)
    box(cream, x + 2.91, 0.28, -15, 0.11, 0.04, 3.14)
  }
}

function footbridge({ box, add }: Site, u: number, from: number, to: number, farSteps: number) {
  const length = to - from,
    mid = (from + to) / 2
  const n = Math.round(length / 2.22),
    step = length / n
  const blue = '#48717c'
  box(iron, u, 6.98, mid, 3.16, 0.46, length + 2.6)
  box('#abbaba', u, 9.94, mid, 3.72, 0.17, length + 3.01)
  const supports = to > 55 ? [from, 36, 58.5, 80, to] : [from, to]
  for (const v of supports)
    for (const s of [-1, 1]) {
      box(iron, u + s * 1.16, 3.47, v, 0.36, 6.91, 0.51)
      box(stone, u + s * 1.16, 0.71, v, 0.72, 1.42, 0.83)
    }
  for (const s of [-1, 1]) {
    const x = u + 1.45 * s
    for (const y of [7.3, 8.46, 9.8]) box(blue, x, y, mid, 0.18, 0.18, length + 2.42)
    for (let j = 0; j <= n; j++) {
      box(blue, x, 8.55, from + j * step, 0.15, 2.64, 0.15)
      if (j < n)
        add(
          'box',
          blue,
          x,
          8.55,
          from + (j + 0.5) * step,
          0.12,
          0.12,
          hypot(2.5, step),
          0,
          (j % 2 ? 1 : -1) * Math.atan2(2.5, step),
        )
    }
  }
  for (const v of [from, to]) {
    const sign = v === from ? -1 : farSteps
    const h = to > 55 && v === to ? 7.12 : 6.16
    for (let i = 0; i < 30; i++)
      box('#98a6a6', u + sign * (1.68 + i * 0.32), 7.06 - (h * (i + 0.5)) / 30, v, 0.34, 0.28, 2.51)
    for (const s of [-1, 1]) {
      const z = v + 1.11 * s
      for (const y of [6.82, 8.16])
        add(
          'box',
          blue,
          u + sign * 6.32,
          y - h / 2,
          z,
          hypot(h, 9.7),
          0.19,
          0.14,
          0,
          0,
          -sign * Math.atan2(h, 9.6),
        )
      for (let j = 0; j < 7; j++)
        box(blue, u + sign * (1.52 + j * 1.6), 7.5 - (h * j) / 6, z, 0.14, 1.26, 0.14)
    }
  }
}

function platforms(b: Batch, site: Site) {
  const { add, box, label } = site
  for (const p of survey.platforms) {
    b.polygon(p, 1.05, stone)
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      b.quad(
        [p[i], 0, p[i + 1]],
        [p[j], 0, p[j + 1]],
        [p[j], 1.05, p[j + 1]],
        [p[i], 1.05, p[i + 1]],
        '#b2a190',
        0.7,
      )
      const dx = p[j] - p[i],
        dz = p[j + 1] - p[i + 1]
      if (hypot(dx, dz) > 65)
        b.box(
          '#edbd4a',
          p[i] + dx / 2,
          1.08,
          p[i + 1] + dz / 2,
          hypot(dx, dz),
          0.1,
          0.37,
          -Math.atan2(dz, dx),
        )
    }
  }
  // The two platform outlines diverge gradually along the length of the yard.
  for (const [u, v, w, d] of [
    [4, 11, 126, 8],
    [2, 33, 114, 8.25],
    [162, 36.45, 62, 9],
  ]) {
    for (const s of [-1, 1]) {
      add('box', '#8aa2a8', u, 6.21, v + (s * d) / 4, w, 0.19, d * 0.515, 0, s * 0.174)
      box('#537782', u, 5.83, v + s * d * 0.5, w, 0.36, 0.21)
      for (let x = u - w / 2 + 2; x < u + w / 2; x += 4) {
        add('box', '#c9d3cd', x, 6.34, v + (s * d) / 4, 0.1, 0.11, d * 0.52, 0, s * 0.174)
      }
    }
    for (let x = u - w / 2 + 3; x < u + w / 2; x += 9) {
      box(iron, x, 3.55, v, 0.27, 5.05, 0.28)
      box(iron, x, 5.62, v, 0.21, 0.24, d)
      for (const side of [-1, 1])
        add('box', iron, x, 4.91, v + side * 1.16, 0.21, 0.17, 2.78, 0, -side * 0.56)
      box('#975940', x + 2.76, 1.56, v, 3.32, 0.18, 0.78)
      box('#996445', x + 2.76, 1.92, v - 0.38, 3.3, 0.72, 0.17)
      for (const dx of [1.48, 4.08]) box(iron, x + dx, 1.3, v, 0.18, 0.57, 0.64)
    }
    box(cream, u, 6.62, v, w, 0.16, 0.26)
  }
  for (const [x, v] of [
    [-69, 9],
    [-61, 32],
    [127, 12],
    [237, 15],
    [253, 36],
    [360, 37],
  ]) {
    for (const dx of [-4.11, 4.11]) box(iron, x + dx, 2.87, v, 0.25, 3.64, 0.23)
    box(iron, x, 3.61, v, 9.76, 2.35, 0.41)
    label('FAISALABAD', x, 3.61, v + 0.23, 9.52, 2.1, '#fbdb77', iron)
    label('فیصل آباد', x, 3.61, v - 0.23, 9.52, 2.1, '#fbdb77', iron, PI)
  }
  for (const [x, v] of [
    [-39, 11.3],
    [36, 33.4],
    [136, 36.55],
  ]) {
    box(green, x, 2.1, v, 5.21, 2.12, 2.35)
    box('#213332', x, 2.98, v, 5.31, 1.42, 2.41)
    box(cream, x, 3.87, v, 5.86, 0.42, 2.86)
    for (let i = 0; i < 9; i++)
      box(i % 2 ? '#d3433b' : cream, x + (i - 4) * 0.66, 3.74, v + 1.53, 0.66, 0.42, 0.68)
    for (const side of [-1, 1]) box('#d8bb82', x, 2.26, v + side * 1.36, 5.64, 0.23, 0.52)
  }
  box(iron, 20, 5.28, 14.8, 0.14, 1.41, 0.14)
  add('disk', iron, 20, 4.45, 14.8, 1.78, 0.44, 1.78, 0, PI / 2)
  add('disk', cream, 20, 4.45, 15, 1.5, 0.13, 1.5, 0, PI / 2)
  add('box', iron, 19.78, 4.59, 15.1, 0.53, 0.09, 0.07, 0, 0, -0.57)
  add('box', iron, 20.21, 4.66, 15.1, 0.66, 0.08, 0.08, 0, 0, 0.78)

  // Footways at the OSM crossing points. Track beds come from the shared renderer.
  footbridge(site, 88.3, 12.3, 34.1, 1)
  footbridge(site, 110, 9.3, 104.5, -1)
  footbridge(site, 216, 16.1, 36, -1)
  passengerTrain(b, angle - Math.atan(0.01313), 22.16)
}

export function station(b: Batch) {
  const site = axes(b, angle)
  const { box, add, point } = site
  const r = random(16487)
  terminal(b, site)
  forecourt(site)
  platforms(b, site)
  const cloth = ['#2b4b5d', '#f5efe2', '#dc8750', '#71acc4', '#bcc7b0', '#bb565e', '#444e61']
  for (let i = 0; i < 102; i++) {
    const x = i < 70 ? r() * 105 - 49 : r() * 72 - 31
    const v = i < 35 ? 12.6 + r() * 1.14 : i < 70 ? 30.25 + r() * 1.46 : -11.65 - r() * 1.27
    const y = i < 70 ? 1.05 : 0.26
    const c = cloth[Math.floor(r() * cloth.length)]
    box(c, x, y + 0.89, v, 0.49, 0.91, 0.32)
    for (const s of [-1, 1]) box('#40454c', x + s * 0.12, y + 0.27, v, 0.17, 0.54, 0.19)
    add('bush', '#9b694a', x, y + 1.51, v, 0.38, 0.42, 0.4)
    if (i % 3 === 0) box('#774541', x + 0.47, y + 0.28, v, 0.42, 0.56, 0.36)
  }
  for (const u of [-50, -32, -14, 1, 43, 51]) {
    const [x, z] = point(u, -22.31)
    tree(b, x, z, 5 + r() * 3, r)
  }
  // Planted Station Chowk at the other end of the two approaches.
  add('disk', stone, 19.5, 0.22, -149, 26, 0.37, 26)
  add('disk', '#83a256', 19.5, 0.48, -149, 24.6, 0.22, 24.6)
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5
    palm(site, 19.5 + 8.75 * cos(a), -149 + 8.75 * sin(a), 4.31 + r() * 2.19)
  }
}

export function gts(b: Batch) {
  const site = axes(b, 0.45)
  const { add, label } = site
  add('disk', stone, 0, 0.31, 0, 29, 0.48, 29)
  add('disk', '#87a451', 0, 0.57, 0, 28, 0.17, 28)
  for (let i = 0; i < 36; i++) {
    const a = (i * PI) / 18
    add('bush', i % 3 ? '#55844b' : '#a0b75b', 12.6 * cos(a), 0.93, 12.6 * sin(a), 2.33, 1.31, 1.74, -a)
    if (i % 6 === 0) palm(site, 10.55 * cos(a), 10.55 * sin(a), 4.15)
  }
  add('disk', '#c3b39a', 0, 0.78, 0, 17.7, 0.52, 17.7)
  add('disk', iron, 0, 1.36, 0, 15.35, 0.76, 15.35)
  add('disk', stone, 0, 1.77, 0, 15.51, 0.16, 15.51)
  // Wound thread, flared collars, hollow spindle ends and a steel needle.
  for (const [u, v, h, c, highlight] of [
    [-3.75, 1.37, 6.87, '#c94048', '#db6769'],
    [0, -2.91, 9.69, '#2e7ead', '#428fce'],
    [3.75, 1.37, 7.58, '#df9f24', '#f7bf41'],
  ] as const) {
    const y = 1.88 + h / 2
    add('disk', c, u, y, v, 4.72, h, 4.72)
    for (let i = 0; i < 22; i++)
      add('drum', highlight, u, 2.19 + (i * (h - 0.61)) / 21, v, 4.97, 0.135, 4.97)
    for (const s of [-1, 1]) add('disk', '#eeece0', u, y + s * h * 0.5, v, 5.36, 0.33, 5.36)
    add('drum', '#c7b288', u, h + 2.2, v, 2.18, 0.79, 2.18)
    add('drum', iron, u, h + 2.62, v, 1.52, 0.08, 1.52)
  }
  add('drum', '#bdcbd0', 0, 7.29, 3.46, 0.54, 11.45, 0.54, 0, 0, 0.193)
  for (const s of [-1, 1])
    add('drum', '#c3cbd1', -1.3 + s * 0.43, 13.87, 3.46, 0.29, 2.34, 0.29, 0, 0, 0.193 + s * 0.07)
  add('bush', '#bdcbd0', -1.52, 14.94, 3.46, 1.04, 0.77, 0.43)
  add('drum', '#e45949', -1.32, 13.92, 3.42, 0.18, 2.81, 0.18, 0, PI / 2)
  label('FAISALABAD', 0, 1.3, 7.74, 6.48, 1, iron, cream)
}
