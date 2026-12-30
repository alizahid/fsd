import { Batch, random, tree } from '../geometry'
import { sign } from '../signs'
import survey from '../../blocks/parks.json'

// The survey uses the map frame, with +Z south. Every local elevation faces +Z.
type Point = [number, number, number]
type Kind = Parameters<Batch['add']>[0]
const pi = Math.PI,
  tau = 2 * pi,
  sides = [-1, 1]
const plaster = '#fff1d8',
  stone = '#dacca9',
  brick = '#a84832',
  metal = '#445559',
  sand = '#dcb481',
  pool = '#4bafb8',
  iron = '#34444c',
  grass = '#94b65e',
  hedge = '#588841',
  leaf = '#789c41',
  glass = '#3a5866',
  gold = '#edb646',
  flag = '#116549'
function space(b: Batch, ox = 0, oz = 0, yaw = 0) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const point = (x: number, y: number, z: number): Point => [ox + c * x + s * z, y, oz - s * x + c * z]
  const put = (
    kind: Kind,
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
  ) => b.add(kind, col, ...point(x, y, z), w, h, d, a + yaw, pitch, roll)
  const box = (col: string, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) =>
    put('box', col, x, y, z, w, h, d, a)
  const disk = (col: string, x: number, y: number, z: number, w: number, h: number, d = w) =>
    put('disk', col, x, y, z, w, h, d)
  const label = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg = plaster,
    a = 0,
  ) => sign(b, text, ...point(x, y, z), w, h, yaw + a, bg, fg)
  const lawn = (p: number[], col: string, y = 0.118) => {
    const q: number[] = []
    for (let i = 0; i < p.length; i += 2) {
      const [u, , v] = point(p[i], 0, p[i + 1])
      q.push(u, v)
    }
    b.polygon(q, y, col)
  }
  function plant(x: number, z: number, h: number, r: () => number) {
    const [u, , v] = point(x, 0, z)
    tree(b, u, v, h, r, false)
  }
  function pole(a: Point, d: Point, w: number, col: string) {
    const [x, y, z] = a,
      [u, v, t] = d,
      dx = u - x,
      dy = v - y,
      dz = t - z
    put(
      'box',
      col,
      (x + u) / 2,
      (y + v) / 2,
      (z + t) / 2,
      w,
      w,
      Math.hypot(dx, dy, dz),
      Math.atan2(dx, dz),
      -Math.atan2(dy, Math.hypot(dx, dz)),
    )
  }
  function strip(p: number[], w: number, col = sand, y = 0.145, h = 0.057) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        u = p[i],
        v = p[i + 1]
      box(
        col,
        (x + u) / 2,
        y,
        (z + v) / 2,
        Math.hypot(u - x, v - z) + 0.2,
        h,
        w,
        Math.atan2(z - v, u - x),
      )
      if (i < p.length - 2) put('drum', col, u, y, v, w, h, w)
    }
  }
  function lamp(x: number, z: number) {
    put('drum', iron, x, 2.05, z, 0.123, 4, 0.123)
    put('drum', metal, x, 0.64, z, 0.28, 1.11, 0.28)
    put('ball', '#fff6be', x, 4.25, z, 0.84, 0.87, 0.84)
  }
  function bench(x: number, z: number, a = 0) {
    for (const i of sides)
      box(iron, x + i * 0.8 * Math.cos(a), 0.38, z - i * 0.8 * Math.sin(a), 0.12, 0.52, 0.59, a)
    box('#a35f39', x, 0.65, z, 2.15, 0.13, 0.61, a)
    box('#915431', x - 0.26 * Math.sin(a), 1, z - 0.26 * Math.cos(a), 2.15, 0.41, 0.11, a)
  }
  function jet(x: number, z: number, d: number) {
    disk(stone, x, 0.32, z, d, 0.45)
    disk(plaster, x, 0.58, z, d * 0.94, 0.19)
    disk(pool, x, 0.69, z, d * 0.85, 0.09)
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 9
      pole(
        [x + 0.11 * d * Math.sin(a), 0.74, z + 0.11 * d * Math.cos(a)],
        [x, 1 + d * 0.18, z],
        0.114,
        '#b4eeee',
      )
    }
    put('bush', '#dcfffd', x, 1 + d * 0.18, z, d * 0.072, d * 0.13, d * 0.072)
  }
  function chhatri(x: number, z: number, d: number, h: number) {
    disk('#e0c597', x, 0.34, z, d, 0.5)
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8
      put('drum', plaster, x + d * 0.34 * Math.sin(a), h / 2, z + d * 0.34 * Math.cos(a), 0.3, h, 0.3)
      box(
        stone,
        x + d * 0.32 * Math.sin(a + 0.393),
        h - 0.15,
        z + d * 0.32 * Math.cos(a + 0.393),
        d * 0.28,
        0.49,
        0.4,
        a + 0.393,
      )
    }
    disk(plaster, x, h + 0.12, z, d, 0.35)
    put('cone', '#5b9391', x, h + d * 0.14, z, d, d * 0.29, d)
    put('drum', gold, x, h + d * 0.34, z, 0.14, 0.79, 0.14)
  }
  return { b, put, point, box, disk, lawn, label, pole, strip, plant, lamp, bench, jet, chhatri }
}
type Frame = ReturnType<typeof space> & { child: (x: number, z: number, a?: number) => Frame }
function frame(b: Batch, ox = 0, oz = 0, yaw = 0): Frame {
  const base = space(b, ox, oz, yaw)
  return {
    ...base,
    child(x, z, a = 0) {
      const [px, , pz] = base.point(x, 0, z)
      return frame(b, px, pz, yaw + a)
    },
  }
}
function park(b: Batch, model: string, index: number, col: string) {
  const place = survey.places.find((p) => p.model === model)!
  const f = frame(b, -place.x, -place.z)
  f.lawn(survey.masks[index], col)
  return f
}

