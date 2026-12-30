import { arch, flower, type Design, type Frame } from './craft'

// A window shade, grille and reveal use the same local axes on the stepped
// houses and on a surviving segment of an irregular street frontage.
export function surround(f: Frame, look: Design, x: number, y: number, z: number, w: number, h: number) {
  if (w < 1.1) return
  const { box, put } = f
  const { trim, iron, wood, accent, style, detail, metalwork } = look
  const sill = y - h / 2,
    head = y + h / 2
  const profile = (detail + metalwork) % 5
  box(iron, x, sill - 0.036, z + 0.213, w + 0.19, 0.081, 0.216)
  if (style === 'c' || (style === 'o' && profile === 0)) {
    // Paired plaster pilasters and shallow fanlight moulding.
    for (const k of [-1, 1]) {
      const u = x + k * (w / 2 + 0.075)
      box(trim, u, y, z + 0.19, 0.152, h + 0.19, 0.193)
      for (const level of [sill, head]) box(accent, u, level, z + 0.207, 0.235, 0.128, 0.253)
    }
    arch(f, trim, x, head + 0.106, z + 0.235, w + 0.16, 0.31, 0.119)
    box(accent, x, head + 0.401, z + 0.254, 0.212, 0.23, 0.198)
    box(iron, x, y, z + 0.245, 0.052, h, 0.059)
  } else if (profile === 1 || (style === 'b' && profile === 2)) {
    // Folding canvas on a painted frame. The valance follows the low edge.
    const canvas = ['#466e62', '#a95339', '#3e5a69', '#9b7754'][look.variant]
    put('box', canvas, x, head + 0.062, z + 0.365, w + 0.268, 0.067, 0.654, 0, 0.367)
    box(canvas, x, head - 0.122, z + 0.649, w + 0.268, 0.175, 0.054)
    for (const side of [-1, 1]) {
      put(
        'box',
        iron,
        x + side * (w * 0.5 + 0.05),
        head - 0.295,
        z + 0.35,
        0.034,
        0.034,
        0.682,
        0,
        -0.688,
      )
    }
    for (let i = -2; i <= 2; i++) box(iron, x + w * i * 0.165, y, z + 0.265, 0.032, h, 0.041)
  } else if (profile === 3 || style === 'v') {
    // Deep sun fins cover just one side of the glazed opening.
    const sign = detail % 2 ? 1 : -1
    const width = Math.min(0.92, w * 0.41)
    for (let i = 0; i < 5; i++)
      put(
        'box',
        i % 2 ? wood : accent,
        x + sign * (w / 2 - (width * i) / 5),
        y,
        z + 0.285,
        0.072,
        h + 0.18,
        0.257,
        sign * 0.38,
      )
    box(trim, x, head + 0.139, z + 0.291, w + 0.29, 0.111, 0.456)
    box(iron, x, sill + 0.16, z + 0.247, w, 0.038, 0.077)
  } else if (profile === 4) {
    const pot = Math.min(w - 0.05, 1.74)
    box('#925b42', x, sill + 0.06, z + 0.343, pot, 0.211, 0.28)
    box('#cd936a', x, sill + 0.169, z + 0.343, pot + 0.045, 0.052, 0.309)
    for (let i = -2; i <= 2; i++) {
      const u = x + i * pot * 0.18
      put('bush', i % 2 ? '#497243' : '#7b9641', u, sill + 0.263, z + 0.371, 0.359, 0.302, 0.34)
      put('ball', i % 2 ? '#e87d74' : '#ffe7a9', u, sill + 0.339, z + 0.501, 0.116, 0.136, 0.102)
    }
  } else {
    // Transom lights and a square steel security grille.
    for (let j = -2; j <= 2; j++) box(iron, x + w * j * 0.18, y, z + 0.254, 0.038, h, 0.048)
    for (const k of [-1, 1]) {
      box(iron, x, y + k * h * 0.294, z + 0.261, w, 0.053, 0.044)
      for (let j = -2; j <= 2; j++)
        put(
          'box',
          '#b8a16c',
          x + w * j * 0.18,
          y + k * h * 0.294,
          z + 0.298,
          0.1,
          0.1,
          0.044,
          0,
          0,
          Math.PI / 4,
        )
    }
  }
}

