import { galleryRail, jambTiles } from './elevations'
import { porchCrown, cornerBay, forecourt, surround } from './bays'
import { entrance } from './entrance'
import { arch, flower, frame, gate, screen, type Design } from './craft'
import type { Batch } from '../geometry'
import { inside } from '../roads'

export function homeHeight(h: number, source: number) {
  return source === 1 ? h : h < 5.25 ? 3.64 : 6.85
}

type Edge = { i: number; x: number; z: number; len: number; angle: number; wing?: number }
export function streetEdge(p: number[], bearing: number) {
  let best = Infinity
  let front: Edge | undefined
  const edges: Edge[] = []
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length,
      dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1],
      len = Math.hypot(dx, dz)
    if (len < 2.8) continue
    const x = p[i] + dx / 2,
      z = p[i + 1] + dz / 2
    let angle = Math.atan2(-dz, dx)
    if (inside(p, x + 0.04 * Math.sin(angle), z + 0.04 * Math.cos(angle))) angle += Math.PI
    // A street can be oblique at corners. Prefer long wall segments
    // when several have nearly the same outward-facing direction.
    const score = 1 - Math.cos(angle - bearing) + 0.5 / len
    const edge = { i, x, z, len, angle }
    edges.push(edge)
    if (score < best) {
      best = score
      front = edge
    }
  }
  if (front && edges.length > 4) {
    // On L or U plans the entrance can be recessed several metres behind
    // a second street-facing wing. Dress at most one such wing.
    let length = 3.05
    for (const e of edges) {
      if (e === front || e.len < length || Math.cos(e.angle - front.angle) < 0.89) continue
      const projection =
        (e.x - front.x) * Math.sin(front.angle) + (e.z - front.z) * Math.cos(front.angle)
      if (projection < -2.6) continue
      front.wing = e.i
      length = e.len
    }
  }
  return front
}