// Layered plinth, cusped openings and pierced parapet based on the marble memorial.
export function lyall(b: Batch) {
  const { box, disk, child, put } = frame(b)
  const white = '#f9f6eb',
    dove = '#d4d1c6',
    shade = '#9e9f99'
  disk('#d0b28c', 0, 0.24, 0, 17, 0.14)
  for (let i = 0; i < 5; i++)
    box(i % 2 ? dove : white, 0, 0.38 + i * 0.16, 0, 8.8 - i * 0.64, 0.2, 8.8 - i * 0.64, -0.695)
  box(white, 0, 1.95, 0, 4.69, 1.95, 4.69, -0.695)
  box(dove, 0, 3.09, 0, 3.41, 0.44, 3.41, -0.695)
  box(white, 0, 4.18, 0, 3.05, 1.84, 3.05, -0.695)
  for (const y of [2.9, 3.29, 3.61, 4.93, 5.16, 5.33, 8.45, 8.63])
    box(y === 5.16 ? shade : white, 0, y, 0, 3.47, 0.115, 3.47, -0.695)
  for (let i = 0; i < 4; i++) {
    const f = child(0, 0, -0.695 + (i * pi) / 2)
    f.box(dove, 0, 2.02, 2.38, 2.71, 1.58, 0.14)
    f.box(white, 0, 1.92, 2.47, 2.25, 1.33, 0.1)
    f.box(white, 0, 1.48, 2.58, 2.43, 0.6, 0.38)
    for (const k of sides) {
      f.box(white, k * 1.44, 1.98, 2.41, 0.54, 1.97, 0.59)
      f.box(white, k * 1.44, 2.98, 2.39, 0.63, 0.19, 0.73)
      f.box(dove, k * 1.29, 4.21, 1.53, 0.16, 1.43, 0.19)
    }
    f.put('drum', white, 1.2, 6.92, 1.2, 0.32, 3.05, 0.32)
    for (const y of [5.5, 6.01, 7.74, 8.08]) f.box(white, 1.2, y, 1.2, 0.47, 0.22, 0.47)
    for (let j = -7; j <= 7; j++) {
      f.box(j % 2 ? dove : white, j * 0.149, 5.79, 1.21, 0.084, 0.69, 0.13)
      const rise = 0.12 + Math.abs(j / 7) ** 2 * 0.68 + 0.09 * Math.cos(j * 2.6)
      f.box(white, j * 0.16, 8.46 - rise / 2, 1.2, 0.167, rise, 0.31)
    }
    f.box(white, 0, 6.09, 1.21, 2.44, 0.16, 0.22)
    for (let j = -4; j <= 4; j++) f.box(dove, j * 0.35, 8.48, 1.69, 0.13, 0.23, 0.65)
    for (let j = 0; j < 35; j++) {
      const x = -5.2 + j * 0.3
      f.box(j % 5 === 0 ? white : dove, x, 0.96, 5.22, 0.048, 1.47, 0.05)
      f.put('cone', j % 5 === 0 ? gold : white, x, 1.76, 5.22, 0.109, 0.2, 0.109)
    }
    for (const y of [0.48, 1.5]) f.box(white, 0, y, 5.22, 10.52, 0.061, 0.067)
  }
  box('#807668', 0, 8.65, 0, 4.33, 0.19, 4.33, -0.695)
  box(white, 0, 8.79, 0, 4.48, 0.14, 4.48, -0.695)
  box(white, 0, 9.22, 0, 2.17, 0.78, 2.17, -0.695)
  put('bush', white, 0, 9.63, 0, 2.04, 2.04, 2.04)
  for (let j = 0; j < 16; j++) {
    const a = (j * pi) / 8
    put('bush', dove, 0.62 * Math.sin(a), 9.81, 0.62 * Math.cos(a), 0.39, 1.57, 0.74, a, 0.43)
  }
}

