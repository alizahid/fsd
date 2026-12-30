// UAF old science block and Faisalabad airport. Model and placement notes in docs/west.md.
import { type Batch, random, tree } from '../geometry'
import { sign } from '../signs'

type P = [number, number, number]
const pi = Math.PI
const cream = '#ffeecd',
  white = '#faf7ec',
  glass = '#34515b',
  metal = '#566268',
  slate = '#405156'
const brick = '#b55f44',
  brickLight = '#d78457',
  brickDark = '#823e32',
  roof = '#c69272'
function workshop(b: Batch, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const pos = (x: number, y: number, z: number): P => [x * c + z * s, y, z * c - x * s]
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
  const bulb = (color: string, x: number, y: number, z: number, w: number, h: number, d = w) =>
    b.add('bush', color, ...pos(x, y, z), w, h, d, angle)
  function beam(color: string, [x, y, z]: P, [u, v, w]: P, thick: number, height = thick) {
    const dx = u - x,
      dy = v - y,
      dz = w - z
    box(
      color,
      x + dx / 2,
      y + dy / 2,
      z + dz / 2,
      thick,
      height,
      Math.hypot(dx, dy, dz),
      Math.atan2(dx, dz),
      -Math.atan2(dy, Math.hypot(dx, dz)),
    )
  }
  const triangle = (color: string, v: P, w: P, u: P) => b.tri(pos(...v), pos(...w), pos(...u), color)
  const poly = (color: string, y: number, p: number[]) => {
    const vertices: number[] = []
    for (let i = 0; i < p.length; i += 2) {
      const [x, , z] = pos(p[i], y, p[i + 1])
      vertices.push(x, z)
    }
    b.polygon(vertices, y, color)
  }
  const r = random(646)
  const plant = (x: number, z: number, h: number) => {
    const [u, , v] = pos(x, 0, z)
    tree(b, u, v, h, r, true)
  }
  function arch(x: number, y: number, z: number, w: number, h: number, tone: string, trim: string) {
    const r = w / 2,
      top = y + h,
      rise = r * 0.72
    box(tone, x, (y + top - rise) / 2, z, w, h - rise, 0.18)
    triangle(tone, [x - r, top - rise, z + 0.09], [x + r, top - rise, z + 0.09], [x, top, z + 0.09])
    box(trim, x, y, z + 0.12, w + 0.57, 0.19, 0.31)
    box('#818679', x, y + (h - rise) / 2, z + 0.14, 0.13, h - rise, 0.11)
    box('#818679', x, y + 0.58 * (h - rise), z + 0.14, w, 0.13, 0.11)
    for (const t of [-1, 1]) {
      beam(trim, [x, top + 0.1, z + 0.13], [x + t * (r + 0.08), top - rise, z + 0.13], 0.29)
      box(trim, x + t * (r + 0.11), y + (h - rise) / 2, z + 0.13, 0.21, h - rise, 0.3)
    }
  }
  function flag(x: number, y: number, z: number, color: string) {
    drum(metal, x, y + 2.81, z, 0.12, 5.62)
    box(white, x + 0.27, y + 4.63, z, 0.53, 1.88, 0.09)
    box(color, x + 1.76, y + 4.63, z - 0.15, 2.53, 1.88, 0.1, 0.12)
    if (color === '#175b41' || color === '#146844') {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 12; j++) {
          const a = 1.31 + (j * 4.9) / 12,
            q = a + 4.9 / 12
          const p = (t: number): P => [
            x + 1.66 + 0.49 * Math.sin(t),
            y + 4.66 + 0.49 * Math.cos(t),
            z - 0.14 + side * 0.18,
          ]
          beam(white, p(a), p(q), 0.105)
        }
        box(white, x + 1.99, y + 4.92, z - 0.14 + side * 0.18, 0.21, 0.21, 0.065, 0, 0, 0.4)
      }
    }
  }
  return { box, drum, bulb, beam, triangle, poly, plant, pos, arch, r, flag }
}

