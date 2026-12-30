import { Batch, random, tree } from '../geometry'
import { sign } from '../signs'

// Survey frame fitted to the mapped dual carriageway. U follows the avenue
// southeast, V follows the side streets southwest. All dimensions are metres.
const bearing = -Math.atan2(420, 476)
const pi = Math.PI
const trim = '#fff6e3',
  glass = '#405e66',
  stone = '#c8baa5',
  gold = '#efb73f',
  asphalt = '#6b7176'
function frame(b: Batch, u0: number, v0: number, rotation = bearing) {
  const c = Math.cos(rotation),
    s = Math.sin(rotation)
  const point = (u: number, v: number) => {
    u -= u0
    v -= v0
    return [c * u + s * v, c * v - s * u] as const
  }
  function part(
    kind: Parameters<Batch['add']>[0],
    color: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    const [x, z] = point(u, v)
    b.add(kind, color, x, y, z, w, h, d, rotation + yaw, pitch, roll)
  }
  function box(
    color: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) {
    part('box', color, u, y, v, w, h, d, yaw)
  }
  function label(
    text: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    yaw: number,
    bg = '#244638',
    fg = trim,
  ) {
    const [x, z] = point(u, v)
    sign(b, text, x, y, z, w, h, rotation + yaw, bg, fg)
  }
  function plant(u: number, v: number, h: number, r: () => number) {
    const [x, z] = point(u, v)
    tree(b, x, z, h, r)
  }
  function palm(u: number, v: number, h: number, spread = 1) {
    part('drum', '#927354', u, h * 0.47, v, 0.4, h * 0.94, 0.4)
    part('drum', '#8d713e', u, h * 0.88, v, 0.76, 1.42, 0.76)
    // Two whorls of folded fronds, with a lighter upper crown.
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4,
        upper = j > 7
      const radius = (upper ? 1 : 1.45) * spread,
        y = h + (upper ? 0.58 : -0.37)
      part(
        'ball',
        upper ? '#839d48' : j % 2 ? '#45734a' : '#537f43',
        u + radius * Math.sin(a),
        y,
        v + radius * Math.cos(a),
        0.97 * spread,
        0.44,
        (upper ? 2.74 : 3.65) * spread,
        a,
        upper ? -0.49 : 0.32,
      )
    }
  }
  function lamp(u: number, v: number, angle: number) {
    const style = '#36484c'
    part('drum', style, u, 3.6, v, 0.18, 7.2, 0.18)
    part('drum', '#a59e89', u, 0.65, v, 0.48, 1.3, 0.48)
    for (const side of [-1, 1]) {
      const dx = side * Math.sin(angle),
        dz = side * Math.cos(angle)
      part('box', style, u + dx * 0.87, 7.22, v + dz * 0.87, 0.15, 0.15, 1.85, angle, -side * 0.21)
      box('#374042', u + dx * 1.97, 7.44, v + dz * 1.97, 0.55, 0.24, 0.95, angle)
      box('#fff2cd', u + dx * 1.97, 7.28, v + dz * 1.97, 0.42, 0.11, 0.92, angle)
    }
  }
  return { box, part, point, label, palm, lamp, plant, b, rotation }
}
type Plan = ReturnType<typeof frame>

function drive(p: Plan, u: number, v: number, w: number, d: number) {
  p.box(asphalt, u, 0.132, v, w, 0.064, d)
}
function car(p: Plan, x: number, z: number, c: string, yaw = 0) {
  const pos = (u: number, v: number) =>
    [x + u * cos(yaw) + v * sin(yaw), z + v * cos(yaw) - u * sin(yaw)] as const
  p.box('#343b3d', x, 0.53, z, 1.78, 0.32, 4.15, yaw)
  p.box(c, x, 0.84, z, 1.84, 0.57, 4.31, yaw)
  p.box('#40515a', x - 0.16 * sin(yaw), 1.32, z - 0.16 * cos(yaw), 1.68, 0.54, 2.08, yaw)
  p.box(c, x - 0.16 * sin(yaw), 1.64, z - 0.16 * cos(yaw), 1.7, 0.14, 2.06, yaw)
  for (const s of [-1, 1]) {
    const [sx, sz] = pos(0, s * 1.14 - 0.16)
    p.part('box', '#506971', sx, 1.335, sz, 1.67, 0.7, 0.38, yaw, -s * 0.72)
    const [mx, mz] = pos(s * 0.839, -0.23)
    p.box(c, mx, 1.33, mz, 0.072, 0.54, 0.1, yaw)
    const [fx, fz] = pos(0, s * 2.16)
    p.box('#444b4e', fx, 0.7, fz, 1.54, 0.17, 0.054, yaw)
    const [px, pz] = pos(0, s * 2.2)
    p.box('#edebd8', px, 0.73, pz, 0.48, 0.14, 0.06, yaw)
    for (const side of [-1, 1]) {
      const [lx, lz] = pos(0.64 * side, 2.164 * s)
      p.box(s > 0 ? '#fff7da' : '#a83e33', lx, 0.955, lz, 0.44, 0.185, 0.09, yaw)
    }
  }
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      p.part(
        'drum',
        '#2b3234',
        x + s * 0.88 * Math.cos(yaw) + k * 1.34 * Math.sin(yaw),
        0.54,
        z - s * 0.88 * Math.sin(yaw) + k * 1.34 * Math.cos(yaw),
        0.73,
        0.22,
        0.73,
        yaw,
        0,
        pi / 2,
      )
      const [cx, cz] = pos(s * 0.997, k * 1.34)
      p.part('drum', '#b4b9af', cx, 0.54, cz, 0.39, 0.043, 0.39, yaw, 0, pi / 2)
    }
}
function median(p: Plan, a: number, b: number, axis: number, vertical = false) {
  const r = random(Math.abs(a * 97))
  const location = (t: number, offset = 0) =>
    vertical ? ([axis + offset, t] as const) : ([t, axis + offset] as const)
  const [u, v] = location((a + b) / 2)
  const narrow = a === -222
  const radius = narrow ? 1.44 : 3.38,
    angle = vertical ? pi / 2 : 0
  // Short rounded end caps keep the turning space at the mapped cross streets.
  p.box(stone, u, 0.26, v, b - a - radius * 2, 0.25, radius * 2, angle)
  p.box('#86a75c', u, 0.39, v, b - a - radius * 2, 0.09, radius * 2 - 0.31, angle)
  for (const side of [-1, 1]) {
    const [x, z] = location(side < 0 ? a + radius : b - radius)
    p.part('drum', stone, x, 0.26, z, radius * 2, 0.25, radius * 2)
    p.part('drum', '#86a75c', x, 0.391, z, radius * 2 - 0.32, 0.095, radius * 2 - 0.32)
    const len = b - a - radius * 2
    const [x1, z1] = location((a + b) / 2, side * (radius + 0.57))
    p.box('#e7c578', x1, 0.186, z1, len, 0.021, 0.135, angle)
    for (let t = a + radius + 1.1; t < b - radius; t += 2.2) {
      const [x2, z2] = location(t, radius * side)
      p.box(
        Math.floor((t - a - radius) / 2.2) % 2 ? '#e4b456' : '#3c4346',
        x2,
        0.32,
        z2,
        2.16,
        0.28,
        0.23,
        angle,
      )
    }
    for (let t = a + radius + 1.6; t < b - radius; t += 8.64) {
      const [x2, z2] = location(t, side * 7.17)
      p.box('#e7e4da', x2, 0.184, z2, 3.02, 0.019, 0.135, angle)
    }
  }
  for (let t = a + 6.88, j = 0; t < b - 4; t += 13.6, j++) {
    const [x, z] = location(t)
    if (j % 3 === 0 || narrow) {
      p.part('drum', '#cab99c', x, 0.46, z, narrow ? 2.42 : 3.51, 0.09, narrow ? 2.42 : 3.51)
      p.palm(x, z, 5.48 + r() * 2.76)
      if (!narrow)
        for (let k = 0; k < 7; k++)
          p.part(
            'ball',
            k % 2 ? '#b9535b' : '#668641',
            x + 1.69 * sin(k * 0.898),
            0.79,
            z + 1.69 * cos(k * 0.898),
            1.36,
            1.1,
            1.16,
          )
    } else if (j % 3 === 1) {
      for (const s of [-1, 1]) {
        const [x1, z1] = location(t + s * 1.3)
        p.part('bush', '#49703e', x1, 1.92, z1, 2.09, 3.05, 2.09)
        p.part('bush', '#577f43', x1, 3.03, z1, 1.44, 2.49, 1.44)
      }
      for (const s of [-1, 1]) {
        const [x1, z1] = location(t, s * 1.95)
        p.box('#786344', x1, 0.69, z1, 5.29, 0.43, 0.82, angle)
      }
    } else {
      p.box('#537944', x, 1.14, z, 7.3, 1.29, 1.65, angle)
      for (const side of [-1, 1]) {
        const [x1, z1] = location(t + side * 4.2)
        p.part('bush', '#739448', x1, 1.09, z1, 1.85, 1.76, 1.95)
      }
    }
    if (t + 7 < b - 3 && j % 3 === 0) {
      const [lx, lz] = location(t + 6.86)
      if (narrow || j % 6 !== 0) p.lamp(lx, lz, angle)
      else {
        // Dropped opal globes beneath the square steel cap in the Green Belt photo.
        p.part('drum', onyx, lx, 2.62, lz, 0.18, 4.92, 0.18)
        p.box(onyx, lx, 5.16, lz, 2.73, 0.13, 2.47, angle)
        for (let k = 0; k < 8; k++) {
          const h = 4.16 + 0.25 * cos(k * 2.45)
          const x1 = lx + 1.08 * cos((k * pi) / 4),
            z1 = lz + 1.08 * sin((k * pi) / 4)
          p.part('drum', onyx, x1, (5.17 + h) / 2, z1, 0.047, 5.17 - h, 0.047)
          p.part('bush', trim, x1, h, z1, 0.44, 0.51, 0.44)
          p.part(
            'ball',
            k % 2 ? '#929584' : '#ccd1c3',
            lx + 1.49 * cos((k * pi) / 4),
            0.61,
            lz + 1.49 * sin((k * pi) / 4),
            0.82,
            0.69,
            0.81,
          )
        }
      }
    }
  }
}