// Open-air stands, paired pavilion blocks, floodlights, sight screens and scoreboards.
export function stadium(b: Batch) {
  const { disk, box, put, child } = frame(b)
  const rand = random(712)
  disk('#c3b49a', 0, 0.14, 0, 200, 0.22)
  disk('#608f45', 0, 0.33, 0, 152, 0.23)
  for (let i = -12; i <= 12; i++) {
    const z = i * 5.8
    box(
      i % 2 ? '#78a850' : '#85af53',
      0,
      0.46,
      z,
      Math.sqrt(75 ** 2 - (Math.abs(z) + 2.88) ** 2) * 2,
      0.032,
      5.81,
    )
  }
  const pitch = child(0, 0, -0.052)
  for (let i = -4; i < 5; i++)
    pitch.box(i === 0 ? '#e9c889' : i % 2 ? '#ae995e' : '#b9a56d', i * 3.04, 0.525, 0, 3, 0.072, 24.8)
  for (const k of sides) {
    pitch.box(plaster, 0, 0.574, k * 8.84, 4.05, 0.025, 0.093)
    pitch.box(plaster, 0, 0.574, k * 10.06, 2.68, 0.025, 0.09)
    for (const i of sides) pitch.box(plaster, i * 1.32, 0.579, k * 10.18, 0.09, 0.023, 2.77)
    for (let j = -1; j <= 1; j++) pitch.box('#f8f4cc', j * 0.12, 0.94, k * 10.06, 0.047, 0.76, 0.046)
    pitch.box(plaster, 0, 1.32, k * 10.06, 0.27, 0.027, 0.026)
  }
  for (let j = 0; j < 144; j++) {
    const a = (tau * j) / 144,
      s = Math.sin(a),
      c = Math.cos(a)
    box(plaster, 70 * s, 0.54, 70 * c, 3.1, 0.064, 0.28, a)
    if (j % 2 === 0) box(plaster, 27.4 * s, 0.548, 27.4 * c + Math.sign(c) * 10, 1.15, 0.06, 0.22, a)
    box(j % 3 === 1 ? '#39847e' : '#345881', 73.7 * s, 1.07, 73.7 * c, 3.24, 1.14, 0.35, a)
    if (j % 3 === 1) box(plaster, 73.48 * s, 1.03, 73.48 * c, 1.93, 0.32, 0.09, a)
  }
  for (const k of sides) pitch.box(plaster, k * 27.4, 0.545, 0, 0.2, 0.04, 20)
  for (let i = 0; i < 96; i++) {
    const a = (i * tau) / 96,
      at = (d: number) => child(d * Math.sin(a), d * Math.cos(a), a)
    const n = Math.min(i, 96 - i),
      pavilion = n <= 4 || n >= 45
    const f = at(0),
      bay = at(94.8)
    bay.box(brick, 0, 4.11, 0, 6.4, 8.06, 4.94)
    bay.box('#78392d', 0, 2.46, 2.5, 5.58, 4.76, 0.22)
    bay.box(i % 3 ? '#445664' : '#694d43', 0, 2.33, 2.71, 4.71, 4.31, 0.26)
    bay.box(
      i % 4 === 0 ? '#165a46' : i % 3 === 1 ? '#9f3235' : '#335480',
      0,
      4.61,
      2.89,
      5.4,
      0.91,
      0.33,
    )
    bay.box(stone, 0, 7.31, 2.54, 6.46, 0.27, 0.57)
    bay.box(plaster, 0, 8.4, 0, 6.48, 0.41, 5.4)
    if (pavilion) continue
    const colour = n < 10 ? (i < 48 ? '#384161' : '#dfa948') : n > 26 ? '#a8b6ba' : '#9eacaf'
    for (let j = 0; j < 16; j++) {
      const radius = 76 + j * 1.13
      const aisle = i % 6 === 0,
        top = 1.29 + j * 0.453
      f.box(aisle ? '#ded3bf' : colour, 0, top / 2, radius, radius * 0.0669, top, 1.16)
      if (!aisle && j !== 8) {
        f.box(j % 2 ? '#ced4cf' : '#c0c6c1', 0, top + 0.08, radius - 0.4, radius * 0.0658, 0.17, 0.17)
        if (i % 2 === 1 && rand() > 0.26)
          f.box(n < 10 ? colour : '#768fa0', 0, top + 0.17, radius + 0.25, radius * 0.062, 0.32, 0.4)
      }
    }
    f.box(metal, 0, 8.81, 94.3, 6.3, 0.12, 0.12)
    f.box(metal, 0, 8.37, 94.3, 0.094, 0.99, 0.11)
    if (i % 12 === 0) {
      f.box(iron, 0, 5.04, 85, 3.36, 2.6, 3.16)
      f.box(plaster, 0, 6.37, 85, 4, 0.25, 4.1)
    }
  }
  for (const k of sides) {
    const f = child(0, 0, k === 1 ? 0 : pi),
      w = k === 1 ? 50 : 38
    f.box('#e5d0b5', 0, 5.8, 87, w, 11.58, 19)
    for (const i of sides) {
      f.box('#d7c18e', i * (w / 2 - 3), 6.1, 86, 7.8, 12.23, 19)
      for (let l = 0; l < 9; l++)
        f.box('#d8d6ce', i * (w / 2 - 3), 1.37 + l * 0.39, 75.8 + l * 0.61, 8.67, 0.56 + l * 0.73, 1.11)
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.02 + j * 4.14
      f.box(glass, 0, y, 77.36, w - 10, 2.55, 0.45)
      f.box(glass, 0, y, 96.55, w - 10, 2.55, 0.4)
      f.box('#c4d1cc', 0, y - 1.28, 76.8, w - 10, 0.81, 1)
      for (let i = -w / 2 + 6; i <= w / 2 - 5; i += 2.7) {
        f.box(plaster, i, y, 77, 0.19, 3, 0.38)
        f.box(plaster, i, y, 96.91, 0.2, 3, 0.35)
      }
      f.box(plaster, 0, y + 1.65, 86, w + 1.35, 0.47, 22.95)
    }
    f.box('#657e81', 0, 14, 87, 14, 3.26, 8)
    f.box(plaster, 0, 15.7, 87, 14.55, 0.31, 8.5)
    f.label(k === 1 ? 'IQBAL STADIUM' : 'FAISALABAD', 0, 12.61, 74.47, w - 8, 2, flag, plaster, pi)
    f.label('IQBAL STADIUM', 0, 8.85, 97.6, w - 8, 1.63, flag)
    f.box('#fdfdf9', 0, 2.87, 72.32, 17, 4.9, 0.49)
  }
  const score = child(91, 0, -pi / 2)
  score.box(iron, 0, 12.03, 0, 28, 10.34, 1.73)
  score.label('FAISALABAD', 0, 15.57, 0.94, 26, 2.3, flag)
  score.box('#1c282d', 0, 10.66, 0.94, 26, 6.42, 0.17)
  for (let j = -6; j <= 6; j++)
    for (const y of [8.9, 10.69, 12.52])
      score.box(j % 3 ? plaster : gold, j * 1.83, y, 1.04, 1.2, 0.44, 0.12)
  for (const x of [-11, 11]) score.box(iron, x, 6.42, -0.27, 0.61, 12, 0.88)
  for (const a of [0.65, 1.64, 2.7, -0.64, -1.62, -2.68]) {
    const f = child(99 * Math.sin(a), 99 * Math.cos(a), a)
    f.put('drum', '#acb3ad', 0, 18.9, 0, 1.17, 37.5, 1.17)
    f.put('drum', stone, 0, 2.2, 0, 2.24, 4.3, 2.24)
    f.box(metal, 0, 37.9, 0, 12.42, 6.34, 0.57)
    for (let i = -5; i <= 5; i++)
      for (let j = -2; j <= 2; j++)
        f.put('drum', '#fff7cb', i * 1.08, 37.88 + j * 1.2, -0.4, 0.83, 0.48, 0.83, 0, pi / 2)
    f.box(metal, 0, 34.6, 0, 13, 0.37, 2.5)
    for (const k of sides) f.pole([k * 5.15, 34.6, 0], [0, 29, 0], 0.33, metal)
  }
}