// Only an unobstructed wall with a second road gets the finished corner bay.
// The compiler checks a 2.22 m wide strip outwards from the wall midpoint.
export function cornerBay(f: Frame, look: Design, h: number) {
  const { box } = f
  const { iron, trim, accent } = look
  const two = h >= 5.25
  const sill = two ? h - 2.12 : 1.32
  box(accent, 0, sill + 0.64, 0.051, 2.188, 2.31, 0.135)
  box(trim, 0, sill + 0.658, 0.113, 1.872, 1.51, 0.118)
  box('#455960', 0, sill + 0.66, 0.185, 1.62, 1.32, 0.058)
  box('#739297', 0, sill + 1.077, 0.22, 1.62, 0.389, 0.05)
  box(iron, 0, sill + 0.66, 0.236, 0.069, 1.32, 0.082)
  surround(f, look, 0, sill + 0.66, 0.038, 1.62, 1.32)
  box(trim, 0, sill + 1.47, 0.229, 2.164, 0.139, 0.541)
  if (two) {
    box(trim, 0, 2.16, 0.074, 1.126, 0.713, 0.192)
    box(iron, 0, 2.16, 0.169, 0.961, 0.556, 0.071)
    for (let j = -2; j <= 2; j++) box('#a3977d', 0, 2.16 + j * 0.094, 0.214, 0.97, 0.037, 0.101)
  }
}

// A low boundary in a measured setback, with the drive left clear. +X is
// always the gate side in this local frame, even on a mirrored street.
export function forecourt(
  f: Frame,
  look: Design,
  band: number,
  gate: number,
  opening: number,
  gap: number,
) {
  const { box, put } = f
  const { trim, accent, iron, wall } = look
  const end = gate - opening / 2 - 0.097
  const left = -band / 2 + 0.09
  const w = end - left
  if (gap < 2.3 || w < 2.04 || look.style === 'p') return false
  const z = Math.min(gap - 0.45, 3.45),
    x = (left + end) * 0.5
  const high = look.style === 'y' || look.style === 'b'
  const height = high ? 1.56 : 0.82
  box(wall, x, height / 2, z, w, height, 0.192)
  box(trim, x, height + 0.054, z, w, 0.122, 0.244)
  box(wall, left, height / 2, z / 2, 0.163, height, z)
  for (const u of [left + 0.082, end - 0.115]) {
    box(accent, u, 0.99, z, 0.24, 1.95, 0.298)
    box(trim, u, 1.99, z, 0.326, 0.084, 0.328)
    box(iron, u, 2.139, z, 0.137, 0.24, 0.139)
    box('#f6cd84', u, 2.14, z + 0.073, 0.1, 0.177, 0.051)
  }
  if (!high) {
    const n = Math.min(19, Math.floor(w / 0.195))
    for (let j = 1; j < n; j++) box(iron, left + (w * j) / n, 1.267, z, 0.046, 0.732, 0.056)
    box(iron, x, 1.643, z, w, 0.079, 0.077)
    flower(f, x, 0.16, z - 0.59, 1.76)
  } else {
    for (let j = 0; j < 4; j++) box(accent, x, 0.44 + j * 0.263, z + 0.109, w - 0.507, 0.043, 0.038)
  }
  if (w > 3.3) {
    box('#78533c', x, 0.252, z - 0.447, w - 0.74, 0.227, 0.513)
    for (let i = 0; i < 5; i++)
      put(
        'bush',
        i % 2 ? '#829848' : '#527440',
        x + ((w - 1.4) * (i - 2)) / 5,
        0.765,
        z - 0.415,
        0.614,
        1.236,
        0.643,
      )
  }
  return true
}