const chalk = '#f0ece1',
  onyx = '#303333',
  walnut = '#624332',
  dryStone = '#c7b496'
const { sin, cos, hypot } = Math
type UV = [number, number]
function slab(p: Plan, path: UV[], h: number, color: string) {
  p.b.polygon(
    path.flatMap(([u, v]) => [...p.point(u, v)]),
    h,
    color,
  )
}
function topiary(p: Plan, x: number, z: number, scale: number) {
  p.part('drum', '#775e44', x, 0.66 * scale, z, 0.14 * scale, 1.32 * scale, 0.14 * scale)
  for (const s of [-1, 1])
    p.part(
      'box',
      '#745537',
      x + 0.23 * s * scale,
      1.11 * scale,
      z,
      0.08 * scale,
      0.88 * scale,
      0.09 * scale,
      0,
      0,
      -s * 0.63,
    )
  p.part('bush', '#527843', x, 1.61 * scale, z, 2.61 * scale, 1.01 * scale, 2.51 * scale)
  p.part('bush', '#638945', x, 1.87 * scale, z, 2.12 * scale, 0.85 * scale, 2.01 * scale)
}
function flowerPot(p: Plan, x: number, z: number, s: number) {
  p.part('drum', '#a17b5b', x, 0.35 + s * 0.23, z, 0.52 * s, 0.51 * s, 0.52 * s)
  p.part('drum', '#d5bd95', x, 0.35 + s * 0.46, z, 0.59 * s, 0.11 * s, 0.59 * s)
  p.part('bush', '#547b48', x, 0.37 + s * 0.8, z, 0.86 * s, 0.99 * s, 0.86 * s)
}
function pedestrian(p: Plan, x: number, z: number, color: string, a = 0) {
  for (const side of [-1, 1]) {
    p.box('#344657', x + side * 0.12 * cos(a), 0.51, z - side * 0.12 * sin(a), 0.17, 0.6, 0.23, a)
    p.box(color, x + side * 0.26 * cos(a), 1.19, z - side * 0.26 * sin(a), 0.13, 0.59, 0.23, a)
  }
  p.box(color, x, 1.14, z, 0.46, 0.83, 0.33, a)
  p.part('bush', '#a06c4c', x, 1.74, z, 0.37, 0.43, 0.38, a)
  p.part('ball', '#39312b', x, 1.86, z, 0.43, 0.27, 0.42, a)
}

function motorcycle(p: Plan, u: number, v: number, a: number) {
  const c = cos(a),
    s = sin(a)
  const pos = (x: number, z: number) => [u + x * c + z * s, v + z * c - x * s] as const
  for (const x of [-0.68, 0.68]) {
    const [dx, dz] = pos(x, 0)
    p.part('drum', onyx, dx, 0.53, dz, 0.67, 0.21, 0.67, a, pi / 2)
    p.part('drum', '#c5c9bd', dx, 0.53, dz, 0.47, 0.22, 0.47, a, pi / 2)
    p.part('box', onyx, dx - x * 0.21, 0.78, dz + x * 0.21, 0.077, 0.66, 0.08, a, 0, x * 0.55)
  }
  p.box('#833a35', u, 0.98, v, 1.14, 0.35, 0.36, a)
  p.box('#8e9899', u, 0.67, v, 0.57, 0.37, 0.33, a)
  p.box(onyx, u - 0.24 * c, 1.17, v + 0.24 * s, 0.77, 0.14, 0.45, a)
  p.box(onyx, u + 0.54 * c, 1.25, v - 0.54 * s, 0.11, 0.13, 0.81, a)
  p.part('drum', trim, u + 0.65 * c, 1.18, v - 0.65 * s, 0.26, 0.21, 0.26, a, 0, pi / 2)
}

