import { design, type Design } from './craft'
import { rowHouse } from './row'
import { entrance } from './entrance'
import * as T from 'three'
import { Batch, random, release } from '../geometry'
import type { Tile } from '../cities'
import type { Lot } from './lot'
import { classic } from './classic'
import { contemporary } from './contemporary'
import { homeHeight } from './fringe'

// Narrow houses on the older grids. Coordinates are relative to the footprint,
// street in positive local Z. Car porch, stair and balcony share a handedness.
const colours = [
  ['#dfc4a2', '#f5e6c7', '#96513c', '#61442d'],
  ['#e3ded5', '#fffaeb', '#807569', '#333836'],
  ['#cca78e', '#f5dcb9', '#ae6754', '#654941'],
  ['#d8d1bb', '#ece6d4', '#647570', '#4a4a43'],
  ['#caa18a', '#e7cda9', '#805141', '#494438'],
  ['#ddcfbc', '#f2ece2', '#655451', '#7e513c'],
]
const brickwork = [
  ['#c19375', '#e5ceab', '#854428', '#614433'],
  ['#c58161', '#e6c7a0', '#964f33', '#494642'],
  ['#dbaf88', '#f1dcbe', '#9f664c', '#6c4b32'],
  ['#d39d81', '#f1dcc9', '#985239', '#514741'],
]
function compact(b: Batch, lot: StreetLot, level: number, profile: Tile['profile']) {
  const { x, z, w, d, yaw, seed, floors, variant } = lot
  const r = random(seed),
    mirror = lot.mirror ?? (r() < 0.5 ? -1 : 1),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const rural = profile === 'village' || profile === 'fields'
  const tight = profile === 'lanes' || profile === 'works'
  const brick = seed % 10 < (rural ? 7 : tight ? 4 : 1)
  const finishes = brick ? brickwork : colours
  const [wall, trim, accent, iron] = finishes[Math.floor(r() * finishes.length)]
  const glass = '#3c5457',
    porch = Math.min(3.8, w * 0.52)
  const lx = -w * 0.5,
    front = d * 0.5,
    back = -d * 0.5
  const street = front - 0.45
  const gate = lx + porch * 0.5 + 0.21
  const depth = Math.min(d * 0.32, (tight ? 1.41 : rural ? 2.55 : 1.89) + r() * 2.1)
  const setback = Math.min(depth, 0.84 + r() * 1.3)
  const left = lx + porch + 0.36,
    right = -lx - 0.22,
    span = right - left
  const bay = (left + right) / 2
  const floor = 3.42,
    top = floors * floor
  const put = (
    kind: Parameters<Batch['add']>[0],
    col: string,
    u: number,
    y: number,
    v: number,
    width: number,
    h: number,
    l: number,
    a = 0,
    pitch = 0,
  ) =>
    b.add(
      kind,
      col,
      x + c * mirror * u + s * v,
      y,
      z - s * mirror * u + c * v,
      width,
      h,
      l,
      yaw + a,
      pitch,
    )
  const box = (col: string, u: number, y: number, v: number, width: number, h: number, l: number) =>
    put('box', col, u, y, v, width, h, l)
  if (!level) {
    const wall = lot.look.wall
    box(wall, 0, top * 0.5, 0, w, top, d)
    box(trim, 0, top + 0.12, 0, w + 0.02, 0.24, d + 0.02)
    if (d >= 8 && r() < 0.8) box(wall, lx + 1.95, top + 1.24, back + 2.07, 3.04, 2.48, 3.28)
    return
  }
  // A stepped envelope including a sheltered entry. Preserve the full rear wall.
  box(wall, 0, floor * 0.5, -depth / 2, w, floor, d - depth)
  box(wall, bay + 0.11, floor * 0.5, front - depth / 2 - 0.15, span + 0.22, floor, depth - 0.3)
  box(trim, 0, floor - 0.09, front - depth * 0.5, w, 0.23, depth)
  if (floors === 2) {
    box(wall, 0, 1.5 * floor, -setback / 2, w, floor, d - setback)
    box(trim, 0, top, -setback / 2, w, 0.18, d - setback + 0.03)
    if (variant !== 1)
      box(accent, bay + 0.08, 5.12, front - setback / 2 - 0.22, span + 0.16, 3.41, setback - 0.36)
    box(variant === 0 ? iron : trim, 0, 3.95, front - 0.15, w, 0.82, 0.17)
  }
  // Keep the plain plaster, red brick and framed bays distinct even from above.
  if (floors === 2 && variant === 2) {
    for (const off of [-1, 1])
      box(trim, bay + off * (span / 2 - 0.13), 5.48, front - 0.24, 0.24, 3.56, 0.42)
    box(trim, bay, 7.17, front - 0.44, span, 0.23, 0.86)
  } else if (floors === 2 && variant === 1) {
    box(accent, gate, 6.89, front - setback / 2, porch + 0.37, 0.28, setback)
    for (const off of [-1, 1])
      box(accent, gate + off * (porch / 2 - 0.018), 5.46, front - 0.24, 0.16, 2.78, 0.2)
  }
  box(iron, gate, 1.34, street, porch, 2.68, 0.12)
  for (const t of [-1, 1]) box(trim, gate + t * (porch / 2 + 0.09), 1.53, street, 0.18, 3.06, 0.42)
  box(accent, gate, 2.93, street, porch + 0.41, 0.34, 0.66)
  box(glass, bay, 1.8, front - 0.28, Math.min(2.3, span * 0.65), 1.55, 0.1)
  if (floors === 2) {
    box(glass, gate, 4.93, front - setback + 0.025, porch * 0.75, 2.47, 0.11)
    box(
      glass,
      bay,
      5.02,
      front - (variant === 1 ? setback : 0.4),
      Math.min(2.8, span * 0.67),
      1.93,
      0.13,
    )
  }
  const roofFront = front - setback * (floors - 1)
  for (const i of [-1, 1])
    box(wall, (w / 2 - 0.085) * i, top + 0.36, (roofFront + back) / 2, 0.17, 0.77, roofFront - back)
  for (const v of [back + 0.1, roofFront - 0.1]) box(trim, 0, top + 0.38, v, w, 0.76, 0.18)
  const room = Math.min(w * 0.48, 3.22),
    roomDepth = Math.min(3.7, d * 0.4)
  const mx = lx + room / 2 + 0.22,
    mz = back + roomDepth / 2 + 0.19
  const stair = r() < 0.84 && d >= 7.5
  if (stair) {
    box(wall, mx, top + 1.32, mz, room, 2.65, roomDepth)
    box(trim, mx, top + 2.7, mz, room + 0.22, 0.18, roomDepth + 0.24)
    box(iron, mx, top + 1.09, mz + roomDepth / 2, 0.86, 2.16, 0.07)
  }
  const tank = r() < 0.64
  if (tank)
    put(
      'drum',
      r() < 0.68 ? '#dcdacb' : '#4b7e8e',
      mx,
      top + (stair ? 3.47 : 0.69),
      mz,
      1.21,
      1.36,
      1.21,
    )
  // A narrow return stays mostly blind. Show the slab line, rain leader
  // and high ventilator even when the camera is one street away.
  const serviceSide = seed % 5 < 2 ? -1 : 1
  const edge = serviceSide * w * 0.5
  const pipeZ = back + 0.54 + (seed % 7) * 0.18
  if (!brick && floors === 2 && seed % 4 !== 0)
    for (const i of [-1, 1]) box(trim, i * w * 0.5, floor - 0.09, -depth / 2, 0.068, 0.16, d - depth)
  if (d > 8.5) {
    box('#827c70', edge, top / 2, pipeZ, 0.092, top, 0.105)
    box('#aca294', edge, top + 0.05, pipeZ, 0.135, 0.22, 0.24)
  }
  if (stair && roomDepth > 3) {
    const side = mx + room / 2
    box(glass, side, top + 1.86, mz, 0.07, 0.54, 0.92)
    box(trim, side + 0.11, top + 2.2, mz, 0.32, 0.095, 1.08)
    if (level === 2) {
      for (const j of [-1, 0, 1]) box(iron, side + 0.048, top + 1.86, mz + j * 0.22, 0.039, 0.55, 0.029)
      if (tank) {
        box('#8a8b80', side + 0.04, top + 1.56, mz - 0.81, 0.061, 3.11, 0.063)
        box('#8a8b80', mx + room / 4, top + 3.1, mz - 0.81, room / 2 + 0.13, 0.062, 0.062)
        box('#8a8b80', mx, top + 3.1, mz - 0.55, 0.062, 0.062, 0.57)
      }
    }
  }
  if (level === 1) {
    box(glass, w * 0.18, 2.33, back, 0.92, 0.63, 0.09)
    if (floors === 2) box(glass, -w * 0.17, 5.4, back, 1.38, 1.32, 0.09)
    return
  }
  if (brick) {
    const start = right - Math.min(1.19, span * 0.21)
    const end = right + 0.12
    box(accent, (start + end) / 2, 1.62, front - 0.239, end - start, 3.2, 0.158)
    for (let j = 1; j < 17; j++)
      box('#ca9173', (start + end) / 2, 0.18 * j, front - 0.152, end - start, 0.022, 0.029)
    // Unplastered returns often have a concrete belt at slab height.
    for (const i of [-1, 1]) {
      box('#bda997', i * w * 0.5, floor - 0.16, -depth / 2, 0.06, 0.21, d - depth)
      box('#a97b63', i * w * 0.5, top + 0.44, (roofFront + back) / 2, 0.075, 0.098, roofFront - back)
    }
  }
  if (profile === 'garden' || profile === 'campus') {
    const count = Math.min(4, Math.floor(span / 1.5))
    for (let i = 0; i < count; i++) {
      const t = bay + (i - (count - 1) / 2) * 0.6
      put('drum', '#ac6647', t, 0.28, front - 0.03, 0.47, 0.44, 0.47)
      put('bush', i % 2 ? '#649447' : '#60833e', t, 0.73, front - 0.03, 0.52, 0.63, 0.52)
    }
  }
  if (tight && w > 5.5 && seed % 3 === 1) {
    // Perforated privacy wall between adjacent roof terraces.
    const side = lx + 0.14
    for (let i = 0; i < 5; i++)
      box(accent, side, top + 1.13, roofFront - 0.32 - i * 0.66, 0.18, 0.94, 0.22)
    for (let i = 0; i < 4; i++)
      box(trim, side, top + 0.94 + i * 0.223, roofFront - 1.64, 0.17, 0.072, 2.92)
  }
  const windows = (u: number, y: number, v: number, width: number, h: number, sign = 1) => {
    box(glass, u, y, v, width, h, 0.085)
    box('#67828a', u, y + h * 0.14, v + sign * 0.049, width - 0.085, h * 0.58, 0.04)
    box(iron, u, y, v + sign * 0.09, 0.067, h, 0.055)
    box(trim, u, y + h * 0.5 + 0.07, v + sign * 0.13, width + 0.25, 0.14, 0.33)
    box(trim, u, y - h * 0.5 - 0.056, v + sign * 0.044, width + 0.15, 0.11, 0.17)
    if (variant !== 1)
      for (let i = -2; i <= 2; i++) box(iron, u, y + i * 0.19, v + sign * 0.099, width, 0.032, 0.027)
  }
  // Sliding ironwork, stone facing, separate entry, meters and inset lights.
  for (let i = -5; i <= 5; i++) {
    if (variant === 1) box('#a57c53', gate, 1.35 + i * 0.21, street + 0.083, porch - 0.18, 0.125, 0.045)
    else
      box(
        i % 3 ? '#896447' : '#c59b60',
        gate + (i * porch) / 12,
        1.34,
        street + 0.082,
        0.039,
        2.29,
        0.034,
      )
  }
  box('#bfa374', gate + 0.12, 1.31, street + 0.135, 0.045, 0.49, 0.058)
  box(iron, gate, 1.34, street + 0.12, 0.04, 2.66, 0.038)
  box('#c6bca9', gate, 0.086, front - 0.48, porch, 0.16, 0.95)
  for (let i = 0; i < 4; i++) box('#9d9588', gate, 0.174, front - 0.1 - i * 0.22, porch, 0.02, 0.028)
  for (const i of [-1, 1]) {
    box(accent, gate + i * (porch / 2 + 0.09), 1.59, street + 0.206, 0.16, 2.89, 0.04)
    box('#ffe6a1', gate + i * (porch / 2 + 0.09), 2.36, street + 0.256, 0.131, 0.37, 0.048)
  }
  box('#566762', right - 0.18, 1.19, front - 0.22, 0.42, 0.46, 0.19)
  windows(bay, 1.8, front - 0.235, Math.min(2.3, span * 0.65), 1.55)
  if (span > 4.65) {
    box(iron, left + 0.57, 1.26, front - 0.261, 0.99, 2.53, 0.15)
    box(trim, left + 0.57, 2.6, front - 0.2, 1.19, 0.16, 0.31)
    box('#c49967', left + 0.81, 1.26, front - 0.154, 0.051, 0.52, 0.077)
  }
  if (floors === 2) {
    const v = front - (variant === 1 ? setback : 0.4)
    windows(bay, 5.02, v + 0.061, Math.min(2.8, span * 0.67), 1.93)
    box(iron, gate, 4.94, front - setback + 0.12, 0.079, 2.47, 0.06)
    box(trim, gate, 6.64, front - setback * 0.48, porch + 0.39, 0.24, setback * 0.93)
    box(iron, 0, 4.48, front - 0.15, w, 0.081, 0.13)
    const style = variant === 1 ? '#708e91' : iron
    for (let j = 0; j < Math.ceil(w / 0.43); j++)
      box(style, lx + 0.13 + j * 0.43, 4.31, front - 0.13, 0.068, 0.39, 0.07)
    for (const i of [-1, 1]) box(trim, i * (w * 0.5 - 0.1), 4, front - setback / 2, 0.19, 1.02, setback)
    if (variant === 2)
      for (let j = 0; j < 5; j++)
        box(iron, gate - porch * 0.43 + 0.155 * j, 5.49, front - 0.34, 0.086, 2.27, 0.16)
    else if (variant === 1)
      for (let j = 0; j < 5; j++)
        box(accent, bay, 6.42 + j * 0.115, front - setback + 0.13, span, 0.065, 0.21)
    box('#987156', gate + 0.63, 4.39, front - 0.375, 0.78, 0.31, 0.36)
    put('ball', '#5c823d', gate + 0.63, 4.75, front - 0.381, 0.83, 0.62, 0.48)
  }
  if (floors === 2 && variant === 0) {
    // A slim pergola spans the terrace above the entry.
    for (let j = 0; j < 7; j++)
      box(
        '#754834',
        gate + porch * (j / 7 - 0.43),
        6.88,
        front - setback * 0.54,
        0.1,
        0.18,
        setback + 0.11,
      )
    box(iron, gate, 6.76, front - 0.15, porch, 0.13, 0.12)
    for (const t of [-1, 1])
      box(iron, gate + t * (porch / 2 - 0.08), 5.57, front - 0.17, 0.081, 2.37, 0.098)
  }
  if (variant === 2) {
    for (let j = 0; j < 9; j++)
      box(accent, right - 0.127, 1.24 + j * 0.176, front - 0.228, 0.31, 0.1, 0.16)
  }
  // Vents at the rear, external plumbing, sunshades and a rooftop washing line.
  windows(w * 0.18, 2.33, back, 0.92, 0.63, -1)
  if (floors === 2) windows(-w * 0.17, 5.4, back, 1.38, 1.32, -1)
  box('#90887b', lx + 0.4, top * 0.5, back - 0.014, 0.085, top, 0.06)
  if (d > 9)
    for (const i of [-1, 1]) {
      if (r() < 0.5) continue
      box('#5b5a53', i * w * 0.5, top - 0.87, -d * 0.16, 0.04, 0.47, 0.84)
      box(trim, i * (w * 0.5 + 0.018), top - 0.56, -d * 0.16, 0.11, 0.14, 1.05)
    }
  if (stair) box('#34484c', mx, top + 2.32, mz + roomDepth / 2 + 0.02, 0.61, 0.21, 0.07)
  if (tank) put('drum', '#4a5153', mx, top + (stair ? 4.2 : 1.41), mz, 0.57, 0.11, 0.57)
  if (r() < 0.51 && d > 9) {
    const n = Math.min(5, Math.floor((w * 0.47) / 1.07))
    for (let j = 0; j < n; j++) {
      const u = -lx - 0.8 - j * 1.06
      put('box', '#374e64', u, top + 0.84, back + 2.11, 1.02, 0.083, 2.04, 0, 0.29)
      for (const v of [1.3, 2.9])
        box('#565755', u, top + (v < 2 ? 0.51 : 0.27), back + v, 0.073, v < 2 ? 1.04 : 0.54, 0.081)
      for (let k = -2; k <= 2; k++)
        box('#889aaa', u, top + 0.891 - k * 0.103, back + 2.11 + k * 0.345, 1.01, 0.016, 0.014)
    }
  } else if (d > 10) {
    for (const i of [-1, 1]) box(iron, w * 0.21, top + 0.78, i * 1.36, 0.064, 1.52, 0.064)
    box(iron, w * 0.21, top + 1.51, 0, 0.025, 0.023, 2.79)
    for (let i = -1; i < 2; i++)
      box(['#bd7567', '#7893a3', '#faf0dc'][i + 1], w * 0.21, top + 1.22, i * 0.59, 0.048, 0.61, 0.44)
  }
  return { centres: [gate * mirror], width: porch }
}

