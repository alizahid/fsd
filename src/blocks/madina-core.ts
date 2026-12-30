import { Batch } from '../geometry'
import { site } from './kohinoor'
import survey from '../../blocks/madina-core.json'

// All dimensions in metres. The two road grids differ by about nine degrees.
const pi = Math.PI,
  tau = pi * 2,
  both = [-1, 1]
const cream = '#f4e7ce',
  stone = '#ccc4b6',
  glass = '#38535a',
  slate = '#3a4244',
  brick = '#a55036',
  wood = '#7c4a33'
const belt = 0.688,
  row = -0.721
type Frame = ReturnType<typeof site>

// The red tower on Farooq Shaheed Road sits to the right of the older stone
// block. Keep the red vertical fins distinct from the reflective curtain wall.
export function mujahid(b: Batch) {
  const { box, put, car, panel, lamp, person, plant } = site(b, 944, belt)
  const red = '#bc2442',
    metal = '#9ba8b1',
    grey = '#c6bdb4',
    deep = '#712a3d'
  box('#bba994', -16, 0.09, 1, 71, 0.15, 36)
  box('#c4bfb4', -16, 0.09, 19, 71, 0.17, 3.1)
  box(grey, -29.75, 9.62, -0.48, 24, 19.24, 23.84)
  for (let j = 0; j < 5; j++) {
    const y = 2 + j * 3.85
    for (let k = 0; k < 6; k++) {
      const x = -39.3 + 3.83 * k
      if (k > 1 || j === 0 || j === 4) {
        box('#6a716e', x, y, 11.5, 2.22, 2.3, 0.19)
        box('#417271', x, y, 11.62, 1.97, 2.05, 0.07)
        box(grey, x, y, 11.68, 0.09, 2.14, 0.07)
        if ((k + j) % 3 === 0) {
          box('#ecede9', x, y - 0.85, 11.97, 1.14, 0.74, 0.61)
          put('drum', '#455355', x, y - 0.85, 12.28, 0.56, 0.054, 0.56, 0, pi / 2)
        }
      }
      for (const a of [-41.78, -17.69]) box('#477572', a, y, k * 3.57 - 10, 0.18, 1.83, 1.65)
    }
    box('#b2aaa2', -29.75, y - 1.58, -0.4, 24.35, 0.64, 24.56)
    box('#d9d3c7', -29.75, y - 1.21, -0.4, 24.46, 0.15, 24.69)
    for (let i = 0; i < 4; i++) box(glass, -38 + i * 5, y, -12.49, 2.28, 1.83, 0.1)
  }
  for (let j = 0; j < 7; j++) box(grey, -41.16 + j * 3.79, 10.37, 11.86, 0.46, 19.6, 0.77)
  for (let j = 0; j < 6; j++) {
    box(cream, -39.24 + j * 3.66, 19.78, -9.9, 1.58, 1.07, 1.34)
    put('drum', slate, -39.24 + j * 3.66, 20.31, -9.9, 1, 0.08, 1)
  }
  box(cream, -32, 20, -3, 5.27, 2, 4.8)
  box('#d6c9bb', -46.9, 5.82, 0.68, 9.8, 11.64, 24)
  for (let i = 0; i < 3; i++) {
    const z = -7 + i * 7.54
    put('disk', stone, -47.65, 11.89, z, 5.9, 0.44, 5.9)
    put('bush', cream, -47.65, 12, z, 5.92, 2.85, 5.92)
    for (let k = 0; k < 3; k++) box(glass, -51.84, 2.4 + k * 3.44, z, 0.18, 1.7, 4.6)
  }
  // Broad lift shaft, narrower east return and emergency canopy.
  box(metal, 0.34, 13.45, -0.94, 34.9, 26.9, 21.15)
  box('#677e8b', -4.6, 13.6, 10.81, 22.5, 27.2, 2)
  for (let j = 0; j < 7; j++) {
    const y = 2.11 + j * 3.72
    for (let k = 0; k < 10; k++) {
      const x = -15.53 + k * 2.34
      box(j === 0 ? glass : j % 3 === 1 ? '#91acb2' : '#a0b9c2', x, y, 11.89, 2.301, 3.65, 0.179)
      box('#657b85', x, y, 11.999, 2.34, 0.046, 0.05)
      if (j === 3 && k % 3 === 0) box('#30383d', x, y + 0.2, 12, 1.96, 0.49, 0.12)
      box(k % 2 ? glass : '#62787a', x + 1.13, y, -11.57, 1.99, 1.8, 0.18)
    }
    for (let k = 0; k < 5; k++) box(glass, 17.86, y, -9.2 + k * 3.95, 0.13, 2.16, 2.2)
    for (let k = 0; k < 3; k++) box('#496b78', 8.84 + k * 3.28, y, 9.66, 2.09, 2.13, 0.18)
  }
  for (const a of [-16.71, 6.78]) box(red, a, 13.71, 12.11, 0.52, 27.42, 0.61)
  for (const s of both) {
    box(red, -4.91 + s * 3.38, 14.31, 12.62, 1.27, 28.62, 1.57)
    for (let j = 0; j < 2; j++) box(red, -4.91 + s * (5.62 + j * 2.99), 23.31, 12.4, 0.49, 7.54, 0.71)
    box(red, -4.91 + s * 7.4, 27.1, 12.41, 7.58, 0.56, 0.74)
  }
  box(red, -4.91, 27.26, 12.5, 8.02, 3.36, 1.76)
  panel('MUJAHID', -4.91, 28, 13.41, 7, 1.24, red)
  panel('HOSPITAL', -4.91, 26.52, 13.41, 7.18, 1.26, red)
  box(deep, -4.91, 2.76, 14.69, 12, 0.45, 5.25)
  panel('EMERGENCY', -4.91, 2.92, 17.39, 8.21, 0.93, red)
  for (const s of both) box(cream, -4.91 + s * 5.5, 1.44, 16.84, 0.29, 2.88, 0.29)
  for (const s of both) {
    box(stone, 0.34, 27.31, -0.94 + s * 10.34, 34.9, 0.85, 0.35)
    box(stone, 0.34 + s * 17.24, 27.31, -0.94, 0.35, 0.85, 20.66)
    for (let i = 0; i < 6; i++) {
      box(cream, 10 + s * 3, 27.32, 1 + i * 1.29, 1.13, 0.9, 1.15)
      put('drum', slate, 10 + s * 3, 27.8, 1 + i * 1.29, 0.83, 0.09, 0.83)
    }
  }
  box(grey, 7, 27.97, -4, 10.33, 2.2, 7.14)
  for (let k = 0; k < 5; k++) put('drum', '#a2a19c', -12 + k * 2.91, 27.8, -7.84, 1.89, 1.92, 1.89)
  for (let k = 0; k < 8; k++) car(-49 + k * 3, 16.7, 0.24)
  for (let k = 0; k < 12; k++) person(-19 + k * 2.97, 18.77 - 0.76 * (k % 3))
  for (const x of [-51, -21, 15]) lamp(x, 19)
  for (const x of [-52, 17]) plant(x, 16.4, 4.6)
  // Narrow Green Belt food shops across Farooq Shaheed Road, facing southwest.
  const paint = ['#96322b', '#dcb051', '#30715c', '#bf4b31', '#60413b']
  const names = ['KABABISH BBQ', 'BAO G', 'GRILLED FISH', 'BBQ', 'FISH']
  for (let i = 0; i < 5; i++) {
    const z = 31.7 + 7.91 * i,
      h = [8.6, 10.77, 7.4, 6.91, 9.47][i]
    box(i % 2 ? grey : cream, -32.14, h / 2, z, 26.77, h, 7.8)
    box('#7a6456', -32.14, h, z, 26.83, 0.24, 7.87)
    for (let k = 0; k < 3; k++)
      box(k % 2 === 1 ? wood : glass, -45.55, 1.29, z - 2.21 + k * 2.21, 0.13, 2.57, 2.08)
    box(glass, -45.55, 5.52, z, 0.148, 2.34, 5.96)
    for (let k = -3; k <= 3; k++) box(cream, -45.68, 5.52, z + k, 0.25, 2.47, 0.09)
    panel(names[i], -45.68, 3.68, z, 7.71, 1.42, paint[i], cream, -pi / 2)
    for (let k = -3; k <= 3; k++) box(k % 2 ? paint[i] : cream, -46.68, 2.77, z + k, 2.16, 0.19, 1)
    box(slate, -47.36, 0.69, z, 1.01, 1.28, 3.15)
    for (let k = -5; k <= 5; k++) box('#b66f35', -47.36, 1.38, z + k * 0.23, 0.8, 0.068, 0.063)
    person(-48.58, z - 0.75)
  }
}