// The Overture and Google height layers describe a deep western group and
// a shallower stepped block opposite it. Keep each volume independently sized.
function wing(
  p: Plan,
  u: number,
  v: number,
  w: number,
  d: number,
  h: number,
  wall: string,
  cap: string,
) {
  p.box(wall, u, h / 2, v, w, h, d)
  p.box('#aa9f8c', u, 0.48, v, w + 0.09, 0.35, d + 0.07)
  p.box(cap, u, h - 0.04, v, w + 0.49, 0.28, d + 0.48)
  p.box('#c3b5a4', u, h + 0.1, v, w - 0.26, 0.1, d - 0.26)
  for (const s of [-1, 1]) {
    p.box(wall, u + s * (w / 2 - 0.11), h + 0.37, v, 0.21, 0.62, d)
    p.box(wall, u, h + 0.37, v + s * (d / 2 - 0.11), w, 0.62, 0.21)
  }
}
function glazing(
  p: Plan,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  a: number,
  bays: number,
  frame = chalk,
) {
  const edge = (t: number, d: number) =>
    [u + t * cos(a) + d * sin(a), v - t * sin(a) + d * cos(a)] as const
  p.box(frame, u, y, v, w + 0.31, h + 0.36, 0.23, a)
  const [x, z] = edge(0, 0.13)
  p.box(glass, x, y, z, w, h, 0.17, a)
  for (let j = 0; j <= bays; j++) {
    const [a1, a2] = edge(-w / 2 + (j * w) / bays, 0.235)
    p.box(frame, a1, y, a2, 0.079, h + 0.15, 0.094, a)
  }
  const [u1, v1] = edge(0, 0.234)
  p.box(frame, u1, y + h * 0.24, v1, w + 0.12, 0.076, 0.11, a)
  p.box(frame, u1, y - h * 0.5 - 0.092, v1, w + 0.52, 0.16, 0.44, a)
}
function solar(p: Plan, u: number, y: number, v: number, cols: number, rows: number) {
  for (const dx of [-1, 1]) p.box(onyx, u + dx * cols * 0.41, y + 0.46, v, 0.084, 0.92, rows * 2.16)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = u + (i - (cols - 1) / 2) * 1.25,
        z = v + (j - (rows - 1) / 2) * 2.19
      p.part('box', '#99a5a8', x, y + 0.95, z, 1.22, 0.12, 2.21, 0, 0.26)
      p.part('box', '#344e65', x, y + 1.04, z, 1.147, 0.075, 2.14, 0, 0.26)
    }
}
function mumty(p: Plan, u: number, y: number, v: number, w: number) {
  p.box(chalk, u, y + 1.31, v, w, 2.52, 3.61)
  p.box('#dad0bd', u, y + 2.6, v, w + 0.52, 0.24, 4.01)
  glazing(p, u, y + 1.37, v - 1.87, w * 0.59, 1.48, pi, 3, '#a99c89')
  p.part('drum', '#447691', u + w * 0.22, y + 3.23, v, 1.05, 1.02, 1.05)
  p.part('drum', '#315775', u + w * 0.22, y + 3.79, v, 0.71, 0.12, 0.71)
}
function officeAndMarket(p: Plan) {
  const { box, part, label, plant } = p
  const r = random(712)
  // The photo shows pale cement façades, a green shop fascia on a black
  // truss, small adjacent kiosks and a taller stair tower above the roof.
  box('#c6c1b5', -192, 0.139, -43, 37, 0.21, 65.6)
  box('#c9c1ae', -131, 0.142, -43, 38, 0.22, 65.72)
  wing(p, -197.7, -62.62, 13.09, 21.15, 7.73, '#eae3d5', '#c4ac94')
  wing(p, -184, -64.2, 14.04, 15.96, 6.47, '#ddceba', chalk)
  wing(p, -182.7, -53.71, 11.05, 4.87, 3.69, '#c3b09d', '#ad967e')
  wing(p, -197.6, -36.12, 13.41, 30.98, 7.04, '#cab29b', chalk)
  wing(p, -182.49, -31.58, 15.77, 16.43, 6.85, '#e8e1d6', '#a1856c')
  wing(p, -186.92, -20.19, 6.11, 6.22, 3.24, '#e8dfc9', chalk)
  mumty(p, -197.42, 7.73, -60.4, 7.03)
  mumty(p, -187.26, 6.85, -36.33, 4.16)
  solar(p, -197.44, 7.73, -67.3, 7, 3)
  solar(p, -197.74, 7.04, -33, 6, 4)
  // Short rooftop shade over the west service terrace, supported by
  // the stair wall and a pair of slender posts.
  for (const u of [-189.5, -179.98]) box(onyx, u, 7.79, -59.1, 0.12, 2.51, 0.12)
  for (let i = 0; i < 14; i++) box('#95775b', -189.74 + i * 0.78, 9.11, -61.23, 0.3, 0.22, 5.17)
  for (const v of [-59.1, -63.29]) box(onyx, -184.64, 8.94, v, 10.44, 0.18, 0.16)
  for (const u of [-189.5, -179.98]) box(onyx, u, 7.79, -63.29, 0.12, 2.51, 0.12)
  for (const u of [-197.21, -193.84]) {
    box('#bfb6a6', u, 7.48, -45.32, 2.38, 0.86, 2.01)
    box('#e8e6db', u, 7.94, -45.32, 2.47, 0.16, 2.14)
    part('drum', '#4d5656', u, 8.04, -45.32, 1.63, 0.1, 1.63)
    for (let i = 0; i < 4; i++) box('#a7adab', u, 8.12, -45.32, 1.4, 0.072, 0.12, (i * pi) / 4)
  }
  for (const level of [2.2, 5.72]) {
    for (const x of [-201.07, -197.63, -194.2]) glazing(p, x, level, -20.54, 2.08, 1.95, 0, 2)
    for (let i = 0; i < 5; i++) glazing(p, -204.41, level, -25.4 - i * 8.28, 4.58, 1.61, -pi / 2, 3)
  }
  glazing(p, -197.7, 2.1, -73.23, 11.43, 2.68, pi, 6, onyx)
  glazing(p, -197.7, 5.77, -73.23, 10.6, 1.99, pi, 5)
  box(onyx, -197.7, 3.59, -74.18, 13.82, 0.21, 2.17)
  box('#33644c', -197.7, 4.05, -75.21, 13.81, 1.12, 0.16)
  label('MENU', -197.7, 4.12, -75.33, 4.25, 0.96, pi, '#33644c', trim)
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const u = -197.7 + side * (3.1 + i * 1.37)
      part('disk', chalk, u, 4.12, -75.33, 0.85, 0.13, 0.85, 0, pi / 2)
      part('drum', i % 2 ? '#97533c' : '#d9a859', u, 4.12, -75.42, 0.63, 0.1, 0.63, 0, pi / 2)
      part('box', onyx, u, 3.12, -74.29, 0.08, 0.08, 2.11, 0, 0.37)
    }
  for (let i = 0; i < 3; i++) {
    const x = -188.69 + i * 4.67
    box(i === 1 ? '#958472' : chalk, x, 1.89, -73.44, 4.62, 3.38, 2.63)
    glazing(p, x, 1.84, -74.77, 3.49, 2.2, pi, 3, i === 1 ? onyx : chalk)
    box(i === 0 ? '#6f805b' : '#b9a389', x, 3.28, -74.92, 4.67, 0.54, 0.29)
    glazing(p, x, 5.14, -72.24, 2.7, 1.51, pi, 2)
    flowerPot(p, x - 1.98, -75.21, 0.85)
  }
  // Office portico on the short spur. Screen, glass corner and recessed court.
  glazing(p, -176.9, 1.97, -62.67, 10.51, 2.41, pi / 2, 6)
  glazing(p, -176.9, 5.04, -62.67, 9.17, 1.67, pi / 2, 5)
  box('#7e674e', -175.71, 3.53, -62.7, 2.84, 0.26, 12.46)
  for (const v of [-68, -62.7, -57.4]) box(chalk, -174.53, 1.8, v, 0.38, 3.55, 0.41)
  box('#455f51', -176.58, 3.41, -62.7, 0.4, 0.91, 9.54)
  label('ABDULLAH GARDENS', -176.33, 3.43, -62.7, 9.21, 0.74, pi / 2, '#455f51', trim)
  for (const v of [-68, -57.1]) flowerPot(p, -173.99, v, 1.25)
  for (let j = 0; j < 3; j++) {
    const u = -186.78 + j * 4.79
    glazing(p, u, 1.92, -39.84, 3.95, 2.61, pi, 3, onyx)
    glazing(p, u, 5.29, -39.84, 3.17, 1.92, pi, 2)
  }
  for (const y of [2.1, 5.38]) {
    glazing(p, -174.54, y, -30.67, 9.71, 2.33, pi / 2, 6)
    glazing(p, -179.62, y, -23.3, 7.64, 1.91, 0, 4)
  }
  box(chalk, -181.29, 3.67, -40.44, 16.92, 0.36, 2.49)
  box(chalk, -173.94, 3.67, -31, 2.1, 0.37, 16.72)
  for (let j = 0; j < 10; j++) box('#715343', -174, 3.66, -37.69 + j * 0.27, 0.79, 6.44, 0.12)
  for (const v of [-18.54, -15.04, -11.96]) plant(-199, v, 4 + r() * 2.17, r)
  glazing(p, -186.91, 1.93, -17.02, 4.29, 1.94, 0, 3)
  glazing(p, -182.82, 2.06, -51.17, 7.94, 2.19, 0, 5)
  box('#a4a18f', -207.52, 0.28, -45.27, 3.85, 0.19, 56.9)
  for (let j = 0; j < 6; j++) {
    const v = -70.62 + j * 10.11
    plant(-207.62, v, 4.27 + r() * 2.53, r)
    box('#557c49', -207.64, 0.67, v + 3.48, 1.48, 0.84, 4.94)
  }

  // Opposite wing steps back twice, opening a planted court on the inside.
  wing(p, -127.12, -58.89, 19.82, 15.6, 4.9, '#c1b7a8', '#66757a')
  wing(p, -129.17, -39.42, 23.73, 23.04, 6.32, '#d6d3cb', chalk)
  wing(p, -139.73, -61.96, 5.17, 9.32, 4.04, onyx, chalk)
  wing(p, -120.72, -20.69, 6.05, 13.91, 3.51, '#d8cfb9', '#a38e7c')
  mumty(p, -123.22, 6.32, -44.75, 5.11)
  solar(p, -130.69, 4.9, -59.21, 6, 3)
  // Recessed clerestory and wrapped screens at the change in roof height.
  glazing(p, -129.12, 5.95, -50.99, 17.82, 0.77, pi, 10, onyx)
  for (const x of [-134.2, -124.42]) {
    box('#b8a892', x, 6.84, -36.04, 3.9, 0.96, 5.1)
    part('box', '#6b8a94', x, 7.4, -36.04, 3.76, 0.15, 4.9, 0, 0.1)
    for (let j = 0; j < 4; j++)
      part('box', chalk, x - 1.8 + j * 1.2, 7.53, -36.04, 0.13, 0.15, 5, 0, 0.1)
  }
  glazing(p, -139.74, 2.24, -66.68, 3.64, 2.89, pi, 2)
  glazing(p, -126.92, 2.52, -66.74, 17.12, 3.14, pi, 8, onyx)
  for (const x of [-135.48, -130.78, -126.32, -121.85, -117.57]) {
    box(chalk, x, 2.46, -68.05, 0.48, 4.71, 0.54)
    flowerPot(p, x - 0.68, -68.53, 0.92)
  }
  box(chalk, -126.58, 4.79, -67.68, 20.76, 0.51, 2.82)
  for (let j = 0; j < 9; j++) box('#9b7d59', -141.79 + j * 0.52, 4.69, -67.72, 0.22, 0.42, 2.17)
  for (const v of [-60, -53, -46, -39, -32]) glazing(p, -117.13, 2.53, v, 3.5, 1.5, pi / 2, 3)
  for (const v of [-46, -39, -32]) glazing(p, -117.23, 5.04, v, 3.31, 1.19, pi / 2, 3)
  for (let i = 0; i < 3; i++) {
    const x = -137.7 + i * 7.08
    box('#aa9e87', x, 0.38, -71.47, 4.92, 0.32, 1.38)
    box('#679157', x, 0.81, -71.47, 4.58, 0.59, 1.18)
    topiary(p, x, -71.47, 1.14)
  }
  box('#8eab66', -114.77, 0.24, -41.03, 2.66, 0.14, 53.1)
  for (let i = 0; i < 5; i++) plant(-114.76, -61.53 + i * 10.89, 4.85 + r() * 1.64, r)
  for (const v of [-47.8, -41.43, -34.91, -28.21]) box(chalk, -146.65, 0.269, v, 4.81, 0.042, 0.11)
  for (const level of [1.98, 4.97]) {
    glazing(p, -141.12, level, -39, 18.06, 1.99, -pi / 2, 10)
    for (const x of [-137.83, -131.81, -125.93]) glazing(p, x, level, -27.84, 3.48, 1.99, 0, 3)
  }
  box(onyx, -142.23, 3.59, -38.67, 2.83, 0.23, 19.78)
  for (const v of [-47.37, -42.93, -38.51, -34.06, -29.65])
    box('#c5ad96', -143.37, 1.9, v, 0.29, 3.43, 0.29)
  for (const v of [-16.74, -20.95, -25.14]) glazing(p, -123.82, 1.9, v, 2.5, 1.59, -pi / 2, 2)
  box('#91a960', -134, 0.26, -19.94, 18.61, 0.13, 12.04)
  for (let j = 0; j < 5; j++) {
    plant(-141 + j * 3.34, -15.68, 3.8 + 2.5 * r(), r)
    topiary(p, -141 + j * 3.41, -23.84, 0.86 + r() * 0.33)
  }
  for (let j = 0; j < 6; j++) {
    const v = -63.23 + j * 6.43
    if (j > 2) car(p, -146.78, v, '#dedfd4', pi / 2)
    else flowerPot(p, -143.48, v, 1.18)
  }
  car(p, -186.74, -44.69, '#f4efe1', pi / 2)
  car(p, -179.46, -44.43, '#616868', pi / 2)
  for (const v of [-68, -32, -19]) p.lamp(-148.79, v, pi / 2)
}

