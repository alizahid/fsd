import type { Batch } from '../geometry'

// Survey codes bias the mix within the street. Keep the same finish when
// the camera crosses a detail threshold, even for irregular buildings.
const mixes: Record<string, string> = {
  o: 'ooobottcob',
  b: 'bbbybotbtb',
  y: 'ybyyobytyy',
  v: 'vvctvvvtvc',
  c: 'cccvctvctc',
  t: 'ttvcttobvt',
  p: 'pppptpbtpo',
}
const finishes = {
  // plaster, coping, feature wall, gate, contrasting infill
  o: [
    ['#e1c295', '#ffe5b6', '#993c33', '#44302b', '#d7b475'],
    ['#c6c5b2', '#f5f1da', '#536d68', '#264846', '#9d885c'],
    ['#d4b39a', '#f7e5d0', '#985a45', '#513d39', '#b98759'],
    ['#d0b298', '#f0deb9', '#783529', '#3d3527', '#8b6041'],
    ['#bbc7c2', '#efebda', '#43656b', '#325654', '#a37757'],
    ['#dac3ae', '#fcedd3', '#704443', '#492b2c', '#b5845b'],
  ],
  b: [
    ['#c98260', '#f5ddbe', '#904832', '#3e4545', '#a46743'],
    ['#bf7456', '#dfbaa1', '#aa543d', '#3f5550', '#ae8a57'],
    ['#cd9570', '#ecd5b6', '#87402c', '#5a2f24', '#b3794b'],
    ['#bd8867', '#f5d7b2', '#83422f', '#473231', '#9c7966'],
    ['#c9a48e', '#e5d6c3', '#935038', '#455557', '#8b4b34'],
    ['#ae6d4d', '#cfb4a0', '#71342e', '#4a4336', '#90604b'],
  ],
  t: [
    ['#eddbc4', '#fff8e4', '#80544e', '#462c25', '#96502d'],
    ['#f0d2a5', '#fff3cb', '#ad573d', '#4e342e', '#a17547'],
    ['#d7cdc7', '#fdfbf0', '#525557', '#25262b', '#99623e'],
    ['#e7c7b0', '#fff1de', '#884442', '#422e2a', '#b67952'],
    ['#bfc8bf', '#ede9e2', '#435954', '#292f31', '#835739'],
    ['#ceb4aa', '#f8e3cc', '#914234', '#352726', '#a26842'],
  ],
  v: [
    ['#eae5dd', '#fffef6', '#525253', '#292a2e', '#855130'],
    ['#dbd3c8', '#fff2de', '#363d42', '#272e30', '#b56d38'],
    ['#ebdfc4', '#fffbf0', '#78766d', '#35302c', '#80452a'],
    ['#e4e0d9', '#fffaf3', '#825c44', '#343c41', '#724427'],
    ['#c2beb9', '#fffef6', '#3a4549', '#282526', '#845a47'],
    ['#eee3d6', '#ece4d7', '#743e34', '#383632', '#a17c5b'],
  ],
  c: [
    ['#e5cdab', '#fff1d6', '#b4875d', '#3c3333', '#bc965e'],
    ['#f1debf', '#fff9ed', '#9a6954', '#312d30', '#c9a86d'],
    ['#edd1af', '#fff0da', '#b96445', '#493930', '#99713d'],
    ['#e2c2ac', '#fcf0de', '#9b6958', '#463233', '#a37542'],
    ['#dad7c8', '#fdfbea', '#817e6d', '#393d39', '#885940'],
    ['#f6ecda', '#fff6e3', '#be9a6a', '#5f392f', '#9f643d'],
  ],
  y: [
    ['#c18366', '#edd5ac', '#a04f3a', '#2e5456', '#a67144'],
    ['#dbb98f', '#ffebc4', '#945135', '#375452', '#a98246'],
    ['#c18b68', '#e3c499', '#81513d', '#4b3731', '#926b3a'],
    ['#bfa797', '#f0dabe', '#804834', '#344344', '#926554'],
    ['#c68a6c', '#e6c29b', '#774333', '#4a3231', '#85583d'],
    ['#d9b989', '#f6e0c1', '#956b42', '#3f5455', '#8b7463'],
  ],
  p: [
    ['#d8caba', '#ece6d7', '#9a8168', '#514f49', '#956949'],
    ['#d6bca2', '#f1dfcc', '#945d49', '#544842', '#a8814c'],
    ['#d7ceba', '#e6ddd0', '#776756', '#574335', '#a26b42'],
    ['#bcbeba', '#eae7d9', '#6e6865', '#303534', '#784734'],
    ['#e0bea0', '#f4debb', '#974f32', '#533838', '#7b4635'],
    ['#eee2c8', '#faf0de', '#b59579', '#394237', '#876442'],
  ],
}
export type Style = keyof typeof finishes
export function design(code: string | undefined, seed: number, plan?: string) {
  const mix = mixes[code ?? 't'] ?? mixes.t
  const m = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0
  const style = (plan?.[0] || mix[m % mix.length]) as Style
  const palette = finishes[style]
  const [wall, trim, accent, iron, wood] = palette[plan ? Number(plan[5]) : (m >>> 11) % palette.length]
  const metalwork = plan ? Number(plan[2]) : (m >>> 16) % 6
  const detail = plan ? Number(plan[3]) : (m >>> 6) % 8
  // Painted iron gates and window guards were often finished together.
  const enamel =
    (style === 'o' && metalwork === 0 && detail >= 5) ||
    (style === 'b' && metalwork === 1 && detail % 2 === 0)
      ? ['#216b6d', '#337065', '#4a766d', '#255861'][detail % 4]
      : undefined
  return {
    style,
    wall,
    trim,
    accent,
    iron: enamel ?? iron,
    enamel,
    wood,
    variant: plan ? Number(plan[1]) : (m >>> 21) % 4,
    metalwork,
    detail,
    mirror: plan ? (plan[4] === 'L' ? 1 : -1) : undefined,
    walls: plan?.slice(6),
  }
}
export type Design = ReturnType<typeof design>
export function frame(b: Batch, x: number, z: number, yaw: number, mirror = 1) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const put = (
    kind: Parameters<Batch['add']>[0],
    paint: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    rot = 0,
    pitch = 0,
    roll = 0,
  ) =>
    b.add(
      kind,
      paint,
      x + c * u * mirror + s * v,
      y,
      z - s * u * mirror + c * v,
      w,
      h,
      d,
      yaw + rot * mirror,
      pitch,
      roll * mirror,
    )
  const box = (color: string, u: number, y: number, v: number, w: number, h: number, d: number) =>
    put('box', color, u, y, v, w, h, d)
  return { put, box }
}
export type Frame = ReturnType<typeof frame>

