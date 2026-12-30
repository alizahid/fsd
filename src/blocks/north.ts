import { Batch, random, tree } from '../geometry'
import { sign } from '../signs'
import survey from '../../blocks/north.json'

const ivory = '#f5edd8',
  glass = '#42616a',
  steel = '#75898b',
  coal = '#34424a',
  clay = '#a65a3e'
const { PI: pi, cos, sin } = Math
export function axes(b: Batch, yaw: number) {
  function point(u: number, v: number) {
    return [u * cos(yaw) + v * sin(yaw), v * cos(yaw) - u * sin(yaw)] as const
  }
  function add(
    kind: Parameters<Batch['add']>[0],
    color: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) {
    const [x, z] = point(u, v)
    b.add(kind, color, x, y, z, w, h, d, yaw + a, pitch, roll)
  }
  function box(color: string, u: number, y: number, v: number, w: number, h: number, d: number, a = 0) {
    add('box', color, u, y, v, w, h, d, a)
  }
  function label(
    text: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    bg: string,
    fg: string,
    a = 0,
  ) {
    const [x, z] = point(u, v)
    sign(b, text, x, y, z, w, h, yaw + a, bg, fg)
  }
  return { box, label, point, add }
}

export function passengerTrain(b: Batch, yaw: number, track: number) {
  // A passing consist in Pakistan Railways colours, for scale only.
  const { box, add } = axes(b, yaw)
  const railwayGreen = '#23654f'
  for (let j = 0; j < 5; j++) {
    const center = -39 + j * 22,
      engine = j === 4
    box(coal, center, 1.125, track, 22.05, 0.74, 2.71)
    for (const k of [-1, 1])
      for (const dx of [-1.07, 1.07])
        for (const s of [-1, 1]) {
          add(
            'drum',
            '#293031',
            center + k * 7.4 + dx,
            0.785,
            track + s * 1.06,
            0.97,
            0.41,
            0.97,
            0,
            pi / 2,
          )
        }
    box(railwayGreen, center, 2.615, track, 21.33, 2.7, engine ? 2.64 : 3.13)
    if (engine) {
      box(railwayGreen, center + 6.38, 3.855, track, 4.21, 1.35, 3.19)
      box(glass, center + 6.4, 3.885, track, 4.34, 0.83, 3.27)
      box('#bcc3b6', center + 6.38, 4.605, track, 4.42, 0.21, 3.4)
      box('#ce5537', center + 10.71, 1.645, track, 0.35, 0.78, 3.01)
      for (const s of [-1, 1]) {
        box('#f5d357', center, 2.045, track + s * 1.35, 21, 0.3, 0.09)
        for (let i = 0; i < 16; i++)
          box('#263937', center + i * 0.67 - 8.22, 3.195, track + s * 1.35, 0.37, 0.97, 0.12)
      }
    } else {
      box('#ded7bd', center, 2.925, track, 21.37, 1.33, 3.16)
      box('#bcc4c0', center, 4.175, track, 21.48, 0.49, 3.25)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 12; i++)
          box('#2c4851', center - 8.24 + i * 1.5, 2.955, track + s * 1.61, 1.14, 0.91, 0.08)
        for (const k of [-1, 1])
          box('#3d6452', center + 9.8 * k, 2.545, track + s * 1.59, 0.92, 2.31, 0.13)
      }
    }
  }
}