// The north spur finishes in a parking court at the office. Keep the
// transverse public road behind the market separate from this cul-de-sac.
function officeCourt(p: Plan) {
  const { box, part } = p
  box('#b1ab9e', -162, 0.115, -37.64, 24.4, 0.117, 55.56)
  for (let j = 0; j < 14; j++) {
    const z = -65.34 + j * 3.91
    box('#a59f91', -162, 0.18, z, 19.84, 0.008, 0.042)
    for (let k = 0; k < 3; k++)
      box('#a59f91', -169.46 + k * 6.63 + 1.5 * (j % 2), 0.18, z + 1.96, 0.036, 0.008, 3.89)
  }
  for (const side of [-1, 1]) {
    const u = -162 + side * 11.21
    for (const [v, d] of [
      [-59.16, 11.57],
      [-25.39, 30.06],
    ]) {
      box('#d2c8b9', u, 0.21, v, 2.32, 0.2, d)
      box('#938675', u - side * 1.07, 0.287, v, 0.18, 0.18, d)
      for (let j = 0; j < d; j += 1.28) box('#b5a696', u, 0.315, v - d / 2 + j, 2.17, 0.018, 0.042)
    }
    for (const v of [-55.16, -32.2, -17.73]) {
      part('disk', '#ae967d', u, 0.36, v, 2.35, 0.21, 2.35)
      part('disk', '#7c984a', u, 0.49, v, 2, 0.13, 2)
      p.palm(u, v, 5.82 + side * 0.41)
    }
  }
  box('#b9ac97', -162, 0.27, -70.55, 24.1, 0.23, 10.37)
  box('#d6c9b6', -162, 0.81, -74.69, 24.08, 1.06, 0.35)
  box(chalk, -162, 1.39, -74.69, 24.26, 0.11, 0.45)
  for (let i = 0; i < 6; i++) {
    const x = -172.02 + 4.02 * i
    box('#6d8a4c', x, 0.64, -69.92, 3.92, 0.52, 6.99)
    topiary(p, x, -69.49, 1.36)
    box('#476542', x, 1.29, -72.97, 3.85, 1.61, 0.87)
  }
  for (let j = 0; j <= 6; j++) box(chalk, -171.52 + j * 3.17, 0.185, -61.63, 0.091, 0.014, 5.72)
  for (const [x, colour] of [
    [-169.94, '#f0ead8'],
    [-166.76, '#5f747e'],
    [-157.26, '#b2b4a8'],
  ] as const)
    car(p, x, -61.91, colour, pi)
  car(p, -156.63, -28.56, '#596a70')
  car(p, -146.41, -59.19, '#f4f3ee', -0.08)
  pedestrian(p, -172.8, -36.81, '#4c536c', pi / 2)
}

// The two turns into the entrance apron flank the 10 m connector to Canal Road.
function forecourt(p: Plan) {
  const { box, part } = p
  box('#a29c91', -230.49, 0.137, 2.74, 22.54, 0.084, 22.1)
  for (let i = 0; i < 8; i++) {
    const x = -240.07 + i * 2.74
    box('#938b7e', x, 0.182, 2.74, 0.038, 0.008, 21.97)
    for (let j = 0; j < 7; j++)
      box('#938b7e', x + 1.37, 0.182, -6.12 + j * 2.92 + 0.82 * (i % 2), 2.74, 0.008, 0.038)
  }
  for (const side of [-1, 1]) {
    const z = side < 0 ? -8.34 : 13.79
    const radius = side < 0 ? 4.25 : 3.05
    const edge = z + side * radius
    const corner = -241 + radius
    const arc: UV[] = []
    for (let i = 0; i <= 9; i++) {
      const a = (i * pi) / 18
      arc.push([corner - radius * cos(a), edge - side * radius * sin(a)])
    }
    slab(p, [[-241, z], ...arc], 0.178, asphalt)
    slab(p, [[corner, edge], ...arc], 0.291, '#c9b9a0')
    // A kerb round each inside corner, tangential to both streets.
    for (let i = 0; i < 9; i++) {
      const a = ((i + 0.5) * pi) / 18
      const x = corner - radius * cos(a),
        v = edge - side * radius * sin(a)
      box(i % 2 ? '#4c4641' : '#d3ad54', x, 0.285, v, radius * 0.18, 0.25, 0.24, -side * (a - pi / 2))
    }
    const start = side < 0 ? -224.6 : -224.7
    box('#c9b9a0', (corner - 233.3) * 0.5, 0.23, z + side * 1.15, -233.3 - corner, 0.19, 2.24)
    box('#c9b9a0', start + 6.89, 0.23, z + side * 1.15, 13.78, 0.19, 2.24)
    for (let i = 0; i < 18; i++) {
      const x = -236.07 + 1.42 * i
      if (x < -233.49 || x > -224.5) box(i % 2 ? '#d3ad54' : '#434744', x, 0.286, z, 1.41, 0.24, 0.23)
    }
    // Curbside planting stays outside the tower and the neighbouring plots.
    for (const x of [-221.87, -214.83]) {
      part('drum', '#b5aa96', x, 0.34, z + side * 1.12, 1.81, 0.27, 1.81)
      part('drum', '#71904d', x, 0.51, z + side * 1.12, 1.55, 0.11, 1.55)
      p.palm(x, z + side * 1.12, 5.65 + 0.48 * side, side < 0 ? 0.44 : 0.6)
    }
    box('#5a773f', -218.29, 0.73, z + side * 1.12, 4.72, 0.8, 1.23)
    for (let j = 0; j < 5; j++)
      box('#e7bd68', -210.26 + 0.59 * j, 0.184, 2.61 + side * 6.48, 0.28, 0.015, 8.03)
  }
  box('#e7ddc7', -235.32, 0.192, -2.47, 0.23, 0.017, 4.96)
  box('#e7ddc7', -223.15, 0.192, 7.44, 0.23, 0.017, 4.86)
  box('#c4b9a7', -238.59, 0.22, -41.19, 4.35, 0.17, 56.96)
  for (let i = 0; i < 40; i++)
    box(i % 2 ? '#d3ad54' : '#42464a', -240.97, 0.28, -13.34 - i * 1.43, 0.24, 0.25, 1.42)
  for (let j = 0; j < 5; j++) {
    const z = -20.38 - j * 11.23
    box('#648044', -238.64, 0.48, z, 2.75, 0.45, 7.17)
    topiary(p, -238.67, z, 1.25)
    if (j % 2 === 0) p.lamp(-238.61, z - 4.77, pi / 2)
  }
}

