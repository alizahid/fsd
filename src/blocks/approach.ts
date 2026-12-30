import { Batch, tree, random } from '../geometry'
import { sign } from '../signs'

// The forecourts are aligned to the service road. Local +Z faces the canal.
const canal = -2.75,
  pi = Math.PI
const dark = '#282d32',
  white = '#fff9e9',
  glass = '#354f59',
  steel = '#515960',
  red = '#bc2728',
  gold = '#ffbe09',
  sand = '#cdbfa8'
function frame(b: Batch, yaw = canal, ox = 0, oz = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const pt = (x: number, y: number, z: number): [number, number, number] => [
    ox + x * c + z * s,
    y,
    oz - x * s + z * c,
  ]
  const part = (
    k: Parameters<Batch['add']>[0],
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) => b.add(k, col, ...pt(x, y, z), w, h, d, yaw + a, pitch, roll)
  const box = (col: string, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) =>
    part('box', col, x, y, z, w, h, d, a)
  const label = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg = white,
    a = 0,
  ) => sign(b, text, ...pt(x, y, z), w, h, yaw + a, bg, fg)
  const pot = (x: number, z: number, h = 1.6) => {
    part('drum', '#ae977c', x, 0.59, z, 0.82, 0.78, 0.82)
    part('drum', '#e7d8bf', x, 0.94, z, 0.93, 0.13, 0.93)
    part('bush', '#59783e', x, 1 + h * 0.43, z, 1.12, h, 1.12)
    part('ball', '#84a854', x + 0.08, 1 + h * 0.74, z, 0.78, h * 0.62, 0.8)
  }
  function window(x: number, y: number, z: number, w: number, h: number, n: number) {
    box(glass, x, y, z, w, h, 0.14)
    for (let i = 0; i < n; i++) {
      const u = x - w / 2 + (w * (i + 0.5)) / n
      box(i % 3 ? '#4f696d' : '#435e67', u, y + h * 0.16, z + 0.08, w / n - 0.1, h * 0.61, 0.04)
      box('#829897', u, y + h * 0.36, z + 0.11, w / n - 0.1, h * 0.18, 0.04)
      box('#c5a880', u, y - h * 0.27, z + 0.09, w / n - 0.12, 0.11, 0.04)
      box('#f4daa4', u, y + h * 0.25, z + 0.13, 0.5, 0.07, 0.06)
    }
    for (let i = 0; i <= n; i++) box(dark, x - w / 2 + (i * w) / n, y, z + 0.16, 0.085, h + 0.1, 0.12)
    for (const k of [-0.5, 0.2, 0.5]) box(dark, x, y + h * k, z + 0.18, w + 0.1, 0.09, 0.16)
  }
  function car(x: number, z: number, color: string, a = 0) {
    const [u, , v] = pt(x, 0, z)
    const f = frame(b, yaw + a, u, v)
    f.box(dark, 0, 0.51, 0, 1.86, 0.4, 4.2)
    f.box(color, 0, 0.93, 0, 1.93, 0.74, 4.43)
    f.box(glass, 0, 1.49, -0.12, 1.76, 0.53, 2.63)
    f.box(color, 0, 1.8, -0.12, 1.74, 0.13, 2.46)
    f.box(dark, 0, 0.91, 2.23, 1, 0.24, 0.07)
    for (const i of [-1, 1]) {
      f.box(white, i * 0.67, 1.03, 2.23, 0.44, 0.19, 0.074)
      f.box('#ab362e', i * 0.61, 1.05, -2.23, 0.51, 0.16, 0.08)
      f.box(color, i * 0.89, 1.5, -0.3, 0.08, 0.56, 0.12)
      for (const j of [-1, 1]) {
        f.part('drum', dark, i * 0.91, 0.54, j * 1.4, 0.69, 0.21, 0.69, pi / 2, pi / 2)
        f.part('drum', '#a9aeab', i * 1.03, 0.54, j * 1.4, 0.37, 0.07, 0.37, pi / 2, pi / 2)
      }
    }
  }
  function pavement(width: number, front: number, edge: number) {
    box('#c1b6a5', 0, 0.094, 0, width, 0.17, edge * 2)
    box('#e6ded0', 0, 0.25, front - 0.8, width - 3, 0.24, 6.6)
    for (let i = -width / 2 + 2; i < width / 2 - 1; i += 1.25)
      box('#ada99d', i, 0.374, front + 1.15, 0.026, 0.012, 2.6)
    for (let i = -width / 2 + 1.2; i < width / 2; i += 3.05)
      if (Math.abs(i) > 4) box(white, i, 0.195, front + 5.33, 0.095, 0.018, 4.8)
    for (let j = 0; j < 3; j++)
      box('#d6c8b2', 0, 0.26 - 0.038 * j, front + 2.63 + j * 0.28, 6, 0.18 - 0.05 * j, 0.33)
  }
  function pergola(x: number, y: number, z: number, w: number, d: number) {
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) box(dark, x + (i * w) / 2, y + 1.54, z + (j * d) / 2, 0.18, 3.08, 0.18)
      box(dark, x + (i * w) / 2, y + 3.06, z, 0.2, 0.29, d + 0.3)
      box(dark, x, y + 3.06, z + (i * d) / 2, w + 0.3, 0.29, 0.2)
    }
    for (let i = -d / 2 + 0.27; i < d / 2; i += 0.42) box('#685446', x, y + 3.13, z + i, w, 0.11, 0.23)
  }
  return { box, part, label, pot, window, car, pavement, pergola, pt }
}