// Citywide rail geometry provides the track and ballast.
export function nishatabad(b: Batch) {
  const { box, label, point, add } = axes(b, 1.121)
  const r = random(9812)
  const railwayGreen = '#23654f'
  box('#cbbfae', -6, 0.46, 13.9, 221, 0.9, 8.34)
  box('#e8d8ba', -6, 0.99, 13.86, 221, 0.19, 8.29)
  box('#f5c847', -6, 1.12, 17.28, 220, 0.08, 0.27)
  for (let i = -116; i < 103; i += 2.6)
    box(i % 5.2 > 2.6 ? '#f3e5c8' : '#ad6045', i, 0.61, 18, 2.53, 0.96, 0.29)
  // Narrow annex, short projecting bay and the pitched roofs.
  box('#d6c5ac', 3, 0.59, 2.3, 32, 1.1, 15.8)
  box('#deb387', 0, 3.6, -0.24, 16.52, 5.27, 9.03)
  box('#c98962', -3.82, 3.48, 4.54, 9.46, 4.89, 2.59)
  box('#f1d19f', 12.8, 3.11, -2.03, 9.22, 4.46, 4.9)
  for (const s of [-1, 1]) {
    add('box', '#924a36', 0, 6.91, s * 2.81, 18.5, 0.34, 5.99, 0, s * 0.3)
    add('box', clay, 12.92, 5.71, -2.1 + s * 1.65, 9.65, 0.25, 3.63, 0, s * 0.24)
    for (let j = -8; j <= 8; j++) add('box', '#b96c48', j, 7.11, s * 2.81, 0.11, 0.11, 5.96, 0, s * 0.3)
  }
  box('#80452c', 0, 7.93, 0, 19, 0.29, 0.42)
  for (const u of [-6.64, -3.71, -0.83, 2.97, 6.12, 10.3, 14.91]) {
    const side = u < 1 ? 5.87 : u < 8 ? 4.36 : 0.46
    const door = u === -3.71 || u === 2.97 || u === 10.3
    const h = door ? 3.31 : 2.12
    box(ivory, u, 4.5 - h / 2, side, 2.03, h + 0.36, 0.27)
    box(door ? '#4a673e' : glass, u, 4.5 - h / 2, side + 0.14, 1.61, h, 0.15)
    box(ivory, u, 4.5 - h / 2, side + 0.23, 0.08, h, 0.06)
    box(ivory, u, 3.72, side + 0.23, 1.65, 0.08, 0.06)
  }
  box('#3f6555', -3.76, 5.33, 5.95, 8.91, 1.21, 0.24)
  label('NISHATABAD', -3.76, 5.33, 6.09, 8.54, 1.02, railwayGreen, ivory)
  // A narrow unsealed approach across the open land, inferred from the
  // station orientation and the street behind it.
  box('#ccb898', 1, 0.095, -38.53, 3.51, 0.14, 56.32, -0.13)
  box('#d8c7a7', -2, 0.13, -8.34, 31, 0.17, 9.42)
  for (let i = 0; i < 5; i++)
    box('#c3ae8f', -2.74, 0.22 + i * 0.19, -7.86 + i * 0.49, 7 - i * 0.31, 0.22, 1.39)
  for (const x of [-6, -2.74, 2.12, 5.36]) {
    const door = x === -2.74
    box(ivory, x, door ? 2.89 : 3.4, -4.81, 2.34, door ? 3.67 : 2.53, 0.27)
    box(door ? railwayGreen : glass, x, door ? 2.83 : 3.4, -4.99, 1.91, door ? 3.45 : 2.1, 0.16)
    box(ivory, x, 3.41, -5.08, 0.12, 2.21, 0.17)
    box(ivory, x, 3.57, -5.08, 1.96, 0.12, 0.17)
  }
  box(railwayGreen, 1, 5.45, -4.94, 10.31, 1.17, 0.27)
  label('نشاط آباد', 1, 5.45, -5.11, 9.72, 1.04, railwayGreen, ivory, pi)
  for (let j = 0; j < 5; j++) {
    const v = -18.67 - j * 8.75
    for (const s of [-1, 1]) {
      const u = -1.72 + j * 1.16 + s * 6.81
      const [x, z] = point(u + s * r() * 4, v)
      tree(b, x, z, 4.06 + r() * 3.8, r)
      if (j % 2 === 0) {
        add('drum', steel, u - s * 3, 2.76, v, 0.15, 5.49, 0.15)
        add('bush', ivory, u - s * 3, 5.65, v, 0.49, 0.59, 0.49)
      }
    }
  }
  for (const [u, v] of [
    [-5.8, 11.81],
    [-6.71, 12.09],
    [9.57, 13.4],
    [27.13, 15.19],
    [-49.43, 13.38],
  ]) {
    box(coal, u, 1.37, v, 0.35, 0.59, 0.26)
    box(u < 0 ? ivory : '#6987a1', u, 2.02, v, 0.52, 0.83, 0.37)
    add('bush', '#92694c', u, 2.63, v, 0.42, 0.44, 0.43)
  }
  for (const u of [-51, 37, 77]) {
    for (const dx of [-4.3, 4.3]) box('#404b46', u + dx, 2.96, 12, 0.23, 3.91, 0.23)
    box(railwayGreen, u, 4.07, 12, 10.03, 2.2, 0.34)
    label('NISHATABAD', u, 4.1, 12.21, 9.8, 2.04, '#eed982', '#2c3d38')
  }
  for (let i = -104; i < 101; i += 13) {
    if (Math.abs(i) < 20) continue
    box('#765443', i, 1.64, 12.9, 3.41, 0.22, 0.86)
    box('#9c684c', i, 2.02, 12.41, 3.39, 0.77, 0.16)
    for (const dx of [-1.25, 1.25]) box(coal, i + dx, 1.4, 12.9, 0.18, 0.6, 0.65)
    add('drum', steel, i + 4, 4.21, 11, 0.13, 6.16, 0.13)
    box(coal, i + 4, 7.26, 11.75, 0.21, 0.19, 1.72)
    box('#f7eacb', i + 4, 7.21, 12.43, 0.54, 0.18, 0.81)
  }
  passengerTrain(b, 1.129, 24.16)
  for (const v of [-30, 36, 4]) {
    for (let u = -112; u < 100; u += 8 + r() * 6) {
      if (Math.abs(u) < 22 && v < 20) continue
      const [x, z] = point(u, v + r() * 3)
      tree(b, x, z, 5 + r() * 5, r)
    }
  }
}

