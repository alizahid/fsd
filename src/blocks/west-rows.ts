import { Batch } from '../geometry'
import { site } from './kohinoor'

// The two Gulberg greens have different boundaries and path angles. Project
// into their NW–SE street frame around the south green's circular junction.
type Pt = [number, number]
export function gulbergRows(b: Batch) {
  const { put, box, plant, person, rng, strip, disk, fill } = site(b, 621, -0.738)
  const iron = '#52605a',
    sand = '#d6c39f',
    red = '#9f6044',
    gravel = '#ba997b'
  function edge(p: Pt, q: Pt, n: number) {
    const dx = q[0] - p[0],
      dz = q[1] - p[1]
    const along = Math.atan2(-dz, dx),
      len = Math.hypot(dx, dz)
    strip(p, q, '#d3bd8b', 0.176, 1.48, 0.073)
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        x = p[0] + f * dx,
        z = p[1] + f * dz
      if (j % 4 === 1) {
        put('drum', iron, x, 2.24, z, 0.105, 4.36, 0.105)
        put('ball', '#f8df9f', x, 4.5, z, 0.48, 0.5, 0.48)
        put('cone', iron, x, 4.83, z, 0.59, 0.24, 0.59)
      } else if (j % 3 === 0) {
        box(red, x, 0.61, z, 1.97, 0.12, 0.57, along)
        for (const h of [0.92, 1.18])
          box(
            '#81513c',
            x + Math.sin(along) * 0.28,
            h,
            z + Math.cos(along) * 0.28,
            1.97,
            0.18,
            0.074,
            along,
          )
        for (const side of [-1, 1]) {
          const u = x + Math.cos(along) * 0.82 * side,
            v = z - Math.sin(along) * 0.82 * side
          box(iron, u, 0.66, v, 0.11, 1.09, 0.1, along)
          box(iron, u, 0.27, v, 0.15, 0.31, 0.59, along)
        }
      } else {
        plant(x, z, 3.75 + rng() * 3.28)
      }
    }
    if (len > 16)
      for (let j = 0; j < len; j += 1.26) {
        if (Math.abs(j - len / 2) < 3.5) continue
        put(
          'bush',
          '#678a4c',
          p[0] + (dx * j) / len + 0.91 * Math.sin(along),
          0.45,
          p[1] + (dz * j) / len + 0.91 * Math.cos(along),
          1.48,
          0.7,
          0.97,
          along,
        )
      }
  }
  function garden(shape: Pt[], center: Pt, paths: Pt[], r: number, north: boolean) {
    const [x, z] = center
    fill(shape, north ? '#91a466' : '#a4a263', 0.093)
    const inset = shape.map(([a, d]): Pt => [x + (a - x) * 0.926, z + (d - z) * 0.926])
    for (let i = 0; i < shape.length; i++) {
      const start = inset[i],
        end = inset[(i + 1) % inset.length]
      const mid = paths[i],
        s = Math.hypot(mid[0] - x, mid[1] - z)
      // Leave a gap in the edge planting where each mapped path enters.
      const unit = (p: Pt): Pt => {
        const dx = p[0] - mid[0],
          dz = p[1] - mid[1],
          len = Math.hypot(dx, dz)
        return [mid[0] + (dx * 4) / len, mid[1] + (dz * 4) / len]
      }
      edge(start, unit(start), 4)
      edge(unit(end), end, 4)
      const ax = (mid[0] - x) / s,
        az = (mid[1] - z) / s
      strip([x + ax * r, z + az * r], mid, gravel, 0.137, 5.16, 0.065)
      strip([x + ax * r, z + az * r], mid, sand, 0.171, 3.66, 0.046)
      if (north) {
        const a = x + (start[0] - x) * 0.46,
          d = z + (start[1] - z) * 0.46
        plant(a, d, 4.73 + 2 * rng())
      }
      if (rng() < 0.86) person(x + ax * (r + 7), z + az * (r + 7))
    }
    disk(gravel, x, 0.141, z, r * 2 + 5.22, 0.11)
    disk(sand, x, 0.198, z, r * 2 + 3.77, 0.064)
    disk('#cfb797', x, 0.255, z, r * 2 - 3.09, 0.19)
    disk('#839b56', x, 0.35, z, r * 2 - 3.98, 0.15)
    const d = r - 2.63
    for (let j = 0; j < 20; j++) {
      const a = (Math.PI * j) / 10,
        dx = x + d * Math.cos(a),
        dz = z + d * Math.sin(a)
      put('bush', '#68823a', dx, 0.61, dz, 1.52, 0.55, 0.86, Math.PI / 2 - a)
      put('ball', j % 2 ? '#daa147' : '#bb6047', dx, 0.88, dz, 0.58, 0.37, 0.46)
    }
    if (north) {
      disk('#a46d55', x, 0.62, z, 3.21, 0.52)
      disk('#695d43', x, 0.91, z, 2.66, 0.12)
      plant(x, z, 3.89)
    } else {
      disk('#f5e3bc', x, 0.58, z, 4.22, 0.48)
      disk('#9bbcb1', x, 0.86, z, 3.5, 0.18)
      disk('#e3d5bc', x, 1.24, z, 1.11, 0.87)
      disk('#f5e3bc', x, 1.75, z, 1.66, 0.26)
      put('ball', '#b1c8b9', x, 2, z, 0.59, 0.54, 0.59)
    }
  }
  garden(
    [
      [-25, -29.6],
      [30.2, -29.4],
      [26.6, 21.1],
      [-29.9, 49.3],
    ],
    [1, 2.93],
    [
      [1.48, -29.4],
      [27.9, -2.64],
      [3.1, 32.65],
      [-27.3, 8.9],
    ],
    7.43,
    false,
  )
  garden(
    [
      [-122.7, -242.4],
      [-58.8, -244.3],
      [-56.6, -190],
      [-115.2, -192.5],
    ],
    [-88, -214.5],
    [
      [-89.9, -243],
      [-57.6, -213.4],
      [-86, -191.6],
      [-118.7, -215.8],
    ],
    5.48,
    true,
  )
}
