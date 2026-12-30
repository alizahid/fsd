import type { Tile } from './cities'
import { areas, city } from './cities'
import { Batch, tree, random } from './geometry'
type V = [number, number, number]
const cars = [
  '#fffdf5',
  '#c54638',
  '#f4ad31',
  '#445978',
  '#f9f9ef',
  '#cfd8d9',
  '#438569',
  '#e7ebef',
  '#3f4549',
]
export function inside(p: number[], x: number, z: number) {
  let hit = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (
      p[i + 1] > z != p[j + 1] > z &&
      x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]
    )
      hit = !hit
  }
  return hit
}
const masks = areas
  .flatMap((a) => [...(a.masks ?? []), ...(a.treeMasks ?? [])])
  .map((p) => {
    const x = p.filter((_, j) => j % 2 === 0),
      z = p.filter((_, j) => j % 2)
    return { p, x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }
  })
// Only test outlines close to the proposed tree or street furniture. A
// city-wide linear scan for every prop made slow pans through dense rows.
function buckets() {
  const map = new Map<string, number[][]>()
  const cell = (n: number) => Math.floor(n / 64)
  function add(p: number[], x0: number, x1: number, z0: number, z1: number) {
    for (let i = cell(x0); i <= cell(x1); i++)
      for (let j = cell(z0); j <= cell(z1); j++) {
        const k = i + ',' + j
        if (!map.has(k)) map.set(k, [])
        map.get(k)!.push(p)
      }
  }
  const contains = (x: number, z: number) =>
    map.get(cell(x) + ',' + cell(z))?.some((p) => inside(p, x, z)) ?? false
  return { add, contains }
}
const custom = buckets()
for (const m of masks) custom.add(m.p, m.x0, m.x1, m.z0, m.z1)
export function reservations(tile: Tile) {
  const local = buckets()
  for (const [, p] of tile.b) {
    let x0 = Infinity,
      x1 = -Infinity,
      z0 = Infinity,
      z1 = -Infinity
    for (let i = 0; i < p.length; i += 2) {
      x0 = Math.min(x0, p[i])
      x1 = Math.max(x1, p[i])
      z0 = Math.min(z0, p[i + 1])
      z1 = Math.max(z1, p[i + 1])
    }
    local.add(p, x0, x1, z0, z1)
  }
  return (x: number, z: number) => custom.contains(x, z) || local.contains(x, z)
}

