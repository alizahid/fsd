import { Batch } from '../geometry'
import { site } from './kohinoor'

type Point = [number, number]
const { sin, cos, PI: pi } = Math
const sides = [-1, 1]
const pale = '#edddbf',
  white = '#faf3dd',
  glass = '#345463',
  ferrous = '#425158',
  brick = '#ac604b',
  sage = '#7e984f',
  path = '#d5bf98',
  earth = '#c6b092'

// Local street-grid metres. Origins and camera targets match scripts/west-detail.py.
function frame(b: Batch, seed: number, yaw: number, cx = 0, cz = 0) {
  const s = site(b, seed, yaw)
  const { pick, rng } = s
  function put(
    kind: Parameters<Batch['add']>[0],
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
  ) {
    s.put(kind, color, x - cx, y, z - cz, w, h, d, a, pitch, roll)
  }
  const box = (
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
  ) => s.box(color, x - cx, y, z - cz, w, h, d, a)
  const disk = (color: string, x: number, y: number, z: number, w: number, h: number) =>
    s.disk(color, x - cx, y, z - cz, w, h)
  const panel = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    yaw: number,
  ) => s.panel(text, x - cx, y, z - cz, w, h, bg, white, yaw)
  const line = (a: Point, e: Point, color: string, y: number, w: number, h: number) =>
    s.strip([a[0] - cx, a[1] - cz], [e[0] - cx, e[1] - cz], color, y, w, h)
  const car = (x: number, z: number, a = 0) => s.car(x - cx, z - cz, a)
  const lamp = (x: number, z: number) => s.lamp(x - cx, z - cz)
  const person = (x: number, z: number) => s.person(x - cx, z - cz)
  const plant = (x: number, z: number, h: number) => s.plant(x - cx, z - cz, h)
  const fill = (p: Point[], color: string, h: number) =>
    s.fill(
      p.map(([x, z]) => [x - cx, z - cz]),
      color,
      h,
    )
  function avenue(a: Point, e: Point, gap: number, h: number) {
    const n = Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / gap)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.32 * rng()) / n
      plant(a[0] * (1 - f) + e[0] * f, a[1] * (1 - f) + e[1] * f, h * (0.79 + rng() * 0.36))
    }
  }
  function flat(x: number, z: number, w: number, d: number, h: number, c: string) {
    box(c, x, h / 2, z, w, h, d)
    box(pale, x, h, z, w + 0.5, 0.27, d + 0.5)
    box('#b6b09e', x, h + 0.16, z, w - 0.6, 0.12, d - 0.6)
    for (const k of sides) {
      box(c, x, h + 0.38, z + ((d - 0.17) * k) / 2, w, 0.61, 0.17)
      box(c, x + ((w - 0.17) * k) / 2, h + 0.38, z, 0.17, 0.61, d)
    }
  }
  return { box, disk, line, put, pick, rng, flat, fill, panel, person, plant, car, lamp, avenue }
}