export function abdullah(b: Batch) {
  const site = frame(b, -229, 2.6)
  officeAndMarket(site)
  officeCourt(site)
  forecourt(site)
  // Rotate only the gate module. From the outside the viewer now looks
  // along +u. The vertical fins stand on the left (−v), lettering on +v.
  const p = frame(b, -162, -48, bearing + pi / 2)
  const { box, part, label } = p
  const blonde = '#dfcc9e',
    dark = '#392f28',
    ink = '#2c2926',
    white = '#fff6d9'
  // Canopy blades have dark edges and blonde wood returns, set on a thin soffit.
  box('#655445', -159.69, 6.35, -47.51, 19.83, 0.25, 7.22)
  for (let i = 5; i < 54; i++) {
    const u = -171.17 + i * 0.408
    box(dark, u, 6.89, -47.61, 0.24, 1.2, 7.84)
    box(blonde, u, 7.49, -47.61, 0.18, 0.039, 7.94)
    for (const face of [-1, 1]) box(blonde, u, 6.89, -47.61 + face * 3.95, 0.19, 1.15, 0.078)
    if (i >= 49) {
      for (const face of [-1, 1]) {
        box(ink, u, 3.24, -47.61 + face * 3.42, 0.24, 6.48, 1.06)
        box(blonde, u, 3.18, -47.61 + face * 3.95, 0.19, 6.39, 0.078)
      }
    }
  }
  for (const v of [-51.55, -43.68]) {
    box('#e0c99f', -150.67, 4.31, v, 2.01, 0.95, 0.18)
    box(dark, -150.67, 0.48, v, 2.37, 0.69, 0.67)
  }
  // A broad limestone return on the lettered end. Offset the joints.
  const x = -172.14
  box(dryStone, x, 4.12, -47.45, 5.53, 8.19, 7.69)
  for (let j = 0; j < 24; j++) {
    const y = 0.43 + j * 0.327
    const mid = x + (((j * 17) % 7) - 3) * 0.48
    const shade = ['#cfbb9b', '#d3bfa1', '#d8c6a5', '#cfbc9e']
    for (const face of [-1, 1]) {
      const v = -47.45 + face * 3.88
      box(shade[j % 4], (x - 2.77 + mid) * 0.5, y, v, mid - x + 2.76, 0.316, 0.119)
      box(shade[(j + 1) % 4], (mid + x + 2.77) * 0.5, y, v, x + 2.76 - mid, 0.316, 0.119)
    }
  }
  for (const face of [-1, 1]) {
    const v = -47.45 + face * 4.01,
      a = face > 0 ? 0 : pi
    part('disk', white, x, 5.25, v, 1.46, 0.1, 1.46, 0, pi / 2)
    part('disk', '#33745c', x, 5.25, v + face * 0.08, 1.28, 0.1, 1.28, 0, pi / 2)
    label('AG', x, 5.25, v + face * 0.143, 1.02, 0.69, a, '#33745c', white)
    for (const [text, y] of [
      ['ABDULLAH', 4.08],
      ['GARDENS', 3.27],
    ] as const) {
      box('#ae906c', x, y, v, 5.29, 0.79, 0.18)
      label(text, x, y, v + face * 0.095, 5.23, 0.8, a, '#bda17d', white)
    }
  }
  // One central projecting kiosk, checkerboard kerb and round feature above.
  box('#7f7667', -162, 0.41, -48.71, 4.51, 0.5, 8.56)
  for (let j = 0; j < 16; j++)
    box(j % 2 ? chalk : '#716959', -164.09 + 0.28 * j, 0.47, -53.02, 0.26, 0.24, 0.13)
  box('#494138', -162, 3.29, -47.17, 3.75, 6.52, 2.02)
  box('#494138', -162, 5.11, -49.34, 3.75, 2.59, 2.53)
  box(walnut, -162, 2.06, -49.35, 3.39, 3.22, 3.97)
  for (const side of [-1, 1]) {
    box('#cdb598', -162 + side * 1.73, 2.13, -49.69, 0.16, 1.24, 2.12)
    box('#abc6bd', -162 + side * 1.84, 2.13, -49.69, 0.09, 1.09, 1.89)
    box('#f4cc7a', -162 + side * 1.73, 5.18, -50.67, 0.21, 0.54, 0.22)
    box('#c8d4ce', -162 + side * 0.53, 2.06, -51.39, 1.04, 1.14, 0.12)
  }
  for (const dx of [-1.11, 0.14, 1.11]) box(white, -162 + dx, 2.06, -51.47, 0.074, 1.29, 0.19)
  for (const y of [1.44, 2.66]) box(white, -162, y, -51.48, 2.29, 0.084, 0.16)
  box(dark, -162, 3.61, -49.75, 4.21, 0.27, 4.47)
  box('#f1dfbc', -162, 3.78, -49.75, 4.32, 0.1, 4.6)
  box('#493d36', -162, 3.9, -49.75, 4.49, 0.16, 4.73)
  part('disk', '#c5974c', -162, 5.17, -50.69, 2.32, 0.2, 2.32, 0, pi / 2)
  part('disk', white, -162, 5.17, -50.81, 2.13, 0.09, 2.13, 0, pi / 2)
  // Abstract gilded tracery in the medallion.
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    part(
      'box',
      '#b48944',
      -162 + 0.48 * cos(a),
      5.17 + 0.48 * sin(a),
      -50.88,
      0.79,
      0.055,
      0.05,
      0,
      0,
      a + 0.45,
    )
  }
  // Partly open slatted gates across the two passages.
  for (const side of [-1, 1]) {
    const start = side < 0 ? 6.14 : 6.21
    const count = side < 0 ? 8 : 25
    for (const y of [0.37, 1.14, 2.52])
      box(ink, -162 + side * (start + count * 0.075), y, -47.34, count * 0.15, 0.086, 0.12)
    for (let i = 0; i <= count; i++)
      box(ink, -162 + side * (start + i * 0.15), 1.46, -47.34, 0.059, 2.27, 0.085)
    for (let i = 0; i < 4; i++) flowerPot(p, -162 + side * 8.54, -51 - i * 1.13, 0.86)
  }
  car(p, -167.28, -55.77, '#edece8', pi - 0.11)
  car(p, -157.42, -38.7, '#83a0a1')
  motorcycle(p, -154.88, -56.84, 0.38)
  motorcycle(p, -153.97, -58.75, 0.38)
  pedestrian(p, -154.62, -54.18, '#344356')
  pedestrian(p, -157.76, -46.73, '#2c3f58')
  pedestrian(p, -173.54, -56.19, '#b4a48e')
}

// A pointed opening with two curved shoulders, bounded by masonry trim.
function arch(
  p: Plan,
  u: number,
  v: number,
  y: number,
  w: number,
  h: number,
  a: number,
  screen = false,
) {
  const [x, z] = p.point(u, v),
    ang = p.rotation + a
  function point(dx: number, dy: number, d: number): [number, number, number] {
    return [x + dx * cos(ang) + d * sin(ang), y + dy, z - dx * sin(ang) + d * cos(ang)]
  }
  for (const [scale, depth, c] of [
    [1.14, 0.04, '#c5bcaf'],
    [1.065, 0.075, '#f8f4ec'],
    [1, 0.106, screen ? '#8a918c' : '#40575a'],
  ] as const) {
    const span = (w * scale) / 2,
      base = h - w * 0.59
    const contour = [point(-span, 0, depth), point(span, 0, depth)]
    for (let j = 0; j <= 16; j++) {
      const t = j / 8 - 1
      contour.push(
        point(-span * sin((t * pi) / 2), base + span * 1.18 * (1 - Math.abs(t)) ** 0.81, depth),
      )
    }
    const center = point(0, h * 0.45, depth)
    for (let i = 0; i < contour.length; i++)
      p.b.tri(center, contour[i], contour[(i + 1) % contour.length], c)
  }
  if (screen) {
    for (let j = -3; j <= 3; j++) {
      const x = j * w * 0.129,
        d = h - w * 0.58 * (1 - (1 - (Math.abs(Math.asin((2 * x) / w)) * 2) / pi) ** 0.81)
      p.box(
        chalk,
        u + x * cos(a) + 0.14 * sin(a),
        y + d / 2,
        v - x * sin(a) + 0.14 * cos(a),
        0.087,
        d,
        0.074,
        a,
      )
    }
    for (let j = 1; j < 9; j++) {
      const dy = (h * j) / 9,
        t = Math.max(0, (dy - h + w * 0.59) / (w * 0.59))
      p.box(chalk, u + 0.15 * sin(a), y + dy, v + 0.15 * cos(a), w * cos((t * pi) / 2), 0.081, 0.079, a)
    }
  } else {
    p.box('#bfbdb0', u + 0.14 * sin(a), y + h * 0.5, v + 0.14 * cos(a), 0.087, h, 0.075, a)
    p.box('#bfbdb0', u + 0.14 * sin(a), y + h * 0.52, v + 0.14 * cos(a), w, 0.098, 0.076, a)
  }
}