export function uaf(b: Batch) {
  const { box, drum, bulb, beam, pos, arch, r, plant, flag, triangle } = workshop(b, 3.061)
  function battlements(x: number, y: number, z: number, w: number) {
    const n = Math.max(2, Math.round(w / 1.23))
    box(brickDark, x, y - 0.08, z, w + 0.8, 0.28, 0.93)
    box(brickLight, x, y + 0.18, z, w + 0.57, 0.29, 0.87)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      box(brick, u, y + 0.65, z, 1.11, 0.73, 0.51)
      box(brickLight, u, y + 1.08, z, 0.78, 0.19, 0.54)
    }
  }
  function tower(x: number, z: number) {
    drum(brick, x, 8.32, z, 3.57, 16.63)
    drum(brickDark, x, 15.26, z, 4.77, 0.43)
    drum(brickLight, x, 15.64, z, 4.32, 0.4)
    drum(roof, x, 16.09, z, 3.68, 0.29)
    drum('#4d382e', x, 18.31, z, 2.88, 4.16)
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4
      box(brickLight, x + 1.53 * Math.sin(a), 18.3, z + 1.53 * Math.cos(a), 0.34, 4.31, 0.43, a)
      box('#d8a568', x + 1.56 * Math.sin(a), 17.24, z + 1.56 * Math.cos(a), 1.32, 0.19, 0.33, a)
      box(brick, x + 1.63 * Math.sin(a), 16.67, z + 1.63 * Math.cos(a), 1.36, 0.67, 0.36, a)
    }
    for (let i = 0; i < 3; i++) box('#56362c', x, 4 + i * 4.36, z + 1.77, 0.15, 1.59, 0.19)
    drum(brickDark, x, 20.41, z, 5.48, 0.32)
    drum(roof, x, 20.64, z, 5.02, 0.28)
    drum(brick, x, 21.08, z, 3.48, 0.61)
    bulb('#aa4935', x, 22.47, z, 3.66, 3.71)
    drum('#93632e', x, 24.22, z, 0.8, 0.32)
    b.add('cone', '#745432', ...pos(x, 24.97, z), 0.58, 1.64, 0.58)
  }
  function roofline(x: number, z: number, w: number, d: number, h: number) {
    box(roof, x, h, z, w + 0.41, 0.28, d + 0.4)
    for (const side of [-1, 1]) {
      box(brick, x + (side * w) / 2, h + 0.41, z, 0.49, 0.95, d)
      box(brick, x, h + 0.41, z + (side * d) / 2, w, 0.95, 0.49)
    }
  }
  // Main range and asymmetrical corner wings preserve the OSM courtyard setback.
  box(brick, 1, 5.57, -6.79, 90, 11.14, 15.32)
  roofline(1, -6.79, 90, 15.32, 11.19)
  for (const side of [-1, 1]) {
    const x = side === -1 ? -50 : 55.6,
      w = side === -1 ? 21.52 : 24.45
    box(brick, x, 5.7, 0, w, 11.4, 42.9)
    roofline(x, 0, w, 42.9, 11.5)
    battlements(x, 11.58, 21.6, w)
    // Recessed roof lights and flanking raised galleries.
    for (const dz of [-12.66, 0, 12.66]) {
      box(brick, x, 11.95, dz, 4, 1.02, 5.67)
      box(brickDark, x, 12.5, dz, 3.56, 0.14, 5.26)
      box('#89877d', x, 12.64, dz, 2.94, 0.18, 4.74)
      for (const t of [-1, 0, 1]) box(roof, x, 12.78, dz + t * 1.55, 3.1, 0.15, 0.17)
    }
    for (const u of [-1, 1]) {
      box(brick, x + u * (w / 2 - 2.9), 12, 0, 5.09, 0.97, 41.48)
      box('#bf9374', x + u * (w / 2 - 2.9), 12.57, 0, 5.36, 0.21, 41.72)
      box(brickLight, x + u * (w / 2 - 5.55), 12.97, 0, 0.33, 0.72, 41.49)
    }
    for (const z of [-19.55, 19.55]) {
      box('#bf9374', x, 12.58, z, w - 1, 0.26, 3.5)
      box(brickLight, x, 12.97, z - Math.sign(z) * 1.82, w - 10, 0.67, 0.32)
    }
    for (const s of [-1, 1]) {
      const u = x + s * (w / 2 - 0.58)
      box(brickLight, u, 6, 21.89, 1.02, 11.78, 1.08)
      box(brickDark, u, 12.2, 21.9, 1.43, 0.34, 1.43)
      bulb('#ad503b', u, 13.04, 21.89, 1.45, 1.88)
      for (let i = 0; i < 7; i++) {
        const z = -18 + i * 5.93
        box(brickDark, u + s * 0.7, 5.4, z, 0.36, 5.63, 2.73)
        box('#4d564e', u + s * 0.85, 5.11, z, 0.27, 4.87, 2.26)
        box(brickLight, u + s * 0.95, 2.54, z, 0.31, 0.42, 3.14)
      }
    }
    for (let k = -2; k <= 2; k++) {
      const u = x + w * 0.17 * k
      arch(u, 1.78, 21.54, 2.3, 6.13, glass, brickLight)
      box(brickDark, u, 9.2, 21.58, 2.15, 0.92, 0.33)
      box(brickLight, u, 9.82, 21.67, 2.48, 0.23, 0.48)
    }
    for (let k = 0; k < 6; k++) {
      const u = side * (11.23 + k * (side === -1 ? 4.81 : 5.37))
      arch(u, 2.12, 0.99, 2.83, 5.85, glass, brickLight)
      box(brickDark, u, 8.93, 1.02, 2, 0.58, 0.31)
      box(brickLight, u + 2.12, 5.57, 1.1, 0.51, 10.56, 0.42)
    }
    battlements(side * 24.05, 11.33, 1.18, 31.28)
    box('#c6a083', 25 * side, 11.5, -6.6, 31.2, 0.39, 7.47)
    for (const z of [-10.2, -3.1]) box(brickLight, 25 * side, 11.84, z, 31.18, 0.49, 0.45)
    for (const z of [-13.44, -1.5]) box(roof, 25 * side, 12.28, z, 30.32, 0.23, 2.54)
    box(brickDark, 25 * side, 1.08, 1.2, 31.78, 0.57, 0.78)
    for (const k of [-1, 0, 1]) {
      const x = (23.6 + 6.18 * k) * side
      box(brickDark, x, 6, -14.52, 3.23, 6.17, 0.38)
      box(glass, x, 6, -14.81, 2.68, 5.78, 0.32)
    }
    box(brickDark, side * 44.25, 6.05, -93.46, 14.8, 0.56, 0.32)
    for (let i = -2; i <= 2; i++) box(glass, side * 44.25 + i * 3.14, 4, -93.47, 1.8, 3.65, 0.36)
    // Rear courtyard and flanking galleries from the second mapped campus building.
    box(brick, side * 44.25, 5.03, -70.66, 18.04, 10.06, 45.45)
    roofline(side * 44.25, -70.66, 18.04, 45.45, 10.14)
    for (const j of [-1, 0, 1]) arch(side * 44.25 + 4.36 * j, 1.66, -47.83, 2.41, 5.6, glass, brickLight)
    for (let j = 0; j < 8; j++) {
      box(brickLight, side * 35.06, 4.9, -50.68 - j * 5.51, 0.35, 9.79, 0.7)
      box(glass, side * 35, 4.47, -51.41 - j * 5.51, 0.26, 4.4, 1.97)
    }
  }
  box(brick, -63.57, 4.42, 2.2, 5.72, 8.84, 19.86)
  box(brick, 0, 4.98, -78.2, 72.4, 9.95, 18.55)
  roofline(0, -78.2, 72.4, 18.55, 10)
  for (let i = -6; i <= 6; i++) arch(i * 5.28, 1.57, -68.84, 2.65, 5.98, glass, brickLight)
  box(brickDark, 0, 6.15, -67.82, 14.2, 12.3, 6.44)
  for (const x of [-4, 0, 4]) arch(x, 1, -64.52, 2.83, 7.12, glass, brickLight)
  battlements(0, 12.46, -64.56, 14.5)

  // Four open-sided chhatris around the central hall, plus the arched portico.
  box(brick, 0, 7.67, -0.22, 17.21, 15.34, 22.75)
  roofline(0, -0.22, 17, 22.74, 15.34)
  battlements(0, 15.31, 11.19, 17.3)
  // Peaked lantern above the middle hall.
  for (const side of [-1, 1]) {
    box('#899da0', side * 1.27, 16.35, -0.87, 2.79, 0.24, 8.94, 0, 0, -0.38 * side)
    for (let k = -2; k <= 2; k++)
      beam(roof, [0, 16.99, -0.87 + k * 2.2], [side * 2.57, 15.97, -0.87 + k * 2.2], 0.18)
    box(roof, side * 2.56, 15.74, -0.87, 0.36, 0.84, 9.14)
  }
  box(roof, 0, 17.04, -0.87, 0.31, 0.28, 9.08)
  for (const z of [-5.24, 3.5]) triangle(brick, [-2.64, 15.49, z], [2.64, 15.49, z], [0, 16.99, z])
  for (const x of [-7.88, 7.88]) for (const z of [-10.08, 10.29]) tower(x, z)
  for (const x of [-4.62, 0, 4.62]) arch(x, 10.15, 11.23, 2.35, 3.9, glass, brickDark)
  box('#371f18', 0, 3.72, 11.29, 5.95, 7.43, 0.29)
  box(roof, 0, 8.97, 15, 16.68, 0.67, 8.75)
  battlements(0, 9.29, 19.29, 16.7)
  for (const s of [-1, 1]) {
    const x = s * 7.22
    box(brick, x, 5.21, 18.35, 2.28, 10.42, 2.31)
    box(brick, s * 3.71, 4.17, 18.34, 0.96, 8.34, 1.55)
    for (const u of [x, s * 8.04]) {
      const z = u === x ? 18.36 : 12.73
      box(brickLight, u, 10.43, z, 2.14, 2.36, 2.13)
      box(brickDark, u, 11.66, z, 2.63, 0.32, 2.78)
      bulb('#c85a3e', u, 12.71, z, 1.89, 2.38)
    }
  }
  for (const [x, w] of [
    [0, 6.81],
    [-5.09, 2.42],
    [5.09, 2.42],
  ]) {
    for (const s of [-1, 1]) {
      const outer = x + (s * w) / 2
      triangle(brick, [outer, 6.28, 19.19], [outer, 8.81, 19.19], [x, 8.81, 19.19])
      beam(brickDark, [outer, 6.32, 19.28], [x, 8.73, 19.28], 0.28)
    }
  }
  for (let i = 0; i < 5; i++)
    box('#b89d81', 0, 0.15 + i * 0.17, 20.95 - i * 0.37, 16.41, 0.34 + i * 0.31, 1)
  // Crescent and star of the science block, separate from UAF’s newer clock tower.
  for (let j = 0; j < 19; j++) {
    const a = 0.7 + (4.84 * j) / 19,
      b = 0.7 + (4.84 * (j + 1)) / 19
    beam(
      slate,
      [Math.sin(a) * 1.17, 18.2 + Math.cos(a) * 1.2, 11.08],
      [Math.sin(b) * 1.17, 18.2 + Math.cos(b) * 1.2, 11.08],
      0.22,
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = (2 * pi * i) / 5
    triangle(
      slate,
      [0, 18.94, 11.08],
      [Math.sin(a) * 0.69, 18.94 + Math.cos(a) * 0.69, 11.08],
      [Math.sin(a + 2.51) * 0.69, 18.94 + Math.cos(a + 2.51) * 0.69, 11.08],
    )
  }
  flag(0, 16.8, 8.74, '#146844')

  // Curved entrance drive and trees enclosing the athletic lawn.
  box('#9baa61', 0, 0.07, 83, 172, 0.09, 107)
  box('#89a556', 0, 0.1, -46.72, 70, 0.09, 38)
  box('#dbc699', 0, 0.15, -46, 6.5, 0.12, 39)
  for (const side of [-1, 1]) {
    box('#cfb589', 26.7 * side, 0.12, 11.72, 28.8, 0.12, 21.5)
    for (const z of [5.9, 16.62]) {
      box('#97a858', 26 * side, 0.23, z, 27.4, 0.15, 5.93)
      for (const d of [-1, 1]) box('#638844', 26 * side, 0.55, z + d * 2.79, 27.4, 0.69, 0.48)
    }
    box('#d6bd8f', 30 * side, 0.18, -47.1, 2.37, 0.25, 37.45)
    for (const dz of [-63, -32]) box('#d6bd8f', 16 * side, 0.16, dz, 27.87, 0.23, 2.38)
    for (let j = 0; j < 5; j++) {
      const x = (10 + j * 16) * side,
        z = 30 + 0.00395 * x * x
      drum('#5b5541', x, 2.2, z, 0.13, 4.26)
      bulb('#fcdfac', x, 4.55, z, 0.74, 1.01)
      drum(brickDark, x, 4.97, z, 0.76, 0.17)
    }
    for (let j = 0; j < 5; j++) {
      const x = (14.58 + j * 5.35) * side
      bulb(j % 2 ? '#547841' : '#6f9339', x, 1.13, 6.01, 3.85, 2.23, 3.88)
      bulb('#648543', x, 1.07, 16.53, 3.47, 2.18, 3.42)
    }
    for (let j = 0; j < 9; j++) {
      plant((73.4 + r() * 10) * side, -81 + j * 23, 9 + r() * 8)
      plant((57 + r() * 4) * side, -83 + j * 6.8, 6 + r() * 7)
    }
    for (let j = 0; j < 4; j++) plant((14 + r() * 15) * side, -59 + j * 7.63, 4.66 + r() * 5)
    plant(38.4 * side, 16.47, 8.77)
    plant(11.35 * side, 17.38, 6.88)
    for (let j = 0; j < 5; j++) plant((24 + j * 11) * side, 43 + 7 * j, 7.43 + r() * 5.22)
  }
  for (let i = -10; i < 10; i++) {
    const x = 8.8 * i,
      z = 26 + 0.00395 * x * x,
      u = x + 8.8,
      v = 26 + 0.00395 * u * u
    beam('#b29e82', [x, 0.1, z], [u, 0.1, v], 8.7, 0.21)
    beam('#ead1a2', [x, 0.18, z + 4.5], [u, 0.18, v + 4.5], 1.42, 0.16)
    if (i % 2 === 0) bulb('#6a8b40', x, 0.81, z + 6.48, 3.46, 1.63, 2.76)
  }
  box('#dfbc8b', 0, 0.15, 33.5, 5, 0.18, 6)
}