export function golMasjid(b: Batch) {
  const { disk, box, put, line, flat, avenue, person, plant } = frame(b, 7824, 0.157)
  const pink = '#bd6c60',
    red = '#8a4441'
  const radial = (a: number, r: number): Point => [r * cos(a), r * sin(a)]
  disk('#95ad68', 0, 0.073, 0, 160, 0.13)
  disk('#d4c4a8', 0, 0.158, 0, 91, 0.061)
  for (let i = 0; i < 74; i++) {
    const a = (i * 2 * pi) / 74
    if (Math.abs(a - 0.81) > 0.13 && Math.abs(a - 4.94) > 0.11 && Math.abs(a - 3.99) > 0.1)
      plant(...radial(a, 77), 6 + (i % 4) * 0.61)
  }
  // Three radial entrances. The main one opens to the southeast.
  for (const a of [0.819, 3.99, 4.94])
    line(radial(a, 34), radial(a, 83), '#b1ada4', 0.173, 7.6, 0.06)
  for (const a of [0.15, 1.7, 2.73, 4.32, 5.37]) {
    const bend = radial(a + 0.08, 55),
      end = radial(a - 0.03, 66)
    line(radial(a, 45), bend, path, 0.164, 1.38, 0.06)
    line(bend, end, path, 0.164, 1.38, 0.06)
    disk(path, end[0], 0.168, end[1], 4.6, 0.05)
  }
  // Western prayer hall, deep forecourt and two short blue-roofed connections.
  flat(-18, 0, 21, 88, 7.25, pink)
  flat(-2, -31, 24, 18, 5.4, pink)
  flat(-1, 34, 20, 12, 5.3, pink)
  box('#c27868', 4, 0.235, 1, 23, 0.11, 41)
  for (let x = -6; x < 15; x += 2) box('#e8b598', x, 0.301, 1, 0.11, 0.028, 40)
  for (let z = -24; z < 24; z += 4.2) {
    box(glass, -7.36, 3.2, z, 0.12, 4.72, 2.8)
    box(white, -6.89, 3.32, z - 1.91, 0.86, 6.55, 0.52)
    box(white, -7.1, 5.7, z, 0.76, 0.34, 3.7)
  }
  for (let z = -39; z < 42; z += 7.2) {
    box(pale, -18, 7.55, z, 20, 0.17, 0.37)
    box(glass, -28.52, 3.66, z, 0.1, 2.72, 2.23)
  }
  for (const z of [1, 28]) {
    const x = z === 1 ? 25 : 10
    box('#49838b', x, 3.7, z, 20, 0.32, 5.3)
    for (const side of sides)
      for (let d = -9; d < 11; d += 6) box(white, x + d, 1.8, z + side * 2.4, 0.28, 3.6, 0.28)
  }
  // Brick arcades and pointed plaster reveals surrounding the curved courtyard.
  const step = pi / 30
  for (let i = -19; i <= 19; i++) {
    const a = i * step
    if (Math.abs(a - 0.819) < 0.12 || Math.abs(a + 1.343) < 0.105) continue
    const [u, v] = radial(a, 44)
    box(pink, u, 1.94, v, 0.58, 3.88, 4.75, -a)
    box(white, u, 3.94, v, 0.87, 0.18, 4.85, -a)
    const [x, z] = radial(a, 44.34)
    box(white, x, 2, z, 0.17, 3.85, 0.23, -a)
    for (const k of sides) {
      const [xx, zz] = radial(a + 0.026 * k, 44.34)
      put('box', white, xx, 2.42, zz, 0.15, 0.2, 2.99, -a, -0.71 * k)
    }
    if (a > -0.56 && a < 0.82) {
      const [ux, uz] = radial(a, 40)
      box('#a36658', ux, 4.6, uz, 8.72, 0.6, 4.71, -a)
      box(white, ux, 0.8, uz, 8, 1.4, 4.38, -a)
      box(white, 36 * cos(a), 2.4, 36 * sin(a), 0.4, 4.5, 0.36, -a)
    }
  }
  for (const k of sides) {
    const a = 0.819 + k * 0.128
    const [x, z] = radial(a, 44)
    box(red, x, 2.35, z, 2.5, 4.7, 2.8, -a)
    box(pale, x, 4.79, z, 2.9, 0.34, 3.22, -a)
    box(white, x, 4.8, z, 0.13, 1, 1.7, -a)
  }
  for (let i = 0; i < 11; i++) person(8 + i * 0.9, 7 + Math.sin(i) * 3)
  avenue([-34, -44], [-34, 38], 7, 6.2)
  // Single octagonal shaft. Three galleries and an open lantern below the cap.
  const mx = 1.65,
    mz = 33.2
  put('drum', white, mx, 23, mz, 4.15, 37, 4.15)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    box('#928981', mx + cos(a) * 2.06, 23, mz + sin(a) * 2.06, 0.2, 36, 1, -a)
    box(white, mx + cos(a) * 2.12, 41.92, mz + sin(a) * 2.12, 0.35, 2.9, 0.34)
  }
  for (const h of [13.7, 26, 39.3]) {
    disk(white, mx, h, mz, 5.74, 0.7)
    disk('#a39790', mx, h + 0.54, mz, 5.32, 0.71)
    disk(white, mx, h + 1, mz, 5.51, 0.21)
  }
  disk(red, mx, 43.37, mz, 4.8, 0.49)
  put('bush', white, mx, 44.21, mz, 3.52, 3.3, 3.52)
  disk('#d0a052', mx, 46, mz, 0.11, 1.6)
}