function bench(f: Frame, x: number, z: number, a = 0) {
  const { box } = f
  for (const s of both)
    box(slate, x + s * 0.78 * Math.cos(a), 0.42, z - s * 0.78 * Math.sin(a), 0.11, 0.79, 0.44, a)
  box(wood, x, 0.69, z, 2.07, 0.119, 0.61, a)
  box(wood, x - 0.24 * Math.sin(a), 1.04, z - 0.24 * Math.cos(a), 2, 0.45, 0.08, a)
}
function path(f: Frame, x: number, z: number, w: number, d: number) {
  const { box, plant, rng, person } = f
  for (const i of both) {
    box('#d6b887', x, 0.13, z + (i * d) / 2, w + 2, 0.14, 2.3)
    box('#d6b887', x + (i * w) / 2, 0.13, z, 2.3, 0.14, d + 2)
    for (let j = -w / 2 + 3; j < w / 2 - 1; j += 6.2) {
      if (Math.abs(j) < 3) continue
      plant(x + j, z + i * (d / 2 + 2.5 + rng() * 0.86), 4 + rng() * 4.59)
      if (rng() < 0.3) person(x + j, z + (i * d) / 2)
    }
    for (let j = -d / 2 + 2; j < d / 2 - 2; j += 7.9) {
      if (Math.abs(j) < 4) continue
      plant(x + i * (w / 2 + 2.68), z + j, 4.65 + rng() * 4.54)
      if (rng() < 0.4) bench(f, x + i * (w / 2 - 1.94), z + j, pi / 2)
    }
  }
}