// A terrace more than one bay wide can take a shaded sitting area at
// one end. Its side screen, lintel and shade sit inside the plot.
export function veranda(
  f: Frame,
  look: Design,
  x: number,
  z: number,
  w: number,
  depth: number,
  floor: number,
) {
  const { put, box } = f
  const { accent, iron, wood, trim, wall, detail, style } = look
  const top = 2 * floor,
    a = x - w * 0.5 + 0.15,
    b = x + w * 0.5 - 0.15
  const edge = z - 0.203,
    mid = z - depth / 2
  if (style === 'o' || style === 'b' || style === 'y') {
    // Perforated brick screen with alternating half-brick courses.
    const red = style === 'b' ? wall : '#a45e42'
    const span = Math.min(w * 0.33, 1.42)
    const end = b - span
    for (const u of [end, b]) box(accent, u, 1.5 * floor, edge, 0.159, floor, 0.211)
    for (let j = 0; j < 9; j++) {
      const y = floor + 1.02 + j * 0.239
      box(red, end + span / 2, y, edge, span, 0.109, 0.18)
      for (let k = 0; k < 3; k++)
        box(
          red,
          end + (span * (k + (j % 2 ? 0.31 : 0.69))) / 3,
          y + 0.119,
          edge,
          span * 0.138,
          0.133,
          0.193,
        )
    }
    box(trim, x, top - 0.112, mid, w, 0.274, depth)
    box(accent, x, top + 0.116, edge, w, 0.212, 0.426)
    if (style === 'o') {
      box(trim, a, floor * 1.52, edge, 0.23, floor, 0.23)
      arch(f, trim, (a + end) * 0.5, top - 0.72, edge, end - a, 0.536, 0.19)
    }
  } else if (detail % 2 === 0) {
    // Recessed timber ceiling in a deep plaster frame with tiled pier.
    box(trim, x, top + 0.071, mid, w, 0.39, depth + 0.042)
    box(wood, x, top - 0.139, mid, w - 0.24, 0.05, depth - 0.17)
    for (const u of [a, b]) {
      box(trim, u, 1.5 * floor, edge, 0.277, floor, 0.404)
      put('drum', '#f9daa1', u + (u === a ? 0.39 : -0.39), top - 0.183, edge - 0.19, 0.141, 0.066, 0.141)
    }
    for (let j = 0; j < 12; j++)
      box(
        j % 3 === 1 ? wood : accent,
        b - 0.051,
        floor + ((j + 0.5) * floor) / 12,
        edge + 0.203,
        0.436,
        floor / 12 - 0.024,
        0.163,
      )
    for (let j = 0; j < 4; j++)
      box(wood, a + 0.28 + j * 0.127, 1.5 * floor, edge, 0.064, floor - 0.22, 0.165)
    box(accent, x, top + 0.36, edge, w, 0.242, 0.392)
  } else {
    // Channel frame, painted shade cloth with a rolled front edge.
    const cloth = ['#617d70', '#b7896a', '#5d7179', '#c5a271'][look.variant]
    const head = top - 0.126
    const drop = 0.24 * depth
    put('box', cloth, x, head - drop / 2, mid, w, 0.065, Math.hypot(depth, drop), 0, Math.atan(0.24))
    for (const u of [a, b]) {
      box(iron, u, floor * 1.5 - drop * 0.5, edge, 0.069, floor - drop, 0.069)
      put(
        'box',
        iron,
        u,
        head - drop / 2 + 0.065,
        mid,
        0.065,
        0.072,
        Math.hypot(depth, drop),
        0,
        Math.atan(0.24),
      )
    }
    box(iron, x, head - drop, edge, w, 0.092, 0.103)
    box(cloth, x, head - drop - 0.129, z - 0.019, w, 0.218, 0.066)
  }
}

// Low street wall above a single-storey porch. Keep the roof behind it usable.
export function porchCrown(f: Frame, look: Design, x: number, y: number, z: number, w: number) {
  if (w < 1.9) return
  const { box, put } = f
  const { accent, trim, wood, wall, iron, style, variant } = look
  if (style === 'c' || (style === 'o' && variant % 2 === 0)) {
    box(wall, x, y + 0.363, z, w, 0.737, 0.195)
    const radius = Math.min(w * 0.35, 1.13)
    for (let j = -5; j <= 5; j++) {
      const t = j / 5
      const h = 0.53 * Math.sqrt(1 - t * t)
      box(accent, x + t * radius, y + 0.638 + h / 2, z + 0.019, radius * 0.2 + 0.002, h + 0.24, 0.237)
    }
    arch(f, trim, x, y + 0.76, z + 0.058, 2 * radius, 0.54, 0.135)
    for (const side of [-1, 1]) {
      const u = x + side * (w / 2 - 0.093)
      box(trim, u, y + 0.489, z, 0.219, 0.996, 0.296)
      put('ball', '#c49b5e', u, y + 1.071, z, 0.212, 0.234, 0.212)
    }
    for (let i = 0; i < 4; i++)
      put('box', trim, x, y + 0.761, z + 0.17, 0.551, 0.062, 0.041, 0, 0, (i * Math.PI) / 4)
    box(trim, x, y + 0.286, z + 0.065, w, 0.087, 0.243)
  } else if (style === 'v' || style === 't') {
    const a = x - w * 0.5 + 0.164
    box(accent, x, y + 0.272, z, w, 0.59, 0.226)
    for (let i = 0; i < 4; i++) box(wood, x, y + 0.223 + i * 0.13, z + 0.135, w - 0.19, 0.059, 0.084)
    box(trim, a, y + 0.656, z, 0.306, 1.335, 0.343)
    box(trim, a + w * 0.295, y + 1.221, z, 0.59 * w, 0.204, 0.343)
    for (let j = 1; j <= 3; j++) box(iron, a + 0.116 * w * j, y + 0.803, z, 0.052, 0.701, 0.057)
  } else {
    box(wall, x, y + 0.194, z, w, 0.413, 0.189)
    const n = Math.floor(w / 0.36)
    for (let i = 0; i < n; i++) {
      const u = x + ((i + 0.5) / n - 0.5) * w
      box(accent, u, y + 0.592, z, (w / n) * 0.6, 0.39, 0.18)
      box(trim, u, y + 0.594, z + 0.094, (w / n) * 0.31, 0.217, 0.041)
    }
    box(trim, x, y + 0.842, z, w, 0.134, 0.283)
  }
}
