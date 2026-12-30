import { Batch, random, tree } from '../geometry'
import { axes } from './north'
import survey from '../../blocks/liaqat.json'

const yaw = -0.732
const { PI, cos, sin, hypot } = Math
const ivory = '#f4ede0',
  steel = '#bac9c8',
  blue = '#234861',
  dark = '#2d3f49',
  paving = '#d4cbbb'
type Site = ReturnType<typeof axes>

// Use the contours in the map for both the masks and the actual wall faces.
// Each contour is wound so the local positive normal points out into the street.
function shell(b: Batch, p: Site, index: number) {
  const { box } = p
  const met = index === 0
  const height = met ? 40 : 30,
    levels = met ? 15 : 10
  const ground = met ? 4.3 : 3.9
  const step = (height - ground) / (levels - 1)
  const wall = met ? '#517f99' : '#b27459'
  const r = random(8432 + index)
  const footprint = survey.masks[index].map(
    (t, i) => t - (i % 2 ? survey.places[0].z : survey.places[0].x),
  )
  b.polygon(footprint, height, met ? '#a9b9bc' : '#c6b4a1')
  // Hold the street level behind the chord of the bow. The full mapped
  // envelope would otherwise extend onto the near lane of Circular Road.
  if (met) {
    b.polygon([...footprint.slice(0, 10), ...footprint.slice(16)], 0.43, paving)
    b.polygon(footprint.slice(8), ground, steel)
    box(dark, 0.25, ground / 2, -15.65, 18.9, ground, 0.49)
    box(paving, 0.25, 0.315, -15.78, 18.9, 0.43, 0.55)
    for (let k = -4; k <= 4; k++) {
      box('#477488', k * 2.05 + 0.25, 2.17, -15.92, 1.91, 3.43, 0.13)
      box(steel, k * 2.05 - 0.77, 2.17, -16.03, 0.16, 3.97, 0.19)
    }
  } else b.polygon(footprint, 0.43, paving)
  const local = (i: number) => {
    const x = footprint[i],
      z = footprint[i + 1]
    return [x * cos(yaw) - z * sin(yaw), z * cos(yaw) + x * sin(yaw)]
  }
  for (let i = 0; i < footprint.length; i += 2) {
    const j = (i + 2) % footprint.length
    const x = footprint[i],
      z = footprint[i + 1],
      x2 = footprint[j],
      z2 = footprint[j + 1]
    const [u, v] = local(i),
      [u2, v2] = local(j)
    const len = hypot(u2 - u, v2 - v),
      a = Math.atan2(v - v2, u2 - u)
    const arc = met && i >= 8 && i <= 14
    const main = met && i !== 2
    const outer = met ? steel : '#ddba97'
    function panel(color: string, t: number, y: number, out: number, w: number, h: number, d: number) {
      box(color, u + t * cos(a) + out * sin(a), y, v - t * sin(a) + out * cos(a), w, h, d, a)
    }
    // The floor slab projects slightly over the dark lobby.
    if (!arc) b.quad([x, 0, z], [x2, 0, z2], [x2, ground, z2], [x, ground, z], dark, 0.5)
    b.quad([x, ground, z], [x2, ground, z2], [x2, height, z2], [x, height, z], wall, 0.8)
    if (!arc) panel(paving, len / 2, 0.33, 0.16, len + 0.15, 0.47, 0.63)
    panel(outer, len / 2, ground, 0.14, len + 0.32, 0.42, 0.58)
    panel(outer, len / 2, height, 0.17, len + 0.4, 0.49, 0.69)
    panel(met ? blue : '#98594a', len / 2, height + 0.48, 0.04, len + 0.18, 0.7, 0.34)
    panel(ivory, len / 2, height + 0.92, 0.04, len + 0.28, 0.15, 0.56)
    const bays = Math.max(1, Math.round(len / (met ? 2.32 : 3.36)))
    const width = len / bays
    for (let k = 0; k < bays; k++) {
      const t = (k + 0.5) * width
      if (!arc) {
        panel('#34576a', t, ground * 0.54, 0.08, width - 0.18, ground - 0.98, 0.2)
        panel(outer, k * width, ground / 2, 0.21, 0.26, ground, 0.51)
        panel(steel, t, ground * 0.714, 0.25, width - 0.12, 0.1, 0.1)
      }
      if (main) {
        // Continuous mullions follow the tangent of each part of the curved face.
        panel(
          arc ? '#8fbfcc' : '#9db5be',
          k * width,
          (height + ground) / 2,
          0.23,
          0.105,
          height - ground,
          0.2,
        )
      }
      for (let level = 1; level < levels; level++) {
        const base = ground + (level - 1) * step
        if (main) {
          const tone = r() + level * 0.023
          const glass = arc
            ? ['#246290', '#307aa0', '#3788ae', '#4892b8']
            : ['#265270', '#336883', '#397c98', '#4586a0']
          panel(
            glass[tone > 0.98 ? 3 : tone > 0.74 ? 2 : tone > 0.23 ? 1 : 0],
            t,
            base + step * 0.472,
            0.087,
            width - 0.11,
            step * 0.774,
            0.14,
          )
        } else {
          const w = width * 0.61
          panel(met ? '#2e5069' : '#784938', t, base + step * 0.51, 0.063, w + 0.18, step * 0.62, 0.15)
          panel(r() > 0.76 ? '#76939a' : '#435c68', t, base + step * 0.5, 0.131, w, step * 0.546, 0.116)
          panel(outer, t, base + step * 0.19, 0.21, w + 0.27, 0.17, 0.44)
          panel(met ? steel : '#b3a18b', t, base + step * 0.51, 0.22, 0.067, step * 0.557, 0.08)
        }
      }
    }
    for (let level = 1; level < levels; level++) {
      const y = ground + level * step
      if (main) {
        panel(arc ? '#174975' : blue, len / 2, y - 0.14, 0.06, len + 0.08, 0.37, 0.19)
        panel(steel, len / 2, y, 0.23, len + 0.17, 0.094, 0.25)
      } else panel(met ? steel : '#c08c69', len / 2, y, 0.06, len + 0.14, 0.145, 0.24)
    }
    const accented = met && [0, 2, 4, 6, 8, 16].includes(i)
    if (accented || !met) {
      panel(
        met ? ivory : '#cd9975',
        0,
        (height + ground) / 2,
        0.18,
        met ? 0.77 : 0.48,
        height - ground,
        0.56,
      )
      panel(met ? '#7894a1' : '#93614b', 0.39, (height + ground) / 2, 0.23, 0.16, height - ground, 0.25)
    }
    if (met && [0, 4].includes(i)) {
      for (const t of [len * 0.18, len * 0.79]) {
        panel(steel, t, 22.09, 0.44, 0.78, 36, 0.74)
        panel(ivory, t, 22.09, 0.84, 0.26, 36, 0.16)
      }
      panel(ivory, len * 0.46, 4.51, 1.1, len * 0.69, 0.32, 2.52)
    }
  }
}