export function streets(
  flat: Batch,
  props: Batch,
  tile: Tile,
  near: boolean,
  reserved: ReturnType<typeof reservations>,
) {
  for (const [width, p, heights = [], signedLanes = 2, style = 0] of tile.r) {
    const w = Math.abs(width),
      water = width < -2,
      rail = width === -2,
      major = width >= 5.95
    const bazaar =
      city.marketRadius && width === 12 && p.some((x, i) => i % 2 === 0 && Math.hypot(x, p[i + 1]) < 34)
    const lanes = Math.min(5, Math.max(1, Math.abs(signedLanes)))
    const express = style === 1
    const deck = style === 2
    const y = water ? 0.039 : rail ? 0.13 : 0.061 + w * 0.004 + (deck ? 0.035 : 0)
    const r = random(Math.round(3783 * p[0] + p[1] * 9881))
    const normals: number[][] = []
    for (let i = 0; i < p.length; i += 2) {
      const tangent = (a: number, b: number) => {
        const dx = p[b] - p[a],
          dz = p[b + 1] - p[a + 1],
          l = Math.hypot(dx, dz) || 1
        return [dz / l, -dx / l]
      }
      const u = i === 0 ? tangent(0, 2) : tangent(i - 2, i),
        v = i + 2 >= p.length ? u : tangent(i, i + 2)
      const m = Math.max(0.58, 1 + u[0] * v[0] + u[1] * v[1])
      normals.push([(u[0] + v[0]) / m, (u[1] + v[1]) / m])
    }
    let travel = 0
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        a = p[i],
        d = p[i + 1],
        dx = a - x,
        dz = d - z,
        len = Math.hypot(dx, dz)
      if (!len) continue
      const u = dx / len,
        v = dz / len,
        yaw = Math.atan2(-dz, dx),
        j = i / 2
      const sy = y + (heights[j - 1] ?? 0),
        ey = y + (heights[j] ?? 0),
        slope = Math.atan2(ey - sy, len)
      const under = Math.min(sy, ey) < y - 0.001,
        over = Math.max(sy, ey) > y + 0.001
      const point = (end: number, offset: number, h = 0): V => {
        const n = normals[j - 1 + end]
        return [(end ? a : x) + n[0] * offset, (end ? ey : sy) + h, (end ? d : z) + n[1] * offset]
      }
      function strip(size: number, h: number, c: string, offset = 0, b = flat) {
        b.quad(
          point(0, offset - size / 2, h),
          point(1, offset - size / 2, h),
          point(1, offset + size / 2, h),
          point(0, offset + size / 2, h),
          c,
        )
      }
      function box(
        c: string,
        t: number,
        o: number,
        h: number,
        l: number,
        height: number,
        breadth: number,
      ) {
        props.add(
          'box',
          c,
          x + u * t + v * o,
          sy + ((ey - sy) * t) / len + h,
          z + v * t - u * o,
          l,
          height,
          breadth,
          yaw,
          0,
          slope,
        )
      }
      const phase = travel
      travel += len
      function every(period: number, fn: (s: number) => void, seed = 0) {
        for (let s = (period - ((phase + seed) % period)) % period; s < len; s += period) fn(s)
      }
      if (water) {
        if (w >= 20) {
          strip(w + 8, -0.024, '#91ab70')
          strip(w + 2, -0.011, '#d8c7a8')
          strip(w, 0, '#539f9f')
          strip(w - 2, 0.006, '#54a8ad')
          strip(w - 5, 0.01, '#4c9eaa')
          if (near) {
            for (let t = r() * 2; t < len; t += 1 + r() * 2) {
              const o = (r() - 0.5) * (w - 1)
              box(
                r() < 0.5 ? '#8bc7c5' : '#65b7b7',
                t,
                o,
                0.026,
                0.6 + r() * 4,
                0.009,
                0.07 + r() * 0.19,
              )
            }
          }
        } else strip(w, 0, '#75b7b8')
        continue
      }
      if (rail) {
        strip(3.45, 0, '#918a80')
        if (near) every(1.3, (s) => box('#736254', s, 0, 0.036, 0.3, 0.07, 2.66))
        for (const side of [-1, 1]) strip(0.16, 0.17, '#454441', 0.84 * side)
        continue
      }
      const half = w / 2
      if (major && !under && !over && !deck) strip(w + 3.3, -0.05, '#d9d7d0')
      if (!major && w >= 3.5) strip(w + 1.65, -0.025, '#d8d5cc')
      strip(
        w,
        0,
        express ? '#46505f' : major ? '#616b7b' : w >= 4 ? '#818992' : '#adaea9',
        0,
        over ? props : flat,
      )
      for (const side of [-1, 1]) {
        const edge = side * (half + 0.08)
        if (under || over || deck) {
          const l = over ? -0.91 : under ? -0.22 : -0.73
          const cap = under ? 0.61 : over ? 0.85 : 0.68
          const a0 = point(0, edge, l),
            b0 = point(1, edge, l)
          const a1 = point(0, edge, cap),
            b1 = point(1, edge, cap)
          if (under) {
            a1[1] = 0.64
            b1[1] = 0.64
          }
          props.quad(a0, b0, b1, a1, under ? '#e6e5d9' : '#c8c5b9', 0.51)
          if (under) {
            const mx = (a1[0] + b1[0]) / 2,
              mz = (a1[2] + b1[2]) / 2
            props.box('#f7f2e5', mx, 0.65, mz, len + 0.08, 0.23, 0.79, yaw)
            if (near) {
              props.box('#637676', mx, 1.08, mz, len + 0.05, 0.105, 0.14, yaw)
              every(2.7, (t) =>
                props.box(
                  '#657071',
                  x + u * t + v * edge,
                  0.85,
                  z + v * t - u * edge,
                  0.105,
                  0.5,
                  0.105,
                  yaw,
                ),
              )
              const th = 0.66 - Math.min(sy, ey)
              props.box('#b1b7af', a1[0], 0.64 - th / 2, a1[2], 0.23, th, 0.33, yaw)
            }
          }
          const f = side * 0.45
          const c1: V = [a1[0] + f * v, a1[1], a1[2] - f * u],
            d1: V = [b1[0] + f * v, b1[1], b1[2] - f * u]
          props.quad(a1, b1, d1, c1, '#f4efe0')
          props.quad(c1, d1, [d1[0], b0[1], d1[2]], [c1[0], a0[1], c1[2]], '#aaa89e')
          if (near) {
            strip(0.23, 0.15, '#d8d4bb', side * (half - 0.18), props)
            if (under) {
              for (const h of [0.65, 1, 1.4])
                if (Math.max(sy, ey) < -h)
                  box(
                    h === 1 ? '#4c9c9d' : '#e4ac58',
                    len / 2,
                    side * (half + 0.012),
                    h,
                    len + 0.03,
                    0.22,
                    0.26,
                  )
              every(5, (s) => box('#e4e2d1', s, side * (half - 0.42), 0.18, 2.5, 0.25, 0.46))
            }
          }
        }
      }
      if (over || deck) {
        strip(w + 0.3, -0.74, '#aaa99f', 0, props)
        if (over)
          every(
            26,
            (s) => {
              const h = sy + ((ey - sy) * s) / len
              if (h < 1.55) return
              props.box('#c8c5b8', x + u * s, (h - 0.86) / 2, z + v * s, 1.45, h - 0.86, w * 0.5, yaw)
              props.box('#aaa595', x + u * s, h - 1.14, z + v * s, 1.94, 0.82, w * 0.91, yaw)
            },
            9,
          )
      }
      if (
        near &&
        !major &&
        w >= 4.2 &&
        w < 5.95 &&
        len > 9 &&
        !under &&
        !over &&
        !deck &&
        tile.profile
      ) {
        // Keep small roads unstriped. Sparse drains, concrete utility poles and
        // parked two-wheelers give the narrow residential grid its own scale.
        const rural = tile.profile === 'fields' || tile.profile === 'village'
        const local = tile.profile === 'lanes' || tile.profile === 'mixed'
        const side = r() < 0.5 ? -1 : 1
        const o = side * (half + 0.31)
        if (!rural) for (const sign of [-1, 1]) strip(0.16, 0.009, '#9e9b8e', sign * (half + 0.12))
        every(
          rural ? 54 : 34,
          (t) => {
            if (t < 3 || t > len - 3 || reserved(x + t * u + v * o, z + t * v - u * o)) return
            if (!rural) {
              box('#595e59', t, o, 0.052, 1, 0.07, 0.38)
              for (let j = -3; j <= 3; j++) box('#ada599', t + j * 0.125, o, 0.104, 0.052, 0.039, 0.39)
            }
            if (r() < 0.28) return
            box('#a39f90', t + 0.92, o, 3.47, 0.19, 6.95, 0.22)
            box('#535b5c', t + 0.92, o, 6.58, 0.12, 0.13, 1.27)
            for (const k of [-1, 1]) box('#354341', t + 0.92, o + k * 0.46, 6.78, 0.13, 0.32, 0.12)
            if (local && r() < 0.37) {
              box('#55675d', t + 0.92, o, 4.39, 0.64, 0.98, 0.58)
              for (let j = -2; j <= 2; j++)
                box('#85887e', t + 0.92 + j * 0.105, o - side * 0.34, 4.4, 0.048, 0.74, 0.24)
            }
          },
          5,
        )
        every(
          local ? 49 : 89,
          (t) => {
            if (t < 2 || t > len - 3 || reserved(x + t * u - v * o, z + t * v + u * o)) return
            const k = -side * (half - 0.42)
            for (const q of [-0.64, 0.64]) {
              props.add(
                'drum',
                '#373735',
                x + u * (t + q) + v * k,
                sy + 0.32,
                z + v * (t + q) - u * k,
                0.61,
                0.13,
                0.61,
                yaw,
                Math.PI / 2,
              )
              props.add(
                'drum',
                '#aea698',
                x + u * (t + q) + v * k,
                sy + 0.32,
                z + v * (t + q) - u * k,
                0.35,
                0.14,
                0.35,
                yaw,
                Math.PI / 2,
              )
            }
            box('#505453', t, k, 0.52, 0.93, 0.48, 0.32)
            box(r() < 0.62 ? '#ae422d' : '#293c53', t + 0.26, k, 0.76, 0.59, 0.31, 0.39)
            box('#493e35', t - 0.26, k, 0.86, 0.73, 0.13, 0.45)
            box('#a6aea6', t + 0.6, k, 0.68, 0.072, 0.83, 0.082)
            box('#495457', t + 0.6, k, 1.12, 0.08, 0.081, 0.67)
          },
          11,
        )
      }
      if (!major) continue
      if (near || express || over) {
        if (!bazaar)
          for (const side of [-1, 1])
            strip(
              0.135,
              0.022,
              side < 0 && signedLanes < 0 ? '#ecc970' : '#f5f2dc',
              side * (half - 0.36),
            )
        for (let l = 1; l < lanes; l++)
          every(6.6, (s) => {
            if (bazaar && Math.hypot(x + s * u, z + s * v) < 32) return
            if (!express && !deck && (phase + s < 4 || (phase + s > travel - 3 && i === p.length - 2)))
              return
            box('#fffce9', s, w * (l / lanes - 0.5), 0.031, 2.74, 0.015, 0.15)
          })
      }
      if (!under && !over && !deck) {
        if (near && !express && signedLanes > 0 && w >= 8 && len > 16 && i === 2 && p.length > 4) {
          for (let a = -half + 0.95; a < half - 0.7; a += 0.84)
            box('#e7e4d4', Math.min(11, len * 0.53), a, 0.039, 2.66, 0.01, 0.42)
        }
        for (const side of [-1, 1])
          every(
            express ? 10 : 16,
            (s) => {
              const o = side * (half + 1.85)
              const tx = x + u * s + v * o,
                tz = z + v * s - u * o
              if (
                reserved(tx, tz) ||
                (bazaar && Math.hypot(tx, tz) < 226) ||
                r() < (express ? 0.08 : 0.31)
              )
                return
              if (
                city.landmarks.some(
                  (l) => Math.hypot(tx - l.x, tz - l.z) < (l.model === 'tower' ? 32 : 10),
                )
              )
                return
              tree(props, tx, tz, 4.4 + r() * 4.5, r, near)
            },
            side === 1 ? 3 : 11,
          )
      }
      if (!near) continue
      // Lightweight market stands, striped fabric, crates and shoppers along
      // the eight bazaar footpaths. Preserve the open mouth of each street.
      if (bazaar)
        for (const side of [-1, 1])
          every(
            11.3,
            (s) => {
              const dist = Math.hypot(x + s * u, z + s * v)
              if (dist < 49 || dist > 228 || reserved(x + s * u, z + s * v) || r() < 0.31) return
              const edge = side * (half + 1.21)
              const col = ['#d25c39', '#3b8e88', '#d29735', '#498456', '#b64042'][Math.floor(r() * 5)]
              if (r() > 0.29) {
                box('#87543b', s, edge, 0.56, 2.75, 0.86, 1.2)
                for (const k of [-1, 1]) box('#57423c', s + k * 1.24, edge, 1.65, 0.09, 1.97, 0.09)
                for (let i = -3; i <= 3; i++) {
                  box(i % 2 ? col : '#fff3ce', s + i * 0.49, edge, 2.54, 0.5, 0.14, 2.22)
                  box(i % 2 ? col : '#fff3ce', s + i * 0.49, edge - side * 1.05, 2.36, 0.5, 0.34, 0.085)
                }
                for (let i = -1; i <= 1; i++)
                  box(
                    ['#c93e2e', '#eda834', '#81953d'][i + 1],
                    s + i * 0.81,
                    edge,
                    1.08,
                    0.74,
                    0.21,
                    0.95,
                  )
              }
              for (let j = 0; j < 3; j++) {
                const t = s + (j - 1) * 1.87 + r() * 0.52,
                  o = edge - side * (1.14 + r() * 0.63)
                box('#394458', t, o, 0.38, 0.29, 0.71, 0.29)
                box(j === 1 ? col : '#faeac8', t, o, 0.98, 0.48, 0.99, 0.38)
                props.add(
                  'ball',
                  '#a46e4b',
                  x + u * t + v * o,
                  1.76,
                  z + v * t - u * o,
                  0.39,
                  0.47,
                  0.39,
                )
              }
            },
            side === 1 ? 1 : 7,
          )
      if (express || over || w >= 9)
        every(
          34,
          (s) => {
            const o = half + 0.55,
              tx = x + u * s + v * o,
              tz = z + v * s - u * o
            if (reserved(tx, tz)) return
            const h = under ? 0.4 : sy + ((ey - sy) * s) / len
            props.add('drum', '#62696e', tx, h + 3.75, tz, 0.14, 7.5, 0.14)
            props.box('#646567', tx - v * 0.84, h + 7.53, tz + u * 0.84, 0.13, 0.14, 1.88, yaw)
            props.box('#e5e5d7', tx - v * 1.71, h + 7.46, tz + u * 1.71, 0.36, 0.16, 0.9, yaw)
          },
          12,
        )
      for (let l = 0; l < lanes; l++)
        every(
          express ? 33 : 32,
          (s) => {
            const o = w * ((l + 0.5) / lanes - 0.5),
              c = cars[Math.floor(r() * cars.length)]
            if (r() < 0.32 || reserved(x + u * s + v * o, z + v * s - u * o)) return
            const heading = signedLanes >= 0 && o < 0 ? -1 : 1
            const wheel = (t: number, offset: number, dia = 0.6) => {
              const a = s + t * heading,
                b = o + offset
              props.add(
                'ball',
                '#303540',
                x + u * a + v * b,
                sy + ((ey - sy) * a) / len + dia * 0.5,
                z + v * a - u * b,
                dia,
                dia,
                0.32,
                yaw,
              )
            }
            const kind = r()
            if (kind < 0.19 && !over) {
              box('#347960', s, o, 0.74, 2.5, 0.82, 1.28)
              box('#f8c857', s - 0.21 * heading, o, 1.43, 1.82, 0.72, 1.31)
              box('#415061', s + 0.43 * heading, o, 1.39, 0.91, 0.56, 1.3)
              box('#eaa23f', s, o, 1.88, 2.22, 0.18, 1.41)
              wheel(1.07, 0, 0.55)
              for (const a of [-0.57, 0.57]) wheel(-0.74, a, 0.55)
            } else if (kind < 0.32) {
              wheel(0.72, 0)
              wheel(-0.72, 0)
              box('#394355', s, o, 0.6, 1.28, 0.38, 0.44)
              box(c, s + 0.3 * heading, o, 0.91, 0.62, 0.41, 0.46)
              box('#545760', s, o, 1.23, 0.52, 0.69, 0.45)
              props.add(
                'ball',
                '#2e3841',
                x + u * s + v * o,
                sy + ((ey - sy) * s) / len + 1.79,
                z + v * s - u * o,
                0.47,
                0.48,
                0.46,
              )
            } else {
              box('#313844', s, o, 0.36, 3.72, 0.19, 1.58)
              box(c, s, o, 0.73, 3.96, 0.69, 1.73)
              box('#405063', s, o, 1.23, 2.48, 0.53, 1.58)
              box(c, s, o, 1.52, 1.98, 0.115, 1.55)
              box(c, s, o, 1.23, 0.13, 0.5, 1.61)
              for (const side of [-1, 1]) {
                box('#ad4841', s - 1.983 * heading, o + side * 0.55, 0.78, 0.04, 0.22, 0.48)
                box('#fff6c9', s + 1.983 * heading, o + side * 0.55, 0.78, 0.04, 0.22, 0.48)
                wheel(-1.26, side * 0.8)
                wheel(1.26, side * 0.8)
              }
            }
          },
          (l * 13 + 9) % 32,
        )
    }
  }
}