export function madinapark(b: Batch) {
  const f = site(b, 222, belt)
  const { box, put, disk, plant, person, panel, strip, rng } = f
  box('#97ae5f', 0, 0.063, 0, 124, 0.091, 118)
  path(f, 0, 0, 112, 108)
  for (const i of both) {
    strip([0, 0], [i * 55, -43], '#d4b68b', 0.13, 2, 0.123)
    strip([0, 0], [i * 35, 54], '#d4b68b', 0.13, 2, 0.123)
    for (let j = -46; j <= 46; j += 6)
      if (Math.abs(j) > 8) plant(j, i * (22 + 3 * rng()), 4.7 + rng() * 3.2)
  }
  box('#ddc29b', 0, 0.157, 0, 111, 0.155, 3.12)
  disk('#bf9268', 0, 0.172, 0, 28, 0.18)
  disk('#7fa655', 0, 0.23, 0, 24, 0.18)
  disk(stone, 0, 0.49, 0, 12, 0.56)
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4
    put('drum', cream, 4.43 * Math.sin(a), 2.23, 4.43 * Math.cos(a), 0.41, 3.74, 0.41)
    bench(f, 10 * Math.sin(a + 0.36), 10 * Math.cos(a + 0.36), a + 0.36)
    person(Math.sin(a + 0.21) * 13, Math.cos(a + 0.21) * 13)
  }
  disk(cream, 0, 4.03, 0, 11, 0.45)
  put('bush', '#e8e0c0', 0, 4.17, 0, 10.33, 3.67, 10.33)
  put('cone', wood, 0, 6.4, 0, 0.39, 1.8, 0.39)
  // Children's swings and slides, tuck shop and drinking-water dispenser.
  box('#d8b477', -32, 0.17, 36, 32, 0.16, 20)
  for (const i of both) {
    const x = -32 + 9 * i
    for (const j of both) box('#2e7881', x + j * 3, 1.94, 35, 0.22, 3.88, 0.22)
    box('#db7236', x, 3.86, 35, 6.35, 0.24, 0.25)
    for (const j of both) {
      for (const t of both) box(slate, x + j * 1.5 + t * 0.48, 2.24, 35, 0.05, 3.09, 0.05)
      box('#ad462d', x + j * 1.5, 0.77, 35, 1.21, 0.141, 0.47)
    }
    box('#297b79', x, 1.31, 41, 1.81, 2.62, 2.04)
    put('box', '#f6b631', x + 2.39, 1.45, 41, 4.78, 0.19, 1.48, 0, 0, -0.54)
  }
  box(cream, -59, 1.75, 14, 5.73, 3.5, 8.94)
  box('#2b755c', -59, 3.67, 14, 6.3, 0.32, 9.55)
  panel('SHOP', -56.02, 2.63, 14, 5.33, 0.96, '#226b57', cream, pi / 2)
  box(glass, -56.05, 1.57, 14, 0.15, 1.1, 5)
  box('#488d9d', -58.5, 1.39, 7, 2.57, 2.78, 3.35)
  // The school/play field nearer the hospital remains open between its tree belts.
  box('#b9b16d', 1, 0.067, 88, 121, 0.085, 54)
  for (const s of both) {
    for (let i = -52; i < 57; i += 6.2) plant(i, 61 + s * 1.7, 4.5 + rng() * 4.3)
    for (let i = 65; i < 106; i += 7.3) plant(s * 60, i, 5 + rng() * 3.1)
  }
  for (const [z1, z2] of [
    [-55, 35],
    [46, 167],
  ]) {
    for (let j = z1 + 4; j < z2; j += 6.1) plant(-77 + (j - 38) * 0.018, j, 3.3 + rng() * 4.2)
    for (let j = z1 + 5; j < z2 - 3; j += 11.6) plant(-102 + (j - 38) * 0.019, j, 4.4 + rng() * 3.6)
    box('#bdab84', -90, 0.094, (z1 + z2) / 2, 2, 0.065, z2 - z1)
  }
}