function rooftop({ box, add }: Site, u: number, v: number, y: number) {
  box('#aeb6b3', u, y + 0.49, v, 2.52, 1.04, 3.82)
  box(ivory, u, y + 1.06, v, 2.71, 0.19, 3.94)
  for (const z of [v - 0.91, v + 0.91]) {
    add('drum', dark, u, y + 1.18, z, 1.55, 0.09, 1.55)
    for (let j = 0; j < 3; j++) box(steel, u, y + 1.24, z, 1.43, 0.075, 0.13, (j * PI) / 3)
  }
}

function entrance(p: Site) {
  const { box, add, label } = p
  box(blue, 0, 39.55, -18.55, 16.71, 2.85, 0.73)
  box(steel, 0, 41.08, -18.56, 17.2, 0.21, 1.1)
  for (const s of [-1, 1]) box(blue, 7.61 * s, 39.55, -17.1, 1.13, 2.85, 3.07)
  label('MEZAN EXECUTIVE TOWER', 0, 39.65, -18.99, 16.13, 2.19, blue, ivory, PI)
  box('#bcc6c3', 0, 41.75, 4.8, 10.26, 3.52, 8.46)
  box(ivory, 0, 43.52, 4.8, 10.85, 0.26, 8.91)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) rooftop(p, s * 9.45, 3 + i * 5.14, 40)
    for (let i = 0; i < 7; i++) box(steel, s * 5.16, 41.87, 1.96 + i * 0.96, 0.27, 2.45, 0.47)
    box('#526976', s * 5.19, 41.92, 4.77, 0.13, 2.31, 6.87)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        add('box', '#365773', s * (1.42 + i * 2.67), 40.67, -5.41 - j * 2.71, 2.53, 0.15, 2.61, 0, 0.27)
  }
  add('drum', steel, 1.31, 45.87, 4, 0.17, 5.16, 0.17)
  for (let i = 0; i < 3; i++) box(steel, 1.31, 47.25 + i * 0.49, 4, 2.3 - i * 0.45, 0.097, 0.12)
  // Ground-floor tenants and a shaded pavement entrance at the west return.
  box(blue, -14.79, 3.38, -6, 0.62, 1.38, 12.4)
  label('SITARA LABELS', -15.16, 3.41, -6, 11.91, 1.21, blue, ivory, -PI / 2)
  box(paving, -17.31, 0.19, 0.62, 5.93, 0.34, 32.67)
  for (let j = 0; j < 3; j++)
    box(ivory, -16 + j * 0.37, 0.37 + j * 0.14, -5.4, 2.63 - j * 0.24, 0.16, 9.11)
  for (const z of [-12.89, 1.1, 10.5]) {
    box(steel, -16.84, 2.35, z, 0.27, 4.41, 0.27)
    box('#cabca6', -18.62, 0.62, z, 1.29, 0.63, 3.68)
    for (let j = -1; j <= 1; j++) add('bush', '#5b8752', -18.62, 1.37, z + j * 1.09, 1.28, 1.11, 1.32)
  }
}