export function mcdonalds(b: Batch) {
  const { box, part, label, pot, window, car, pavement, pergola } = frame(b)
  // Service loop with parking behind the shop and a roadside pylon.
  box('#999691', -1, 0.081, -33, 52, 0.14, 32)
  box('#96938e', -21, 0.084, -2, 8, 0.138, 31)
  box('#96938e', 22, 0.084, -2, 8, 0.138, 31)
  for (let j = 0; j <= 15; j++) box(white, -23 + j * 3, 0.16, -43, 0.09, 0.017, 5.5)
  for (let j = 0; j < 14; j++) {
    if (j % 3 === 0 || j === 7) continue
    car(-21.5 + j * 3, -43, [white, '#38505a', '#8d2930', '#b8b7ae'][j % 4], j % 2 ? pi : 0)
  }
  for (const z of [-46, -34, -23, -11, 1]) {
    box('#d8c9b0', -26, 0.25, z, 2.7, 0.38, 10.6)
    for (let j = -4; j < 5; j += 2) part('bush', '#789249', -26, 0.91, z + j, 1.8, 1.57, 2.29)
  }
  const mocha = '#523d36',
    stone = '#978d85'
  pavement(34, 7, 18)
  box(stone, 0, 3, -2, 25, 5.65, 18)
  box(mocha, -1.8, 3.3, -2.1, 19.1, 6.17, 18.45)
  box(stone, 0, 5.83, -2, 25.33, 0.29, 18.26)
  box('#b91e25', -10.54, 5.33, 3.65, 3.85, 10.29, 7.14)
  box('#b91e25', -10.54, 10.54, 3.65, 4, 0.17, 7.24)
  for (let j = 0; j < 26; j++) box('#715950', -0.14, 0.55 + j * 0.219, 7.174, 16.9, 0.047, 0.12)
  window(2.52, 2.21, 7.27, 10.54, 3.61, 6)
  window(-6, 2.19, 7.27, 3.27, 3.54, 2)
  for (const i of [-1, 1]) box(white, -6 + i * 0.18, 1.86, 7.53, 0.051, 0.65, 0.057)
  box(white, 0.7, 4.32, 7.73, 23.53, 0.49, 2.17)
  box(white, 11.95, 4.32, 5.94, 1.04, 0.49, 2.28)
  box(mocha, 1.9, 5.25, 7.91, 14.23, 1.54, 0.8)
  label('McDonald’s', 1.9, 5.23, 8.336, 9.4, 1.44, mocha)
  label('McCafé', 10.21, 2.98, 7.12, 3.17, 1.01, stone)
  // Twin parabolic arch ribbons, one on the stair tower and one above the terrace.
  function arches(x: number, y: number, z: number, k: number) {
    for (const t of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const a = (pi * i) / 14,
          d = a + pi / 14
        const x0 = Math.cos(a) * k,
          x1 = Math.cos(d) * k,
          y0 = Math.sin(a) * k * 2.78,
          y1 = Math.sin(d) * k * 2.78
        part(
          'box',
          gold,
          x + t * k + (x0 + x1) / 2,
          y + (y0 + y1) / 2,
          z,
          Math.hypot(x1 - x0, y1 - y0) + 0.075,
          0.26 * k,
          0.21,
          0,
          0,
          Math.atan2(y1 - y0, x1 - x0),
        )
      }
  }
  box(steel, -19, 5, 10, 0.61, 10, 0.61)
  box('#b91e25', -19, 11.3, 10, 4.45, 3.68, 0.38)
  arches(-19, 10.25, 10.29, 0.86)
  box(dark, -19, 8.61, 10, 4.43, 1.03, 0.35)
  label('Drive Thru', -19, 8.61, 10.19, 4.4, 1.0, dark)
  arches(-10.54, 7.42, 7.34, 0.78)
  label('McCafé', -10.54, 6.87, 7.32, 3, 0.74, '#b91e25')
  arches(8.46, 6.92, 6.37, 1.03)
  for (const i of [-1, 1]) {
    box(steel, i * 12, 6.47, -2, 0.14, 1.15, 17.6)
    for (let j = 0; j < 4; j++) box('#4c5555', 12.57 * i, 2.28, -8 + j * 3, 0.17, 2.61, 2.47)
  }
  box('#949d9d', 1.6, 6.52, 6.92, 20.8, 1.07, 0.12)
  for (let j = -8; j < 12; j += 2) box(steel, j, 6.52, 6.96, 0.063, 1.14, 0.1)
  pergola(4.85, 6, -0.48, 12.29, 10.9)
  for (const x of [-5.73, 0.64, 6.23]) {
    part('drum', dark, x, 7.29, 4.75, 0.08, 2.58, 0.08)
    part('cone', '#df3531', x, 8.32, 4.75, 3.82, 0.64, 3.82)
    part('drum', '#aa8666', x, 6.91, 4.75, 1.49, 0.11, 1.49)
    for (const i of [-1, 1]) box(mocha, x + i, 6.45, 4.75, 0.55, 0.92, 0.56)
  }
  for (const x of [-11, -4.04, 8.94, 11.22]) pot(x, 8.14)
  for (const i of [-1, 1]) {
    box(steel, -8 + i * 0.33, 1.14, 9.31, 6.45, 0.064, 0.06)
    for (let j = 0; j < 4; j++) box(steel, -11 + j * 1.9, 0.77, 9.31, 0.064, 0.77, 0.06)
  }
  car(9.02, 12.13, '#d6d7d1', pi)
  car(-12.79, 12.37, '#454955')
}