function mosque(p: Plan) {
  const { part, box, point } = p
  const green = '#325b5a',
    relief = '#d5cabc',
    linen = '#faf7ef',
    edge = '#988878'
  // OSM's narrow eastern wing, and the wider hall visible in the height raster.
  box('#d4c9b6', -19.19, 0.33, 141.15, 35.14, 0.51, 31.7)
  box('#ebe8de', -24.89, 3.21, 137.82, 21.62, 6.38, 20.48)
  box('#e8e3d7', -7.47, 2.64, 145.89, 10.71, 5.2, 21.84, 0.054)
  box(edge, -7.47, 5.38, 145.89, 11.03, 0.31, 22.22, 0.054)
  box('#eee9dd', -7.47, 5.63, 145.89, 11.1, 0.24, 22.34, 0.054)
  box('#cbc1ac', -7.3, 5.77, 145.69, 10.05, 0.11, 21.04, 0.054)
  for (const side of [-1, 1]) {
    box(linen, -7.47 + side * 5.34, 6.08, 145.89 - side * 0.288, 0.24, 0.69, 21.86, 0.054)
    box(edge, -7.47 + side * 5.34, 6.44, 145.89 - side * 0.288, 0.34, 0.12, 21.96, 0.054)
  }
  for (let j = 0; j < 5; j++) {
    const v = 137.5 + j * 3.7
    box('#b7ae9f', -7.47 + (v - 145.89) * 0.054, 5.83, v, 10.37, 0.06, 0.075, 0.054)
  }
  box(chalk, -6.38, 3.17, 130.62, 7.89, 6.24, 9.18)
  box(edge, -6.38, 6.32, 130.62, 8.13, 0.25, 9.4)
  for (let i = -1; i <= 1; i++) {
    arch(p, -6.39 + i * 2.24, 125.98, 1.32, 1.38, 3.96, pi)
    arch(p, -2.38, 130.92 + i * 2.49, 1.26, 1.51, 3.86, pi / 2)
  }
  for (const s of [-1, 1]) {
    box(linen, -24.89, 6.61, 137.82 + s * 10.24, 21.8, 1.38, 0.53)
    box(edge, -24.89, 7.29, 137.82 + s * 10.24, 22.08, 0.15, 0.76)
    box(green, -24.89, 5.94, 137.82 + s * 10.4, 21.96, 0.14, 0.43)
    box(linen, -24.89 + s * 10.81, 6.61, 137.82, 0.53, 1.14, 20.54)
    box(edge, -24.89 + s * 10.81, 7.21, 137.82, 0.72, 0.13, 20.63)
    for (let k = -2; k <= 2; k++) {
      arch(p, -24.89 + s * 10.83, 137.82 + k * 3.98, 1.22, 1.67, 3.78, (s * pi) / 2)
      if (k !== 0) arch(p, -24.89 + k * 3.9, 137.82 + s * 10.28, 0.96, 1.79, 3.83, s > 0 ? 0 : pi)
    }
    for (let j = -2; j <= 2; j++) {
      const u = -24.89 + j * 3.9
      for (const d of [-1, 1]) box(green, u + d * 1.37, 3.28, 137.82 + s * 10.32, 0.11, 5.21, 0.16)
    }
    box(linen, -24.89, 4, 137.82 + s * 10.61, 5.46, 7.96, 0.68)
    for (const h of [5.8, 6.24, 7.25, 7.93])
      box(h === 6.24 ? green : relief, -24.89, h, 137.82 + s * 10.98, 5.74, 0.19, 0.23)
    arch(p, -24.89, 137.82 + s * 10.97, 0.63, 3.23, 4.72, s > 0 ? 0 : pi)
  }
  for (let k = 0; k < 5; k++)
    arch(p, -2.08 + (137.5 + 4 * k - 145.89) * 0.054, 137.5 + 4 * k, 1.24, 1.78, 3.28, pi / 2 + 0.054)
  // A low white screen and open portico on the street side.
  box('#eae5da', -25.36, 1.71, 156.41, 22.55, 2.72, 0.39)
  box(edge, -25.36, 3.14, 156.41, 22.7, 0.16, 0.54)
  for (let j = 0; j < 8; j++) {
    const u = -35.23 + j * 2.81
    arch(p, u, 156.64, 0.84, 1.87, 1.98, 0, true)
    if (j % 2 === 0) topiary(p, u, 155.2, 0.88)
  }
  box(chalk, -11.68, 2.51, 153.27, 5.98, 4.88, 6.84)
  box('#524d44', -11.58, 1.98, 157.21, 4.18, 2.93, 0.19)
  for (const side of [-1, 1]) {
    box(relief, -11.58 + side * 2.2, 1.98, 157.31, 0.21, 3.28, 0.29)
    box('#6d5a4a', -11.58 + side * 1.76, 1.98, 157.35, 0.47, 2.91, 0.19)
  }
  box(linen, -11.66, 4.51, 156.92, 6.44, 1.67, 0.69)
  p.label('جامع مسجد', -11.66, 4.51, 157.29, 4.86, 1.14, 0, linen, '#93692f')
  box(edge, -11.66, 5.4, 156.91, 6.62, 0.18, 0.79)
  for (let j = 0; j < 3; j++) arch(p, -7.57 + j * 2.28, 156.87 - j * 0.123, 0.97, 1.48, 2.96, 0.054)
  for (let j = 0; j < 7; j++) box('#bdb39e', -34.73 + j * 3.33, 0.61, 152.68, 0.049, 0.07, 6.71)
  for (const u of [-34.21, -28.5, -22.79, -17.08]) {
    box('#b7b9b1', u, 2.35, 154.35, 0.086, 3.85, 0.086)
    box('#b7b9b1', u, 4.17, 151.62, 0.084, 0.085, 5.68)
    part('drum', edge, u, 3.83, 151.6, 0.07, 0.65, 0.07)
    part('disk', edge, u, 3.48, 151.6, 0.67, 0.09, 0.67)
  }
  box('#b7b9b1', -25.65, 4.15, 154.35, 17.4, 0.12, 0.12)
  // Multi-ring curved dome. The darker meridians leave visible ribs in daylight.
  const u = -24.85,
    v = 138.49
  const [cx, cz] = point(u, v)
  box(linen, u, 7.44, v, 9.8, 2.38, 9.8)
  part('drum', linen, u, 8.86, v, 10.46, 1.26, 10.46)
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    for (let j = 0; j < 3; j++)
      for (let k = 0; k <= j; k++) {
        const t = (k - j / 2) * 0.76
        part(
          'drum',
          green,
          u + 4.94 * sin(a) + t * cos(a),
          8.33 - j * 0.49,
          v + 4.94 * cos(a) - t * sin(a),
          0.36,
          0.09,
          0.39,
          a,
          pi / 2,
        )
      }
  }
  part('disk', green, u, 10.22, v, 8.73, 1.72, 8.73)
  for (const y of [9.45, 10.27, 11.03]) part('disk', '#264647', u, y, v, 8.96, 0.13, 8.96)
  const rings = [
    [11, 4.33],
    [11.89, 4.27],
    [12.67, 4.08],
    [13.39, 3.7],
    [14.1, 3.05],
    [14.73, 2.21],
    [15.38, 1.13],
    [15.97, 0.26],
  ]
  const at = (a: number, i: number): [number, number, number] => [
    cx + sin(a) * rings[i][1],
    rings[i][0],
    cz + cos(a) * rings[i][1],
  ]
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20
    part('drum', '#274849', u + 4.326 * sin(a), 9.91, v + 4.326 * cos(a), 0.22, 0.51, 0.22)
    for (let j = 1; j < rings.length; j++) {
      const a1 = a + 0.012
      p.b.quad(at(a, j - 1), at(a1, j - 1), at(a1, j), at(a, j), '#1e4647')
      p.b.quad(at(a1, j - 1), at(a + pi / 20, j - 1), at(a + pi / 20, j), at(a1, j), green, 0.9)
    }
  }
  finial(p, u, v, 15.8)
  // Single slender minaret with two galleries and a spiral stair.
  const x = -34.01,
    z = 146.35
  box(linen, x, 5.94, z, 2.81, 11.87, 2.81)
  for (let j = 0; j < 4; j++) {
    const a = (j * pi) / 2
    arch(p, x + 1.416 * sin(a), z + 1.416 * cos(a), 8.36, 0.89, 2.16, a)
    box(relief, x + 1.22 * sin(a), 8.71, z + 1.22 * cos(a), 1.29, 0.14, 1.15, a)
  }
  for (let j = 0; j < 4; j++)
    box(j % 2 ? linen : relief, x, 11.3 + j * 0.19, z, 3 + j * 0.24, 0.21, 3 + j * 0.24)
  part('disk', linen, x, 15.09, z, 2.23, 6.32, 2.23)
  for (let j = 0; j < 5; j++) part('disk', '#866969', x, 12.84 + j * 0.21, z, 2.29, 0.096, 2.29)
  for (const y of [14.32, 17.4]) {
    for (let j = 0; j < 3; j++)
      part('disk', j === 0 ? relief : linen, x, y + j * 0.21, z, 2.48 + j * 0.39, 0.22, 2.48 + j * 0.39)
    part('disk', linen, x, y + 1.42, z, 1.76, 2.03, 1.76)
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6
      part('drum', edge, x + 1.48 * sin(a), y + 0.84, z + 1.48 * cos(a), 0.072, 0.79, 0.072)
      const radius = y < 17 ? 1.1 : 0.89
      if (i % 2 === 0)
        box('#875950', x + radius * sin(a), y + 1.55, z + radius * cos(a), 0.29, 0.93, 0.14, a)
      box(
        edge,
        x + 1.42 * sin(a + pi / 12),
        y + 1.23,
        z + 1.42 * cos(a + pi / 12),
        0.78,
        0.061,
        0.061,
        a + pi / 12,
      )
    }
  }
  part('drum', linen, x, 20.35, z, 1.58, 1.43, 1.58)
  part('cone', linen, x, 21.43, z, 1.58, 1.3, 1.58)
  finial(p, x, z, 21.87)
  part('drum', chalk, x + 2.38, 12.76, z, 0.091, 10.81, 0.091)
  for (let k = 0; k < 47; k++) {
    const a = k * 0.45
    box(chalk, x + 2.38 + 0.45 * cos(a), 7.51 + 0.219 * k, z + 0.45 * sin(a), 1, 0.071, 0.31, -a)
    if (k % 2 === 0)
      part(
        'drum',
        edge,
        x + 2.38 + 0.89 * cos(a),
        7.97 + 0.219 * k,
        z + 0.89 * sin(a),
        0.047,
        0.92,
        0.047,
      )
    part(
      'box',
      edge,
      x + 2.38 + 0.871 * cos(a + 0.225),
      8.53 + 0.219 * k,
      z + 0.871 * sin(a + 0.225),
      0.05,
      0.057,
      0.48,
      -a - 0.225,
      -0.49,
    )
  }
}
function finial(p: Plan, u: number, v: number, y: number) {
  p.part('drum', '#a87e3b', u, y + 0.89, v, 0.078, 2.42, 0.078)
  for (let k = 0; k < 4; k++)
    p.part('bush', '#c1a062', u, y + 0.19 + k * 0.46, v, 0.53 - 0.1 * k, 0.49 - 0.07 * k, 0.53 - 0.1 * k)
  for (let k = 0; k < 14; k++) {
    const a = 0.69 + k * 0.372
    p.part('bush', '#b59354', u + 0.23 * sin(a), y + 2.07 + 0.23 * cos(a), v, 0.083, 0.11, 0.096)
  }
}