function forecourt(b: Batch, p: Site) {
  const { box, point, label, add } = p
  const r = random(412)
  box('#955845', 84.1, 30.98, 9.19, 22, 2.69, 0.55)
  label('STATE LIFE', 84.1, 30.98, 8.84, 21.3, 2.22, '#984d42', ivory, PI)
  for (const u of [71, 99]) {
    box('#ae7258', u, 31.31, 17.4, 6.51, 2.76, 6.62)
    box(ivory, u, 32.8, 17.4, 6.83, 0.34, 6.95)
  }
  for (let k = 0; k < 5; k++) rooftop(p, 77 + k * 4.24, 22.1, 30)
  for (const u of [112.2, 128.5]) {
    box('#a5654d', u, 31.41, 1.04, 5.82, 2.82, 8.67)
    box(ivory, u, 32.87, 1.04, 6.14, 0.26, 9.04)
    rooftop(p, u, 1.04, 33)
  }
  box(paving, 82.76, 0.18, -0.9, 45.87, 0.31, 20.4)
  box('#9a9b95', 82.76, 0.36, -4.46, 45.56, 0.09, 12.65)
  box('#65453b', 84, 3.65, 6.47, 16.6, 0.51, 6.22)
  box('#d3b89c', 84, 4.02, 6.47, 16.95, 0.27, 6.51)
  for (let j = 0; j < 4; j++) box(ivory, 84, 0.4 + j * 0.11, 6 + j * 0.73, 15 - j * 0.54, 0.13, 3)
  for (const side of [-1, 1]) {
    const u = 84 + side * 6.7
    box(ivory, u, 1.93, 3.97, 0.51, 3.38, 0.51)
    for (let i = 0; i < 4; i++) {
      const x = 84 + side * (10.14 + 3.07 * i)
      box(ivory, x - 1.53 * side, 0.43, -0.88, 0.12, 0.05, 5.7)
      if (i === 1 && side > 0) continue
      const color = ['#e5e5e0', '#829ba2', '#385469', '#c9c5bd'][Math.floor(4 * r())]
      box(color, x, 1.03, -1.16, 1.94, 0.95, 4.29)
      box(dark, x, 1.64, -1.16, 1.78, 0.53, 2.64)
      box(color, x, 1.94, -1.22, 1.71, 0.15, 1.96)
      for (const a of [-1, 1])
        for (const k of [-1, 1])
          add('drum', dark, x + 0.92 * a, 0.76, -1.16 + 1.31 * k, 0.73, 0.23, 0.73, 0, 0, PI / 2)
    }
    for (let i = 0; i < 4; i++) {
      const x = 84 + side * (7.88 + i * 4.46)
      box('#c3b19b', x, 0.53, -10.91, 3.48, 0.46, 1.79)
      box('#7d9d53', x, 0.8, -10.91, 3.11, 0.16, 1.57)
      const [a, z] = point(x, -10.91)
      tree(b, a, z, 4 + r() * 2.3, r)
    }
  }
}

export function meezan(b: Batch) {
  const p = axes(b, yaw)
  shell(b, p, 0)
  entrance(p)
  shell(b, p, 1)
  forecourt(b, p)
}