// The two sides of Abid Shaheed Road have visibly different plots. The
// narrow east plots alternate recessed and projecting balconies. The older
// cream houses use small green clerestories facing onto the street.
function townhouse(
  f: Frame,
  x: number,
  z: number,
  w: number,
  d: number,
  side: number,
  n: number,
  storeys: number,
) {
  const { put } = f
  // From the park, positive u is the right side of an unmirrored house.
  const wide = w > 10,
    style = wide ? [2, 4, 0, 1, 3, 5, 0, 4, 2][n - 1] : [1, 0, 5, 2, 4, 3, 1, 2, 0, 3, 5, 4, 1][n]
  const mirror = [0, 2, 3, 5, 8, 12].includes(n) ? -1 : 1
  const [wall, trim, face, window] = [
    ['#ede3c9', '#f9f2df', '#b59671', '#385e58'],
    ['#dad6ce', '#51595c', '#835137', '#344e56'],
    ['#b8a693', '#ecdecb', '#8d7760', '#3e5661'],
    ['#dbd7ce', '#f4ebdf', '#53595b', '#355062'],
    ['#d7b4a5', '#f5dabc', '#9f563e', '#364441'],
    ['#cebca4', '#eee1ca', '#ab835c', '#375954'],
  ][style]
  const a = (side * pi) / 2,
    top = 3.43 * storeys,
    front = d / 2
  function part(
    kind: Parameters<Frame['put']>[0],
    color: string,
    u: number,
    y: number,
    v: number,
    l: number,
    h: number,
    t: number,
    pitch = 0,
  ) {
    put(kind, color, x + v * side, y, z - u * side * mirror, l, h, t, a, pitch)
  }
  const box = (color: string, u: number, y: number, v: number, l: number, h: number, t: number) =>
    part('box', color, u, y, v, l, h, t)
  const porch = wide ? [4.71, 5.18, 4.2, 4.86, 5.26, 4.06][style] : 3.65 + (n % 3) * 0.17
  const gate = -w / 2 + porch / 2 + 0.26,
    split = gate + porch / 2 + 0.13,
    edge = w / 2 - 0.13
  const span = edge - split,
    bay = split + span / 2,
    grille = '#313738',
    brass = '#cca066'
  function pane(u: number, y: number, v: number, l: number, h: number, bars = false) {
    box(grille, u, y, v, l + 0.12, h + 0.12, 0.115)
    box(window, u, y, v + 0.07, l, h, 0.053)
    box(trim, u, y + h / 2 + 0.09, v + 0.16, l + 0.36, 0.13, 0.54)
    box(trim, u, y - h / 2 - 0.074, v + 0.06, l + 0.22, 0.11, 0.25)
    const count = bars ? Math.ceil(l / 0.18) : Math.ceil(l / 0.92)
    for (let j = 1; j < count; j++)
      box(bars ? grille : trim, u - l / 2 + (j * l) / count, y, v + 0.13, bars ? 0.042 : 0.062, h, 0.055)
    for (const sign of both) box(bars ? grille : trim, u, y + sign * h * 0.34, v + 0.16, l, 0.055, 0.047)
  }
  function condenser(u: number, y: number, v: number) {
    box('#d4d4c4', u, y, v + 0.22, 1.06, 0.72, 0.44)
    part('drum', '#404b50', u - 0.12, y, v + 0.46, 0.56, 0.05, 0.56, pi / 2)
    part('drum', '#c1c0b5', u - 0.12, y, v + 0.51, 0.14, 0.06, 0.14, pi / 2)
    for (let j = -2; j <= 2; j++) box(cream, u - 0.12, y + j * 0.099, v + 0.53, 0.56, 0.021, 0.03)
    box(grille, u + 0.31, y, v + 0.45, 0.15, 0.41, 0.03)
    for (const i of both) box(slate, u + 0.36 * i, y - 0.39, v + 0.27, 0.068, 0.086, 0.53)
  }
  function pots(u: number, y: number, v: number) {
    for (const i of both) {
      part('drum', i === 1 ? brick : '#cf8156', u + 0.29 * i, y + 0.21, v, 0.39, 0.42, 0.39)
      part('bush', i === 1 ? '#52844b' : '#7f9d50', u + 0.29 * i, y + 0.66, v, 0.58, 0.63, 0.54)
    }
  }
  // Both party walls close the porch right up to the street. A separate
  // garage, wicket door and meter box fit the larger west plots.
  const depth = wide ? 4.55 : 3.69
  const recess = wide ? 1.22 + 0.38 * (n % 3) : 0.46 + 0.28 * (n % 2)
  const frontWall = front - recess
  box(wall, 0, 1.715, -depth / 2, w, 3.43, d - depth)
  box(wall, bay, 1.715, front - (depth + recess) / 2, span, 3.43, depth - recess + 0.02)
  box(trim, 0, 3.31, front - depth / 2, w, 0.25, depth + 0.11)
  box('#b7b1a6', 0, 0.07, front + 0.21, w, 0.14, 2.58)
  box('#9f9482', gate, 0.15, front + 0.61, porch, 0.06, 1.77)
  for (const u of [-edge, split, edge]) {
    box(wall, u, 1.65, front - depth / 2, 0.26, 3.3, depth)
    box(face, u, 1.59, front - 0.14, 0.28, 3.16, 0.35)
    box(trim, u, 2.85, front + 0.07, 0.32, 0.21, 0.11)
  }
  box(wood, gate + 0.64, 1.41, front - depth, 0.94, 2.53, 0.14)
  const high = style === 3 || style === 4,
    steel = style === 0 || style === 5
  const gateH = high ? 2.84 : 2.44
  box(grille, gate, gateH / 2, front - 0.24, porch, gateH, 0.13)
  if (high || style === 1) {
    for (let j = 0; j < 11; j++)
      box(
        high ? '#77503e' : '#935b34',
        gate,
        0.35 + (j * (gateH - 0.51)) / 11,
        front - 0.15,
        porch - 0.24,
        (gateH - 0.7) / 11,
        0.08,
      )
  } else {
    for (let j = -7; j <= 7; j++)
      box(
        steel ? '#505553' : wood,
        gate + (j * porch) / 16,
        gateH / 2,
        front - 0.14,
        0.085,
        gateH - 0.32,
        0.08,
      )
    box(brass, gate, 1.43, front - 0.08, porch, 0.07, 0.04)
  }
  for (const i of both) {
    box(grille, gate + 0.046 * i, gateH / 2, front - 0.064, 0.076, gateH, 0.09)
    box(brass, gate + 0.154 * i, 1.26, front, 0.044, 0.56, 0.086)
    if (steel)
      for (let j = 0; j < 10; j++) {
        const t = (j * pi) / 5
        box(
          brass,
          gate + i * porch * 0.246 + 0.353 * Math.sin(t),
          1.44 + 0.353 * Math.cos(t),
          front - 0.046,
          0.126,
          0.126,
          0.04,
        )
      }
  }
  if (!high)
    for (let j = 1; j < 17; j++)
      box(grille, gate + ((j - 9) * porch) / 17, 2.77, front - 0.24, 0.044, 0.71, 0.055)
  box(trim, gate, 3.08, front - 0.04, porch + 0.32, 0.24, 0.59)
  box('#c7c2af', split + 0.13, 1.56, front + 0.091, 0.45, 0.63, 0.14)
  box(slate, split + 0.13, 1.62, front + 0.166, 0.29, 0.22, 0.04)
  const door = split + 1.12
  const groundBay = wide ? bay + 0.82 : bay
  if (wide) {
    box(wood, door, 1.37, frontWall, 0.98, 2.44, 0.19)
    box(grille, door, 1.22, front - 0.14, 1.09, 2.38, 0.11)
    for (let j = -3; j <= 3; j++) box(wood, door + j * 0.13, 1.22, front - 0.067, 0.09, 2.11, 0.064)
    box(brass, door + 0.39, 1.22, front, 0.059, 0.44, 0.12)
    box(face, split + 2, 1.38, front - 0.15, 0.41, 2.76, 0.31)
    box(trim, door, 2.68, front - 0.19, 2.05, 0.17, 0.66)
  }
  const l = wide ? span - 2.25 : span,
    center = edge - l / 2
  box(wall, center, 0.64, front - 0.14, l, 1.28, 0.27)
  box(face, center, 1.26, front - 0.14, l + 0.04, 0.121, 0.33)
  if (n % 2 === 1 || !wide) {
    for (let j = 0; j < 5; j++) box(grille, center, 1.43 + j * 0.102, front - 0.13, l, 0.044, 0.06)
    for (const s of both) box(grille, center + s * l * 0.27, 1.61, front - 0.13, 0.06, 0.59, 0.065)
  } else {
    for (let j = 0; j < 5; j++)
      part('bush', '#688c50', center + (j - 2) * 0.155 * l, 1.39, front - 0.49, 0.96, 0.95, 0.74)
  }
  pane(groundBay, 1.97, frontWall, wide ? 3.14 : span * 0.69, 1.61, true)
  if (wide) pots(edge - 1.07, 0.15, front + 0.42)
  // A deep loggia, a projecting study, or a narrow verandah. Separate return
  // walls give every balcony a sheltered corner and a well-defined interior.
  if (storeys === 2) {
    const loggia = style === 1 || style === 4
    const setback = [2.06, 2.88, 2.58, 3.16, 2.41, 1.79][style]
    const back = front - setback
    const outer = front - (loggia ? setback : 0.44)
    box(wall, 0, 5.14, -setback / 2, w, 3.44, d - setback)
    if (!loggia) box(wall, bay, 5.14, (outer + back) / 2, span, 3.44, outer - back + 0.01)
    for (const u of [-edge, edge, ...(loggia ? [] : [split])]) {
      box(wall, u, 5.14, front - setback / 2, 0.26, 3.44, setback)
      box(style === 2 ? face : trim, u, 5.14, front, 0.27, 3.44, 0.24)
    }
    box(trim, 0, 6.82, front - setback / 2, w, 0.27, setback + 0.19)
    const sideW = loggia ? w - 0.35 : porch + 0.1,
      mid = loggia ? 0 : gate
    const width = wide ? [3.18, 4.58, 1.94, 4.29, 2.08, 2.44][style] : span * 0.61
    if (style === 3) box(face, bay, 5.08, outer, span, 3.11, 0.13)
    if (wide && (style === 2 || style === 4)) {
      for (const s of both) pane(bay + s * 1.48, 5.17, outer, width, 1.89, true)
    } else pane(bay, 5.11, outer + 0.08, width, high ? 2.31 : 1.85, style === 0)
    pane(gate, 4.75, back, porch * 0.59, 2.4)
    if (n % 2 === 0 || wide) condenser(gate + porch * 0.325, 6.08, back)
    pots(-edge + 0.81, 3.43, front - 0.52)
    box(trim, mid, 3.56, front - 0.09, sideW, 0.25, 0.24)
    if (style === 0 || style === 5) {
      box(wall, mid, 3.98, front - 0.11, sideW, 0.91, 0.24)
      box(face, mid, 4.42, front - 0.11, sideW + 0.11, 0.13, 0.34)
      for (let j = -4; j <= 4; j++)
        box(face, mid + j * sideW * 0.1, 4.02, front + 0.018, 0.115, 0.47, 0.04)
    } else {
      box(grille, mid, 4.52, front - 0.13, sideW, 0.083, 0.092)
      const many = Math.floor(sideW / 0.31)
      for (let j = 1; j < many; j++)
        box(grille, mid + sideW * (j / many - 0.5), 4.07, front - 0.13, 0.047, 0.93, 0.053)
      for (let j = 0; j < 3; j++) box(grille, mid, 3.79 + j * 0.27, front - 0.13, sideW, 0.041, 0.041)
    }
    if (style === 1 || style === 3) {
      // Slatted wood screen and offset stone fascia.
      for (let j = 0; j < 7; j++)
        box(style === 1 ? face : wood, -edge + 0.24 + j * 0.145, 5.13, front - 0.17, 0.082, 3.27, 0.24)
      box(face, mid, 6.88, front - 0.16, sideW, 0.42, 0.61)
      for (let j = -1; j <= 1; j++)
        box('#f2dfb4', mid + j * sideW * 0.21, 6.64, front - 0.31, 0.121, 0.074, 0.141)
    }
    if (style === 4) {
      for (let j = 0; j < 4; j++) box(face, mid, 6.02 + j * 0.18, front - 0.12, sideW, 0.11, 0.16)
      box(trim, 0, 5.14, front - 0.13, 0.41, 3.38, 0.35)
    }
    if (style === 2) {
      box(face, bay, 7.21, front - 0.49, span, 0.93, 0.56)
      for (let j = 0; j < 4; j++) box(trim, bay, 6.45 + j * 0.15, front - 0.13, span, 0.081, 0.17)
    }
  }
  // Use the back wall for wet-room vents, downpipes and a narrow sunshade.
  for (const s of both) {
    box(wall, 0, top + 0.33, s * (d / 2 - 0.12), w, 0.69, 0.19)
    box(wall, s * (w / 2 - 0.11), top + 0.33, 0, 0.18, 0.69, d)
    box(window, s * 0.86, 2.19, -front, 0.67, 0.54, 0.07)
    box('#928979', s * (w / 2 - 0.45), top / 2, -front - 0.05, 0.11, top, 0.12)
  }
  box(trim, 0, top + 0.71, front - 0.11, w, 0.11, 0.31)
  if (storeys === 2) {
    box(window, 1.42, 5.11, -front, 1.32, 1.57, 0.08)
    box(trim, 1.42, 5.96, -front - 0.17, 1.54, 0.11, 0.52)
  }
  const stair = n % 3 === 0 ? bay : gate,
    pv = stair === gate ? bay : gate
  box(wall, stair, top + 1.22, 2.2 - front, 3.04, 2.52, 3.82)
  box(trim, stair, top + 2.53, 2.2 - front, 3.23, 0.19, 3.99)
  box(slate, stair, top + 1.07, 4.14 - front, 0.91, 2.08, 0.11)
  box(window, stair + 0.97, top + 1.72, 4.14 - front, 0.54, 0.47, 0.11)
  if (n % 4 !== 0) {
    const tank = n % 3 === 2 ? '#ece4ce' : '#437989'
    part('drum', tank, stair, top + 3.29, 2.21 - front, 1.35, 1.38, 1.35)
    for (let j = 0; j < 4; j++)
      part('drum', tank, stair, top + 2.78 + j * 0.32, 2.21 - front, 1.41, 0.055, 1.41)
    part('drum', slate, stair, top + 4.01, 2.21 - front, 0.62, 0.12, 0.62)
    box('#a99b81', stair + 0.88, top + 1.72, 3.96 - front, 0.093, 3.46, 0.093)
  }
  if (n % 2 === 1)
    for (let j = -1; j <= 1; j++) {
      const p = pv + j * 1.08
      part('box', '#40617b', p, top + 0.74, 2.7 - front, 1.05, 0.17, 2.31, 0.24)
      for (const s of both)
        box(slate, p, top + 0.29, 2.7 - front + s * 0.71, 0.09, s === 1 ? 0.59 : 1.03, 0.09)
    }
  if (n % 3 === 1) f.plant(x + side * (front + 0.89), z - mirror * (w * 0.5 - 0.96) * side, 3.37)
}