// Mitered ribbons let the jogging path turn along the OSM rounded corners.
function ribbon(p: Plan, walk: UV[], width: number, y: number, c: string) {
  const offsets = walk.map(([u, v], i) => {
    const [x0, z0] = walk[Math.max(0, i - 1)],
      [x1, z1] = walk[Math.min(walk.length - 1, i + 1)]
    const a = Math.atan2(z1 - z0, x1 - x0)
    function vertex(s: number): [number, number, number] {
      const [x, z] = p.point(u - (s * sin(a) * width) / 2, v + (s * cos(a) * width) / 2)
      return [x, y, z]
    }
    return [vertex(-1), vertex(1)]
  })
  for (let i = 1; i < walk.length; i++)
    p.b.quad(offsets[i - 1][0], offsets[i - 1][1], offsets[i][1], offsets[i][0], c)
}
function ayeshaPark(p: Plan) {
  const { part, box, plant, label } = p
  const r = random(836)
  const boundary: UV[] = [
    [-59.9, 18.2],
    [-27.1, 18.7],
    [-17.5, 18.6],
    [-12.5, 16.7],
    [-9.7, 15.8],
    [-6.9, 15.4],
    [-4.7, 16.8],
    [-3.5, 19.2],
    [-2, 22.5],
    [-2.8, 117.4],
    [-3.4, 124.8],
    [-15, 124.1],
    [-38.3, 124.2],
    [-38.7, 153.1],
    [-60.5, 154.7],
    [-62.4, 153.5],
    [-63.5, 151.9],
    [-63.8, 150],
  ]
  const path: UV[] = [
    [-6, 120.7],
    [-4.8, 28],
    [-5, 26.2],
    [-5.8, 24.1],
    [-7.1, 22.5],
    [-8.9, 21.3],
    [-12.2, 21.1],
    [-26.4, 21.1],
    [-50.7, 20.4],
    [-52.9, 20.5],
    [-54.9, 21.2],
    [-56.5, 22.4],
    [-57.9, 24.7],
    [-58.3, 27.2],
    [-58, 33.3],
    [-57.8, 48.9],
    [-57.8, 79.4],
    [-59.2, 120.9],
  ]
  slab(p, boundary, 0.189, '#86ab59')
  // Muted stripes of freshly cut turf. Leave the middle of both lawns open.
  for (let i = 0; i < 10; i++) {
    const u = -51.44 + i * 4.29
    box(i % 2 ? '#88ac5a' : '#8caf5e', u, 0.196, 69.1, 4.29, 0.011, 77.7)
  }
  const edge: UV[] = [...boundary, boundary[0]]
  ribbon(p, edge, 0.28, 0.29, '#c7b08e')
  for (let i = 1; i < edge.length; i++) {
    const [u, v] = edge[i - 1],
      [u2, v2] = edge[i]
    const m = Math.ceil(hypot(u2 - u, v2 - v) / 1.3)
    for (let k = 0; k < m; k++) {
      const t = (k + 0.5) / m,
        x = u + (u2 - u) * t,
        z = v + (v2 - v) * t
      if ((z > 115 && z < 124 && x > -63) || (x > -40 && x < -33 && z < 20)) continue
      part('bush', k % 3 ? '#5f8248' : '#4e763e', x, 0.68, z, 1.68, 0.81 + r() * 0.44, 1.68)
      if (k % 3 === 1) part('ball', '#c47265', x, 1.11, z, 0.6, 0.41, 0.75)
    }
  }
  const walkways: UV[][] = [
    path,
    [
      [-62.12, 120.9],
      [-42, 120.9],
      [-32.5, 120.8],
      [-6, 120.7],
      [-0.71, 120.7],
    ],
    [
      [-59, 42],
      [-59.8, 89],
      [-60.68, 116.7],
      [-58.2, 120.87],
    ],
    [
      [-36.8, 15.94],
      [-36.8, 21.88],
    ],
    [
      [-13.65, 120.75],
      [-7.71, 115.35],
      [-5.69, 109.25],
    ],
  ]
  for (const [i, walk] of walkways.entries()) {
    const h = 0.243 + i * 0.013
    ribbon(p, walk, i === 1 ? 3.36 : 2.57, h, '#908277')
    ribbon(p, walk, i === 1 ? 3.03 : 2.24, h + 0.008, '#c89d8b')
    for (let k = 1; k < walk.length; k++) {
      const [u, v] = walk[k - 1],
        [u2, v2] = walk[k]
      const len = hypot(u2 - u, v2 - v),
        a = Math.atan2(v - v2, u2 - u)
      for (let j = 1.11; j < len; j += 2.37)
        box('#b18877', u + j * cos(a), h + 0.017, v - j * sin(a), 0.051, 0.011, i === 1 ? 3.03 : 2.23, a)
    }
  }
  for (const [u, v] of [
    [-61.65, 116.7],
    [-62, 123.67],
    [-1.92, 117.68],
    [-2.21, 123.86],
    [-39, 18.41],
    [-34.15, 18.51],
  ]) {
    box('#ccb89c', u, 1.17, v, 0.59, 2.15, 0.61)
    box('#f3e5ca', u, 2.24, v, 0.74, 0.17, 0.74)
    box(onyx, u, 2.41, v, 0.29, 0.27, 0.29)
  }
  for (const side of [-1, 1]) {
    const x = -31.88 + side * 22.31
    for (let j = 0; j < 11; j++) {
      const z = 29.85 + j * 8.28
      if (j % 3 === 2) plant(x, z, 6.41 + r() * 2.52, r)
      else topiary(p, x + side * 0.41, z, 1.19 + r() * 0.54)
      if (j % 3 === 0) {
        const px = x + 1.33 * side
        part('drum', onyx, px, 3.75, z + 3.89, 0.13, 7.47, 0.13)
        part('box', onyx, px, 7.57, z + 3.89, 0.71, 0.85, 0.19, (side * pi) / 2, 0.31)
        part('box', trim, px - side * 0.12, 7.55, z + 3.89, 0.64, 0.72, 0.17, (side * pi) / 2, 0.31)
      }
      if (j % 3 === 1) {
        const v = z + 4.16
        for (let k = 0; k < 4; k++) box('#986141', x + k * 0.174, 0.77, v, 0.15, 0.089, 2.63)
        for (let k = 0; k < 3; k++)
          box('#a57450', x + 0.26 + side * 0.38, 1 + k * 0.16, v, 0.11, 0.13, 2.66)
        for (const s of [-1, 1]) box(onyx, x + 0.26, 0.54, v + s * 0.97, 0.68, 0.54, 0.13)
      }
      if (j % 2 === 1)
        for (let k = 0; k < 4; k++)
          part(
            'bush',
            k % 2 ? '#859547' : '#9c564b',
            x - side * 1.76,
            0.66,
            z - 1.48 + k * 0.86,
            1.1,
            0.94,
            1.16,
          )
    }
  }
  for (let k = 0; k < 6; k++) {
    plant(-49.41 + k * 7, 25.08, 4.7 + r() * 3.12, r)
    topiary(p, -50 + k * 7.08, 116, 1.22 + r() * 0.65)
  }
  // The photograph shows low multi-tier topiary and a row of small trees.
  for (let j = 0; j < 6; j++) {
    const u = -48 + j * 6.64
    const z = 69.48 + Math.sin(j * 0.49) * 3
    if (j === 2 || j === 4) topiary(p, u, z, 1.41)
    else plant(u, z, 3.95 + r() * 1.69, r)
    for (let k = -2; k < 3; k++)
      part('ball', k % 2 ? '#778847' : '#9e6752', u + k * 0.68, 0.63, z - 1.21, 0.89, 0.81, 0.93)
  }
  for (let j = 0; j < 9; j++) plant(-59 + r() * 16, 127 + r() * 21, 4.63 + r() * 4.56, r)
  for (const x of [-12.81, -9.36]) box('#747c7b', x, 1.15, 18.72, 0.12, 2.08, 0.12)
  box(chalk, -11.09, 2.08, 18.72, 4.67, 1.39, 0.16)
  label('AYESHA BLOCK', -11.09, 2.08, 18.62, 4.51, 1.22, pi, '#308479')
  for (const [u, v, c] of [
    [-57.33, 67.41, '#4c656c'],
    [-58.46, 68.61, '#b26454'],
    [-25.1, 120.8, '#e4cdc4'],
    [-26.6, 120.37, '#587989'],
    [-5.27, 43.61, '#bd6d4e'],
    [-36.59, 21.91, '#afbea0'],
    [-14.44, 37.55, '#d9bb7d'],
  ] as const)
    pedestrian(p, u, v, c)
}