export function kfc(b: Batch) {
  const { box, part, window, label, pot, pavement, car, pergola } = frame(b)
  pavement(33, 6, 16.7)
  box('#474746', 0, 4.8, -3, 26, 9.12, 18)
  box('#272830', 0, 9.44, -3, 26.48, 0.41, 18.33)
  window(0.2, 2.43, 6.13, 15.6, 3.98, 7)
  window(0.2, 6.64, 6.13, 15.6, 3.95, 7)
  box(dark, 0, 4.61, 6.43, 18, 0.39, 0.92)
  // The tilted red portal wraps both glazed levels and the sign pier.
  for (const [c, z, h] of [
    [red, 6.73, 0.99],
    ['#ffefce', 7.29, 0.147],
  ] as const) {
    for (const i of [-1, 1]) {
      part('box', c, 1 + i * 10.25, 4.99, z, h, 9.53, 0.79, 0, 0, -0.31)
      box(c, 1 + i * 1.42, 4.99 + i * 4.44, z, 20.61, h, 0.79)
    }
  }
  box(dark, 9.31, 4.61, 6.33, 4, 7.99, 0.39)
  label('KFC', -10.64, 7.9, 6.16, 4.16, 1.84, '#474746')
  label('WORLD FAMOUS CHICKEN', 1.83, 10.14, 6.79, 12.25, 0.89, '#382e30', '#ed4441')
  box(white, 9.29, 6.97, 6.69, 2.98, 2.79, 0.17)
  for (let i = -1; i <= 1; i++) box(red, 9.29 + i * 0.92, 7.73, 6.82, 0.53, 1.13, 0.13)
  label('KFC', 9.3, 6.48, 6.89, 2.64, 1.02, white, dark)
  box(steel, 9, 1.97, 6.65, 1.73, 2.96, 0.24)
  for (const k of [-1, 1]) box(white, 9 + k * 0.91, 1.94, 6.82, 0.08, 3.01, 0.09)
  for (let j = 0; j < 10; j++) box(red, -13.12, 4.49, 5.29 - j * 1.34, 0.24, 8.52, 0.62)
  pergola(-2.8, 9.54, -4, 14, 9)
  box('#c8bcb0', 0, 10.05, 5.7, 25.8, 1.02, 0.3)
  for (const i of [-1, 1]) {
    for (const j of [3.23, 5.62, 8.13, 11.7]) pot(i * j, 8.25, 1.15)
    box('#b1a493', i * 15, 0.69, -2, 0.41, 1.3, 26)
  }
  car(-10.72, 11.55, '#e7e5dd', pi)
  car(10.31, 11.55, '#b23d32')
}

