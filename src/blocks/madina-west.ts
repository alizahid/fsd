import { Batch } from '../geometry'
import { classic } from '../housing/classic'
import { contemporary } from '../housing/contemporary'
import { entrance } from '../housing/entrance'
import type { Lot } from '../housing/lot'
import { site } from './kohinoor'

const pi = Math.PI
const pair = [-1, 1]
const pale = '#eee1c3',
  iron = '#3d494c',
  slate = '#677171',
  white = '#f8f4de',
  glass = '#375461'
type Point = [number, number]
type Vertex = [number, number, number]

// The long axis runs NW to SE. The pavilion is on the southwestern straight.
// All dimensions use the existing access ring and the mapped hockey pitch.
export function hockey(b: Batch) {
  const { box, at, car, person, put, panel, strip, rng, plant } = site(b, 311, -0.742)
  const pos = (u: number, h: number, v: number): Vertex => {
    const [x, z] = at(u, v)
    return [x, h, z]
  }
  const edge = (
    r: number,
    y: number,
    callback: (a: Vertex, d: Vertex, u: number, v: number, t: number) => void,
  ) => {
    const corners = 12,
      steps = 14
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant === 0 || quadrant === 3 ? 1 : -1,
        sz = quadrant < 2 ? 1 : -1
      const cx = 30 * sx,
        cz = 3 * sz
      for (let j = 0; j < corners; j++) {
        const a = (pi / 2) * (quadrant + j / corners),
          d = a + pi / 2 / corners,
          mid = (a + d) / 2
        callback(
          pos(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r),
          pos(cx + Math.cos(d) * r, y, cz + Math.sin(d) * r),
          cx + r * Math.cos(mid),
          cz + r * Math.sin(mid),
          mid,
        )
      }
      const n = quadrant % 2 ? 1 : steps
      const a = ((quadrant + 1) * pi) / 2
      for (let j = 0; j < n; j++) {
        const pt = (i: number): Point => [
          Math.cos(a) * r + cx * (quadrant % 2 ? 1 : 1 - (2 * i) / n),
          Math.sin(a) * r + cz * (quadrant % 2 ? 1 - 2 * i : 1),
        ]
        const u = pt(j),
          v = pt(j + 1),
          m = pt(j + 0.5)
        callback(pos(u[0], y, u[1]), pos(v[0], y, v[1]), m[0], m[1], a)
      }
    }
  }
  const tier = (inner: number, y1: number, outer: number, y2: number, color: string, cut = true) => {
    const points: [Vertex, Vertex][] = []
    edge(inner, y1, (a, d) => points.push([a, d]))
    let k = 0
    edge(outer, y2, (a, d, u, v) => {
      const [a0, d0] = points[k++]
      if (cut && v > 30 && Math.abs(u) < 21.4) return
      b.quad(a0, d0, d, a, color, inner === outer ? 0.79 : 1)
    })
  }
  box('#b6aa96', 0, 0.071, 0, 106, 0.12, 75)
  for (let i = 0; i < 14; i++) box(i % 2 ? '#779556' : '#729250', (i - 6.5) * 7, 0.19, 0, 7, 0.139, 61.5)
  for (const s of pair) {
    box(white, 0, 0.269, s * 27.5, 91.58, 0.018, 0.16)
    for (const u of [22.8, 45.7]) box(white, s * u, 0.272, 0, 0.16, 0.018, 55.1)
    for (const j of [0, 1]) {
      const radius = j ? 19.63 : 14.63
      const arc = (i: number): Point => {
        const a = (pi * i) / 42 - pi / 2
        return [s * (45.7 - radius * Math.cos(a)), radius * Math.sin(a) + (i < 21 ? -1.83 : 1.83)]
      }
      for (let i = 0; i < 42; i++)
        if (!j || i % 2 === 0) strip(arc(i), arc(i + 1), white, 0.273, j ? 0.085 : 0.164, 0.018)
    }
    for (const side of pair) {
      box(white, s * 45.72, 1.32, side * 1.83, 0.14, 2.22, 0.14)
      box(iron, s * 46.49, 0.51, side * 1.85, 1.58, 0.54, 0.075)
      for (let i = 0; i < 6; i++)
        box('#c3c6ac', s * 46.47, 0.78 + i * 0.29, side * 1.85, 1.52, 0.025, 0.032)
      box('#7c8770', s * 47.19, 1.31, side * 1.83, 0.082, 2.12, 0.084)
    }
    box(white, s * 45.71, 2.42, 0, 0.14, 0.14, 3.78)
    box(iron, s * 47.23, 0.51, 0, 0.08, 0.54, 3.72)
    for (let i = -6; i <= 6; i++) box('#c3c6ac', s * 47.23, 1.54, i * 0.29, 0.033, 1.72, 0.03)
    for (let j = 0; j < 7; j++) box('#c3c6ac', s * 47.24, 0.76 + j * 0.269, 0, 0.03, 0.024, 3.62)
    put('drum', white, s * 39.3, 0.283, 0, 0.27, 0.036, 0.27)
  }
  box(white, 0, 0.273, 0, 0.16, 0.018, 55)
  // Aisles at both changes of rake, freestanding vomitories and an outer parapet.
  tier(32, 0.08, 32, 1.05, '#716e61', false)
  tier(32, 1.05, 33, 1.05, '#e5e2d6', false)
  let r = 33,
    h = 1.05
  for (let j = 0; j < 25; j++) {
    const walk = j === 9 || j === 17
    const w = walk ? 2.45 : 1.08,
      rise = walk ? 0.11 : 0.431
    tier(r, h, r, h + rise, '#928c7c')
    tier(r, h + rise, r + w, h + rise, walk ? '#acaa9b' : j % 5 ? '#d5d0c0' : '#ebe4d3')
    r += w
    h += rise
  }
  tier(r, h, r, h + 0.7, pale)
  tier(r, h + 0.7, r + 0.48, h + 0.7, white)
  tier(r + 0.48, 0, r + 0.48, h + 0.7, '#ad9482')
  for (const s of pair) {
    for (const a of [-1.02, -0.51, 0, 0.51, 1.02]) {
      const u = s * (30 + Math.cos(a) * r),
        v = 3 * Math.sign(a) + Math.sin(a) * r
      const t = -s * a
      put(
        'box',
        '#928c83',
        s * (30 + Math.cos(a) * 48),
        6.3,
        3 * Math.sign(a) + Math.sin(a) * 48,
        31.8,
        0.13,
        1.16,
        t,
        0,
        s * 0.34,
      )
      box('#5b584f', u, 2.65, v, 1.07, 5.3, 3.41, t)
      box('#e0c6aa', u, 5.32, v, 1.9, 0.32, 4.1, t)
      for (const k of pair)
        box(
          '#d1c4ae',
          u - k * s * Math.sin(a) * 1.89,
          4.8,
          v + k * Math.cos(a) * 1.89,
          1.14,
          9.6,
          0.46,
          t,
        )
    }
    for (let i = -3; i <= 3; i++) {
      box('#594e46', i * 8.34, 2.43, -r - 3.39, 0.08 + 6.52, 4.87, 0.71)
      box('#b5967c', i * 8.34, 5.12, -r - 3.49, 7.1, 0.31, 1.13)
    }
    for (let j = 0; j < 6; j++) if (rng() > 0.23) car(-88 + s * j * 1.79, 22 + s * j * 3.82, -1.15)
    // Independent light towers overlooking the two ends.
    for (const t of pair) {
      const x = s * 66,
        z = t * 37,
        a = Math.atan2(-x, -z)
      put('drum', slate, x, 15.15, z, 0.78, 30.1, 0.78)
      put('drum', iron, x, 24.15, z, 2.34, 0.27, 2.34)
      box(iron, x, 29.5, z, 5.9, 3.11, 0.36, a)
      for (let i = -3; i <= 3; i++)
        for (let j = -1; j <= 1; j++)
          box(
            '#f5e4b7',
            x + i * 0.813 * Math.cos(a) + 0.23 * Math.sin(a),
            29.45 + j * 0.91,
            z - i * 0.813 * Math.sin(a) + 0.23 * Math.cos(a),
            0.66,
            0.73,
            0.26,
            a,
          )
    }
  }
  // Main stand with eight curved concrete bays and a central viewing booth.
  box('#a88d77', 0, 5.83, 54, 43.1, 11.58, 22)
  box('#beaa94', 0, 3.21, 39.25, 43.1, 6.4, 7.5)
  box(glass, 0, 8.87, 42.96, 42.73, 4.75, 0.31)
  for (let i = -10; i <= 10; i++) box(pale, i * 2.11, 8.91, 42.7, 0.22, 5.24, 0.58)
  for (let j = 0; j < 7; j++)
    box(j % 2 ? '#a49786' : '#d5cbbb', 0, 6.34 + j * 0.47, 35.85 + j * 0.86, 42, 0.51, 0.9)
  for (let i = -4; i <= 4; i++) {
    box(pale, i * 5.34, 10.72, 43.2, 0.41, 7.58, 0.53)
    box('#d2bda2', i * 5.34, 5.86, 65.14, 0.42, 11.66, 0.5)
  }
  for (let i = -4; i < 4; i++) {
    box('#554c44', i * 5.34 + 2.67, 2.1, 65.05, 4.81, 4.22, 0.2)
    box(glass, i * 5.34 + 2.67, 8.42, 65.07, 4.43, 2.45, 0.22)
    for (let j = 0; j < 8; j++) {
      const f = (k: number): Point => [
        5.34 * i + 2.67 - 2.67 * Math.cos((pi * k) / 8),
        13.52 + 1.48 * Math.sin((pi * k) / 8),
      ]
      const [x, y] = f(j),
        [xx, yy] = f(j + 1)
      b.quad(pos(x, y, 37), pos(xx, yy, 37), pos(xx, yy, 63.8), pos(x, y, 63.8), '#dddace')
      b.quad(pos(x, y, 37), pos(xx, yy, 37), pos(xx, yy - 0.26, 37), pos(x, y - 0.26, 37), '#9c927e')
    }
  }
  box('#375c50', 0, 5.47, 65.45, 32, 1.69, 0.38)
  panel('FAISALABAD HOCKEY STADIUM', 0, 5.47, 65.69, 31.64, 1.6, '#375c50')
  box('#c8c1b2', 0, 10.81, 37.5, 9.62, 5.77, 5.4)
  box(glass, 0, 12.32, 34.72, 9.41, 2.34, 0.12)
  box(white, 0, 13.96, 37.5, 10.53, 0.36, 6.42)
  for (let j = 0; j < 19; j++) person(rng() * 26 - 13, 66 + rng() * 2.4)
  for (let j = 0; j < 12; j++) plant(-110 - rng() * 4, j * 6.8 - 22, 4.2 + rng() * 2.76)
  // Kidney-shaped dry garden on the eastern apron.
  for (let i = 0; i < 18; i++) {
    const x = 112 + Math.sin(i * 0.31) * 2.5,
      z = 7 + i * 1.72
    put('disk', '#908172', x, 0.27, z, 11.42, 0.4, 11.42)
    put('disk', '#c3b894', x, 0.46, z, 10.05, 0.12, 10.05)
  }
}

