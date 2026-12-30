import type { Tile } from './cities'
import { Batch, random, tree } from './geometry'
import { inside } from './roads'

// Site outlines are in city coordinates. The inset path is an interpretation,
// supplementary to any surveyed footways. Use oriented extents for sports.
function frame(p: number[]) {
  let axis = 0,
    longest = 0
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length,
      dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1],
      l = Math.hypot(dx, dz)
    if (l > longest) {
      longest = l
      axis = Math.atan2(-dz, dx)
    }
  }
  const c = Math.cos(axis),
    s = Math.sin(axis)
  let l = Infinity,
    r = -Infinity,
    n = Infinity,
    b = -Infinity
  for (let i = 0; i < p.length; i += 2) {
    const u = p[i] * c - p[i + 1] * s,
      v = p[i] * s + p[i + 1] * c
    l = Math.min(l, u)
    r = Math.max(r, u)
    n = Math.min(n, v)
    b = Math.max(b, v)
  }
  const x = (c * (l + r) + s * (n + b)) / 2,
    z = (c * (n + b) - s * (l + r)) / 2
  return {
    x,
    z,
    a: axis + (r - l < b - n ? Math.PI / 2 : 0),
    w: Math.max(r - l, b - n),
    d: Math.min(r - l, b - n),
  }
}
function edge(p: number[], fn: (x: number, z: number, a: number, l: number) => void) {
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length,
      dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1]
    if (Math.hypot(dx, dz) > 0.02) fn(p[i], p[i + 1], Math.atan2(-dz, dx), Math.hypot(dx, dz))
  }
}
function sports(b: Batch, p: number[], kind: string, near: boolean) {
  const { x, z, w, d, a } = frame(p),
    c = Math.cos(a),
    s = Math.sin(a)
  const part = (
    colour: string,
    u: number,
    h: number,
    v: number,
    width: number,
    t: number,
    l: number,
    angle = 0,
  ) => b.box(colour, x + c * u + s * v, h, z - s * u + c * v, width, t, l, a + angle)
  const white = '#fff5d7'
  const ring = (u: number, radius: number) => {
    for (let j = 0; j < 32; j++) {
      const t = (j * Math.PI) / 16
      part(white, u + Math.cos(t) * radius, 0.139, Math.sin(t) * radius, 0.14, 0.02, radius * 0.202, -t)
    }
  }
  if (kind === 'cricket') {
    part('#cca37a', 0, 0.094, 0, 22, 0.05, 4.8)
    part('#d4b284', 0, 0.128, 0, 20.5, 0.026, 3.05)
    for (const side of [-1, 1]) {
      part(white, side * 9, 0.153, 0, 0.115, 0.022, 3.6)
      if (near)
        for (let j = -1; j <= 1; j++) part('#e9c490', side * 10, 0.503, j * 0.12, 0.055, 0.721, 0.055)
    }
    ring(0, d * 0.395)
    return
  }
  const foot = kind === 'soccer'
  const l = Math.min(foot ? 103 : 28, w * 0.91),
    depth = Math.min(foot ? 66 : 15, d * 0.9)
  if (!foot) part('#b67b58', 0, 0.084, 0, l + 1, 0.042, depth + 1)
  for (const side of [-1, 1]) {
    part(white, (side * l) / 2, 0.119, 0, 0.13, 0.035, depth)
    part(white, 0, 0.119, (side * depth) / 2, l, 0.035, 0.13)
    const m = foot ? 7.32 : 1.7,
      h = foot ? 2.4 : 3.05
    if (foot) {
      for (const k of [-1, 1]) part(white, (side * l) / 2, h / 2, (k * m) / 2, 0.136, h, 0.136)
      part(white, (side * l) / 2, h, 0, 0.136, 0.136, m)
      part(white, side * l * 0.344, 0.124, 0, 0.125, 0.035, depth * 0.6)
      for (const k of [-1, 1])
        part(white, side * l * 0.422, 0.124, k * depth * 0.3, l * 0.156, 0.035, 0.13)
    } else {
      part('#53585a', side * (l / 2 + 0.26), 1.76, 0, 0.13, 3.51, 0.13)
      part(white, (side * l) / 2, h + 0.41, 0, 0.11, 1, m)
      part('#c34631', side * (l / 2 - 0.39), h, 0, 0.64, 0.08, 0.56)
    }
  }
  part(white, 0, 0.12, 0, 0.14, 0.028, depth)
  ring(0, foot ? 8.5 : 1.81)
}
function garden(b: Batch, p: number[], loop: number[], near: boolean) {
  const rng = random(Math.round(p[0] * 1307 + p[1] * 211))
  const { d, w } = frame(p)
  if (d < 14 || w < 16) return
  // Leave open space in the centre of the block and put furniture beside
  // the perimeter path. Test the inward normal instead of assuming winding.
  edge(loop, (x, z, a, l) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    b.box('#d0b589', x + (c * l) / 2, 0.096, z - (s * l) / 2, l + 0.63, 0.066, 1.65, a)
    for (let j = 4; j < l - 1.5; j += 7.2 + rng() * 3.8) {
      const u = x + c * j,
        v = z - s * j
      const side = inside(loop, u + s * 0.5, v + c * 0.5) ? 1 : -1
      const tx = u - s * side * 2.17,
        tz = v - c * side * 2.17
      if (inside(p, tx, tz) && rng() < 0.83) tree(b, tx, tz, 3.3 + 4.88 * rng(), rng, near)
      if (!near || rng() < 0.68) continue
      const put = (col: string, y: number, h: number, width: number, depth: number, off: number) =>
        b.box(col, u + s * side * off, y, v + c * side * off, width, h, depth, a)
      put('#816243', 0.56, 0.16, 2.18, 0.58, 1.55)
      put('#94684a', 0.89, 0.62, 2.18, 0.13, 1.79)
      put('#79776c', 0.31, 0.43, 1.86, 0.34, 1.54)
      if (rng() < 0.5) continue
      b.box(
        '#365450',
        u + c * 1.57 + s * side * 1.55,
        1.96,
        v - s * 1.57 + c * side * 1.55,
        0.093,
        3.9,
        0.093,
      )
      b.add(
        'ball',
        '#ffe7a1',
        u + c * 1.57 + s * side * 1.55,
        4,
        v - s * 1.57 + c * side * 1.55,
        0.43,
        0.57,
        0.43,
      )
    }
  })
}
export function districtDetails(ground: Batch, b: Batch, tile: Tile, near: boolean) {
  const colours = { earth: '#cdb891', green: '#97ae66', court: '#b9b1a1', path: '#d7c8a0' }
  for (const [kind, p] of tile.surfaces ?? [])
    ground.polygon(
      p,
      kind === 'path' ? 0.054 : kind === 'court' ? 0.043 : kind === 'earth' ? 0.036 : 0.031,
      colours[kind],
    )
  // Approximate planting rows confined to open crop cover. Colours follow
  // vegetation strength, while the furrow spacing is purely illustrative.
  for (const [x, z, a, index] of tile.beds ?? []) {
    const rng = random(Math.round(x * 6157 + z * 421))
    const band = Math.min(4, Math.max(0, Math.floor((index - 0.3) * 8.6)))
    const fill = ['#b6b472', '#a5af62', '#95ac61', '#80a356', '#709650'][band]
    const leaf = ['#c5c281', '#b3ba76', '#a7ba72', '#8daf67', '#82a95d'][band]
    const soil = ['#a29b63', '#959959', '#83965a', '#75904d', '#638346'][band]
    const bed = (u: number, v: number, w: number, d: number, y: number, t: number, col: string) =>
      ground.box(
        col,
        x + u * Math.cos(a) + v * Math.sin(a),
        y,
        z - u * Math.sin(a) + v * Math.cos(a),
        w,
        t,
        d,
        a,
      )
    bed(0, 0, 53.4, 35.4, 0.017, 0.046, fill)
    if (!near) continue
    const count = rng() < 0.5 ? 16 : 25
    for (let j = 0; j < count; j++) {
      const offset = ((j + 0.5) / count - 0.5) * 34.5
      bed(0, offset, 52.3, 16 / count, 0.078, 0.115, rng() < 0.88 ? leaf : fill)
    }
    for (const end of [-1, 1]) {
      bed(end * 26.52, 0, 0.54, 35.4, 0.1, 0.18, soil)
      bed(0, end * 17.48, 52.6, 0.32, 0.11, 0.22, soil)
    }
  }
  for (const [kind, p, loop] of tile.sites ?? []) {
    if (kind === 'park') {
      garden(b, p, loop, near)
    } else if (kind === 'burial') {
      ground.polygon(p, 0.045, '#b4ae83')
      if (!near) continue
      const { x, z, w, d } = frame(p)
      const r = random(Math.round(x * 1237 + z))
      // Low masonry markers in groups with unbuilt aisles between them.
      const a = -0.179,
        c = Math.cos(a),
        s = Math.sin(a)
      const radius = Math.hypot(w, d) / 2
      for (let u = -radius; u < radius; u += 3.13)
        for (let v = -radius; v < radius; v += 1.74) {
          if (Math.floor(u / 3.13) % 7 === 0 || r() < 0.22) continue
          const px = x + c * u + s * v,
            pz = z - s * u + c * v
          if (!inside(p, px, pz)) continue
          b.box(r() < 0.5 ? '#d2c2a7' : '#a9967e', px, 0.22, pz, 1.96, 0.35, 0.86, a)
          b.box('#e9e0c8', px - c * 0.92, 0.42, pz + s * 0.92, 0.15, 0.81, 0.76, a)
        }
    } else {
      ground.polygon(p, 0.046, '#92ac61')
      sports(b, p, kind, near)
    }
  }
  for (const [index, p] of tile.solar ?? []) {
    const h = tile.b[index][0] + 0.36
    b.polygon(p, h, '#334f67')
    if (!near) continue
    const { x, z, w, d, a } = frame(p),
      c = Math.cos(a),
      s = Math.sin(a)
    for (let i = -w / 2 + 1; i < w / 2; i += 2.5) {
      for (let j = -d / 2 + 1; j < d / 2; j += 3.62) {
        const u = x + c * i + s * j,
          v = z - s * i + c * j
        if (
          inside(p, u, v) &&
          inside(p, u + s * 1.76, v + c * 1.76) &&
          inside(p, u - s * 1.76, v - c * 1.76)
        )
          b.box('#97b1bd', u, h + 0.047, v, 0.06, 0.075, 3.65, a)
      }
    }
  }
}
