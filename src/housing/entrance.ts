import { Batch, tree, random } from '../geometry'
import type { Lot } from './lot'

export function entrance(
  b: Batch,
  lot: Pick<Lot, 'x' | 'z' | 'yaw' | 'w' | 'd' | 'seed'>,
  drive: { centres: number[]; width: number },
  width: number,
  lane = false,
  privateCourt = false,
) {
  const { x, z, yaw, w, d, seed } = lot
  if (width < 0.6) return
  const r = random(seed ^ 0x7654321),
    cs = Math.cos(yaw),
    sn = Math.sin(yaw)
  const pt = (i: number, j: number) => [x + i * cs + j * sn, z + j * cs - i * sn] as const
  function box(color: string, i: number, y: number, j: number, width: number, h: number, depth: number) {
    const [a, k] = pt(i, j)
    b.box(color, a, y, k, width, h, depth, yaw)
  }
  const walk = Math.min(1.6, width)
  box('#c9bdac', 0, 0.099, d / 2 + walk / 2, w, 0.14, walk)
  for (let i = -w / 2 + 2; i < w / 2; i += 2)
    box('#b4aa9a', i, 0.174, d / 2 + walk / 2, 0.028, 0.012, walk - 0.14)
  const verge = width - walk
  if (verge > 0.05)
    box(r() < 0.68 ? '#9baa65' : '#afb377', 0, 0.075, d / 2 + walk + verge / 2, w, 0.12, verge)
  box('#e1d8c3', 0, 0.081, d / 2 + width - 0.08, w, 0.147, 0.16)
  for (const centre of drive.centres) {
    const t = d / 2 + width / 2
    box('#ac9f8d', centre, 0.152, t, drive.width, 0.067, width)
    for (const side of [-1, 1])
      box('#e1d5bb', centre + side * drive.width * 0.4, 0.19, t, 0.081, 0.021, width)
    for (let j = 0.52; j < width; j += 0.52)
      box('#887e72', centre, 0.191, d / 2 + j, drive.width, 0.014, 0.024)
  }
  if (privateCourt) return
  // Place small objects on the wall side, away from the vehicle opening.
  const sign = drive.centres.length > 1 ? 0 : drive.centres[0] > 0 ? -1 : 1
  const p = sign * (w / 2 - 1.12),
    q = d / 2 + walk * 0.53
  const [a, k] = pt(p, q)
  if (width < 1.19 || w < 5.7) {
    if (r() < 0.66) {
      b.add('drum', '#ad6d47', a, 0.39, k, 0.46, 0.43, 0.46)
      b.add('bush', '#648947', a, 0.79, k, 0.59, 0.72, 0.55)
    }
    return
  }
  if (r() < 0.72) {
    box('#ede3cf', p, 0.321, q, 1.38, 0.37, 1.06)
    box('#705c45', p, 0.51, q, 1.21, 0.04, 0.94)
    b.add('drum', '#77624b', a, 1.24, k, 0.122, 1.45, 0.122)
    const n = r() < 0.52 ? 2 : 3
    for (let i = 0; i < n; i++)
      b.add(
        'bush',
        i % 2 ? '#629548' : '#749e4d',
        a,
        0.89 + i * 0.68,
        k,
        1.35 - 0.24 * i,
        0.76,
        1.22 - 0.19 * i,
      )
  } else if (r() < 0.54) {
    box('#a9a799', p, 0.32, q, 0.81, 0.38, 0.54)
    box('#548c9c', p, 0.85, q, 0.66, 0.85, 0.46)
    box('#33667b', p, 1.29, q, 0.74, 0.065, 0.53)
    for (let i = 0; i < 4; i++) box('#364a47', p, 0.83 + i * 0.055, q + 0.24, 0.31, 0.022, 0.02)
  }
  if (verge > 1.15 && r() < 0.65) {
    const depth = d / 2 + walk + verge / 2
    tree(b, ...pt(p, depth), 3.48 + r() * 2.95, r)
    if (verge > 1.6)
      for (let j = 1; j < Math.min(5, (w / 2 - 1.45) / 0.72); j++) {
        const [tx, tz] = pt(p - sign * j * 0.72, depth)
        b.add('bush', j % 2 ? '#638a40' : '#89a34c', tx, 0.51, tz, 0.99, 0.82, 0.84)
      }
  } else if ((lane || width > 2.3) && r() < 0.29) {
    const x = p - sign * 0.87,
      z = d / 2 + width - 0.25
    box('#48565b', x, 2.88, z, 0.12, 5.7, 0.12)
    box('#48565b', x, 5.74, z + 0.91, 0.12, 0.13, 1.9)
    box('#fcf3d6', x, 5.62, z + 1.57, 0.48, 0.12, 0.86)
  }
}