export function gmHospital(b: Batch) {
  const { box, flat, panel, person, plant, avenue, car, disk } = frame(b, 837, -0.733, 18, -53)
  box('#b5b3a8', 19, 0.06, -55, 87, 0.11, 90)
  box('#9fad72', -58, 0.07, -53, 51, 0.11, 89)
  for (const [x, z, w, d, h] of [
    [-7, -55, 15, 88, 10],
    [23, -56, 17, 61, 12.9],
    [23, -86, 30, 17, 13],
    [23, -28, 30, 18, 13],
    [38, -56, 14, 10, 12.9],
    [53, -57, 16, 76, 13.5],
  ]) {
    flat(x, z, w, d, h, brick)
    for (const k of sides) {
      for (let u = x - w / 2 + 2; u < x + w / 2; u += 3.75) {
        for (let y = 2; y < h - 1; y += 3.34)
          box(glass, u, y, z + k * (d / 2 + 0.09), 1.23, 1.91, 0.2)
      }
      if (d > 25)
        for (let v = z - d / 2 + 2; v < z + d / 2; v += 3.8) {
          for (let y = 2; y < h - 1; y += 3.34) {
            box(glass, x + k * (w / 2 + 0.06), y, v, 0.16, 1.92, 1.18)
            box('#ce9277', x + k * (w / 2 + 0.18), y + 1, v, 0.43, 0.14, 1.6)
          }
        }
    }
    box(pale, x, h + 1.65, z, 4, 3, 5)
    disk(ferrous, x + 3, h + 1.34, z, 1.4, 1.92)
  }
  for (const z of [-61, -49]) box(brick, -18.6, 2.2, z, 1.18, 4.4, 1.36)
  box(white, -17, 4.47, -55, 6, 0.49, 14)
  box(glass, -14.68, 2.23, -55, 0.5, 4.42, 9)
  panel('شعبہ ایمرجنسی', -20.23, 5.36, -55, 14, 1.66, '#a0383a', -pi / 2)
  for (const z of [-87, -79, -72, -43, -35, -21]) car(-20, z, pi / 2)
  for (let i = 0; i < 10; i++) person(-21 + Math.sin(i) * 2, -59 + i * 0.81)
  avenue([-85, -95], [-85, -10], 8, 6.6)
  avenue([-43, -95], [-43, -12], 9, 5.7)
  // Walled garden beside the ambulance approach and a narrow parking canopy.
  for (const x of [-86, -31]) box('#aa7765', x, 0.65, -55, 0.3, 1.3, 88)
  box('#d6d6ce', -36, 3.48, -55, 7, 0.38, 65)
  for (let z = -86; z <= -25; z += 5.4) {
    box(ferrous, -39, 1.69, z, 0.2, 3.38, 0.18)
    box('#969e9c', -36, 3.69, z, 7, 0.15, 0.16)
    car(-35, z + 2.5, pi / 2)
  }
  for (const z of [-88, -75, -20]) plant(6, z, 6.1)
}

export function rehmatRows(b: Batch) {
  const { line, disk, avenue, person, box, plant } = frame(b, 73, -0.682)
  const corners: Point[] = [
    [-44, -33],
    [48, -29],
    [52, 18],
    [-37, 44],
  ]
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      e = corners[(i + 1) % 4]
    avenue(a, e, 8.2, 6.1)
    line(a, e, '#ab9472', 0.43, 0.27, 0.84)
  }
  line([-42, -1], [50, -1], path, 0.11, 1.83, 0.085)
  line([3, -31], [3, 31], path, 0.11, 1.92, 0.085)
  for (const [d, c, h] of [
    [12, path, 0.21],
    [8.4, pale, 0.36],
    [6.7, '#709891', 0.4],
    [2, white, 0.64],
  ] as const)
    disk(c, 3, -0.04 + h, -1, d, 0.21)
  for (const x of [-24, -12, 17, 31]) {
    box('#955a41', x, 0.53, -4, 2.41, 0.15, 0.61)
    for (const side of sides) box(ferrous, x + side, 0.26, -4, 0.14, 0.55, 0.38)
    person(x, -1)
  }
  for (const [u, v] of [
    [-28, 27],
    [-18, 25],
    [40, -18],
    [34, 11],
  ])
    plant(u, v, 5.5)
}