// The two small circular islands break up the otherwise straight
// connection between the avenues. Sizes refer to the outside of the kerb.
function trafficIsland(p: Plan, u: number, v: number, d: number) {
  const { part, box } = p
  part('drum', '#b8ad97', u, 0.293, v, d, 0.27, d)
  part('drum', '#637b42', u, 0.43, v, d - 0.48, 0.18, d - 0.48)
  part('disk', '#d9cbb1', u, 0.53, v, d - 2.5, 0.15, d - 2.5)
  part('disk', chalk, u, 0.72, v, d - 3.09, 0.29, d - 3.09)
  part('disk', '#c1a580', u, 0.93, v, d - 3.64, 0.2, d - 3.64)
  part('disk', '#8daaa5', u, 1.036, v, d - 4.2, 0.027, d - 4.2)
  for (let j = 0; j < 28; j++) {
    const a = (pi * j) / 14
    const x = u + d * 0.49 * sin(a),
      z = v + d * 0.49 * cos(a)
    box(j % 2 ? '#48463d' : '#d3ad54', x, 0.343, z, d * 0.108, 0.29, 0.23, a)
    part(
      'bush',
      j % 4 ? '#758d42' : '#ba6762',
      u + (d * 0.5 - 0.72) * sin(a),
      0.65,
      v + (d * 0.5 - 0.72) * cos(a),
      0.87,
      0.59,
      0.87,
    )
  }
  part('drum', stone, u, 1.27, v, 1.52, 0.44, 1.52)
  part('drum', chalk, u, 1.82, v, 0.68, 0.71, 0.68)
  part('disk', '#c4ab82', u, 2.23, v, 2.06, 0.24, 2.06)
  part('disk', '#8ba39d', u, 2.36, v, 1.79, 0.032, 1.79)
  part('bush', '#eaeee4', u, 2.6, v, 0.64, 0.74, 0.64)
}
export function ayesha(b: Batch) {
  const p = frame(b, -31, 70)
  mosque(p)
  trafficIsland(p, -163, 2.65, 8.36)
  trafficIsland(p, -162.56, 169.57, 9.12)
  const { box } = p
  const r = random(405)
  // Preserve breaks where the OSM cross streets join each divided avenue.
  for (const [a, end] of [
    [-222, -176],
    [-149, -8],
    [14, 165],
    [176, 234],
    [248, 357],
  ])
    median(p, a, end, 2.75)
  for (const [a, end] of [
    [-149, -2],
    [11, 70],
    [85, 159],
    [173, 230],
    [242, 361],
  ])
    median(p, a, end, 169.7)
  for (const [a, end] of [
    [16, 157],
    [184, 238],
  ])
    median(p, a, end, -163, true)
  for (const [x, z, w, d] of [
    [67, 2.8, 628, 22],
    [-163, 115, 22, 251],
    [117, 170, 575, 22],
    [-65.4, 85, 7, 151],
    [3, 85, 7, 151],
  ])
    drive(p, x, z, w, d)
  for (const [x, z] of [
    [-112, -5],
    [-114, 10],
    [-40, -5],
    [48, 10],
    [121, -5],
    [270, 10],
    [64, 162],
    [-75, 177],
    [196, 162],
    [290, 177],
  ]) {
    car(p, x, z, ['#efeddf', '#9db0b2', '#455e62', '#b86742'][Math.floor(4 * r())], pi / 2)
  }
  for (const z of [24, 103, 203]) car(p, -171, z, '#e5dacc')
  for (const x of [-71, -4])
    for (const z of [-4.78, 10.5])
      for (let i = 0; i < 5; i++) box(gold, x + i * 0.81, 0.18, z, 0.46, 0.023, 6.5)
  ayeshaPark(p)
  car(p, 4.67, 37.61, '#455c61')
  car(p, 0.77, 119.35, '#ede4d5')
  // Plain residential lanes outside the park, kept clear at junctions.
  car(p, -206.32, 415, '#e9e7df', pi - 0.02)
  car(p, -210.55, 370, '#697e8a', -0.02)
  motorcycle(p, -211.72, 437.7, 1.21)
  motorcycle(p, -211.77, 436.18, 1.46)
  motorcycle(p, -62.5, 86.6, -1.17)
  car(p, 143, 177, '#cbd5d9', pi / 2)
  car(p, 271, 162, '#656768', -pi / 2)
  car(p, 349, -5, '#e9e7df', pi / 2)
  motorcycle(p, -172.83, 140.3, 1.45)
  motorcycle(p, -173.14, 140.99, 1.45)
}

export function amina(b: Batch) {
  const p = frame(b, -88, -339)
  const r = random(1137)
  drive(p, -88, -340, 7.9, 121)
  drive(p, -45, -280, 221, 7.9)
  drive(p, -86, -220.5, 293, 7.7)
  for (let j = 0; j < 8; j++) {
    const z = -391 + j * 14.8
    if (j % 3 === 0) p.lamp(-93, z, pi / 2)
    p.palm(-82.5, z, 5.2 + r() * 1.82)
  }
  for (const side of [-1, 1]) {
    p.box('#c6bfae', -88 + side * 4.9, 0.183, -341, 1.85, 0.16, 108)
    for (let i = 0; i < 6; i++) {
      const v = -386 + i * 17.13
      if (side < 0) p.plant(-93.08, v, 4.6 + r() * 1.46, r)
      if (i % 2) p.box('#c4a07d', -88 + side * 5.23, 0.56, v, 1.06, 0.64, 3.6)
      if (i % 2) p.box('#739656', -88 + side * 5.23, 1.05, v, 1, 0.58, 3.4)
    }
  }
  p.box('#234c43', -82.82, 2.28, -286, 5.1, 1.35, 0.2, pi / 2)
  p.label('AMINA BLOCK', -82.97, 2.28, -286, 5, 1.16, -pi / 2)
  for (const v of [-288, -284]) p.box('#3d4748', -82.82, 1.24, v, 0.15, 2.35, 0.15)
  car(p, -90, -363, '#eee5d6')
  car(p, -85.6, -301, '#5e7275')
}