// The OSM object covers the entire hospital compound. The roofs inside it
// resolve into a stepped ward building, a separate wing and service blocks.
export function pessi(b: Batch) {
  const { box, put, plant, car, panel, person, rng } = site(b, 137, -0.738)
  const red = '#a65940',
    clay = '#bc795d',
    ivory = '#ffefda'
  const block = (x: number, z: number, w: number, d: number, floors: number, sides: string) => {
    const h = 4.05 * floors
    box(red, x, h / 2, z, w, h, d)
    box('#c4b3a2', x, h + 0.08, z, w + 0.1, 0.18, d + 0.1)
    for (const side of 'nwes') {
      const along = 'ns'.includes(side)
      const t = 'ws'.includes(side) ? 1 : -1
      const len = along ? w : d,
        depth = along ? d : w
      const wall = (
        col: string,
        u: number,
        base: number,
        v: number,
        a: number,
        k: number,
        th: number,
      ) => {
        const off = t * (depth * 0.5 + v)
        box(col, x + (along ? u : -off), base, z + (along ? off : u), along ? a : th, k, along ? th : a)
      }
      wall(ivory, 0, h - 0.15, 0.05, len + 0.54, 0.42, 0.46)
      wall('#75564c', 0, 0.6, 0, len + 0.1, 1.09, 0.27)
      wall(iron, 0, h + 0.78, 0.01, len, 0.073, 0.07)
      for (let i = 1; i < len; i += 1.2) wall('#ccb89e', i - len / 2, h + 0.43, 0, 0.069, 0.79, 0.06)
      if (!sides.includes(side)) continue
      const n = Math.floor(len / 3.78)
      for (let j = 0; j < n; j++) {
        const u = len * ((j + 0.5) / n - 0.5)
        for (let k = 0; k < floors; k++) {
          const y = k * 4.05 + 2.14
          wall('#6b3e31', u, y, 0.064, 1.91, 2.22, 0.18)
          wall(glass, u, y, 0.166, 1.66, 2.01, 0.07)
          wall('#c9c3b9', u, y, 0.21, 0.084, 2, 0.058)
          wall('#dfbea6', u, y + 0.94, 0.27, 2.03, 0.13, 0.48)
          wall(clay, u, y - 1.09, 0.19, 1.95, 0.16, 0.36)
          if (rng() < 0.3) {
            wall('#d6d3c8', u + 1.09, y - 0.6, 0.39, 0.79, 0.59, 0.46)
            wall('#908980', u + 1.09, y - 0.58, 0.65, 0.46, 0.38, 0.07)
          }
        }
      }
    }
    if (d > 10) {
      box('#ab8777', x, h + 1.31, z, 5.12, 2.52, 4.1)
      box(ivory, x, h + 2.58, z, 5.41, 0.21, 4.47)
      for (const s of pair) put('drum', '#c7c6b8', x + s * 3.93, h + 0.94, z, 1.59, 1.71, 1.59)
    }
  }
  box('#c5b7a1', -34.4, 0.075, -23, 90.4, 0.09, 120)
  box('#c5b7a1', 64, 0.074, 10, 115, 0.09, 55)
  box('#93a966', -47, 0.139, -55, 32, 0.07, 42)
  box('#a1ae72', -18, 0.139, 22, 17, 0.07, 24)
  block(-56, -13, 19.9, 38.6, 3, 'nws')
  block(-37.4, -19.6, 17.3, 24.8, 3, 'n')
  block(-37.4, 6.1, 17.29, 26.54, 3, 'wes')
  block(-18.6, -19.5, 20.1, 41, 3, 's')
  block(-12.6, -50.9, 32.1, 21.6, 3, 'nw')
  block(-0.2, -25.9, 15.8, 28.2, 3, 'es')
  block(47.5, 7.2, 48, 34, 3, 'nwes')
  block(98.7, 3.6, 39, 13.6, 2, 'sne')
  block(110, 22, 12, 22, 2, 'ew')
  block(-67, -66, 12, 17, 1, 'se')
  // Columned entrance, ramps and an ambulance at the Susan Road end.
  box(glass, -66.1, 2.33, -4.3, 0.15, 4.17, 8.6)
  box(ivory, -70.5, 0.44, -4.3, 9, 0.84, 12.9)
  for (const j of pair) {
    put('drum', ivory, -73.55, 2.57, -4.3 + j * 5.65, 0.78, 4.7, 0.78)
    put('box', '#a29e90', -74.07, 0.45, -4.3 + j * 11.8, 2.34, 0.28, 11.73, 0, j * 0.059)
    for (const s of pair) {
      for (let i = 0; i < 6; i++)
        box(iron, -74.07 + s * 1.08, 1.12 - 0.142 * i, -4.3 + j * (6.7 + i * 2.07), 0.056, 0.86, 0.065)
      put('box', iron, -74.07 + s * 1.08, 1.51, -4.3 + j * 11.8, 0.065, 0.07, 11.72, 0, j * 0.059)
    }
  }
  box(ivory, -70.8, 4.92, -4.3, 10, 0.63, 13.25)
  box(white, -75.81, 5.75, -4.3, 0.17, 2.43, 13.17)
  panel('سوشل سکیورٹی ہسپتال فیصل آباد', -75.92, 5.78, -4.3, 13, 2.08, white, '#204573', -pi / 2)
  box('#a03530', -75.94, 4.76, -4.3, 0.084, 0.21, 13.18)
  box(ivory, 51, 4, 28, 15, 0.58, 4.8)
  for (const x of [44, 58]) box(ivory, x, 2.05, 29, 0.44, 4, 0.44)
  panel('PUNJAB SOCIAL SECURITY HOSPITAL', 51, 4.4, 30.44, 15, 1.12, '#235565')
  for (let k = 0; k < 9; k++) car(-65 + 3.73 * k, 30, 0.44)
  box('#3c4645', -78, 0.45, 12, 1.99, 0.66, 4.86)
  box(white, -78, 1.42, 12, 2.06, 1.85, 4.74)
  box(glass, -78, 1.73, 12, 2.12, 0.75, 4.78)
  box(white, -78, 1.64, 11.3, 2.18, 1.41, 3.27)
  box('#b74635', -78, 1.3, 12, 2.24, 0.21, 4.87)
  box('#b74635', -78, 2.45, 13.15, 1.5, 0.25, 0.39)
  for (let i = 0; i < 14; i++) person(-77 + rng() * 4.2, 18 + rng() * 11.55)
  for (let i = 0; i < 6; i++) plant(-62 + 6 * i, -71, 6.4 + rng() * 4)
  for (let i = 0; i < 5; i++) plant(-17, 10 + i * 5.31, 6 + rng() * 3)
  for (let i = 0; i < 9; i++) plant(8 + 12.1 * i, 34, 4.9 + rng() * 3.4)
  // Water tower appears at the north edge in both the Susan Road and hospital views.
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3
    box('#b7ad99', 5 + 3.7 * Math.cos(a), 8.84, -73 + 3.7 * Math.sin(a), 0.53, 17.5, 0.53)
    for (let j = 1; j <= 3; j++)
      box(
        '#a5917a',
        5 + 3.21 * Math.cos(a + pi / 6),
        j * 4.67,
        -73 + 3.21 * Math.sin(a + pi / 6),
        0.38,
        0.58,
        3.75,
        -a - pi / 6,
      )
  }
  put('disk', '#bab49f', 5, 19.23, -73, 11.42, 4.39, 11.42)
  put('disk', '#648b83', 5, 20.9, -73, 11.67, 0.39, 11.67)
  put('bush', '#c8bfaa', 5, 21.09, -73, 11.3, 2.66, 11.3)
}