// Two halves of one wrought-iron medallion. End each curl short of the
// join so that the two leaves can still swing independently.
function scrollGate(f: Frame, look: Design, x: number, z: number, w: number, h: number) {
  const { box, put } = f
  const edge = look.detail > 5 ? '#f3d593' : '#d8e6d5'
  for (const sign of [-1, 1]) {
    const u = x + w * 0.25 * sign
    box('#224446', u, h * 0.5, z + 0.062, w * 0.45, h * 0.896, 0.032)
    box(look.iron, u, h * 0.5, z + 0.081, w * 0.401, h * 0.845, 0.031)
    for (const side of [-1, 1]) {
      const y = h * (0.5 + 0.307 * side)
      box(edge, u, y, z + 0.106, w * 0.408, 0.032, 0.034)
      for (let j = -2; j <= 2; j++)
        box(edge, u + j * w * 0.071, y + side * h * 0.053, z + 0.11, 0.036, h * 0.095, 0.041)
      // Trace the strip from the central stem to a rolled tip.
      let a = x + w * 0.06 * sign,
        b = h * 0.5
      for (let i = 0; i <= 10; i++) {
        const theta = i * 0.52 - 1.87
        const radius = 1 - i * 0.082
        const p = u + sign * w * 0.155 * radius * Math.cos(theta)
        const q = h * (0.5 + side * (0.164 + 0.108 * radius * Math.sin(theta)))
        put(
          'box',
          edge,
          (a + p) / 2,
          (b + q) / 2,
          z + 0.117,
          Math.hypot(p - a, q - b) + 0.017,
          0.041,
          0.04,
          0,
          0,
          Math.atan2(q - b, p - a),
        )
        a = p
        b = q
      }
      put('ball', edge, a, b, z + 0.126, 0.099, 0.099, 0.057)
    }
    box(edge, x + w * 0.06 * sign, h * 0.5, z + 0.114, 0.035, h * 0.612, 0.042)
  }
}