// Use the exact same twelve mapped OSM outlines for removal and replacement.
// A separate gabled or sawtooth roof profile is fitted inside each wing.
export function crescent(b: Batch) {
  const { box, add, label, point } = axes(b, 0.316)
  const colors = ['#c3cec9', '#ccc2b6', '#bdc7cc', '#d0cfbe']
  const r = random(8351)
  for (const [index, mask] of survey.masks.slice(4).entries()) {
    const p = mask.map((v, i) => v - (i % 2 ? -3660 : 900))
    const c = index % 2 ? '#c48764' : '#c79e79'
    b.polygon(p, 5, colors[index % colors.length])
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length,
        x = p[i],
        z = p[i + 1],
        dx = p[j] - x,
        dz = p[j + 1] - z
      const yaw = Math.atan2(-dz, dx),
        len = Math.hypot(dx, dz)
      b.quad([x, 0, z], [x + dx, 0, z + dz], [x + dx, 5, z + dz], [x, 5, z], c, 0.56)
      b.box('#ede6d7', x + dx * 0.5, 4.87, z + dz * 0.5, len, 0.38, 0.65, yaw)
      const bays = Math.floor(len / 6)
      for (let k = 0; k < bays; k++) {
        const t = (k + 0.5) / bays
        b.box('#586e72', x + dx * t, 3, z + dz * t, 4.1, 1.39, 0.31, yaw)
        b.box('#dbc9af', x + (dx * k) / bays, 2.42, z + (dz * k) / bays, 0.45, 4.81, 0.54, yaw)
      }
    }
  }
  function shed(x: number, z: number, w: number, d: number, count: number, solar = false) {
    const span = d / count
    for (let i = 0; i < count; i++) {
      const v = z + i * span,
        roof = colors[i % 4]
      const rise = Math.min(2.12, span * 0.17)
      const pitch = Math.atan2(rise, span * 0.5)
      for (const s of [-1, 1]) {
        add(
          'box',
          roof,
          x + w / 2,
          5.08 + rise * 0.5,
          v + span * (0.5 + s * 0.25),
          w,
          0.22,
          Math.hypot(span / 2, rise),
          0,
          s * pitch,
        )
        const [a, e] = point(x + (s === 1 ? w : 0), v),
          [m, n] = point(x + (s === 1 ? w : 0), v + span / 2),
          [f, g] = point(x + (s === 1 ? w : 0), v + span)
        b.tri([a, 5, e], [m, 5.12 + rise, n], [f, 5, g], '#dfc8af')
      }
      box('#a3a7a5', x + w * 0.5, 5.16 + rise, v + span * 0.5, w, 0.21, 0.66)
      if (solar) {
        const sections = Math.floor((w - 3) / 8)
        for (let j = 0; j < sections; j++) {
          const length = (w - 3) / sections
          for (const side of [-1, 1]) {
            add(
              'box',
              j % 3 ? '#3d586f' : '#46637a',
              x + 1.5 + (j + 0.5) * length,
              5.42 + rise * 0.5,
              v + span * (0.5 + side * 0.25),
              length - 0.29,
              0.15,
              span * 0.44,
              0,
              side * pitch,
            )
          }
        }
      } else {
        for (let j = 4; j < w - 4; j += 10) {
          add(
            'box',
            '#79979e',
            x + j,
            5.33 + rise * 0.5,
            v + span * 0.25,
            5.51,
            0.14,
            span * 0.28,
            0,
            -pitch,
          )
        }
      }
    }
  }
  // Main weaving halls and two solar arrays identified in the OSM tags.
  shed(-169, -78, 140, 101, 8, true)
  shed(-183, -144, 154, 50, 5)
  shed(-93, -165, 63, 20, 2)
  shed(-14, -196, 32, 100, 7)
  shed(33, -196, 30, 96, 7)
  shed(-11, -40, 54, 62, 5)
  shed(57, -44, 138, 64, 5, true)
  shed(58, -84, 109, 32, 3, true)
  shed(87, 64, 76, 20, 2)
  shed(-166, 69, 155, 215, 14)
  shed(-8, 201, 74, 82, 6)
  shed(84, 199, 63, 44, 3)
  for (const [x, z, w] of [
    [-102, 44, 147],
    [93, 44, 192],
  ]) {
    for (let i = 0; i < w; i += 8) {
      box('#cdd5d4', x - w / 2 + i, 5.38, z, 5.6, 0.62, 2.27)
      box('#55737b', x - w / 2 + i, 5.72, z, 4.8, 0.15, 1.64)
    }
  }
  // Branding, covered loading docks, textile trucks and planted service courts.
  box(coal, -96, 7.6, 24.17, 49.4, 5.51, 0.59)
  label('CRESTEX', -96, 7.6, 24.51, 47.8, 5.16, '#245573', ivory)
  for (let k = 0; k < 8; k++) {
    const x = -163 + k * 17.4
    box('#62696a', x, 1.89, 65.58, 6.3, 3.76, 1.11)
    box('#7b8e90', x, 4.19, 64, 9.7, 0.36, 4.83)
  }
  for (let i = 0; i < 6; i++) {
    const u = -202,
      v = -79 + i * 43
    box(coal, u, 1.17, v, 3.12, 0.98, 12.71)
    box(['#638286', '#ab6c49', '#34586f'][i % 3], u, 2.59, v - 1.7, 3.65, 3.21, 9.2)
    box(ivory, u, 2.11, v + 4.7, 3.51, 2.51, 3.2)
    box(glass, u, 2.78, v + 5.1, 3.55, 0.92, 2.54)
    for (const s of [-1, 1])
      for (const j of [-4.8, -3.06, 4.6])
        add('drum', coal, u + s * 1.51, 0.73, v + j, 1.39, 0.51, 1.39, 0, 0, pi / 2)
  }
  for (let j = 0; j < 44; j++) {
    const [x, z] = point(-254 + r() * 36, -92 + r() * 378)
    tree(b, x, z, 4.5 + r() * 7, r)
  }
  for (let i = 0; i < 14; i++) {
    const [x, z] = point(-145 + i * 23, 56)
    tree(b, x, z, 4 + r() * 3, r)
  }
}