type StreetLot = Lot & { clearance: number; look: Design }

export function buildHouse(b: Batch, lot: StreetLot, level: number, profile: Tile['profile']) {
  const { look } = lot
  if (level === 2 && lot.w >= 12 && lot.w <= 24 && lot.d >= 20) {
    const traditional = look.style === 'c' || (look.style !== 'v' && lot.seed % 7 < 3)
    return (traditional ? classic : contemporary)(b, lot)
  }
  if (level !== 0 && (look.walls || (!(look.style === 't' && look.variant === 1) && look.style !== 'p')))
    return rowHouse(b, lot, look, level === 2)
  return compact(b, lot, level, profile)
}
type Cell = { x: number; z: number; rows: StreetLot[]; level: number; group?: T.Group }
// Only rooms in the camera's vicinity get hundreds of pieces. Batching by
// cell allows LOD replacement without superimposing a second building.
export class Homes {
  private cells = new Map<string, Cell>()
  constructor(
    private root: T.Group,
    private tile: Tile,
  ) {
    for (const fit of tile.h ?? []) {
      if (fit.length !== 8) continue
      const [index, , x, z, w, d, yaw, clearance] = fit
      const [height, p, , source] = tile.b[index]
      const seed = Math.round(p[0] * 19337 + p[1] * 3779) >>> 0
      const a = Math.round(x / 80) * 80,
        k = Math.round(z / 80) * 80,
        id = a + ',' + k
      if (!this.cells.has(id)) this.cells.set(id, { x: a, z: k, rows: [], level: -1 })
      const look = design(tile.designs?.[index], seed, tile.plans?.[index])
      this.cells.get(id)!.rows.push({
        x,
        z,
        w,
        d,
        yaw,
        clearance,
        look,
        mirror: look.mirror,
        seed,
        floors: homeHeight(height, source) < 5.25 ? 1 : 2,
        variant: look.walls ? look.variant % 3 : seed % 3,
      })
    }
  }
  update(x: number, z: number, dist: number) {
    for (const cell of this.cells.values()) {
      const gap = Math.hypot(cell.x - x, cell.z - z)
      const level =
        dist < 250 && gap < Math.max(137, dist * 0.82 + 62)
          ? 2
          : dist < 650 && gap < Math.max(218, dist * 1.1 + 40)
            ? 1
            : 0
      if (cell.level === level) continue
      cell.level = level
      if (cell.group) release(cell.group)
      const b = new Batch()
      for (const lot of cell.rows) {
        const drive = buildHouse(b, lot, level, this.tile.profile)
        if (drive) entrance(b, lot, drive, lot.clearance)
      }
      b.finish((cell.group = new T.Group()))
      this.root.add(cell.group)
    }
  }
}