function ellipse(x: number, z: number, w: number, h: number, a = 0) {
  const p: number[] = []
  for (let j = 0; j <= 48; j++) {
    const u = (w / 2) * Math.cos((j * tau) / 48),
      v = (h / 2) * Math.sin((j * tau) / 48)
    p.push(x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a))
  }
  return p
}
function avenue(
  f: Frame,
  path: number[],
  r: () => number,
  step: number,
  offset: number,
  h: number,
  lights = false,
) {
  let next = 1,
    count = 0
  for (let i = 2; i < path.length; i += 2) {
    const x = path[i - 2],
      z = path[i - 1],
      u = path[i] - x,
      v = path[i + 1] - z,
      d = Math.hypot(u, v)
    for (; next < d; next += step) {
      const a = x + (next * u - offset * v) / d,
        b = z + (next * v + offset * u) / d
      if (lights && count % 4 === 0) f.lamp(a, b)
      else if (lights && count % 7 === 1) f.bench(a, b, Math.atan2(-v, u) + (offset > 0 ? pi : 0))
      else f.plant(a, b, h * (0.68 + r() * 0.54), r)
      count++
    }
    next -= d
  }
}
function perimeter(f: Frame, index: number) {
  let mask = survey.masks[index]
  if (index === 0) {
    // Break the Club Road wall for the main walk.
    const cut = mask.indexOf(851.8)
    mask = [540.1, -773.8, ...mask.slice(cut + 2), ...mask.slice(0, cut + 2), 550.3, -764.9]
    f.strip(mask, 0.43, '#b07755', 0.51, 0.89)
    return
  }
  f.strip([...mask, mask[0], mask[1]], 0.43, '#b07755', 0.51, 0.89)
}
function rose(f: Frame, x: number, z: number, d: number) {
  f.disk('#e5c499', x, 0.234, z, d, 0.23)
  f.disk('#7e8f42', x, 0.37, z, d - 0.45, 0.11)
  for (let j = 0; j < 16; j++)
    f.put(
      'bush',
      j % 2 ? '#e67952' : '#f5c143',
      x + d * 0.36 * Math.sin((tau * j) / 16),
      0.58,
      z + d * 0.36 * Math.cos((tau * j) / 16),
      d * 0.16,
      0.6,
      d * 0.16,
    )
  f.put('bush', hedge, x, 0.87, z, d * 0.4, 1.65, d * 0.4)
}
function poolCourt(f: Frame) {
  f.box(stone, 0, 0.25, 0, 28, 0.34, 18)
  f.box('#9ab7a0', 0, 0.46, 0, 26.67, 0.15, 16.7)
  f.box(pool, 0, 0.56, 0, 25.74, 0.11, 15.73)
  for (let i = -2; i <= 2; i++)
    for (const k of sides) f.put('cone', '#d6f6ef', 5 * i, 1.32, k * 5, 0.32, 1.55, 0.32)
}
export function garden(b: Batch) {
  const f = park(b, 'garden', 0, '#96b463'),
    r = random(1914)
  perimeter(f, 0)
  // Scatter on the outer belts and lawns, leaving paths and structures clear.
  const canopy = random(676)
  for (let i = 0; i < survey.gardenTrees.length; i += 2) {
    f.plant(survey.gardenTrees[i], survey.gardenTrees[i + 1], 7 + canopy() * 9, canopy)
  }
  const entry = f.child(545.2, -768.9, -0.714)
  for (const k of sides) {
    entry.box(brick, k * 5, 2.93, 0, 1.63, 5.76, 1.63)
    for (const y of [1.32, 4.63, 5.65]) entry.box(stone, k * 5, y, 0, 1.82, 0.29, 1.82)
    entry.put('ball', plaster, k * 5, 6.61, 0, 1.3, 1.47, 1.3)
  }
  entry.box(flag, 0, 5.06, 0, 9.44, 1.54, 0.46)
  entry.label('JINNAH GARDEN', 0, 5.05, 0.24, 8.78, 1.45, flag)
  f.lawn(survey.cricket, '#b7bf76', 0.136)
  f.strip([...survey.cricket, ...survey.cricket.slice(0, 2)], 2.43, '#dec191')
  const field = f.child(416, -1046, -0.21)
  field.box('#ceaf74', 0, 0.196, 0, 8, 0.124, 26)
  for (const k of sides) field.box(plaster, 0, 0.28, k * 10, 5, 0.053, 0.15)
  const pavilion = f.child(377, -984, -2.36)
  pavilion.box(brick, 0, 2.27, 0, 17, 4.52, 11.65)
  pavilion.box(plaster, 0, 4.72, 1.56, 18, 0.35, 15.8)
  for (let i = -2; i <= 2; i++) {
    pavilion.box(glass, 3.17 * i, 2.4, 5.89, 2.14, 2.63, 0.17)
    pavilion.box(plaster, 3.17 * i, 2.37, 8.8, 0.34, 4.52, 0.34)
  }
  for (let i = 0; i < 5; i++)
    pavilion.box(stone, 0, 0.37 + i * 0.42, 12.01 - i * 0.82, 17, 0.47 + i * 0.84, 1.04)
  // The long perimeter walk and internal paths retain the recorded bends.
  for (const [i, path] of survey.gardenPaths.entries()) {
    const service = i >= 39 || i === 11
    f.strip(
      path,
      service ? 5.17 : i === 10 ? 3.53 : 2.28,
      service ? '#c6b296' : '#e2c6a0',
      0.175 + i * 0.00045,
    )
    if (i === 10) {
      avenue(f, path, r, 6.9, 3.5, 9.4, true)
      avenue(f, path, r, 9.2, -4.7, 12)
    }
    if (service && i !== 42) avenue(f, path, r, 7.3, 4, 7.2, true)
  }
  // Formal scroll beds and sunburst parterre at the west lawn.
  const scroll = f.child(515, -885, -0.786)
  scroll.box('#dbc697', 0, 0.18, 0, 121, 0.1, 19)
  scroll.box('#6b9339', 0, 0.25, 0, 119, 0.1, 17.4)
  for (let j = -2; j <= 2; j++) {
    const side = Math.sign(j)
    if (!side) {
      rose(scroll, 0, 0, 13)
      continue
    }
    const p = []
    for (let k = 0; k < 25; k++) {
      const a = k * 0.34 + 0.12,
        w = 8.4 - 0.256 * k
      p.push(22 * j + side * w * 1.31 * Math.cos(a), w * Math.sin(a))
    }
    scroll.strip(p, 1.55, j % 2 ? '#c5d563' : '#dfc854', 0.59, 0.7)
  }
  const burst = f.child(547, -913, -0.81)
  rose(burst, 0, 0, 11.76)
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18
    burst.box(i % 2 ? '#c94744' : '#f4b535', 15 * Math.sin(a), 0.42, 15 * Math.cos(a), 1.27, 0.58, 12, a)
    burst.put('bush', hedge, 20 * Math.sin(a), 0.81, 20 * Math.cos(a), 2.1, 1.69, 2.1)
  }
  poolCourt(f.child(563, -1086, -0.727))
  const mosque = f.child(538, -1036, -1.46)
  mosque.box('#f4e6c7', 0, 3.24, 0, 18, 6.34, 13)
  mosque.box(plaster, 0, 6.52, 0, 18.75, 0.39, 13.62)
  mosque.disk(stone, 0, 7, 0, 7, 1.24)
  mosque.put('bush', '#4d9278', 0, 7.7, 0, 7.05, 6.56, 7.05)
  mosque.put('cone', gold, 0, 11.13, 0, 0.46, 2.68, 0.46)
  for (let i = -3; i <= 3; i++) {
    mosque.box(iron, i * 2.44, 2.45, 6.59, 1.48, 4, 0.24)
    mosque.put('drum', iron, i * 2.44, 4.45, 6.59, 1.48, 0.24, 1.48, 0, pi / 2)
  }
  for (const i of sides) {
    mosque.put('drum', plaster, i * 8.1, 5.89, 5.72, 1.86, 11.6, 1.86)
    mosque.put('drum', stone, i * 8.1, 10.8, 5.72, 2.34, 0.54, 2.34)
    mosque.put('cone', flag, i * 8.1, 12.67, 5.72, 1.86, 2.62, 1.86)
  }
  // Arbours on the main promenade and in the southeast corner.
  for (const [x, z] of [
    [641, -820],
    [612, -772],
    [679, -898],
    [496, -967],
    [774, -669],
    [429, -1134],
    [697, -765],
    [477, -956],
  ])
    f.chhatri(x, z, 7.55, 3.4)
  f.jet(694, -970, 8.02)
  f.jet(571, -792, 11.1)
  f.jet(844, -805, 43)
  for (let j = 0; j < 24; j++) {
    const a = (tau * j) / 24
    if (j % 3 === 0) f.lamp(844 + 23 * Math.sin(a), -805 + 23 * Math.cos(a))
    else f.put('bush', '#6d9835', 844 + 24 * Math.sin(a), 1, -805 + 24 * Math.cos(a), 1.76, 1.64, 1.76)
  }
  f.jet(769, -666, 7.62)
  f.strip([615, -888, 628, -856, 638, -825], 2.88)
  for (const [x, z] of [
    [542, -1101],
    [565, -988],
    [592, -1025],
    [696, -851],
    [633, -895],
    [742, -868],
    [811, -764],
    [701, -712],
    [732, -641],
    [496, -934],
  ]) {
    for (let i = 0; i < 9; i++) f.plant(x + r() * 17 - 8, z + r() * 17 - 8, 6 + r() * 9, r)
  }
  for (const k of sides) {
    f.strip([611 + k * 4, -868, 635 + k * 4, -828], 1.01, hedge, 0.61, 0.98)
    avenue(f, [611, -867, 635, -828], r, 5.61, k * 5.94, 3.12, true)
    avenue(f, [641, -819, 676, -841, 712, -864], r, 5.68, k * 5, 3.26, true)
  }
  for (const [x, z] of [
    [744, -925],
    [730, -938],
    [715, -932],
  ]) {
    f.disk('#d8b286', x, 0.18, z, 10, 0.13)
    for (const k of sides) f.box('#285878', x + 1.7 * k, 1.9, z, 0.14, 3.55, 0.14)
    f.box('#bc5e46', x, 3.64, z, 3.68, 0.18, 0.21)
    for (const k of sides) {
      f.box(iron, x + k * 0.87, 2.08, z, 0.064, 2.96, 0.064)
      f.box(gold, x + k * 0.87, 0.69, z, 1.2, 0.12, 0.55)
    }
  }
  const cottage = f.child(723, -714, -0.78)
  cottage.box('#e4c4a3', 0, 2.26, 0, 21, 4.49, 10.51)
  for (const i of sides) cottage.put('box', '#92594a', 0, 5.25, i * 2.71, 22, 0.24, 6.02, 0, i * 0.24)
  for (let j = -3; j <= 3; j++) cottage.box(glass, j * 2.92, 2.32, 5.3, 1.61, 2.13, 0.14)
}