export function airport(b: Batch) {
  const a = -2.277
  const { box, drum, bulb, beam, triangle, poly, pos, arch, r, plant, flag } = workshop(b, a)
  const concrete = '#bbbcb7',
    ramp = '#b1ac9f',
    silver = '#d6d8d7',
    yellow = '#f4bd37'
  const windows = ['#577585', '#597e8a', '#77929c', '#486979']

  // Passenger terminal. A raised glazed concourse faces the apron and two airbridges.
  box('#d5d1c6', 0, 4.25, -4, 97.9, 8.42, 45.36)
  box(white, -0.36, 8.9, -18.88, 100.52, 7.57, 31.74)
  box(silver, -0.36, 12.82, -18.88, 101, 0.39, 32.43)
  for (let k = 0; k < 12; k++) {
    const x = -46.49 + k * 8.38
    box(windows[k % 4], x, 9.14, -34.86, 7.5, 4.69, 0.31)
    box(white, x - 3.88, 2.67, -34.26, 0.89, 5.29, 0.83)
    for (let j = 1; j < 6; j++) {
      box(silver, x - 3.75 + j * 1.25, 9.14, -35.09, 0.11, 4.83, 0.13)
    }
    box(silver, x, 9.67, -35.09, 7.5, 0.1, 0.14)
    for (const y of [5.41, 5.68, 5.95]) box('#adb4b1', x, y, -34.88, 8.39, 0.085, 0.37)
    box(slate, x, 2.09, -26.79, 5.81, 3.76, 0.23)
  }
  box(white, 0, 13.74, -34.04, 32, 2.3, 1.22)
  sign(
    b,
    'Faisalabad International   فیصل آباد انٹرنیشنل',
    ...pos(0, 13.74, -34.74),
    31.83,
    2.25,
    a + pi,
    white,
    '#1c3044',
  )
  flag(-1.87, 13.3, -33.81, '#175b41')
  flag(1.2, 13.3, -33.81, '#3894bd')
  // Old arches and the covered arrivals loop on the street side.
  box(cream, 0.8, 4.33, 22.1, 55.3, 8.65, 8.28)
  box(cream, 0.81, 8.87, 22, 57.2, 0.63, 10.79)
  for (let k = -5; k <= 5; k++) arch(0.81 + k * 4.93, 0.64, 26.32, 4.24, 6.51, glass, '#e9d8ad')
  for (const side of [-1, 1]) {
    box(white, side * 51.7, 5.69, -17.66, 5.87, 11.36, 27.54)
    for (let j = 0; j < 6; j++)
      box(windows[j % 4], side * 54.71, 7.4, -28.87 + j * 4.54, 0.24, 4.95, 3.43)
    box(cream, side * 29.41, 3.61, 20.91, 4.6, 7.24, 4.44)
    for (let k = -1; k <= 1; k++) arch(side * 40.36 + k * 4.66, 0.51, 18.89, 3.96, 6.06, glass, white)
    for (let j = 0; j < 4; j++) {
      const x = 22.56 * side,
        z = -29 + j * 6.59
      box('#c3c3be', x, 13.12, z, 27.1, 0.42, 4)
      for (let k = 0; k < 3; k++) {
        const u = x + k * 7.13 - 7.13
        box(white, u, 14, z, 5.05, 1.55, 2.67)
        for (const s of [-1, 1]) {
          drum(metal, u + 1.25 * s, 14.83, z, 1.89, 0.27)
          drum(silver, u + 1.25 * s, 15.04, z, 0.62, 0.22)
        }
      }
    }
    for (const z of [28.65, 42.28]) {
      box(white, 0.9 + side * 14.45, 3.49, z, 0.98, 6.97, 0.94)
      box(white, 0.9 + side * 6.33, 3.49, z, 0.98, 6.97, 0.94)
    }
    box('#668a44', side * 31.34, 0.12, 29.77, 24.4, 0.13, 4.42)
    for (let j = 0; j < 5; j++) bulb('#42703c', side * (22 + j * 4.69), 1.16, 30, 4.74, 2.1, 1.68)
  }
  box(white, 0.9, 7.01, 35.2, 31.3, 0.82, 18.61)
  box(white, 0.9, 7.22, 44.74, 15.63, 1.14, 1.93)
  box(white, 0, 9.96, 24.31, 32.07, 2.11, 1.14)
  sign(
    b,
    'Faisalabad International   فیصل آباد انٹرنیشنل',
    ...pos(0, 9.96, 24.91),
    31.94,
    2.05,
    a,
    white,
    '#1c3044',
  )
  for (let i = -6; i <= 6; i++) {
    box('#ced1c8', 0.9 + i * 2.25, 7.45, 35.12, 0.14, 0.17, 17.8)
  }
  for (let i = 0; i < 3; i++) flag(28 + i * 5, 0, 30, ['#4c97ad', '#df7245', '#715283'][i])

  // Paint the mapped surface just below the imported parking lanes.
  poly('#99988f', 0.037, [-27, 81, -75, 81, -65, 57, -54, 46, 61, 46, 60, 123, -27, 124])
  for (const z of [50, 64, 79, 108]) {
    const count = z > 70 ? 24 : 36
    for (let j = 0; j < count; j++) {
      const x = 48 - j * 2.76
      box('#faf7df', x, 0.14, z, 0.102, 0.16, 5.24)
      if (r() < 0.37) continue
      const color = [white, slate, '#9eb0af', '#515a72', '#943f37'][Math.floor(r() * 5)]
      box(color, x - 1.38, 0.61, z, 1.83, 1.07, 4.05)
      box(glass, x - 1.38, 1.27, z, 1.69, 0.55, 2.64)
      box(color, x - 1.38, 1.63, z, 1.59, 0.17, 2.07)
    }
  }
  for (const z of [84, 104]) {
    box('#8ca760', 15, 0.17, z, 72, 0.18, 2.4)
    for (let i = 0; i < 9; i++) plant(8 * i - 17, z, 4 + r() * 3.4)
  }

  // Recessed service roof and equipment on the landside concourse.
  for (const side of [-1, 1]) {
    for (const z of [1, 16.34]) box(white, side * 24, 8.79, z, 48, 0.46, 0.36)
    for (let j = 0; j < 4; j++) {
      const x = side * (8.4 + j * 10.06)
      box('#93a3a5', x, 8.77, 8.61, 6.92, 0.55, 3.57)
      for (const i of [-1, 0, 1]) box(white, x + i * 2.22, 9.1, 8.61, 0.18, 0.21, 3.77)
    }
  }
  // Airside apron, taxiway connections, and the two parallel mapped strips.
  poly(concrete, 0.13, [-135.5, -45.5, -139.6, -132.6, 53.1, -133.4, 50.5, -46.0])
  box(ramp, -0.9, 0.06, -39.83, 116, 0.12, 13.96)
  for (const [x, z] of [
    [-114, -64],
    [-72.5, -57],
    [-28, -58],
    [14.3, -56],
  ]) {
    box(yellow, x, 0.24, (z - 117) / 2, 0.32, 0.06, 117 + z)
    for (const j of [-1, 1]) {
      box(white, x + j * 19, 0.22, -80, 0.21, 0.06, 54.4)
      box('#d99442', x + j * 15.5, 0.22, -53, 6.21, 0.09, 0.24)
    }
    box(yellow, x, 0.24, z, 4.9, 0.07, 0.38)
  }
  beam(yellow, [-114, 0.21, -121], [15, 0.21, -116], 0.28, 0.08)
  for (const [x, z, s, t] of [
    [-125, -128, -142.5, -385.3],
    [40, -129, 279.6, -430.8],
    [279.6, -430.8, 323.5, -457.3],
  ]) {
    beam('#94948c', [x, 0.04, z], [s, 0.04, t], 20.5, 0.08)
    beam(yellow, [x, 0.17, z], [s, 0.17, t], 0.48, 0.035)
  }
  for (const [x, z, u, v, w] of [
    [731.8, -488, -2098.3, -276.7, 45.6],
    [653.1, -390.4, -2081, -184, 30],
  ]) {
    beam(w > 40 ? '#979995' : '#72797a', [x, 0.065, z], [u, 0.065, v], w, 0.12)
    const L = Math.hypot(u - x, v - z),
      tx = (u - x) / L,
      tz = (v - z) / L
    for (const j of [-1, 1]) {
      const sx = tz * j * (w / 2 - 1),
        sz = -tx * j * (w / 2 - 1)
      beam(white, [x + sx, 0.195, z + sz], [u + sx, 0.195, v + sz], 0.54, 0.08)
      for (let i = 0; i < 5; i++) {
        const d = (j * (i + 1) * w) / 13
        for (const [p, q, k] of [
          [x, z, 1],
          [u, v, -1],
        ]) {
          beam(
            white,
            [p + tx * 10 * k + d * tz, 0.19, q + tz * 10 * k - d * tx],
            [p + tx * 49 * k + d * tz, 0.19, q + tz * 49 * k - d * tx],
            w / 22,
            0.09,
          )
        }
      }
    }
    for (let t = 104; t < L - 130; t += 61) {
      beam(white, [x + tx * t, 0.22, z + tz * t], [x + tx * (t + 31), 0.22, z + tz * (t + 31)], 1, 0.08)
    }
  }

  // Two enclosed passenger bridges meet the glass departure gallery.
  for (const [x, u, v] of [
    [-47.35, -72.5, -59.6],
    [36.32, 14.3, -62],
  ]) {
    box(white, x, 7.73, -42, 4.1, 5.14, 15.6)
    for (const s of [-1, 1]) {
      box('#658698', x + s * 2.09, 7.61, -42, 0.12, 2.22, 11.36)
      box(white, x + s * 1.53, 2.86, -47, 0.66, 5.62, 0.66)
    }
    drum(white, x, 7.41, -50, 5.62, 6.68)
    beam('#456472', [x, 7.38, -50], [u + 2.18, 4.28, v], 3.21, 2.75)
    for (const h of [-1.53, 1.53]) {
      beam(white, [x, 7.38 + h, -50], [u + 2.18, 4.28 + h, v], 3.61, 0.37)
    }
    drum(white, u + 2.18, 4.32, v, 4.6, 4.2)
    box(metal, u + 2.64, 1.22, v, 1.98, 2.42, 0.71)
    for (let j = 0; j < 8; j++) {
      const t = j / 8
      box(white, x + (u + 2.18 - x) * t, 7.38 - 3.1 * t, -50 + (v + 50) * t, 0.17, 2.83, 3.49, -0.45)
    }
    beam(silver, [x + 2.71, 6.21, -48], [x + 10.7, 0.32, -48], 1.61, 0.32)
  }

  // Ground service tugs with three linked luggage trailers.
  for (const [x, z] of [
    [-37, -62],
    [-15, -49.5],
    [24, -88],
    [-100, -67],
  ]) {
    box(yellow, x, 1, z, 4.26, 1.19, 2.1)
    box(glass, x - 1.1, 1.92, z, 1.86, 1.05, 2.07)
    box(white, x - 1.1, 2.51, z, 2.04, 0.16, 2.18)
    for (let k = 1; k <= 3; k++) {
      const u = x + 4.18 * k
      box(metal, u - 2, 0.61, z, 1.88, 0.19, 0.19)
      box(silver, u, 0.79, z, 3.17, 0.32, 1.83)
      box(k % 2 ? slate : '#577a89', u, 1.36, z, 2.83, 1.06, 1.64)
      box(white, u, 1.98, z, 3.16, 0.14, 1.84)
      for (const s of [-1, 1]) {
        box(white, u + s * 1.48, 1.36, z, 0.2, 1.21, 1.74)
        bulb(slate, u, 0.52, z + s * 0.81, 0.84, 0.81, 0.59)
      }
    }
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) bulb(slate, x + dx * 1.35, 0.65, z + dz * 0.98, 0.99, 1.01, 0.54)
  }
  for (const x of [-116, -88, -22, 48]) {
    const z = -46
    drum(metal, x, 7.94, z, 0.41, 15.84)
    box(metal, x, 15.99, z, 4.52, 1.44, 0.42)
    for (const j of [-1, 0, 1]) box('#fff1c3', x + j * 1.45, 15.98, z - 0.36, 1.17, 0.88, 0.23)
  }
  // Static scale references at two of the four mapped stands. No flight feed.
  function airliner(x: number, z: number, accent: string) {
    const y = 4.17
    drum(white, x, y, z - 18, 3.95, 28.2, 3.95, pi / 2)
    bulb(white, x, y - 0.14, z - 3.98, 3.95, 3.62, 7.72)
    bulb('#344753', x, y + 0.49, z - 1.69, 3.11, 1, 2.19)
    b.add('cone', white, ...pos(x, y + 0.12, z - 34.93), 3.94, 6.48, 3.94, a, -pi / 2)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 27; j++) box(glass, x + s * 1.96, y + 0.22, z - 5 - j * 0.91, 0.13, 0.36, 0.37)
      for (const t of [4.8, 29.44]) box(silver, x + s * 1.92, y - 0.21, z - t, 0.21, 1.61, 1.09)
      box(accent, x + s * 1.94, y - 0.37, z - 17.5, 0.12, 0.22, 26.84)
      const tip = x + s * 17.64
      triangle(white, [x, 3.6, z - 12], [tip, 4.3, z - 21], [x, 3.6, z - 20.37])
      triangle(silver, [x, 3.6, z - 20.37], [tip, 4.3, z - 21], [tip, 4.28, z - 22.87])
      triangle(accent, [tip, 4.3, z - 21], [tip, 4.25, z - 22.9], [tip + s * 0.93, 6.13, z - 23.74])
      triangle(white, [x, 5, z - 30], [x + 7.2 * s, 5.6, z - 35.1], [x, 5, z - 35])
      triangle(white, [x, 5, z - 35], [x + s * 7.2, 5.6, z - 35.1], [x + s * 7.2, 5.6, z - 36.5])
      drum(accent, x + s * 6.1, 2.7, z - 14.72, 2.54, 4.85, 2.54, pi / 2)
      drum(silver, x + s * 6.1, 2.7, z - 12.19, 2.61, 0.33, 2.61, pi / 2)
      drum(slate, x + s * 6.1, 2.7, z - 11.99, 2.21, 0.23, 2.21, pi / 2)
      drum(white, x + s * 6.1, 2.7, z - 11.82, 0.41, 0.24, 0.41, pi / 2)
      box(metal, x + 3 * s, 1.69, z - 18.3, 0.39, 3.06, 0.41)
      bulb(slate, x + 3 * s, 0.81, z - 18.3, 1.2, 1.25, 1.42)
    }
    box(metal, x, 1.33, z - 4.48, 0.29, 2.31, 0.35)
    bulb(slate, x, 0.57, z - 4.48, 0.87, 0.91, 0.92)
    triangle(accent, [x, 5, z - 27.31], [x, 5, z - 36], [x, 12, z - 36.88])
    triangle(accent, [x, 5, z - 27.31], [x, 12, z - 36.88], [x, 12, z - 34.62])
    beam(white, [x, 8, z - 30.42], [x, 12, z - 34.62], 0.29)
  }
  airliner(-72.5, -55.71, '#14604b')
  airliner(14.3, -58.02, '#3478af')
}