export function gate(f: Frame, look: Design, x: number, z: number, w: number, h: number, fine: boolean) {
  const { box, put } = f
  const { wood, style, variant, trim, metalwork } = look
  const iron =
    !look.enamel && (style === 'b' || style === 'y' || style === 'o') && metalwork < 3
      ? ['#325759', '#532f31', '#536972'][metalwork]
      : look.iron
  box(iron, x, h * 0.5, z, w, h, 0.112)
  const brass = style === 'c' || style === 'o' ? '#d5aa62' : '#bbbab0'
  const bars = style === 'b' || style === 'y' || style === 'p'
  if (!fine) return
  if (look.enamel && w > 1.85) {
    scrollGate(f, look, x, z, w, h)
  } else if (metalwork === 3) {
    // Two shallow fans of welded spokes above enamelled panels.
    const enamel = ['#5b3231', '#2a5252', '#514e42', '#363d46'][variant]
    for (const side of [-1, 1]) {
      const mid = x + side * w * 0.25
      box(enamel, mid, h * 0.427, z + 0.064, w * 0.431, h * 0.672, 0.047)
      for (const sign of [-1, 1]) {
        box(brass, mid + sign * w * 0.163, h * 0.429, z + 0.096, 0.033, h * 0.538, 0.035)
        box(brass, mid, h * (0.429 + sign * 0.264), z + 0.096, w * 0.328, 0.044, 0.035)
      }
      for (let i = -3; i <= 3; i++) {
        const dx = i * w * 0.063,
          dy = h * (0.174 - 0.007 * i * i)
        put(
          'box',
          brass,
          mid + dx / 2,
          h * 0.764 + dy / 2,
          z + 0.115,
          0.033,
          Math.hypot(dx, dy),
          0.042,
          0,
          0,
          -Math.atan2(dx, dy),
        )
      }
      box(brass, mid, h * 0.76, z + 0.112, w * 0.44, 0.064, 0.052)
    }
  } else if (metalwork === 1 && !bars) {
    // Offset wood strips with a separate steel pedestrian leaf.
    for (const sign of [-1, 1]) {
      const mid = x + sign * w * 0.25
      for (let j = 0; j < 7; j++)
        box(
          j === 1 ? brass : wood,
          mid + sign * (j - 3) * w * 0.059,
          h * 0.5,
          z + 0.073,
          w * 0.048,
          h * 0.882,
          0.052,
        )
      for (const k of [-1, 1]) box(iron, mid, h * (0.5 + k * 0.354), z + 0.107, w * 0.45, 0.077, 0.069)
    }
  } else if (metalwork === 4 || (metalwork === 2 && !bars)) {
    // Panelled wood inserts inside a painted steel frame, split into two leaves.
    for (const side of [-1, 1]) {
      const mid = x + side * w * 0.25
      for (const k of [-1, 1]) {
        const y = h * (0.5 + 0.218 * k)
        box(brass, mid, y, z + 0.063, w * 0.415, h * 0.406, 0.036)
        box(iron, mid, y, z + 0.083, w * 0.388, h * 0.384, 0.037)
        for (let j = -2; j <= 2; j++)
          box(wood, mid + w * 0.069 * j, y, z + 0.104, w * 0.062, h * 0.335, 0.035)
      }
    }
  } else if (metalwork === 5 || (bars && metalwork === 1)) {
    // Solid sheet centre, bands of little welded square lights top and bottom.
    for (const side of [-1, 1]) {
      const mid = x + side * w * 0.25
      for (const k of [-1, 1]) {
        box(brass, mid, h * (0.5 + k * 0.286), z + 0.068, w * 0.432, 0.048, 0.043)
        for (let j = -2; j <= 2; j++)
          put(
            'box',
            brass,
            mid + j * w * 0.083,
            h * (0.5 + k * 0.38),
            z + 0.077,
            w * 0.041,
            w * 0.041,
            0.043,
            0,
            0,
            Math.PI / 4,
          )
      }
      for (let i = -1; i <= 1; i++)
        box(look.accent, mid + i * w * 0.12, h * 0.5, z + 0.066, w * 0.102, h * 0.47, 0.038)
    }
  } else if (style === 'c' || (style === 'o' && variant !== 1)) {
    // Twin leaves with recessed fields, a central diamond and corner studs.
    for (const side of [-1, 1]) {
      const mid = x + side * w * 0.25
      box(wood, mid, h * 0.48, z + 0.061, w * 0.43, h * 0.67, 0.037)
      box(iron, mid, h * 0.48, z + 0.087, w * 0.385, h * 0.61, 0.035)
      const r = Math.min(0.46, w * 0.112)
      for (const a of [-1, 1])
        for (const k of [-1, 1]) {
          put(
            'box',
            brass,
            mid + r * 0.5 * a,
            h * 0.48 + r * 0.5 * k,
            z + 0.117,
            r * 1.42,
            0.042,
            0.042,
            0,
            0,
            (-k * a * Math.PI) / 4,
          )
          put('ball', brass, mid + w * 0.17 * a, h * (0.48 + 0.265 * k), z + 0.12, 0.085, 0.085, 0.06)
        }
      put('ball', brass, mid, h * 0.48, z + 0.139, 0.155, 0.155, 0.08)
    }
    for (let j = 0; j < 11; j++)
      box(brass, x + (j - 5) * w * 0.083, h * 0.92, z + 0.077, 0.035, 0.18, 0.025)
  } else if (bars) {
    const n = Math.max(6, Math.floor(w / 0.22))
    for (let i = 1; i < n; i++)
      box('#756c5b', x + w * (i / n - 0.5), h * 0.47, z + 0.055, 0.042, h * 0.85, 0.06)
    for (const y of [0.16, 0.78, 0.9]) box(iron, x, h * y, z + 0.09, w, 0.095, 0.087)
  } else {
    for (let i = 0; i < 10; i++) {
      const panel = variant % 2 === 0 || i < 7
      box(panel ? wood : '#93928a', x, (h * (i + 0.5)) / 10, z + 0.066, w - 0.14, h * 0.075, 0.038)
    }
  }
  box(iron, x, h * 0.49, z + 0.1, 0.059, h * 0.97, 0.089)
  for (const sign of [-1, 1]) box(brass, x + sign * 0.105, h * 0.49, z + 0.161, 0.041, h * 0.205, 0.065)
  box(trim, x, 0.085, z + 0.12, w, 0.15, 0.36)
}
export function arch(
  f: Frame,
  paint: string,
  x: number,
  y: number,
  z: number,
  w: number,
  rise: number,
  t: number,
) {
  // Elliptical stucco band in the street elevation.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 12,
      b = a + Math.PI / 12
    const x0 = (Math.cos(a) * w) / 2,
      x1 = (Math.cos(b) * w) / 2,
      y0 = Math.sin(a) * rise,
      y1 = Math.sin(b) * rise
    f.put(
      'box',
      paint,
      x + (x0 + x1) / 2,
      y + (y0 + y1) / 2,
      z,
      Math.hypot(x1 - x0, y1 - y0) + 0.03,
      t,
      0.18,
      0,
      0,
      Math.atan2(y1 - y0, x1 - x0),
    )
  }
}
export function screen(
  f: Frame,
  look: Design,
  x: number,
  y: number,
  z: number,
  w: number,
  fine: boolean,
) {
  const { box, put } = f
  const { iron, style, trim, accent, variant } = look
  const solid = style === 'y' || style === 'b' || style === 'p'
  if (solid) {
    box(accent, x, y + 0.26, z, w, 0.52, 0.16)
    if (fine) {
      const n = Math.min(16, Math.ceil(w / 0.36))
      for (let j = 0; j < n; j++)
        box(accent, x + w * ((j + 0.5) / n - 0.5), y + 0.705, z, (w * 0.51) / n, 0.37, 0.16)
    }
  } else if (style === 'v' || (style === 't' && variant === 0)) {
    box('#779499', x, y + 0.46, z, w, 0.77, 0.065)
    for (let j = -1; j <= 1; j++) box(iron, x + j * (w / 2 - 0.045), y + 0.45, z, 0.059, 0.9, 0.09)
  } else if (fine) {
    const n = Math.min(22, Math.ceil(w / 0.26))
    for (let j = 0; j <= n; j++) {
      const u = x + (w - 0.07) * (j / n - 0.5)
      box(iron, u, y + 0.45, z, 0.041, 0.9, 0.041)
      if (style === 'c' && j % 2 === 0)
        put('box', '#c99f5d', u, y + 0.47, z, 0.114, 0.114, 0.068, 0, 0, 0.785)
    }
    for (const v of [0.16, 0.69]) box(iron, x, y + v, z, w, 0.045, 0.053)
  } else box(iron, x, y + 0.48, z, w, 0.44, 0.08)
  box(solid ? trim : iron, x, y + 0.91, z, w + 0.037, solid ? 0.13 : 0.081, solid ? 0.22 : 0.099)
}
export function flower(f: Frame, x: number, y: number, z: number, r: number) {
  f.put('drum', '#ac6742', x, y + 0.19 * r, z, 0.43 * r, 0.38 * r, 0.43 * r)
  f.put('ball', '#436637', x, y + 0.54 * r, z, 0.52 * r, 0.64 * r, 0.47 * r)
  f.put('ball', '#75974c', x + 0.1 * r, y + 0.79 * r, z, 0.42 * r, 0.44 * r, 0.45 * r)
}
// Roof enclosure is smaller than its clearance rectangle. Local +Z faces
// the terrace. Keep a single door and one ventilator under the coping.
export function mumty(
  f: Frame,
  look: Design,
  x: number,
  y: number,
  z: number,
  k: number,
  fine: boolean,
  tank: boolean,
) {
  const { box, put } = f,
    { wall, trim, iron, style, wood, variant } = look
  const width = (look.detail % 3 === 1 ? 2.52 : 2.84) * k,
    depth = (look.detail > 4 ? 2.84 : 3.23) * k
  const front = z + depth / 2
  const tone = style === 'b' || style === 'y' ? '#ba7655' : wall
  box(tone, x, y + 1.28, z, width, 2.56, depth)
  box(trim, x, y + 2.59, z, width + 0.21, 0.17, depth + 0.23)
  box(iron, x - 0.26, y + 1.068, front, 0.89, 2.12, 0.084)
  if (fine) {
    if (look.detail % 2) {
      box(look.accent, x - 0.26, y + 1.24, front + 0.006, 1.18, 2.48, 0.042)
      box(trim, x, y + 2.425, z, width + 0.087, 0.084, depth + 0.085)
    } else {
      box(iron, x + width * 0.305, y + 1.76, front + 0.019, 0.441, 0.687, 0.068)
      for (let i = -2; i <= 2; i++)
        box(trim, x + width * 0.305, y + 1.76 + i * 0.124, front + 0.075, 0.415, 0.042, 0.08)
    }
    box(wood, x - 0.26, y + 1.03, front + 0.053, 0.73, 1.95, 0.048)
    box('#d7b171', x + 0.025, y + 1.16, front + 0.103, 0.052, 0.21, 0.054)
    box(trim, x - 0.26, y + 2.19, front + 0.081 * k, 1.16, 0.088, 0.34 * k)
    for (const side of [-1, 1]) {
      box('#38454a', x + side * width * 0.5, y + 1.87, z, 0.08, 0.46, 0.9)
      for (const dz of [-0.22, 0, 0.22])
        box(iron, x + side * (width * 0.5 + 0.049), y + 1.87, z + dz, 0.04, 0.45, 0.035)
      box(trim, x + side * (width * 0.5 + 0.046), y + 2.165, z, 0.29, 0.09, 1.08)
    }
    box('#3c504e', x, y + 1.98, z - depth / 2, 1.13, 0.43, 0.063)
    box(trim, x, y + 2.25, z - depth / 2 - 0.045, 1.32, 0.093, 0.24)
  }
  if (tank) {
    const col = ['#38687e', '#eeeee3', '#2f3d40', '#568e9e'][variant]
    put('drum', col, x + 0.14, y + 3.35, z, 1.31, 1.39, 1.31)
    put('drum', '#37494c', x + 0.14, y + 4.075, z, 0.52, 0.099, 0.52)
    if (fine) {
      for (let i = 0; i < 4; i++) put('drum', col, x + 0.14, y + 2.94 + i * 0.273, z, 1.37, 0.069, 1.37)
      box('#827d6c', x - width * 0.5 - 0.073, y + 1.465, z - 0.72, 0.066, 2.93, 0.069)
      box('#827d6c', x - width * 0.25, y + 2.93, z - 0.72, width * 0.5 + 0.19, 0.062, 0.067)
      box('#827d6c', x + 0.05, y + 2.93, z - 0.56, 0.068, 0.066, 0.36)
    }
  }
}