// Swinging ship, teacups, balloon ride, a miniature circuit and the southern ticket gate.
export function sindbad(b: Batch) {
  const f = park(b, 'sindbad', 2, '#c6b9a7')
  const red = '#ca372e',
    blue = '#2a71a5',
    orange = '#f08a25',
    col = [gold, blue, red, '#25946f', orange, '#763f83']
  const gate = f.child(794, -1705)
  gate.box('#b76e57', 0, 4.22, 0, 32, 8.21, 9)
  gate.box('#a35740', 0, 6.01, 0, 15, 12, 10.3)
  for (let i = -7; i <= 7; i++) gate.box('#de9274', 2 * i, 3.81, 4.61, 0.21, 7.52, 0.21)
  for (const i of sides) {
    gate.box('#ecd38a', i * 10, 3.1, 4.7, 4.8, 5.85, 0.39)
    gate.box(glass, i * 10, 3.4, 4.98, 4.11, 3.58, 0.24)
    gate.box(red, i * 10, 5.51, 5.39, 5, 0.38, 1.8)
    gate.box('#ffbb35', i * 5.75, 4.28, 5.24, 0.34, 8.3, 0.25)
  }
  gate.box(iron, 0, 2.93, 5.31, 6.4, 5.6, 0.23)
  gate.put('drum', iron, 0, 5.65, 5.32, 6.4, 0.25, 6.4, 0, pi / 2)
  gate.box(gold, 0, 5.53, 6.23, 9, 0.37, 2.33)
  gate.label('SINDBAD', 0, 10.19, 5.2, 13, 2.7, '#a35740', '#ffd65c')
  gate.label('WONDERLAND', 0, 8.18, 5.21, 11.45, 1.24, '#a35740')
  const ship = f.child(793, -1746, 1.19)
  ship.box('#d8ccba', 0, 0.29, 0, 24, 0.36, 12)
  for (const k of sides) {
    for (const t of sides) ship.pole([k * 9, 0.3, t * 4], [0, 14, t * 2.31], 0.46, t === k ? gold : blue)
    ship.pole([0, 13.8, k * 2.22], [7, 4.5, k * 2.22], 0.19, red)
    ship.pole([0, 13.8, k * 2.22], [-3, 1.7, k * 2.22], 0.19, red)
  }
  ship.box(blue, 0, 13.97, 0, 0.65, 0.67, 6.31)
  for (let i = -8; i <= 8; i++) {
    const h = 1.73 + i * 0.25 + i * i * 0.046
    ship.box(i % 2 ? '#a85025' : '#8d391f', i, h, 0, 1.1, 1.45, 4.62)
    ship.box(gold, i, h + 0.78, 0, 1.07, 0.22, 4.99)
    ship.box(red, i, h + 1.11, 0, 0.28, 0.72, 4.39)
  }
  function ride(x: number, z: number, balloons: boolean) {
    const a = f.child(x, z),
      h = balloons ? 6.8 : 1.3
    a.disk('#e6d6b9', 0, 0.3, 0, 16, 0.46)
    a.disk(blue, 0, 0.64, 0, 13.54, 0.53)
    a.put('drum', blue, 0, h * 0.51, 0, 1.6, h, 1.6)
    for (let j = 0; j < 8; j++) {
      const q = (j * tau) / 8,
        g = a.child(0, 0, q),
        c = col[j % 6]
      g.box(blue, 0, h, 2.62, 0.22, 0.36, 5.48)
      g.put('drum', c, 0, h + 1.09, 5.1, 2.57, 1.28, 2.57)
      g.put('drum', plaster, 0, h + 1.72, 5.1, 2.7, 0.22, 2.7)
      if (balloons) {
        for (const d of sides) g.box(iron, d * 0.88, h + 2.48, 5.1, 0.076, 2.25, 0.076)
        g.put('bush', c, 0, h + 4.95, 5.1, 3.76, 4.83, 3.76)
        g.put('bush', gold, 0, h + 4.95, 5.1, 2.2, 4.97, 3.97)
      } else {
        g.box(red, 0, 3.47, 7, 0.15, 6, 0.15)
        for (let i = 0; i < 3; i++) {
          const t = i * 0.2618,
            u = t + 0.2618
          b.tri(
            g.point(0, 9, 0),
            g.point(7.88 * Math.sin(t), 6.32, 7.88 * Math.cos(t)),
            g.point(7.88 * Math.sin(u), 6.32, 7.88 * Math.cos(u)),
            (i + j) % 2 ? plaster : red,
          )
        }
      }
    }
    if (balloons) {
      a.put('drum', blue, 0, 10.25, 0, 0.66, 7.41, 0.66)
      a.put('bush', gold, 0, 14, 0, 4.52, 4.63, 4.52)
    }
  }
  ride(765, -1734, true)
  ride(764, -1709, false)
  const train = f.child(757, -1771, -0.68)
  train.disk(grass, 0, 0.178, 0, 37, 0.077, 21)
  train.strip(ellipse(0, 0, 35, 20), 3.05, '#685646', 0.24)
  for (const k of sides)
    train.strip(ellipse(0, 0, 35 + k * 1.41, 20 + k * 1.41), 0.17, '#c3bfa7', 0.32, 0.15)
  rose(train, 0, 0, 10)
  for (const k of sides) train.chhatri(10 * k, 0, 5.7, 2.6)
  for (let i = 0; i < 4; i++) {
    const q = i * 0.25
    train.box(col[i], 17.5 * Math.sin(q), 1.03, 10 * Math.cos(q), 3, 1.46, 1.94, q * 0.67)
    train.box(plaster, 17.5 * Math.sin(q), 1.81, 10 * Math.cos(q), 3.21, 0.16, 2.21, q * 0.67)
  }
  f.chhatri(734, -1782, 10, 4.4)
  for (let j = 0; j < 6; j++) f.lamp(749 + j * 5, -1753 + j)
  const r = random(1999)
  const walks = [
    [711, -1779, 775, -1806, 785, -1781, 812, -1723],
    [725, -1766, 740, -1750, 748, -1735, 753, -1711],
    [794, -1710, 779, -1723, 779, -1745, 788, -1776],
    [765, -1724, 779, -1723, 804, -1723],
    [782, -1749, 782, -1763, 770, -1789, 736, -1790],
  ]
  for (const [idx, path] of walks.entries()) {
    f.strip(path, idx < 2 ? 3.85 : 4.62, '#e4c9a0', 0.165 + idx * 0.01)
    if (idx < 2) avenue(f, path, r, 5.1, idx === 0 ? 1.26 : -1.05, 8.19, true)
  }
  for (const [x, z] of [
    [744, -1761],
    [737, -1771],
    [747, -1790],
    [773, -1793],
    [780, -1780],
    [781, -1761],
    [782, -1757],
    [788, -1727],
    [773, -1724],
    [771, -1719],
    [809, -1716],
    [815, -1706],
    [753, -1724],
    [755, -1745],
  ]) {
    f.disk(leaf, x, 0.33, z, 4.7, 0.34)
    f.plant(x, z, 4.5 + r() * 4, r)
  }
  // Shade stalls and low queue rails around the rides.
  for (let i = 0; i < 3; i++) {
    const kiosk = f.child(761 + i * 5.3, -1794 - i * 2.3, -0.399)
    kiosk.box(plaster, 0, 1.71, 0, 5, 3.38, 4)
    kiosk.box(glass, 0, 1.92, 2.01, 4.2, 1.7, 0.13)
    kiosk.box(col[i], 0, 1.13, 2.32, 4.7, 0.17, 0.83)
    for (let j = -3; j <= 3; j++)
      kiosk.box(j % 2 ? col[i] : plaster, j * 0.75, 3.52, 0.57, 0.75, 0.41, 5.46)
  }
  for (const [x, z] of [
    [765, -1734],
    [764, -1709],
  ]) {
    const fence = f.child(x, z)
    for (let j = 0; j < 20; j++) {
      if (j === 4 || j === 5) continue
      const a = fence.child(0, 0, (j * tau) / 20)
      a.put('drum', blue, 0, 0.79, 8.62, 0.14, 1.44, 0.14)
      a.put('ball', gold, 0, 1.56, 8.62, 0.35, 0.35, 0.35)
      for (const y of [0.58, 1.3]) a.box(red, 1.34, y, 8.42, 2.75, 0.1, 0.1, pi / 20)
    }
  }
  for (let i = 0; i < 3; i++) {
    const table = f.child(804 + i * 4, -1715 - i * 1.8)
    table.put('drum', iron, 0, 1.61, 0, 0.12, 3.22, 0.12)
    table.put('cone', col[i], 0, 3, 0, 4, 0.92, 4)
    table.disk(plaster, 0, 1.04, 0, 1.6, 0.2)
    for (const k of sides) table.box(red, 0, 0.51, k * 1.06, 1.4, 0.67, 0.44)
  }
}

