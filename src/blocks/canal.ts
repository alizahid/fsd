import { Batch, random } from '../geometry'
import { sign } from '../signs'

// End walls, bridge bearings, signs and retaining-wall art. The road surface,
// walls and ground cuts use the actual carriageway centre lines in the tiles.
type V = [number, number, number]
function portal(
  b: Batch,
  x: number,
  z: number,
  yaw: number,
  title: string,
  span: number,
  mural = false,
) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, y: number, v: number): V => [x + c * u + s * v, y, z - s * u + c * v]
  const beam = (color: string, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.box(color, ...at(u, y, v), w, h, d, yaw)
  const salt = '#eeede1',
    grey = '#acb2af',
    teal = '#276c78'
  beam('#b6b3a8', 0, -0.51, -span / 2, 11.46, 1.04, span)
  beam('#7a8486', 0, -1.06, -span / 2, 10.9, 0.18, span)
  beam(grey, 0, 0.26, -0.06, 11.67, 0.65, 0.62)
  beam(salt, 0, 0.58, -0.06, 11.77, 0.18, 0.67)
  beam('#1f5057', 0, -0.27, 0.26, 10.78, 1.17, 0.28)
  sign(b, title, ...at(0, -0.27, 0.411), 10.59, 1.06, yaw, mural ? '#106690' : '#1b6158', '#fffcf1')
  for (const k of [-1, 1]) {
    beam('#adaea4', k * 5.32, -2.51, -0.12, 0.6, 6.18, 1.34)
    beam(salt, k * 5.32, 0.62, -0.12, 0.89, 0.36, 1.74)
    for (let j = 0; j < 9; j++)
      beam(j % 2 ? '#414a4a' : '#efb333', k * 5.25, -5.2 + j * 0.46, 0.58, 0.46, 0.44, 0.07)
    for (let j = 2; j < span; j += 4) beam('#fbf6cd', k * 3.85, -1.22, -j, 0.23, 0.11, 1.15)
    if (!mural) continue
    // Original layered peaks and pines inspired by the documented Kashmir murals.
    const rand = random(721 + k)
    for (let i = 0; i < 28; i++) {
      const x0 = i * 2.25,
        wall = 4.96 * k
      const height = 0.4 + rand() * 1.8
      const side = (y: number, z: number, delta = 0) => at(wall - k * delta, y, z)
      const a = side(-3.31, x0),
        d = side(-3.31, x0 + 3.52),
        tip = side(-3.31 + height, x0 + 1.37)
      b.tri(a, d, tip, '#91b5bd')
      b.tri(
        side(-3.31, x0, 0.04),
        side(-3.31, x0 + 1, 0.04),
        side(-3.31 + height, x0 + 1.37, 0.04),
        '#4e8493',
      )
      if (i % 2 === 0) {
        const u = x0 + 1.75
        b.tri(side(-3.68, u - 0.6, 0.12), side(-3.68, u + 0.6, 0.12), side(-1.78, u, 0.12), '#36776d')
      }
    }
  }
}

function pair(b: Batch, x: number, z: number, yaw: number, title: string, span: number, mural = false) {
  const dx = (span / 2) * Math.sin(yaw),
    dz = (span / 2) * Math.cos(yaw)
  portal(b, x + dx, z + dz, yaw, title, span / 2, mural)
  portal(b, x - dx, z - dz, yaw + Math.PI, title, span / 2, mural)
}
export function kashmir(b: Batch) {
  pair(b, -15, -17.5, -0.855, 'KASHMIR UNDERPASS', 23, true)
  pair(b, 15.7, 16, -0.84, 'KASHMIR UNDERPASS', 23, true)
  // Narrow median and lamp posts between the paired bridge carriageways.
  for (const k of [-1, 1]) {
    const x = k * 6.3,
      z = k * 7.1
    b.add('drum', '#acaca6', x, 1.18, z, 1.1, 2.15, 1.1)
    b.add('drum', '#55646b', x, 5.73, z, 0.21, 7.43, 0.21)
    b.box('#606968', x, 9.45, z, 0.17, 0.17, 4.35, -0.85)
    for (const j of [-1, 1]) b.box('#fbf4d7', x + j * 1.53, 9.36, z - j * 1.39, 0.34, 0.15, 0.79, -0.85)
  }
}
export function abdullahpur(b: Batch) {
  pair(b, -15.8, -18.1, -0.85, 'ABDULLAHPUR', 27)
  pair(b, 18.6, 21.3, -0.85, 'ABDULLAHPUR', 27)
}
export function jhal(b: Batch) {
  pair(b, -12.25, -13.22, -0.827, 'SUFI BARKAT ALI', 29)
  pair(b, 16.4, 17.2, -0.827, 'SUFI BARKAT ALI', 29)
}
export function gatwala(b: Batch) {
  pair(b, -5, -11, -1.03, 'GATWALA', 34)
  pair(b, 27, 27, -1.03, 'GATWALA', 34)
}