export function corridor(b: Batch) {
  const { box, part, car, label, pt } = frame(b, -Math.atan2(420, 476), 8586, -3477)
  const r = random(76642)
  function plant(u: number, v: number, h = 5 + r() * 4) {
    const [x, , z] = pt(u, 0, v)
    tree(b, x, z, h, r)
  }
  const asphalt = '#707578',
    curb = '#d1cbbd'
  // Service lane to the bend. An unbroken verge along the fields, openings by the shops.
  box(asphalt, -533, 0.105, -80, 584, 0.08, 10.6)
  box(asphalt, -246, 0.102, -34, 10.6, 0.08, 102)
  box(asphalt, -246, 0.101, 32, 10.6, 0.079, 31)
  for (let i = 0; i < 6; i++) box(asphalt, -246, 0.101, 49.5 + 4 * i, 10.6 - i * 0.97, 0.079, 4)
  part('disk', asphalt, -246, 0.101, 17, 10.6, 0.08, 10.6)
  for (let x = -817; x < -257; x += 9) box('#e4dbbf', x, 0.156, -80, 3.9, 0.015, 0.12)
  for (let z = -73; z < 58; z += 8) box('#e4dbbf', -246, 0.155, z, 0.12, 0.015, 3.6)
  for (const side of [-1, 1]) {
    for (let x = -810; x < -254; x += 4) {
      if ((side > 0 && x > -351) || (side < 0 && ((x < -693 && x > -712) || (x > -584 && x < -557))))
        continue
      box(curb, x, 0.17, -80 + side * 5.32, 4, 0.28, 0.29)
      box('#b9ac91', x, 0.064, -80 + side * 6.33, 4, 0.107, 1.73)
    }
    for (let x = -802; x < -262; x += 29) {
      const z = -80 + side * 5.99
      if (side < 0 && x < -690) continue
      if (x < -355 && r() < 0.79) plant(x + 4, -80 + side * (8 + r() * 1.4))
      if (side === 1) continue
      part('drum', steel, x, 3.9, z, 0.16, 7.76, 0.16)
      box(steel, x, 7.73, z + 1, 0.14, 0.13, 2.26)
      box(white, x, 7.61, z + 1.89, 0.47, 0.14, 0.87)
    }
  }
  for (const [i, x] of [-768, -687, -672, -569, -471, -324, -280].entries())
    car(
      x,
      -80 + (i % 2 ? -2.53 : 2.53),
      [white, '#515355', '#9f3736', '#aaa9a4'][i % 4],
      i % 2 ? pi / 2 : -pi / 2,
    )
  for (let j = 0; j < 6; j++) {
    const x = -590 + j * 43
    box(j % 2 ? '#a8b86b' : '#c6b16d', x, 0.055, -25, 42.8, 0.05, 90)
    for (let k = 0; k < 21; k++)
      box(j % 2 ? '#9dab5a' : '#d3bd7f', x - 20 + 2 * k, 0.089, -25, 0.9, 0.036, 89.9)
    for (let k = 0; k < 5; k++) if (r() > 0.3) plant(x + 21, 16 - k * 16, 3 + r() * 3)
  }
  // Linked ridged warehouse roofs, seen on the north side of the access road.
  box('#b0a89b', -750, 0.066, -108, 109, 0.1, 42)
  for (let i = 0; i < 3; i++) {
    const x = -779 + i * 31
    box('#c2bcb1', x, 3.24, -111, 30.8, 6.42, 32)
    for (const side of [-1, 1]) {
      part(
        'box',
        i === 0 ? '#d9d8cc' : '#bbc6c6',
        x + 7.7 * side,
        7.49,
        -111,
        15.65,
        0.27,
        32.73,
        0,
        0,
        -side * 0.132,
      )
      for (let j = -15; j < 16; j += 1)
        part('box', white, x + 7.7 * side, 7.65, -111 + j, 15.65, 0.08, 0.068, 0, 0, -side * 0.132)
      box('#667376', x + side * 8, 2.4, -94.88, 6.8, 4.73, 0.16)
      box(steel, x + side * 8, 4.91, -94.16, 7.2, 0.24, 1.77)
    }
    box(white, x, 8.54, -111, 0.4, 0.32, 32.93)
  }
  // Retain the visible road and turning circle. Leave uncompleted plots open.
  box('#d7c3a4', -747, 0.05, -12, 200, 0.05, 105)
  box(asphalt, -782, 0.094, 14, 176, 0.058, 16)
  part('disk', asphalt, -806, 0.11, 14, 29, 0.077, 29)
  part('disk', curb, -806, 0.193, 14, 14, 0.16, 14)
  part('disk', '#96a761', -806, 0.294, 14, 12.8, 0.07, 12.8)
  for (const x of [-808, -804]) plant(x, 14, 4.8)
  box(curb, -749, 0.149, 14, 83, 0.17, 2.46)
  for (let i = 0; i < 22; i++)
    box(i % 2 ? '#353f43' : '#ddb552', -789 + 3.8 * i, 0.199, 14, 3.8, 0.18, 2.55)
  box('#94a358', -749, 0.28, 14, 82, 0.11, 2.26)
  for (let i = 0; i < 10; i++) part('bush', '#789544', -785 + i * 8, 0.77, 14, 1.5, 1.37, 1.41)
  for (let i = 0; i < 7; i++) plant(-833 + 5 * i, 28)
  // Padels, enclosure, service kiosk and the adjacent field.
  box('#cfbfa3', -301, 0.074, -43, 95, 0.087, 61)
  for (let i = 0; i < 3; i++) {
    const x = -339 + 13.37 * i
    box(i === 2 ? '#337d70' : '#357890', x, 0.151, -60, 10.6, 0.1, 20.7)
    for (const s of [-1, 1]) {
      box(white, x, 0.22, -60 + s * 6.94, 10, 0.025, 0.094)
      box(white, x, 0.22, -60 + s * 3.47, 0.094, 0.025, 6.94)
      box(white, x + s * 5, 0.22, -60, 0.091, 0.025, 20)
      for (let j = -10; j <= 10; j += 2) box(dark, x + s * 5.2, 2.17, -60 + j, 0.09, 4, 0.09)
      for (let j = -5; j <= 5; j += 2) box(dark, x + j, 2.17, -60 + s * 10, 0.09, 4, 0.09)
      for (let j = 0; j < 10; j++) {
        box(steel, x + s * 5.2, 0.41 + j * 0.41, -60, 0.035, 0.032, 20)
        box(steel, x, 0.41 + j * 0.41, -60 + s * 10, 10.4, 0.032, 0.035)
      }
    }
    for (let j = 0; j < 9; j++) box(j === 8 ? white : dark, x, 0.31 + 0.106 * j, -60, 10.4, 0.047, 0.043)
  }
  label('PADEL & CO', -323, 3.04, -70.15, 8.8, 1.54, '#25494a', white, pi)
  box('#72944e', -274, 0.143, -56, 38, 0.092, 33)
  for (let i = 0; i < 8; i++) {
    box('#7a9c59', -290 + i * 4.5, 0.197, -56, 2.23, 0.021, 32)
    plant(-291 + i * 5, -39, 5 + r() * 3)
  }
  for (const i of [-1, 1]) {
    box(sand, -274 + i * 19, 0.96, -56, 0.36, 1.8, 33)
    box(sand, -274, 0.96, -56 + i * 16.5, 38, 1.8, 0.36)
  }
  box('#d6c6a7', -259, 1.8, -69, 6, 3.5, 6)
  box(white, -259, 3.61, -69, 6.83, 0.21, 6.83)
  box(glass, -255.93, 2, -69, 0.13, 1.34, 3.6)
  // Approximate street-side prayer hall, distinct from Ayesha Block's park mosque.
  const ivory = '#eee0c6'
  box(ivory, -306, 3.1, -29, 42, 6.11, 25)
  box(white, -306, 6.22, -29, 43, 0.32, 26)
  for (let j = 0; j < 13; j++) box('#c3c2b4', -325 + j * 3.14, 6.56, -29, 0.4, 0.45, 25.6)
  for (let j = 0; j < 6; j++) {
    const z = -39 + j * 4
    box('#655847', -284.88, 2.5, z, 0.26, 4.7, 2.8)
    box('#d5c2a2', -283, 2.8, z - 1.8, 0.75, 5.49, 0.75)
    for (let i = 0; i < 9; i++)
      part(
        'box',
        ivory,
        -283,
        3.51 + 1.4 * Math.sin((pi * i) / 8),
        z + 0.1 + 1.45 * Math.cos((pi * i) / 8),
        0.7,
        0.62,
        0.52,
        0,
        (-pi * i) / 8,
      )
  }
  box(white, -283.7, 5.77, -29, 4, 0.71, 25)
  part('disk', ivory, -298, 7.21, -29, 8, 1.66, 8)
  part('bush', '#cc9b48', -298, 8.03, -29, 8.5, 7.69, 8.5)
  part('cone', gold, -298, 12.1, -29, 0.82, 2.19, 0.82)
  for (const v of [-41, -17]) {
    part('drum', ivory, -285, 6.4, v, 2.38, 12.8, 2.38)
    for (const y of [5, 10, 12]) part('drum', '#c2a776', -285, y, v, 3.14, 0.41, 3.14)
    part('cone', '#b98a43', -285, 13.88, v, 2.44, 3.12, 2.44)
  }
  label('Jamia Masjid Naseem Ghafoor', -281.59, 5.75, -29, 14, 0.92, '#326856', white, pi / 2)
  for (let j = 0; j < 5; j++) {
    plant(-254, -16 - j * 4)
    plant(-330 - j * 3.4, -19)
  }
  for (let j = 0; j < 4; j++) car(-271 + j * 3.25, -34, j % 2 ? '#c5c3bf' : white)
}