export function dhobi(b: Batch) {
  const f = park(b, 'dhobi', 4, '#90ab59'),
    r = random(1947)
  perimeter(f, 4)
  const g = f.child(-658, 89, -0.735)
  g.box('#b3af6a', 0, 0.174, 47.5, 108, 0.068, 84)
  g.box('#d3ba90', 0, 0.223, 0, 116, 0.097, 6.44)
  g.box('#d5c49d', 0, 0.22, -14, 5.3, 0.09, 28)
  g.strip(ellipse(0, -48, 46, 46), 4.92, '#d6bf9c', 0.243)
  g.disk('#ddd4b5', 0, 0.22, -48, 36, 0.13)
  g.disk('#cfb58b', 0, 0.308, -48, 30, 0.086)
  g.disk('#dcd3b0', 0, 0.386, -48, 26, 0.082)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20
    if (i % 5 !== 0) g.plant(27 * Math.sin(a), -48 + 27 * Math.cos(a), 5.4 + r() * 2, r)
    else g.lamp(26 * Math.sin(a), -48 + 26 * Math.cos(a))
  }
  for (const k of sides) {
    avenue(g, [k * 52, -79, k * 52, 84], r, 6.64, 0, 6.27, true)
    g.strip([k * 48, -78, k * 48, 81], 2.04, '#cdb38e', 0.235)
    g.jet(36 * k, -48, 7.4)
    for (let i = 0; i < 6; i++) g.bench(k * 45, 10 + 12 * i, pi / 2)
    g.box(hedge, k * 27, 0.64, -6, 38, 0.87, 1.4)
  }
  avenue(g, [-48, -87, 48, -87], r, 6, 0, 8.51)
  g.strip([-48, -80, 48, -80], 2.04, '#cdb38e', 0.235)
  g.box('#d7bd81', 0, 0.25, 42, 4.23, 0.13, 21.5)
  for (const k of sides) g.box(plaster, 0, 0.337, 42 + k * 8.7, 4.2, 0.07, 0.12)
  const stage = g.child(0, 78, pi)
  stage.box('#b08764', 0, 1.12, 0, 23, 2.1, 12)
  stage.box(plaster, 0, 2.21, 0, 23.9, 0.24, 13)
  stage.box('#9b5843', 0, 4.63, -5, 22, 5, 0.52)
  for (let i = -2; i <= 2; i++) stage.box(plaster, i * 5.4, 4.6, 5, 0.51, 5, 0.51)
  stage.box('#eee6ca', 0, 7.12, 0, 24, 0.42, 13.37)
  for (let j = 0; j < 7; j++) stage.box(stone, 0, 2.01 - j * 0.27, 6.68 + j * 0.53, 18, 0.32, 0.57)
  stage.label('DHOBI GHAT', 0, 7.16, 6.8, 12.2, 1.44, flag)
}