// The five chimneys are OSM points. Heights, band colours and hall details
// are illustrative. No operational state is implied.
export function gtps(b: Batch) {
  const { box, add, point } = axes(b, 0.83)
  const r = random(9032)
  const chimneys = [
    [5153.2, -2825],
    [5159.9, -2831],
    [5185.2, -2857.5],
    [5191.5, -2864.7],
    [5641, -2965.3],
  ]
  for (const [j, [x, z]] of chimneys.entries()) {
    const h = j === 4 ? 49 : 53
    b.add('drum', '#9c9688', x - 5173, 3, z + 2845, 7.11, 6, 7.11)
    for (let i = 0; i < 10; i++) {
      const diameter = 5.43 - i * 0.21
      b.add(
        'disk',
        i >= 5 && i % 2 ? '#b0543c' : '#d6d0c2',
        x - 5173,
        ((i + 0.5) * h) / 10,
        z + 2845,
        diameter,
        h / 10 + 0.12,
        diameter,
      )
      if (i === 3 || i === 7)
        b.add(
          'disk',
          steel,
          x - 5173,
          ((i + 1) * h) / 10,
          z + 2845,
          diameter + 1.1,
          0.39,
          diameter + 1.1,
        )
    }
    b.add('disk', coal, x - 5173, h + 0.09, z + 2845, 3.12, 0.11, 3.12)
  }
  for (const u of [-22.56, 22.56]) {
    box('#bdab98', u, 6.2, 16, 29.48, 12.4, 21.1)
    box('#627e87', u, 9.43, 16, 29.73, 2.48, 21.26)
    box('#b8b4a9', u, 0.117, 28.47, 34, 0.19, 8.73)
    box(steel, u, 14.23, 16, 30.56, 0.47, 0.94)
    for (const s of [-1, 1]) {
      for (let j = -4; j <= 4; j++)
        add('box', '#ced1c8', u + j * 3.57, 13.5, 16 + s * 5.43, 0.19, 0.24, 11.23, 0, s * 0.16)
      for (let j = -2; j <= 2; j++) box('#e2d8c6', u + s * 14.74, 6.13, 16 + j * 5.1, 0.47, 12.35, 0.45)
      box(steel, u + s * 14.91, 3.4, 16, 0.25, 6.31, 5.22)
      for (let j = 0; j < 6; j++) box('#a3b0b1', u + s * 15.16, 0.79 + j * 0.97, 16, 0.27, 0.24, 5.26)
      box(coal, u + s * 15.4, 6.76, 16, 1.43, 0.36, 5.94)
    }
    for (const pos of [-9.7, -3.25, 3.25, 9.7]) {
      add('drum', steel, u + pos, 14.22, 16, 2.57, 2.08, 2.57)
      add('drum', coal, u + pos, 15.33, 16, 2.41, 0.32, 2.41)
      add('cone', '#bcc6c6', u + pos, 15.93, 16, 3.22, 0.97, 3.22)
    }
    for (const k of [-1, 1])
      add('box', '#a9b2b2', u, 13.25, 16 + k * 5.43, 30.33, 0.45, 11.25, 0, k * 0.16)
    for (let i = -3; i <= 3; i++) {
      box('#e2d8c6', u + i * 4.63, 6.11, 26.74, 0.42, 12.3, 0.44)
      box('#506670', u + i * 4.63, 3, 26.64, 2.98, 2.89, 0.27)
    }
    for (const s of [-1, 1]) {
      box(steel, u + s * 4.98, 5.97, 3.12, 4.32, 5.9, 6.6)
      add('drum', '#939e9f', u + s * 4.98, 8.11, 15, 3.32, 8.45, 3.32)
    }
  }
  for (let i = 0; i < 38; i++) {
    const [x, z] = point(-102 + r() * 112, 68 + r() * 54)
    tree(b, x, z, 4 + r() * 4.53, r, false)
  }
}