// Two back-to-back residential rows replace a single falsely unified industrial roof.
export function parkRowWest(b: Batch) {
  const yaw = -0.736
  const { at, box, strip, person, plant, put, rng } = site(b, 1023, yaw)
  function row(xs: number[], v: number, d: number, north: boolean, seed: number) {
    for (let i = 1; i < xs.length; i++) {
      const [x, z] = at((xs[i - 1] + xs[i]) / 2, v)
      const code = i + seed
      const lot: Lot = {
        x,
        z,
        yaw: yaw + (north ? pi : 0),
        w: xs[i] - xs[i - 1] - 0.18,
        d,
        variant: (i * 7 + seed) % 3,
        seed: Math.imul(code, 0x45d9f3b) >>> 0,
        floors: code % 6 === 0 ? 1 : 2,
      }
      const door = (code % 5 === 1 || code % 5 === 4 ? classic : contemporary)(b, lot)
      entrance(b, lot, door, north ? 2.42 : v < 0 ? 2.24 : 2.02)
    }
  }
  row([-86, -72.5, -58, -43, -30, -17, -3.5, 11, 25, 38.6, 52.7], 45.85, 21.7, true, 101)
  row([-86, -71, -57, -44.1, -29, -15.8, -2, 12.2, 25, 38, 52.7], 68.1, 22.2, false, 132)
  row([-14.4, 0.5, 16, 32.4, 47.6], -53.5, 34.5, false, 157)
  row([-54.5, -41, -28.5], -53, 33.3, false, 177)
  // Worn lawn with a transverse path and circular planting beds at the NW end.
  box('#9fa763', -0.48, 0.068, 0, 105.55, 0.091, 48.59)
  box('#b2ad70', 17.7, 0.123, 0, 65, 0.031, 45.53)
  box('#a4ab6a', -35, 0.123, 0, 33.46, 0.032, 45.51)
  for (const s of pair) {
    strip([-52, s * 23.65], [52, s * 23.65], '#c7ad88', 0.167, 1.18, 0.048)
    strip([s * 52, -23.65], [s * 52, 23.65], '#c7ad88', 0.167, 1.18, 0.048)
    for (let i = 0; i < 15; i++) {
      const t = -48 + i * 6.91
      if (i === 5 || i === 10) continue
      plant(t + rng(), s * (21.8 - rng() * 0.98), 3.54 + rng() * 3.81)
      if (i % 3 === 0) {
        const v = s * 19
        box('#775538', t, 0.56, v, 2.46, 0.19, 0.58)
        box('#885c38', t, 0.96, v + s * 0.33, 2.46, 0.49, 0.076)
        for (const side of pair) box(iron, t + 0.86 * side, 0.36, v, 0.11, 0.48, 0.51)
      }
    }
    for (let i = 0; i < 6; i++) plant(s * 50.3, -17.1 + i * 7.24, 4.41 + rng() * 2.7)
  }
  strip([-14.2, -23.5], [-14.2, 23.5], '#d4bf9f', 0.18, 2.23, 0.06)
  for (const [x, z] of [
    [-40, -12],
    [-24.3, 4.6],
  ]) {
    put('disk', pale, x, 0.25, z, 4.33, 0.35, 4.33)
    put('disk', '#89694c', x, 0.433, z, 3.73, 0.09, 3.73)
    for (let i = 0; i < 10; i++)
      put(
        'bush',
        i % 2 ? '#63833c' : '#b57149',
        x + 1.32 * Math.cos((i * pi) / 5),
        0.669,
        z + 1.32 * Math.sin((i * pi) / 5),
        0.68,
        0.58,
        0.65,
      )
  }
  plant(-34, 2.21, 5.9)
  for (let i = 0; i < 5; i++) person(-14.91 + 1.26 * rng(), -16 + 34 * rng())
}