export function kaleem(b: Batch) {
  const f = park(b, 'kaleem', 3, '#94b462'),
    r = random(1965)
  perimeter(f, 3)
  // Coordinates run across the Narwala Road garden from the western basin
  // through the central hill to the flower beds and planted eastern entry.
  const g = f.child(-4794, -1861)
  function trace(pixel: number[], width: number, border = true) {
    const p = pixel.map((n) => n / 2)
    g.strip(p, width, '#dabe90', 0.16 + r() * 0.028)
    if (border) avenue(g, p, r, 8.68, width / 2 + 1.48, 6.28, true)
  }
  const ring = [
    80.4, 394.6, 174.1, 286.4, 257.5, 189.9, 427.2, 180.7, 474.2, 147.2, 543.4, 199.7, 610, 231, 756.0,
    190.0, 787.8, 168.1, 826.4, 154.6, 885.1, 138.1, 945.0, 149.0, 1023.0, 135.0, 1165.0, 162.0, 1300.0,
    201.0, 1337.7, 108.2, 1479.0, 185.1, 1592, 271, 1700.9, 236.5, 1827.9, 241.4, 1843.0, 291.0, 1686.0,
    352.0, 1482.0, 504.0, 1558.0, 582.0, 1432.8, 727.0, 1210.0, 547.0, 1135.0, 605.0, 1089.4, 602.8, 870,
    398, 839.2, 424.8, 644.6, 630.8, 531.0, 574.0, 472.0, 616.0, 379.0, 553.0, 313.0, 606.0, 80.4, 394.6,
  ]
  trace(ring, 3.7)
  trace(
    [
      173.7, 286.8, 234.0, 349.0, 265.0, 280.0, 311.0, 253.0, 362.0, 240.0, 426.0, 246.0, 484.0, 284.0,
      493.0, 350.0, 469.0, 412.0, 394.0, 466.0, 326.0, 470.0, 265.0, 440.0, 230.0, 372.0, 234.0, 349.0,
    ],
    3.12,
  )
  trace([473.0, 283.0, 724.0, 267.0, 755.0, 262.0, 774.0, 183.0], 3.72)
  trace(
    [
      470.0, 412.0, 574.0, 423.0, 631.0, 406.0, 698.0, 384.0, 761.0, 402.0, 851.0, 366.0, 940.0, 326.0,
      1035.0, 288.0, 1131.0, 160.0,
    ],
    4.03,
  )
  trace([751.0, 267.0, 816.0, 312.0, 853.0, 365.0, 842.3, 422.5], 3.14, false)
  trace([940.0, 144.0, 962.0, 213.0, 937.0, 286.0, 885.0, 345.0], 2.52, false)
  trace(
    [
      957.0, 320.0, 943.0, 377.0, 962.0, 417.0, 997.0, 444.0, 1022.0, 439.0, 1044.0, 399.0, 1050.0,
      338.0, 1035.0, 288.0,
    ],
    2.63,
  )
  trace([1050.0, 373.0, 1056.0, 436.0, 1112.0, 465.0, 1203.0, 550.0], 2.54)
  trace(
    [
      1167.0, 162.0, 1252.0, 257.0, 1314.0, 282.0, 1375.0, 298.0, 1546.0, 298.0, 1568.0, 393.0, 1518.0,
      430.0, 1481.0, 434.0, 1345.0, 351.0, 1286.0, 365.0, 1112.0, 465.0,
    ],
    3.17,
  )
  trace([1216.0, 223.0, 1425.0, 181.0, 1515.0, 249.0, 1546.0, 298.0, 1663.0, 297.0], 3.23)
  trace([265.0, 440.0, 200.2, 507.3], 1.82, false)
  trace([393.0, 465.0, 398.4, 560.1], 1.94, false)
  trace([536.3, 193.3, 478.0, 277.0], 2.22, false)
  trace([302.0, 298.0, 335.0, 275.0, 402.0, 270.0, 455.0, 304.0], 1.86, false)
  const basin = g.child(193, 172, 0.41)
  basin.disk('#728944', 0, 0.25, 0, 102, 0.22, 62)
  basin.disk('#9b996b', 0, 0.39, 0, 92, 0.22, 54)
  basin.disk('#c2b58c', 0, 0.51, 0, 84, 0.14, 48)
  basin.strip([-2, 27, -2, 13], 3.2, '#947450', 0.91, 0.42)
  basin.chhatri(-2, 12, 7.4, 3.2)
  for (let j = 0; j < 50; j++) {
    const t = (j * tau) / 50,
      x = 48 * Math.sin(t),
      z = 28 * Math.cos(t)
    if (z > 21) continue
    const h = r() * 4 + 1
    basin.put('ball', j % 3 ? '#928870' : '#827d62', x, 0.34, z, 5 + r() * 3, h, 4 + r() * 3)
    if (j % 3 === 0) basin.plant(x, z, 5.33, r)
  }
  const slope = g.child(406, 155, 0.53)
  slope.put('bush', '#89a450', 0, -1, 0, 82, 11, 41)
  for (let j = 0; j < 25; j++)
    slope.put(
      'ball',
      j % 3 === 0 ? '#958465' : '#998f70',
      r() * 17 - 8,
      3 + r() * 2.1,
      r() * 12 - 6,
      4 + r() * 7,
      5 + r() * 3,
      4 + r() * 4,
    )
  slope.strip(ellipse(0, 0, 86, 46), 2.54, sand, 0.33)
  const formal = g.child(808, 149, -0.04)
  for (const k of sides) {
    formal.box(hedge, 0, 0.44, 15 * k, 52, 0.65, 1.3)
    formal.box('#dac4a4', 0, 0.22, 7 * k, 52, 0.12, 12.77)
    for (let j = -2; j <= 2; j++) {
      formal.box('#6f9f44', 10.4 * j, 0.35, 7 * k, 9.3, 0.19, 10.5)
      rose(formal, 10.4 * j, 7 * k, 8.76)
    }
  }
  const gate = g.child(881, 146, 1.21)
  gate.box('#d4a087', 0, 2.66, 0, 42, 5.22, 9.49)
  gate.box(plaster, 0, 5.51, 0, 43, 0.41, 10.32)
  for (let j = -5; j <= 5; j++) {
    gate.box(glass, j * 3.61, 2.9, 4.78, 2.54, 3, 0.28)
    gate.box(plaster, j * 3.61, 2.18, 5, 0.11, 4, 0.21)
  }
  gate.label('KALEEM SHAHEED PARK', 0, 5.54, 5.28, 34, 2.2, flag)
  for (const [x, z] of [
    [703, 249],
    [753, 145],
    [507, 193],
    [331, 156],
    [121, 192],
  ])
    g.chhatri(x, z, 10, 4.51)
  for (const [x, z] of [
    [704, 113],
    [683, 169],
    [750, 263],
    [796, 169],
    [574, 147],
    [842, 141],
    [364, 211],
    [152, 234],
    [252, 258],
    [200, 114],
    [249, 213],
    [698, 311],
    [568, 211],
    [727, 186],
    [646, 128],
    [651, 221],
  ]) {
    for (let j = 0; j < 11; j++) g.plant(x + r() * 29 - 14, z + r() * 19 - 9, 4 + r() * 7, r)
  }
  for (let j = 0; j < 6; j++) {
    const x = 603 + j * 5
    g.box('#a24431', x, 2, 129, 0.16, 3.74, 0.16)
    g.box('#a24431', x, 2, 134, 0.16, 3.74, 0.16)
    g.box(metal, x, 3.87, 131.5, 0.16, 0.16, 5.12)
    g.box(iron, x, 2.31, 131.5, 0.11, 3, 0.11)
    g.box(gold, x, 0.87, 131.5, 1.12, 0.14, 1)
  }
}