// One entrance, a small number of openings per elevation and screened services.
export function domesticWall(
  b: Batch,
  e: Edge,
  front: Edge,
  h: number,
  trim: string,
  r: () => number,
  look: Design,
  gap: number,
  seed: number,
) {
  const { x, z, len, angle } = e
  const c = Math.cos(angle),
    s = Math.sin(angle)
  function box(col: string, u: number, y: number, v: number, w: number, d: number, t: number) {
    b.box(col, x + c * u + s * v, y, z - s * u + c * v, w, d, t, angle)
  }
  const pane = (u: number, y: number, w: number, d: number, grill = false) => {
    box(trim, u, y, 0.05, w + 0.22, d + 0.19, 0.17)
    box('#3a4a4d', u, y, 0.15, w, d, 0.06)
    box('#68828a', u, y + d * 0.13, 0.19, w - 0.12, d * 0.54, 0.048)
    box('#343939', u, y, 0.22, 0.063, d, 0.06)
    box(trim, u, y + d * 0.5 + 0.13, 0.25, w + 0.4, 0.14, 0.59)
    if (grill) for (let j = -2; j <= 2; j++) box('#404242', u, y + j * 0.14, 0.23, w, 0.039, 0.05)
  }
  if (front.i === e.i) {
    const side = look.mirror ? -look.mirror : r() > 0.5 ? 1 : -1
    const f = frame(b, x, z, angle, side)
    const { box: panel, put } = f
    const { style, accent, iron, wood, variant } = look
    const archway = style === 'c',
      clean = style === 'v'
    const narrow = len < 5.7
    const band = Math.min(len, 16)
    const opening = Math.min(3.91, band * (narrow ? 0.51 : 0.44))
    const center = band / 2 - opening / 2 - 0.37
    const pillar = center - opening / 2 - 0.15
    const remaining = pillar + band / 2 - 0.25
    const mid = pillar - 0.17 - remaining * 0.5
    const two = h >= 5.25
    const slab = two ? h / 2 : h
    const door = Math.max(1.88, Math.min(2.78, slab - 0.59))
    panel(accent, center, door / 2 + 0.12, 0.056, opening + 0.56, door + 0.26, 0.14)
    gate(f, look, center, 0.166, opening, door, true)
    if (look.detail !== 0 && door > 2.25) jambTiles(f, look, center, 0.354, opening, door)
    if (gap >= 0.6)
      entrance(
        b,
        { x, z, yaw: angle, w: band, d: 0, seed },
        { centres: [side * center], width: opening },
        gap,
        false,
        forecourt(f, look, band, center, opening, gap),
      )
    for (const i of [-1, 1]) {
      const u = center + i * (opening / 2 + 0.119)
      panel(trim, u, door * 0.54, 0.17, 0.217, door * 1.08, 0.35)
      panel(iron, u, door * 0.849, 0.354, 0.14, 0.29, 0.061)
      panel('#ffdf99', u, door * 0.849, 0.39, 0.083, 0.23, 0.03)
    }
    panel(trim, center, door + 0.211, 0.317, opening + 0.6, 0.193, 0.77)
    if (remaining > 1.38) {
      panel('#485951', pillar - 0.29, 1.36, 0.127, 0.36, 0.49, 0.19)
      panel('#a2b5a2', pillar - 0.29, 1.43, 0.232, 0.245, 0.185, 0.04)
      const u = mid - 0.18
      // Recessed street bay. Keep sills clear of the adjoining gate jamb.
      const width = Math.min(2.61, remaining - 0.95)
      if (width > 0.65) {
        if (clean || style === 't') {
          panel(
            accent,
            u,
            slab * 0.48,
            0.031,
            Math.min(remaining - 0.4, width + 0.44),
            slab * 0.913,
            0.074,
          )
          for (let j = 1; j < 9; j++) panel(wood, u, slab * j * 0.098, 0.08, width + 0.34, 0.016, 0.022)
        }
        pane(side * u, 1.76, Math.max(0.53, width - 0.125), 1.29, true)
        surround(f, look, u, 1.76, 0, Math.max(0.53, width - 0.125), 1.29)
      }
      if (!gap && !narrow && variant % 2 === 1) flower(f, mid - 0.33, 0.1, 0.36, 0.82)
    }
    if (!two) {
      if (variant !== 1) porchCrown(f, look, center, h, 0.04, opening + 0.29)
      else if (archway || style === 'o') screen(f, look, center, h + 0.17, 0.06, opening + 0.38, true)
      if (clean || style === 'b')
        for (let j = 0; j < 3; j++)
          panel(
            j === 1 ? trim : accent,
            center,
            h - 0.12 + j * 0.19,
            0.109,
            opening + 0.55 - j * 0.31,
            0.147,
            0.293,
          )
      return
    }
    const width = Math.min(band - 0.39, opening + (0.61 + variant * 0.39))
    const u = band * 0.5 - width * 0.5 - 0.174
    const depth = 0.73 + (clean ? 0.46 : archway ? 0.35 : 0.08) + variant * 0.064
    panel(trim, u, slab, 0.46 * depth, width, 0.214, depth * 1.13)
    panel(accent, u, slab - 0.16, 0.89 * depth, width, 0.126, 0.196)
    pane(side * u, slab + 1.42, Math.min(3.47, width * 0.645), Math.min(2.33, slab - 0.75))
    const curved = galleryRail(f, look, u, slab + 0.101, depth - 0.062, width - 0.14, true)
    const rest = band * 0.5 + u - width * 0.5 - 0.35
    if (rest > 1.42) {
      const other = -band * 0.5 + rest / 2 + 0.16
      panel(accent, other, slab * 1.51, 0.047, rest, slab - 0.21, 0.11)
      pane(side * other, h - 1.55, Math.min(2.45, rest - 0.57), 1.51, style === 'o' || style === 'b')
      if (look.detail % 2 === 0 && rest >= 2)
        surround(f, look, other, h - 1.55, 0, Math.min(2.45, rest - 0.57), 1.51)
    }
    // Return rails protect the open ends of the projecting gallery.
    for (const sign of [-1, 1]) {
      const edge = u + sign * (width / 2 - 0.099)
      panel(iron, edge, slab + 1.01, depth * 0.5, 0.071, 0.079, depth)
      if (!clean && style !== 't') {
        panel(iron, edge, slab + 0.55, depth * 0.5, 0.051, 0.93, 0.054)
        panel(iron, edge, slab + 0.42, depth * 0.5, 0.055, 0.037, depth)
      }
    }
    if (archway) {
      for (const k of [-1, 1]) {
        const col = u + (width / 2 - 0.185) * k
        put('drum', trim, col, slab * 1.5, depth - 0.143, 0.22, slab, 0.22)
        for (const yy of [slab + 0.52, h - 0.74]) panel(accent, col, yy, depth - 0.143, 0.32, 0.23, 0.32)
      }
      arch(f, trim, u, h - 0.67, depth - 0.125, width - 0.36, 0.57, 0.203)
      panel(trim, u, h, 0.5 * depth, width + 0.09, 0.26, depth + 0.18)
      panel(accent, u, h + 0.158, 0.54 * depth, width + 0.107, 0.103, depth + 0.15)
    } else if ((style === 't' || style === 'o') && look.detail < 3) {
      // A latticed brick end and a timber sunshade, open to the sky.
      const end = u - width / 2 + 0.158
      for (let j = 0; j < 7; j++) {
        panel(j % 2 ? accent : trim, end, slab + 1.16 + j * 0.285, depth * 0.5, 0.208, 0.108, depth)
        panel(
          wood,
          end,
          slab + 1.293 + j * 0.285,
          depth * (j % 2 ? 0.68 : 0.31),
          0.166,
          0.189,
          depth * 0.39,
        )
      }
      panel(accent, u, h - 0.093, depth - 0.08, width, 0.22, 0.186)
      for (let j = 0; j < 7; j++)
        panel(wood, u + width * (j - 3) * 0.147, h - 0.184, depth * 0.5, 0.125, 0.172, depth)
    } else if (clean || style === 't') {
      const frameWidth = width - 0.08
      for (const k of [-1, 1])
        panel(
          trim,
          u + k * (frameWidth / 2 - 0.1),
          slab * 1.54,
          depth * 0.43,
          0.21,
          slab * 1.09,
          depth * 0.94,
        )
      panel(trim, u, h + 0.126, depth * 0.46, width, 0.294, depth + 0.23)
      for (let j = 0; j < 3; j++)
        panel(
          wood,
          u - width / 2 + 0.316 + j * 0.133,
          slab * 1.61,
          depth * 0.828,
          0.062,
          slab * 0.75,
          0.286,
        )
    } else {
      panel(accent, u, h - 0.104, 0.33, width, 0.233, 0.83)
      if (variant === 2)
        for (let i = 0; i < 5; i++)
          panel(wood, u + (width * (i - 2)) / 5, h - 0.222, 0.527, 0.121, 0.149, 1.12)
    }
    if (!curved && width > 2.7 && look.metalwork === 5) {
      const center = u - width * 0.155
      panel('#986348', center, slab + 0.788, depth - 0.22, 1.08, 0.214, 0.284)
      for (let i = -2; i <= 2; i++) {
        put(
          'bush',
          i % 2 ? '#3c673c' : '#799447',
          center + i * 0.224,
          slab + 0.98,
          depth - 0.171,
          0.315,
          0.37,
          0.373,
        )
        put(
          'ball',
          i % 2 ? '#fff1d0' : '#be5f64',
          center + i * 0.224,
          slab + 1.064,
          depth - 0.021,
          0.114,
          0.114,
          0.133,
        )
      }
    }
    if (width > 2.7 && variant === 1) flower(f, u + width * 0.27, slab + 0.12, depth * 0.58, 0.87)
  } else {
    const exposure = look.walls?.[e.i / 2]
    if (exposure === '0') return
    if (exposure === '2' && len > 4.2 && front.wing !== e.i)
      return cornerBay(frame(b, x, z, angle), look, h)
    if (front.wing === e.i) {
      const w = Math.min(len, 5.1),
        two = h >= 5.25
      const side = look.detail % 2 === 0 ? -1 : 1
      const u = side * (w / 2 - 0.31)
      box(look.accent, u, h / 2, 0.058, 0.54, h, 0.149)
      for (let j = 1; j <= 7; j++) box(trim, u, j * 0.397, 0.139, 0.54, 0.023, 0.025)
      box(trim, 0, 0.28, 0.045, len, 0.38, 0.148)
      pane(-side * 0.226, 1.82, Math.min(w * 0.5, 2.15), 1.25, true)
      if (two) {
        box(trim, 0, h * 0.5, 0.144, len, 0.226, 0.43)
        pane(-side * 0.18, h - 1.62, w * 0.546, 1.65, look.style === 'b')
        box(look.accent, -side * 0.18, h - 2.57, 0.135, w * 0.66, 0.208, 0.42)
        if (look.detail % 3 === 0)
          for (let i = -2; i <= 2; i++)
            box(look.wood, -side * 0.18 + w * 0.13 * i, h - 0.62, 0.28, 0.113, 0.154, 0.61)
      }
      box(trim, 0, h + 0.12, 0.117, len + 0.03, 0.186, 0.36)
      return
    }
    // Return walls are often entirely blind, with just a rainwater pipe.
    const rear = Math.cos(angle - front.angle) < -0.77
    if (len > 4.1 && h > 5)
      box(look.style === 'b' ? '#bea392' : trim, 0, h * 0.5 - 0.114, 0.01, len, 0.179, 0.068)
    if (len > 7 && (look.style === 'b' || look.style === 'o' || look.style === 'y')) {
      // Cement repairs to a brick return, with exposed courses at the corner.
      const end = (look.detail % 2 ? -1 : 1) * (len / 2 - 0.947)
      for (let j = 0; j < 6; j++) {
        box(
          look.accent,
          end + (j % 2) * 0.128,
          h - 0.34 - j * 0.154,
          0.007,
          0.914 - j * 0.079,
          0.09,
          0.021,
        )
      }
      if (look.detail % 3 === 1) {
        for (let j = 0; j < 6; j++)
          box(look.wall, end - Math.sign(end) * 0.33 * j, h + 0.62, 0, 0.151, 0.654, 0.203)
        box(trim, end - 0.825 * Math.sign(end), h + 0.993, 0, 1.921, 0.139, 0.24)
      }
    }
    if (!rear && r() < 0.37 && len < 10) return
    const side = r() > 0.5 ? 1 : -1
    box('#aa9f90', side * (len * 0.5 - 0.47), h / 2, 0.08, 0.12, h, 0.18)
    if (rear || r() < 0.53) {
      pane(-side * len * 0.21, 2.36, rear ? 1.38 : 0.76, rear ? 0.95 : 0.48, true)
      if (h > 5.3) pane(side * len * 0.1, h - 1.32, rear ? 1.54 : 0.79, rear ? 1.32 : 0.5)
    }
    if (r() < 0.45 && len > 6) {
      box('#eee4cd', -side * len * 0.32, h - 0.87, 0.26, 0.91, 0.64, 0.54)
      for (let j = -2; j <= 2; j++)
        box('#677275', -side * len * 0.32, h - 0.87 + j * 0.082, 0.539, 0.65, 0.032, 0.046)
    }
  }
}