export function gct(b: Batch) {
  const { box, disk, flat, plant, lamp, avenue, car, person, panel, put } = frame(
    b,
    850,
    -0.731,
    55,
    -58,
  )
  const stucco = '#e5d1b0',
    grille = '#ad9d8d',
    tile = '#a36956'
  // The footpath grid from the campus map separates single-storey shops and departments.
  for (const [x, z, w, d, h] of [
    [-79, -124, 26, 36, 5.24],
    [-29, -122, 26, 34, 5.45],
    [29, -131, 24, 48, 6.5],
    [78, -125, 25, 36, 5.3],
    [-79, -84, 26, 31, 5.4],
    [-50, -83, 14, 28, 4.8],
    [2, -85, 20, 32, 5.7],
    [53, -84, 23, 34, 5.1],
    [-78, -36, 27, 52, 6],
    [-28, -26, 23, 31, 6.2],
    [-1, -15, 11, 11, 4.2],
    [29, -36, 22, 51, 6.1],
    [55, -20, 13, 20, 6],
    [-50, 15, 73, 27, 7.3],
    [-28, 33, 26, 10, 7.3],
    [7, 18, 22, 33, 5.2],
    [44, 13, 21, 27, 7.3],
  ]) {
    flat(x, z, w, d, h, '#bd8767')
    for (const side of sides) {
      for (let u = x - w / 2 + 2; u < x + w / 2; u += 3.95) {
        box(glass, u, h - 1.7, z + side * (d / 2 + 0.04), 2.43, 1.36, 0.18)
        box(stucco, u, h - 1.02, z + side * (d / 2 + 0.29), 3, 0.12, 0.6)
      }
      for (let v = z - d / 2 + 2; v < z + d / 2; v += 5.1) {
        box(stucco, x + side * (w / 2 + 0.17), h / 2, v, 0.44, h, 0.46)
        box(glass, x + side * (w / 2 + 0.04), h - 1.57, v + 1, 0.16, 1.46, 1.34)
      }
      box(grille, x, 1.81, z + (side * d) / 2, 5.14, 3.62, 0.22)
      box(pale, x, 3.65, z + side * (d / 2 + 0.56), 6.21, 0.38, 1.6)
    }
    for (let v = z - d / 2 + 4; v < z + d / 2 - 1; v += 6.25)
      box('#e3dbcb', x, h + 0.4, v, w - 0.61, 0.24, 0.37)
  }
  // Light roof on College Hall beside the right-angled administrative wing.
  flat(96, -85, 16, 34, 8, stucco)
  for (const side of sides)
    put('box', white, 96 + 4 * side, 9.34, -85, 8.71, 0.32, 35, 0, 0, -side * 0.239)
  for (let v = -99; v < -67; v += 4.6) box(glass, 104.1, 4.72, v, 0.25, 4.35, 2.38)
  flat(90, -60, 35, 10, 8.08, stucco)
  flat(85, -40, 10, 30, 8.08, stucco)
  for (let v = -52; v < -27; v += 3.75) {
    box(glass, 90.1, 2.15, v, 0.28, 3.41, 3.41)
    box(white, 91, 2.11, v - 1.7, 2.26, 4.21, 0.52)
    for (const side of sides) {
      box(white, 85 + side * 5.06, 6.06, v, 0.25, 2.62, 2.54)
      for (const offset of [-0.52, 0.52])
        box(glass, 85 + side * 5.24, 5.99, v + offset, 0.16, 1.74, 0.54)
    }
  }
  box('#ae7764', 91, 4.13, -40, 2.42, 0.41, 29.7)
  for (const side of sides)
    put('box', tile, 85 + side * 2.75, 9.42, -40, 5.95, 0.22, 30.4, 0, 0, -side * 0.27)
  // Projecting corner with three pierced panels and a scalloped crown.
  box(white, 101.4, 7.38, -54, 11.3, 6.52, 4.53)
  for (let i = 0; i < 3; i++) {
    const x = 97.8 + 3.58 * i
    box(grille, x, 7.93, -51.67, 2.91, 4.35, 0.16)
    for (let j = -2; j <= 2; j++) box(white, x + j * 0.52, 7.9, -51.54, 0.108, 4.46, 0.16)
    for (let j = 0; j < 6; j++) box(white, x, 6 + j * 0.73, -51.49, 2.98, 0.145, 0.12)
    box('#7f5149', x, 10.91, -53.92, 2.91, 1.21, 3.61)
    for (const side of sides)
      put('box', white, x + side * 0.85, 11.58, -53.99, 2.08, 0.46, 4.92, 0, 0, -side * 0.41)
    box(white, x, 2.21, -52.67, 0.62, 4.42, 0.64)
  }
  panel('Govt. College of Technology', 101.41, 4.8, -51.24, 12.43, 1.89, '#235887', 0)
  for (let i = 0; i < 4; i++) {
    const x = 97 + 3.14 * i
    box(white, x, 5.02, -51.59, 0.54, 0.16, 0.43)
  }
  disk('#7fa261', 100, 0.101, -40, 10.33, 0.154)
  box('#c8b79f', 100, 0.064, -40, 16, 0.08, 23)
  plant(100, -40, 4.72)
  car(96, -47)
  for (let i = 0; i < 7; i++) person(97 + 1.32 * i, -49 + Math.sin(i))
  for (const x of [-54, -5, 9, 44, 67]) lamp(x, -8)
  for (const [x, za, zb] of [
    [-56, -138, -105],
    [-20, -94, -70],
    [10, -58, -28],
    [62, -52, -26],
    [73, -100, -69],
  ]) {
    avenue([x, za], [x, zb], 8, 6.5)
  }
  avenue([-88, -149], [-28, -149], 7.2, 7.1)
  avenue([-46, -46], [-25, -46], 8.3, 6.4)
  for (let x = 34; x <= 45; x += 4.1) car(x, -8.15, pi / 2)
  for (const x of [-49, 2]) {
    for (const z of [-116, -130]) {
      plant(x, z, 6.8)
    }
  }
}