export function madinay(b: Batch) {
  const f = site(b, 2223, row)
  const { box, put, panel, plant, disk, person } = f
  box('#96aa5c', 4, 0.08, 0, 78, 0.082, 102)
  path(f, 3.5, 0, 67, 92)
  // Two plots inside the park show broad light roofs. Their uses are uncertain.
  for (const s of both) {
    box('#b89974', 21, 2.08, s * 19, 19, 4.16, 25)
    box(s === 1 ? stone : '#d9ac48', 21, 4.19, s * 19, 20.15, 0.41, 26)
    for (let j = -6; j <= 6; j++)
      box(s === 1 ? '#bbb5ad' : '#f2c16c', 21, 4.44, s * 19 + j * 2, 20.1, 0.12, 0.16)
    for (const side of both) {
      box(cream, 21, 4.25, s * 19 + side * 12.9, 20.45, 0.35, 0.33)
      box(cream, 21 + side * 9.95, 4.25, s * 19, 0.33, 0.35, 25.8)
      for (let j = -2; j <= 2; j++) {
        box(glass, 21 + j * 3.25, 2.33, s * 19 + side * 12.54, 2.24, 1.95, 0.21)
        box(cream, 21 + j * 3.25, 3.47, s * 19 + side * 12.71, 2.6, 0.15, 0.69)
      }
      plant(9, s * 19 + side * 8, 5.11)
      plant(31.9, s * 19 + side * 6, 6.44)
    }
    box('#d0b28a', 21, 0.21, s * 19, 25.31, 0.17, 30.44)
    for (let j = 0; j < 4; j++) {
      box('#53864b', 21 + j * 2.6, 0.65, s * 35.64, 2.54, 1, 1.46)
      person(7.1, s * 19 + j * 1.77)
    }
    for (let j = -2; j <= 2; j++) {
      box(glass, 30.55, 2.08, s * 19 + j * 4.54, 0.17, 2.16, 3.1)
      box(glass, 11.37, 2.08, s * 19 + j * 4.54, 0.17, 2.16, 3.1)
      box(cream, 10.93, 2.08, s * 19 + j * 4.54 + 2.06, 0.47, 4.39, 0.47)
    }
    for (let j = -1; j <= 1; j++) bench(f, -27, j * 12 + s * 19, pi / 2)
  }
  box('#e0c591', 0, 0.16, 0, 65, 0.12, 3.8)
  box('#d7bc91', -3, 0.15, 0, 3.2, 0.13, 90)
  disk(cream, -3, 0.33, 0, 10, 0.37)
  disk('#779593', -3, 0.57, 0, 8, 0.16)
  for (let j = 0; j < 8; j++) plant(-11.7, -37 + j * 10.5, 4.9)
  for (let j = 0; j < 9; j++)
    townhouse(f, -54.92, -59.97 + j * 13.78, 13.63, 15.18, 1, j + 1, j === 5 ? 1 : 2)
  for (let j = 0; j < 13; j++)
    townhouse(f, 62.9, -46.44 + j * 8.43, 8.32, 17.52, -1, j, j === 2 || j === 10 ? 1 : 2)
  // Modest mosque between the southeast corner of the park and Arfa Karim Road.
  box(cream, 67, 4.1, 67.54, 22, 8.18, 14)
  box('#728d84', 67, 8.17, 67.54, 22.44, 0.32, 14.4)
  for (let j = -3; j <= 3; j++) {
    const u = 67 + j * 2.9
    box(glass, u, 2.04, 74.63, 1.99, 3.83, 0.1)
    box(glass, u, 6.01, 74.63, 1.41, 2.14, 0.18)
    box(cream, u + 1.34, 3.95, 75.11, 0.43, 7.89, 0.46)
  }
  box('#c6bda1', 67, 4.14, 75.03, 21.8, 0.31, 1.49)
  panel('مدینہ مسجد', 67, 4.27, 75.81, 6.7, 1.29, '#287760')
  put('drum', cream, 67, 8.81, 66, 5.83, 1.55, 5.83)
  put('bush', '#588679', 67, 9.74, 66, 6.06, 4.54, 6.06)
  put('cone', '#cc9e47', 67, 12.4, 66, 0.48, 2, 0.48)
  put('drum', cream, 56.78, 7.1, 74, 1.82, 14.2, 1.82)
  for (const y of [8.81, 11.13, 13.61]) disk('#658071', 56.78, y, 74, 2.66, 0.29)
  put('cone', '#468373', 56.78, 15.29, 74, 2.16, 2.66, 2.16)
  for (let i = 0; i < 6; i++) person(58 + i * 2.8, 76.01)
  // Two further Green Belt medians, split at the mapped cross street.
  for (const p of survey.medians) {
    const spot = (u: number, v: number): [number, number] => {
      const x = (p[0] * (1 - u) + p[2] * u) * (1 - v) + (p[6] * (1 - u) + p[4] * u) * v
      const z = (p[1] * (1 - u) + p[3] * u) * (1 - v) + (p[7] * (1 - u) + p[5] * u) * v
      return [x - 4194, z - 243]
    }
    const med = site(b, 182, 0)
    med.strip(spot(0.5, 0.015), spot(0.5, 0.985), '#bbac87', 0.098, 2.36, 0.079)
    for (let j = 0; j < 18; j++)
      for (const u of [0.118, 0.88]) med.plant(...spot(u, (j + 0.5) / 18), 4.82 + f.rng() * 4.31)
    for (let k = 1; k < 7; k++) med.person(...spot(0.5, k / 7))
  }
  // The eastern greens have mature belts around open play areas. Keep their
  // internal mapped buildings where the overhead view shows an occupied pad.
  for (const [x, z, a, w, d] of [
    [4558, -582, -0.715, 89, 51],
    [4526, -75, -0.855, 98, 46],
  ]) {
    const ext = site(b, 156, 0)
    const at = (u: number, v: number): [number, number] => [
      x - 4194 + u * Math.cos(a) + v * Math.sin(a),
      z - 243 - u * Math.sin(a) + v * Math.cos(a),
    ]
    for (const i of both) {
      ext.strip(at(-w / 2, (i * d) / 2), at(w / 2, (i * d) / 2), '#c5ae82', 0.079, 1.64, 0.076)
      ext.strip(at((i * w) / 2, -d / 2), at((i * w) / 2, d / 2), '#c5ae82', 0.079, 1.64, 0.076)
      for (let j = -w / 2 + 2; j < w / 2 - 2; j += 7.52)
        if (x !== 4526 || i < 0 || Math.abs(j) > 32)
          ext.plant(...at(j, i * (d / 2 + 2.27)), 4.34 + ext.rng() * 4)
      for (let j = -d / 2 + 2; j < d / 2 - 2; j += 7.52)
        if (x !== 4526 || i > 0) ext.plant(...at(i * (w / 2 + 2.25), j), 4.78 + ext.rng() * 3)
    }
  }
}