// Kept within the second, independently fitted roof patch (3.08 × 2.92 m).
export function roofYard(f: Frame, look: Design, y: number, fine: boolean) {
  const { put, box } = f
  const { iron, detail, variant } = look
  if (detail < 3) {
    for (const sign of [-1, 1]) {
      const u = sign * 0.572
      put('box', '#9babb3', u, y + 0.91, 0, 1.131, 0.083, 2.26, 0, 0.24)
      put('box', variant % 2 ? '#354f6d' : '#2e4250', u, y + 0.956, 0.012, 1.054, 0.023, 2.18, 0, 0.24)
      if (!fine) continue
      for (const j of [-1, 1])
        box('#79766e', u, y + 0.42 - j * 0.103, j * 0.84, 0.071, 0.84 - j * 0.206, 0.073)
      for (let j = -2; j <= 2; j++)
        box('#9cabb9', u, y + 0.974 - j * 0.087, 0.015 + j * 0.355, 1.057, 0.013, 0.021)
    }
    box(iron, 0, y + 0.84, 0, 2.38, 0.065, 0.059)
  } else if (detail === 3) {
    box('#9c8069', 0, y + 0.166, 0, 1.82, 0.332, 1.74)
    const paint = variant < 2 ? '#e9e4ce' : '#527f92'
    put('drum', paint, 0, y + 1.075, 0, 1.53, 1.51, 1.53)
    put('drum', iron, 0, y + 1.87, 0, 0.59, 0.11, 0.59)
    if (fine) {
      for (let j = 0; j < 4; j++) put('drum', paint, 0, y + 0.61 + j * 0.306, 0, 1.59, 0.084, 1.59)
      box(iron, 0.875, y + 0.815, 0, 0.068, 1.63, 0.072)
      box(iron, 0.786, y + 1.6, 0, 0.207, 0.073, 0.08)
    }
  } else if (fine && detail === 4) {
    for (const sign of [-1, 1]) box(iron, sign * 1.207, y + 0.933, 0, 0.048, 1.866, 0.048)
    box(iron, 0, y + 1.8, 0, 2.433, 0.023, 0.022)
    for (let j = 0; j < 3; j++) {
      const h = [0.85, 1.03, 0.69][j]
      box(
        ['#faf5eb', '#8c9bb7', '#bd7757', '#728c7c'][(j + variant) % 4],
        (j - 1) * 0.693,
        y + 1.8 - h / 2,
        0,
        0.557,
        h,
        0.065,
      )
    }
  } else if (fine && detail === 5 && look.style !== 'p') {
    for (let j = -1; j <= 1; j++) flower(f, j * 0.685, y, 0, 1 + (j % 2) * 0.2)
  }
}