export function modelBazaar(b: Batch) {
  const { fill, line, disk, box, car, lamp, put, panel, person, plant, rng, pick } = frame(
    b,
    903,
    0.505,
    36,
    62,
  )
  const navy = '#385484',
    sky = '#94c6ca',
    blue = '#286084',
    sandstone = '#d39f6c'
  fill(
    [
      [-92, -10],
      [-54, -14],
      [-8, 35],
      [22, 58],
      [80, 86],
      [160, 86],
      [255, 42],
      [268, 112],
      [-46, 134],
    ],
    '#c9bda7',
    0.046,
  )
  // Curved verge and two cross paths between Jhang Road and the entrance drive.
  fill(
    [
      [-36, -9],
      [26, -2],
      [101, 6],
      [192, 16],
      [238, 22],
      [198, 57],
      [143, 75],
      [84, 75],
      [24, 49],
    ],
    '#96a962',
    0.094,
  )
  line([110, 10], [103, 37], path, 0.134, 2.1, 0.04)
  line([103, 37], [101, 75], path, 0.134, 2.1, 0.04)
  line([103, 37], [216, 31], path, 0.134, 1.8, 0.04)
  for (const x of [135, 170, 204]) disk(white, x, 0.23, 36 - (x - 135) * 0.055, 3.2, 0.21)
  for (let j = 0; j < 17; j++) {
    const t = j / 16
    const x = 8 + 225 * t,
      z = 74 - (x - 116) ** 2 * 0.003
    box('#739251', x, 0.47, z, 2.9, 0.89, 1.81)
  }
  // Four long covered halls. Their entrances and cross aisles stay clear of the curved drive.
  for (const [x, z, w] of [
    [45, 95, 50],
    [106, 97, 51],
    [168, 97, 51],
    [233, 95, 51],
  ]) {
    box('#ae9b7c', x, 0.21, z, w, 0.33, 25.4)
    for (const side of sides) {
      for (let u = x - w / 2 + 1.55; u < x + w / 2; u += 3.5) {
        box('#92795e', u, 1.17, z + side * 10.42, 3.4, 1.94, 1.3)
        box(
          pick(['#65853e', '#ddad40', '#ce6947', '#bb825e']),
          u,
          2.25,
          z + side * 10.65,
          3.2,
          0.35,
          1.7,
        )
        box(blue, u, 2.63, z + side * 11.58, 0.16, 5.18, 0.21)
      }
      for (const i of [-1, 1]) {
        put('box', navy, x, 5.51, z + side * 6.8 + i * 3.5, w + 1, 0.32, 7.41, 0, i * 0.212)
        put('box', sky, x, 5.99, z + side * 6.8 + i * 1.67, w + 1.12, 0.17, 3.12, 0, i * 0.212)
      }
      box(white, x, 4.78, z + side * 13.87, w + 1.4, 0.4, 0.28)
      box(blue, x, 6.41, z + side * 6.8, w + 1.15, 0.43, 0.38)
    }
    for (let i = 0; i < 9; i++) person(x - w * 0.47 + w * 0.94 * rng(), z - 14.6 - 2 * rng())
    for (const side of sides) lamp(x + (side * w) / 2, z + 14)
  }
  // Public entry opposite the western parking apron.
  for (const x of [-44, -27]) box(blue, x, 2.62, 44, 1.1, 5.24, 0.86)
  panel('Model Bazaar Faisalabad', -35.5, 5.41, 43.72, 19.42, 2.35, '#17694f', pi)
  for (let i = 0; i < 8; i++) {
    car(-15 + i * 5, 47 + i * 2.4, -0.55)
    person(-22 + 3 * i, 38 + i * 3)
  }
  for (let i = 0; i < 5; i++) car(8 + i * 6, 62 + 2.4 * i, -0.55)
  // Round rides traced from the paved western strip.
  for (const [x, z, r] of [
    [-79, 7, 6],
    [-64, 16, 5],
    [-59, 32, 7],
    [-49, 51, 7.1],
    [-44, 84, 6.7],
    [-38, 97, 5],
  ]) {
    disk(ferrous, x, 0.34, z, 2 * r, 0.48)
    disk('#bd7158', x, 0.75, z, 1.88 * r, 0.38)
    disk(white, x, 2.48, z, 0.86, 3.82)
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4,
        u = x + cos(a) * r * 0.75,
        v = z + sin(a) * r * 0.75
      disk(sandstone, u, 2.18, v, 0.15, 3.12)
      box(pick([blue, '#efc044', '#bc503b', sky]), u, 1.47, v, 1.18, 1.09, 1.8, -a)
    }
    put('cone', pick([blue, '#d07252', '#dcb451']), x, 4.45, z, r * 1.94, 2.25, r * 1.94)
    disk(white, x, 3.41, z, r * 1.98, 0.44)
  }
  // The looped track runs along the back of the halls.
  for (const z of [122, 134]) line([29, z], [155, z], '#8e8d86', 0.131, 3.98, 0.06)
  for (const side of sides) {
    const x = side > 0 ? 155 : 29
    for (let i = 0; i < 10; i++) {
      const pt = (j: number): Point => [
        x + side * 6 * sin((j * pi) / 10),
        128 + 6 * cos((j * pi) / 10),
      ]
      line(pt(i), pt(i + 1), '#8e8d86', 0.131, 3.98, 0.06)
    }
  }
  for (let x = 10; x < 260; x += 11) plant(x, 116, 3.46 + rng())
  // The photographed footbridge crosses the divided carriageway at an angle.
  const A: Point = [39, -69],
    E: Point = [22, 0]
  line(A, E, blue, 6.34, 3.35, 0.62)
  for (const s of sides) {
    const a: Point = [A[0] + s * 1.48, A[1] + s * 0.35],
      e: Point = [E[0] + s * 1.48, E[1] + s * 0.35]
    for (const h of [6.78, 7.66]) line(a, e, sky, h, 0.15, 0.14)
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      box(blue, a[0] + (e[0] - a[0]) * t, 7.25, a[1] + (e[1] - a[1]) * t, 0.11, 1.18, 0.11)
    }
  }
  for (const [x, z] of [A, E]) {
    box('#7c8c92', x, 3.18, z, 1.56, 6.36, 1.52)
    for (let i = 0; i < 35; i++) {
      const h = (i + 1) * 0.19,
        u = x + (z === 0 ? 1 : -1) * (35 - i) * 0.35
      box('#a4b5b7', u, h, z, 0.41, 0.18, 2.85)
      if (i % 4 === 0) for (const k of sides) box(blue, u, h + 0.56, z + k * 1.36, 0.11, 1.14, 0.11)
    }
    for (const k of sides)
      put(
        'box',
        blue,
        x + (z === 0 ? 6.1 : -6.1),
        4.49,
        z + k * 1.36,
        14,
        0.11,
        0.11,
        0,
        0,
        z === 0 ? -0.49 : 0.49,
      )
  }
  for (const [x, z] of [
    [-27, -2],
    [73, 31],
    [127, 42],
    [199, 23],
  ])
    plant(x, z, 5.8)
}