export function fgs(b: Batch) {
  const f = site(b, 1048, -0.719)
  const { box, put, panel, car, plant, person } = f
  box('#c5b6a2', 1, 0.12, 0, 118, 0.16, 76)
  box('#acbb72', 0, 0.22, 25.1, 104, 0.1, 22.2)
  // E-shaped three-storey teaching wings and the two deep open courts.
  box(brick, 0, 5.48, 5, 108, 10.96, 14)
  for (const s of both) {
    for (let k = 0; k < 3; k++)
      for (let j = -16; j <= 16; j++) {
        const x = j * 3.11
        box(glass, x, 2 + k * 3.58, 5 + s * 7.09, 1.84, 2.05, 0.18)
        box(cream, x, 2 + k * 3.58, 5 + s * 7.22, 0.1, 2.05, 0.12)
        box(cream, x + 1.45, 5.43, 5 + s * 7.31, 0.31, 10.83, 0.45)
      }
    for (let i = 1; i <= 3; i++) box(cream, 0, i * 3.63, 5 + s * 7.42, 108.07, 0.42, 1.13)
  }
  for (let i = -1; i <= 1; i++) {
    const x = 42 * i
    box(brick, x, 5.67, -19.2, 23.9, 11.3, 34.53)
    box(stone, x, 11.3, -19.2, 24.08, 0.38, 34.74)
    for (let k = 0; k < 3; k++) {
      const y = k * 3.68
      for (let j = -3; j <= 3; j++) {
        box(glass, x + j * 3.15, y + 2.05, -36.59, 2.08, 2, 0.18)
        for (const s of both) box(glass, x + 12 * s, y + 2.05, -19 + j * 4.21, 0.17, 2, 2.63)
      }
      box(cream, x, y + 3.6, -19.32, 24.57, 0.36, 35.4)
    }
    // Diagonal photovoltaic strings distinguish this roof from the textile
    // sawtooths across the boundary wall.
    for (let j = -4; j <= 4; j++)
      for (let k = -3; k <= 3; k++) {
        put(
          'box',
          j % 2 ? '#3e5e77' : '#496985',
          x + j * 2.3,
          12.06,
          -19.34 + k * 4.4,
          2.12,
          0.15,
          4.19,
          0,
          0.198,
        )
        box('#768b99', x + j * 2.3, 12.24, -20.14 + k * 4.4, 2.15, 0.05, 0.074)
      }
  }
  box(stone, 0, 11.06, 5, 108.4, 0.32, 14.4)
  for (const i of both) {
    box(cream, 0, 11.48, 5 + 6.91 * i, 108.42, 0.79, 0.29)
    box(cream, 54 * i, 11.48, 5, 0.29, 0.79, 14.39)
    for (let k = 0; k < 8; k++) {
      box('#d0c8b7', i * (11 + 5 * k), 11.84, 3, 1.76, 1.24, 1.68)
      put('drum', slate, i * (11 + 5 * k), 12.49, 3, 1.35, 0.12, 1.35)
    }
    for (let j = 0; j < 5; j++) box('#bfbea5', i * 29, 0.24, 15.56 + j * 3.28, 2.8, 0.28, 3.16)
    for (let j = 0; j < 3; j++) box('#668844', i * (13 + 5 * j), 0.68, 16.44, 4.42, 1.11, 2.75)
    for (let j = -3; j <= 3; j++) {
      box(glass, i * 54.02, 5.46, -17 + j * 4.06, 0.12, 2.12, 2.22)
      box(cream, i * 54.3, 6.57, -17 + j * 4.06, 0.88, 0.19, 2.6)
    }
  }
  box(cream, 0, 5.68, 13.31, 21, 11.42, 2)
  box(glass, 0, 4.68, 14.44, 13.82, 9.4, 0.32)
  for (let j = -3; j <= 3; j++) box(cream, j * 2.14, 4.75, 14.73, 0.23, 9.5, 0.18)
  box('#4a6566', 0, 3.89, 16, 15, 0.32, 5.44)
  panel('FAISALABAD GRAMMAR SCHOOL', 0, 10.1, 14.61, 20.43, 1.64, '#204761')
  box('#e4d1aa', 0, 0.26, 25.47, 11, 0.22, 24)
  for (const s of both) {
    box('#c8805c', s * 58.49, 1.19, 0, 0.42, 2.3, 76)
    box('#c8805c', s * 31.43, 1.04, 37.52, 54.27, 1.98, 0.43)
    for (let j = 0; j < 9; j++) plant(s * (9 + 5.43 * j), 34.26, 3.58 + f.rng() * 2.94)
    for (let j = 0; j < 5; j++) car(s * 56, -22 + j * 6.5)
    for (let j = 0; j < 5; j++) person(s * (1.12 + f.rng() * 2), 20 + j * 3)
    for (let j = 0; j < 2; j++) box(cream, s * (5 + j * 41), 2.03, 37.45, 1.17, 4.06, 1.17)
  }
  for (let i = -2; i <= 2; i++) box('#eee9d1', i * 1.5, 0.165, -38.54, 0.65, 0.22, 2.15)
}
