import { frame as houseFrame, gate as streetGate } from './craft'
import type { Lot } from './lot'
import { Batch, tree, random } from '../geometry'

type Point = [number, number, number]
const pi = Math.PI
const iron = '#29323a',
  brass = '#d6a656',
  cream = '#fcf3e2',
  lead = '#445460'
const sides = [-1, 1]

// Three villa elevations for Amina. The garage, its gate, the stair and
// the balcony are mirrored together, preserving the route through the lot.
export function classic(b: Batch, lot: Lot) {
  const { w, d, yaw, floors, variant } = lot
  const r = random(Math.imul(lot.seed, 0x45d9f3b))
  const pick = (a: string[]) => a[Math.floor(r() * a.length)]
  const mirror = lot.mirror ?? (r() < 0.5 ? -1 : 1)
  const C = Math.cos(yaw),
    S = Math.sin(yaw)
  const pt = (x: number, y: number, z: number): Point => [
    lot.x + C * x * mirror + S * z,
    y,
    lot.z + C * z - S * x * mirror,
  ]
  const part = (
    kind: Parameters<Batch['add']>[0],
    color: string,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    depth: number,
    angle = 0,
    pitch = 0,
    roll = 0,
  ) => {
    const [a, j, k] = pt(x, y, z)
    b.add(kind, color, a, j, k, width, h, depth, yaw + mirror * angle, pitch, mirror * roll)
  }
  const box = (
    color: string,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    depth: number,
    angle = 0,
  ) => {
    part('box', color, x, y, z, width, h, depth, angle)
  }
  const drum = (color: string, x: number, y: number, z: number, width: number, h: number) =>
    part('drum', color, x, y, z, width, h, width)
  const sandstone = variant === 0,
    classicPortico = variant === 1
  const wall = pick(
    sandstone
      ? ['#f5dab8', '#ecc39c', '#efd4af']
      : classicPortico
        ? ['#f3f0e8', '#e6ded2', '#f0dfc9']
        : ['#e6dfcf', '#e1dbce', '#d1cdca'],
  )
  const trim = classicPortico ? '#fffaf2' : cream
  const accent = pick(
    sandstone
      ? ['#bc7656', '#af7156', '#a7604c']
      : classicPortico
        ? ['#afa38e', '#b99978', '#b7af9e']
        : ['#9f5139', '#994635', '#b15e43'],
  )
  const wood = pick(['#845036', '#945936', '#603c2f'])
  const glass = pick(['#395568', '#39515b', '#44616b', '#314c61'])
  const pave = pick(['#c7b7a9', '#cac5ba', '#cdc1af'])
  const lawn = pick(['#91a961', '#87a95f', '#86a05d'])
  const side = 0.87 + 0.024 * w + r() * 0.25,
    edge = w / 2 - side
  const street = d / 2,
    rear = -street + 1.92 + r() * 0.73
  const front = street - 7.84 - (d - 20) * 0.134 - r() * 0.78
  const height = 3.63 + r() * 0.31,
    plinth = 0.58,
    deck = plinth + height,
    roof = plinth + height * floors
  const garageW = Math.min(6.56, edge * 0.86 + r() * 0.26)
  const divide = -edge + garageW,
    gx = -edge + garageW * 0.5
  const depth = front - rear
  const port = front + 4.28 + r() * 0.49
  const bayWidth = (edge - divide) * (0.56 + 0.08 * r())
  const bayX = edge - bayWidth / 2,
    doorX = (divide + edge - bayWidth) / 2
  const bayZ = front + (sandstone ? 2.55 : classicPortico ? 1.05 : 1.92)
  const gap = edge - bayWidth - divide
  const entranceW = Math.min(1.98, gap * 0.67)

  // True arched fanlights and recessed arcade spandrels. The lower face
  // and soffit are separate so the garage stays open behind the arch.
  function arch(x: number, y: number, z: number, radius: number, rise: number, recess: boolean) {
    const depth = recess ? 0.39 : 0.12
    const v = (i: number, pad: number, dz: number) => {
      const a = (pi * i) / 14
      return pt(x + Math.cos(a) * (radius + pad), y + Math.sin(a) * (rise + pad), z + dz)
    }
    for (let j = 0; j < 14; j++) {
      const a = v(j, 0, 0),
        e = v(j + 1, 0, 0),
        o = v(j, 0.16, 0),
        p = v(j + 1, 0.16, 0)
      b.quad(a, o, p, e, trim)
      if (recess) {
        b.quad(a, e, v(j + 1, 0, -depth), v(j, 0, -depth), accent, 0.73)
        const up = ([u, , v]: Point): Point => [u, y + rise + 0.23, v]
        b.quad(o, up(o), up(p), p, wall)
      } else b.tri(pt(x, y, z - 0.018), v(j, 0, -0.018), v(j + 1, 0, -0.018), glass)
    }
  }
  function rail(x: number, y: number, z: number, width: number, glazed: boolean) {
    box(iron, x, y + 0.97, z, width, 0.088, 0.085)
    box(iron, x, y + 0.16, z, width, 0.086, 0.08)
    if (glazed) box('#759197', x, y + 0.57, z, width, 0.72, 0.044)
    const n = Math.ceil(width / (glazed ? 1.14 : 0.42))
    for (let j = 0; j <= n; j++) {
      const u = x + width * (j / n - 0.5)
      box(iron, u, y + 0.55, z, 0.066, 0.87, 0.068)
      if (!glazed && j % 2 === 1) part('box', brass, u, y + 0.57, z, 0.18, 0.18, 0.092, 0, 0, pi / 4)
    }
  }
  function pillar(x: number, y: number, z: number, h: number) {
    const size = classicPortico ? 0.43 : 0.36
    drum(trim, x, y + h / 2, z, size, h)
    for (const k of [y + 0.22, y + h - 0.19]) {
      box(trim, x, k, z, size + 0.24, 0.38, size + 0.24)
      drum(accent, x, k + (k < y + 0.4 ? 0.23 : -0.23), z, size + 0.18, 0.12)
    }
  }

  // Setbacks, boundary, garage apron and the planted front garden.
  box(pave, 0, 0.085, 0, w - 0.05, 0.17, d - 0.05)
  const stop = street - 0.37
  for (const t of sides) {
    box(wall, t * (w / 2 - 0.145), 1, 0, 0.22, 2, d - 0.18)
    box(trim, t * (w / 2 - 0.145), 2.04, 0, 0.273, 0.1, d - 0.1)
  }
  box(wall, 0, 1, -street + 0.17, w - 0.27, 2, 0.24)
  box(trim, 0, 2.04, -street + 0.17, w - 0.29, 0.1, 0.31)
  const gateW = Math.min(4.92, garageW - 0.12)
  const pedestrian = Math.min(1.47, gap * 0.63)
  const fence = (a: number, e: number) => {
    if (e - a < 0.03) return
    box(wall, (a + e) / 2, 0.97, stop, e - a, 1.92, 0.31)
    box(trim, (a + e) / 2, 1.96, stop, e - a, 0.15, 0.43)
  }
  fence(-w / 2 + 0.14, gx - gateW / 2)
  fence(gx + gateW / 2, doorX - pedestrian / 2)
  fence(doorX + pedestrian / 2, w / 2 - 0.14)
  for (const t of sides) {
    const a = gx + (t * gateW) / 2
    box(accent, a, 1.27, stop, 0.58, 2.49, 0.56)
    box(trim, a, 2.53, stop, 0.69, 0.17, 0.67)
    box(iron, a, 2.72, stop, 0.29, 0.29, 0.29)
    part('ball', '#ffe2a8', a, 2.96, stop, 0.42, 0.46, 0.42)
    if (lot.look?.walls) continue
    const leaf = gx + t * gateW * 0.25
    box(iron, leaf, 1.26, stop, gateW / 2 - 0.09, 2.19, 0.12)
    if (sandstone) {
      for (let i = -2; i <= 2; i++)
        box(wood, leaf + i * gateW * 0.079, 1.22, stop + 0.076, gateW * 0.071, 1.62, 0.076)
      for (const k of [0.34, 2.19]) box(brass, leaf, k, stop + 0.119, gateW * 0.5 - 0.28, 0.073, 0.077)
      part('box', brass, leaf, 1.42, stop + 0.17, 0.54, 0.54, 0.09, 0, 0, pi / 4)
    } else if (classicPortico) {
      for (const k of [0.37, 2.14]) box(brass, leaf, k, stop + 0.108, gateW * 0.5 - 0.36, 0.086, 0.061)
      for (let k = -2; k <= 2; k++) box(lead, leaf + k * 0.28, 1.23, stop + 0.076, 0.079, 1.72, 0.076)
      part('drum', brass, leaf, 1.26, stop + 0.143, 0.95, 0.076, 0.95, 0, pi / 2)
      part('drum', iron, leaf, 1.26, stop + 0.178, 0.78, 0.052, 0.78, 0, pi / 2)
      part('box', brass, leaf, 1.26, stop + 0.223, 0.4, 0.4, 0.068, 0, 0, pi / 4)
    } else {
      for (let j = 0; j < 6; j++)
        box(j === 4 ? wood : lead, leaf, 0.47 + j * 0.32, stop + 0.076, gateW * 0.5 - 0.27, 0.24, 0.078)
      box(brass, leaf - t * 0.71, 1.24, stop + 0.16, 0.087, 0.81, 0.068)
    }
  }
  if (lot.look?.walls)
    streetGate(houseFrame(b, lot.x, lot.z, yaw, mirror), lot.look, gx, stop, gateW - 0.2, 2.35, true)
  box(wood, doorX, 1.22, stop + 0.11, pedestrian, 2.12, 0.15)
  for (const t of sides) box(iron, doorX + t * pedestrian * 0.5, 1.19, stop + 0.162, 0.12, 2.32, 0.14)
  box(brass, doorX + pedestrian * 0.27, 1.24, stop + 0.25, 0.071, 0.57, 0.067)
  box(trim, doorX, 2.37, stop, pedestrian + 0.52, 0.22, 0.69)
  const driveL = stop - front
  box('#a79c8f', gx, 0.18, front + driveL / 2, garageW, 0.069, driveL)
  for (let i = 0; i < 8; i++)
    box(pave, gx, 0.218, front + (driveL * (i + 0.5)) / 8, garageW - 0.18, 0.016, driveL / 8 - 0.047)
  for (const t of sides)
    box(trim, gx + t * garageW * 0.36, 0.236, front + driveL / 2, 0.094, 0.026, driveL)
  for (let i = 0; i < 6; i++)
    box(
      '#e1d7c7',
      doorX,
      0.205,
      front + 1.48 + (i * (driveL - 1.94)) / 5,
      pedestrian + 0.2,
      0.062,
      (driveL - 1.94) / 5 - 0.13,
    )
  const gardenW = bayWidth + side - 0.67,
    gardenD = stop - bayZ - 0.58
  const gardenX = w / 2 - 0.43 - gardenW / 2
  box(lawn, gardenX, 0.199, bayZ + 0.28 + gardenD / 2, gardenW, 0.12, gardenD)
  box('#587440', gardenX, 0.57, stop - 0.68, gardenW - 0.19, 0.69, 0.61)
  const [tx, , tz] = pt(w / 2 - 2.43, 0, stop - 2.36)
  tree(b, tx, tz, 3.05 + r() * 0.91, r)
  for (let j = 0; j < 6; j++)
    part(
      'ball',
      j % 2 ? '#db7364' : '#6e9248',
      gardenX + (gardenW * (j - 2.5)) / 6,
      0.91,
      stop - 0.68,
      0.62,
      0.44,
      0.51,
    )

  // A stone panel or a row of timber battens ties the front garden wall
  // to the house. Leave the separate pedestrian gate and its path clear.
  const feature = bayX + 0.22
  if (variant === 2) {
    for (let j = 0; j < 5; j++)
      box(wood, feature, 1.02 + j * 0.16, stop + 0.19, bayWidth * 0.89, 0.094, 0.083)
  } else {
    box(accent, feature, 1.14, stop + 0.179, bayWidth * 0.79, 1.13, 0.084)
    box(wall, feature, 1.14, stop + 0.22, bayWidth * 0.79 - 0.24, 0.88, 0.061)
    for (const t of sides) box(trim, feature + t * bayWidth * 0.44, 1.13, stop + 0.18, 0.19, 1.91, 0.16)
  }
  // Two unequal wings leave a walled back court. Keep the service wall
  // quieter than the drawing-room side. On some houses the upper storey
  // recedes again to make a private drying terrace over the kitchen.
  const plan = random(Math.imul(lot.seed ^ 0x47903bc1, 0x6c8e9cf5))
  const services = plan() < 0.51 ? 1 : -1
  const recess = plan() < 0.27 ? 0.34 + plan() * 0.56 : Math.min(3.73, depth * (0.12 + 0.099 * plan()))
  const terrace = floors === 2 && plan() > 0.23 ? Math.min(3.62, depth * 0.157 + plan() * 0.64) : 0
  const back = rear + recess,
    upper = back + terrace
  const kitchen = (services * edge) / 2,
    room = -kitchen
  const finish = plan() < 0.49 ? '#e1d8c9' : wall
  const roofTint = ['#b6afa3', '#c7b7a3', '#b89f89', '#c7c4bd'][Math.floor(plan() * 4)]
  const blinds = plan() < 0.56 ? '#7e8986' : '#647b7d'
  function volume(x: number, start: number, width: number, y: number, h: number, color: string) {
    box(color, x, y + h / 2, (start + front) / 2, width, h, front - start)
  }
  volume(room, rear, edge, 0, roof, wall)
  volume(kitchen, back, edge, 0, deck, finish)
  if (floors === 2) volume(kitchen, upper, edge, deck, height, finish)
  for (const [x, start] of [
    [room, rear],
    [kitchen, back],
  ]) {
    box(accent, x, 0.38, (front + start) / 2, edge + 0.12, 0.48, front - start + 0.19)
  }
  // Rear laundry door with a separate stone step, a covered window and
  // a tiled wash court draining away from the house.
  const door = services * 1.05
  const court = back + street - 0.48
  box('#aea9a0', kitchen, 0.18, back - court / 2, edge, 0.054, court)
  for (let j = 0; j < 5; j++)
    box('#cac2b4', kitchen, 0.213, back - (court * (j + 0.5)) / 5, edge - 0.04, 0.021, court / 5 - 0.046)
  box(lead, services * (edge - 0.48), 0.228, back - 1.26, 0.34, 0.027, 0.31)
  box(trim, door, 0.346, back - 0.26, 1.47, 0.34, 0.62)
  box(pave, door, 0.287, back - 0.731, 1.49, 0.16, 0.33)
  box(iron, door, 1.64, back - 0.04, 1.16, 2.35, 0.12)
  box(wood, door, 1.66, back - 0.122, 1.01, 2.17, 0.079)
  box(blinds, door, 2.22, back - 0.171, 0.73, 0.59, 0.046)
  box(lead, door, 2.98, back - 0.27, 1.64, 0.11, 0.64)
  const spout = services * (edge - 0.44)
  const worktop = services * (edge - 1.33)
  if (edge > 5 && plan() > 0.35) {
    box('#a9a698', worktop, 0.58, back - 0.39, 1.76, 0.89, 0.67)
    box(lead, worktop, 1.05, back - 0.39, 1.85, 0.095, 0.71)
    box('#aab8b3', worktop, 1.11, back - 0.4, 0.66, 0.036, 0.49)
    drum(lead, worktop, 1.28, back - 0.18, 0.053, 0.41)
    box(lead, worktop, 1.48, back - 0.27, 0.056, 0.054, 0.2)
  }
  // A planter and raised pots sit along the boundary, away from the door.
  const bed = services * (edge - 1.43)
  box(accent, bed, 0.42, -street + 0.79, 2.46, 0.54, 0.73)
  for (let i = -1; i <= 1; i++)
    part(
      'bush',
      i ? '#698947' : '#4e7b44',
      bed + i * 0.78,
      0.97,
      -street + 0.79,
      0.93,
      0.76 + plan() * 0.69,
      0.82,
    )
  for (const t of sides) {
    const x = room + t * 0.57
    drum('#9a5e43', x, 0.42, -street + 0.74, 0.59, 0.54)
    part('ball', '#608547', x, 0.98, -street + 0.74, 0.74, 0.92, 0.74)
  }
  if (terrace) {
    box(roofTint, kitchen, deck + 0.021, (upper + back) / 2, edge, 0.103, terrace)
    box(wall, kitchen, deck + 0.62, back + 0.125, edge, 1.19, 0.22)
    box(trim, kitchen, deck + 1.23, back + 0.125, edge + 0.07, 0.111, 0.31)
    box(wall, services * (edge - 0.125), deck + 0.63, (upper + back) / 2, 0.23, 1.21, terrace)
    box(trim, services * (edge - 0.125), deck + 1.23, (upper + back) / 2, 0.31, 0.11, terrace)
    box(wood, door, deck + 1.21, upper - 0.06, 1.12, 2.39, 0.13)
    box(blinds, door, deck + 1.52, upper - 0.134, 0.9, 1.35, 0.063)
    box(lead, door, deck + 2.52, upper - 0.21, 1.43, 0.119, 0.54)
    // A single open rail above the solid parapet.
    box(iron, kitchen, deck + 1.53, back + 0.12, edge, 0.064, 0.068)
    for (const t of sides)
      box(iron, kitchen + t * (edge / 2 - 0.21), deck + 1.37, back + 0.12, 0.071, 0.29, 0.071)
  }
  // Wet areas use short vents. The wider window only faces the walled
  // yard, with a chajja and a shaded lower grille.
  const upperWindow = plan()
  const slit = plan() > 0.39
  const broadShade = plan() < 0.41
  const screen = plan() < 0.58
  function rearWindow(x: number, y: number, z: number, w: number, h: number, grille: boolean) {
    box(lead, x, y, z - 0.042, w + 0.14, h + 0.14, 0.122)
    box(grille ? glass : blinds, x, y, z - 0.109, w, h, 0.061)
    if (!broadShade || z !== back || y > deck)
      box(trim, x, y + h / 2 + 0.143, z - 0.18, w + 0.47, 0.153, 0.49)
    box(trim, x, y - h / 2 - 0.096, z - 0.079, w + 0.28, 0.13, 0.29)
    if (grille) {
      box(iron, x, y, z - 0.17, 0.065, h, 0.067)
      if (screen) {
        for (const t of [-1, 0, 1]) box(iron, x, y + t * h * 0.31, z - 0.18, w, 0.041, 0.055)
      } else {
        for (const t of sides) box(iron, x + t * w * 0.31, y, z - 0.173, 0.048, h, 0.066)
        box(iron, x, y + h * 0.26, z - 0.18, w, 0.063, 0.065)
      }
    } else box(lead, x, y, z - 0.162, w, 0.066, 0.047)
  }
  const rearBay = room + services * edge * (0.04 + plan() * 0.15)
  if (plan() < 0.28) {
    rearWindow(rearBay, 2.57, rear, 1.46, 0.94, false)
  } else rearWindow(rearBay, 2.23, rear, Math.min(2.83, edge * 0.46), 1.65, true)
  if (broadShade) {
    const span = 2.5 + edge * 0.46
    box(variant === 2 ? wood : trim, services * (span / 2 + 0.06), 3.44, back - 0.44, span, 0.167, 0.94)
    for (const t of [0.22, span - 0.39]) box(lead, services * t, 3.29, back - 0.33, 0.092, 0.16, 0.64)
  }

  rearWindow(services * (edge * 0.5 + 0.44), 2.71, back, Math.min(1.78, edge * 0.26), 0.86, false)
  if (floors === 2) {
    if (upperWindow < 0.44) rearWindow(room, deck + 2.28, rear, 1.24, 0.72, false)
    else if (upperWindow < 0.85) rearWindow(room + services * 0.54, deck + 1.78, rear, 2.11, 1.55, true)
    if (!terrace || plan() < 0.46)
      rearWindow(services * (edge * 0.5 + 0.51), deck + 2.38, upper, 1.07, 0.61, false)
  }
  // Interrupt long blank party-facing walls with one offset stair slit or
  // a pair of ventilators. Adjacent houses need privacy on the narrow sides.
  const ventZ = front - (front - upper) * (0.29 + plan() * 0.47)
  const ventX = services * edge
  const ventY = floors === 2 && plan() > 0.5 ? deck + 2.34 : 2.87
  for (const t of sides) {
    box(lead, ventX + services * 0.042, ventY, ventZ + t * 0.56, 0.11, 0.62, 0.81)
    box(blinds, ventX + services * 0.109, ventY, ventZ + t * 0.56, 0.07, 0.46, 0.67)
  }
  box(trim, ventX + services * 0.152, ventY + 0.417, ventZ, 0.42, 0.113, 2.32)
  if (slit) {
    const z = rear + depth * (0.43 + plan() * 0.32)
    const x = -services * edge
    const y = floors === 2 ? deck + 0.08 : 2.48,
      h = floors === 2 ? 2.82 : 1.25
    box(lead, x - services * 0.052, y, z, 0.154, h + 0.17, 1.11)
    box(glass, x - services * 0.14, y, z, 0.065, h, 0.95)
    for (const t of [-1, 0, 1])
      box(variant === 2 ? wood : trim, x - services * 0.212, y, z + t * 0.31, 0.177, h + 0.25, 0.102)
    box(trim, x - services * 0.18, y + h / 2 + 0.21, z, 0.55, 0.141, 1.42)
  }
  // Vertical plumbing has actual bends where the stepped rear wall recedes.
  const pipe = '#959e99'
  drum(pipe, spout, deck / 2, back - 0.17, 0.119, deck)
  if (floors === 2) {
    drum(pipe, spout, deck + height / 2, upper - 0.17, 0.119, height + 0.19)
    if (terrace) box(pipe, spout, deck + 0.088, (back + upper) / 2 - 0.17, 0.116, 0.119, terrace + 0.12)
  }
  box(pipe, spout, roof, upper, 0.121, 0.119, 0.58)
  const unit = -services * (edge - 0.93)
  const unitY = floors === 2 ? deck + 1.06 : 2.55
  if ((floors === 2 || edge > 5.81) && plan() > 0.27) {
    box('#dfdfd7', unit, unitY, rear - 0.32, 1.13, 0.81, 0.47)
    part('drum', lead, unit + 0.083, unitY, rear - 0.57, 0.61, 0.069, 0.61, 0, pi / 2)
    for (const t of sides) box(lead, unit + t * 0.42, unitY - 0.46, rear - 0.299, 0.088, 0.095, 0.64)
    box(pipe, unit - services * 0.66, unitY - 0.23, rear - 0.15, 0.1, 0.29, 0.42)
  }
  box(
    classicPortico ? wall : accent,
    bayX,
    roof / 2,
    (front + bayZ) / 2,
    bayWidth,
    roof,
    bayZ - front + 0.014,
  )
  box(trim, doorX, plinth + 0.02, front + 0.42, gap, 0.09, 0.85)
  for (let j = 0; j < 3; j++)
    box(
      pave,
      doorX,
      0.23 + j * 0.127,
      front + 1.13 - j * 0.29,
      Math.min(gap, entranceW + 0.62),
      0.18,
      0.48,
    )
  box(iron, doorX, plinth + 1.42, front + 0.032, entranceW + 0.14, 2.84, 0.15)
  box(wood, doorX, plinth + 1.25, front + 0.117, entranceW, 2.48, 0.11)
  box(brass, doorX + entranceW * 0.28, plinth + 1.33, front + 0.19, 0.072, 0.88, 0.065)
  for (const t of sides) {
    const u = doorX + t * (entranceW * 0.5 + 0.21)
    box(iron, u, plinth + 2.08, front + 0.16, 0.21, 0.48, 0.22)
    box('#ffdfa1', u, plinth + 2.08, front + 0.24, 0.16, 0.32, 0.16)
  }

  for (let l = 0; l < floors; l++) {
    const bottom = plinth + l * height,
      top = bottom + height
    box(trim, 0, top - 0.11, front - 0.12, edge * 2 + 0.36, 0.23, 0.55)
    box(trim, bayX, top - 0.13, bayZ - 0.58, bayWidth + 0.31, 0.27, 1.67)
    for (const [x, start] of [
      [room, rear],
      [kitchen, l ? upper : back],
    ]) {
      const length = front - start
      box(trim, x, top - 0.12, start, edge + 0.19, 0.16, 0.24)
      // Gently return the heavier front cornice, leaving a finer line
      // between storeys on the private sides.
      box(trim, x * 2, top - 0.12, front - 1.18, 0.31, 0.23, 2.41)
      if (l === floors - 1 || classicPortico)
        box(trim, x * 2, top - 0.12, start + length / 2, 0.19, 0.125, length)
    }
    if (l > 0) {
      box(glass, gx, bottom + 1.41, front + 0.05, garageW - 0.74, 2.83, 0.13)
      for (let j = -1; j <= 1; j++)
        box(trim, gx + (j * (garageW - 0.74)) / 4, bottom + 1.41, front + 0.15, 0.09, 2.83, 0.11)
      box(glass, doorX, bottom + 1.72, front + 0.06, entranceW, 2.11, 0.15)
      box(trim, doorX, bottom + 1.72, front + 0.15, 0.09, 2.11, 0.11)
    }
    const n = classicPortico ? (bayWidth < 4.1 ? 2 : 3) : 1
    const pitch = (bayWidth - 0.53) / n
    for (let i = 0; i < n; i++) {
      const u = bayX + (i - (n - 1) / 2) * pitch
      const span = pitch - (classicPortico ? 0.37 : 0.43)
      const y = bottom + (classicPortico ? 1.46 : 1.55)
      box(glass, u, y, bayZ + 0.03, span, 1.86, 0.13)
      box(trim, u, y, bayZ + 0.14, 0.083, 1.91, 0.08)
      box(trim, u, y + 0.53, bayZ + 0.14, span, 0.081, 0.08)
      for (const t of sides) box(trim, u + span * t * 0.5, y, bayZ + 0.13, 0.14, 1.97, 0.26)
      box(trim, u, y - 0.99, bayZ + 0.18, span + 0.37, 0.18, 0.46)
      if (classicPortico || sandstone) arch(u, y + 0.93, bayZ + 0.125, span / 2, 0.63, false)
      else box(wood, u, y + 1.07, bayZ + 0.35, span + 0.38, 0.2, 0.82)
    }
  }

  // Usable terrace above the parked car, with an open slatted pergola.
  box(wall, gx, deck - 0.22, (port + front) / 2, garageW + 0.34, 0.47, port - front + 0.28)
  box(trim, gx, deck - 0.012, (port + front) / 2, garageW + 0.53, 0.16, port - front + 0.49)
  for (const t of sides) {
    const u = gx + t * (garageW * 0.5 - 0.22)
    if (!classicPortico) pillar(u, 0.19, port, height + 0.19)
    else box(trim, u, deck * 0.5, port, 0.55, deck, 0.6)
    box(wall, u, deck + 0.61, (port + front) / 2, 0.22, 1.12, port - front)
    box(trim, u, deck + 1.19, (port + front) / 2, 0.34, 0.14, port - front)
    box(classicPortico ? trim : wood, u, deck + 1.94, port - 0.38, 0.19, 3.14, 0.19)
    box(
      classicPortico ? trim : wood,
      u,
      deck + 3.38,
      (port + front) / 2,
      0.18,
      0.23,
      port - front + 0.14,
    )
  }
  if (sandstone) arch(gx, deck - 1.26, port + 0.19, garageW / 2 - 0.39, 0.72, true)
  rail(gx, deck + 0.08, port, garageW - 0.42, variant === 2)
  const rafters = classicPortico ? 5 : 7
  for (let i = 0; i < rafters; i++)
    box(
      classicPortico ? trim : wood,
      gx,
      deck + 3.54,
      front + ((port - front) * (i + 0.43)) / rafters,
      garageW + 0.18,
      0.18,
      0.22,
    )
  if (classicPortico) box(trim, gx, deck + 3.32, port - 0.37, garageW + 0.13, 0.39, 0.33)
  if (garageW > 4.55) {
    drum(lead, gx - 0.39, deck + 0.38, front + 2.12, 0.09, 0.63)
    drum(wood, gx - 0.39, deck + 0.71, front + 2.12, 0.92, 0.09)
    for (const t of sides) box(lead, gx - 0.39, deck + 0.33, front + 2.12 + t * 0.88, 0.62, 0.48, 0.47)
  }
  for (const t of sides) {
    drum(accent, gx + t * (garageW * 0.5 - 0.79), deck + 0.37, port - 0.69, 0.57, 0.61)
    part('bush', '#638547', gx + t * (garageW * 0.5 - 0.79), deck + 1, port - 0.69, 0.84, 1.09, 0.84)
  }

  // Different silhouettes from the street and from overhead.
  if (sandstone) {
    const tile = pick(['#a44931', '#aa5640', '#ba603c'])
    const a = bayWidth / 2 + 0.32,
      frontEave = bayZ + 0.42,
      backEave = front - 1.21
    const z = (frontEave + backEave) / 2,
      ridge = Math.max(0, a - (frontEave - z)),
      e = roof + 0.14,
      h = e + 1.37
    const P = pt(bayX - a, e, frontEave),
      Q = pt(bayX + a, e, frontEave)
    const A = pt(bayX - a, e, backEave),
      B = pt(bayX + a, e, backEave)
    const U = pt(bayX - ridge, h, z),
      V = pt(bayX + ridge, h, z)
    b.quad(P, Q, V, U, tile)
    b.quad(B, A, U, V, tile, 0.81)
    b.tri(A, P, U, tile)
    b.tri(Q, B, V, tile)
    for (let j = 0; j < 6; j++) {
      const f = j / 6
      box(
        '#8f422d',
        bayX,
        e + f * 1.37,
        frontEave + (z - frontEave) * f,
        (a + (ridge - a) * f) * 2,
        0.069,
        0.131,
      )
    }
    box(trim, bayX, roof + 0.07, z, a * 2, 0.16, frontEave - backEave)
    if (floors === 2) {
      box(cream, bayX, deck, bayZ + 0.41, bayWidth + 0.41, 0.22, 0.93)
      rail(bayX, deck + 0.11, bayZ + 0.83, bayWidth - 0.16, false)
    }
  } else if (classicPortico) {
    const width = gap + 0.49,
      z = front + 2.22
    for (const t of sides) pillar(doorX + t * (width * 0.5 - 0.34), 0.17, z, roof - 0.17)
    box(trim, doorX, roof - 0.17, front + 1.13, width + 0.48, 0.41, 2.94)
    const half = width / 2 + 0.24
    const rise = half * 0.47
    for (const t of sides) {
      part(
        'box',
        trim,
        doorX + (t * half) / 2,
        roof + 0.21 + rise / 2,
        z + 0.31,
        Math.hypot(half, rise) + 0.16,
        0.23,
        0.46,
        0,
        0,
        -t * Math.atan(0.47),
      )
      b.tri(
        pt(doorX + t * half, roof + 0.02, z + 0.24),
        pt(doorX, roof + 0.12 + rise, z + 0.24),
        pt(doorX, roof + 0.02, z + 0.24),
        accent,
      )
    }
    box(trim, doorX, roof + 0.09, z + 0.28, width + 0.71, 0.21, 0.53)
    part('drum', trim, doorX, roof + 0.18 + rise * 0.37, z + 0.29, 0.51, 0.17, 0.51, 0, pi / 2)
    for (const t of sides)
      box(trim, bayX + t * (bayWidth / 2 - 0.13), roof / 2, bayZ + 0.12, 0.27, roof, 0.3)
  } else {
    // A ventilated timber screen shades a recessed stair window.
    const v = front + 0.88
    box(wood, doorX, roof + 0.31, v, gap, 0.23, 1.83)
    box(wood, doorX, 3.58, v, gap, 0.26, 1.82)
    const n = Math.min(12, Math.ceil(gap / 0.29))
    for (let j = 0; j < n; j++)
      box(
        wood,
        doorX + gap * ((j + 0.5) / n - 0.5),
        (roof + 3.82) / 2,
        v + 0.78,
        0.13,
        roof - 3.36,
        0.34,
        0.36,
      )
    for (let j = 0; j < 5; j++)
      box('#c78764', bayX, roof - 0.84 + j * 0.14, bayZ + 0.07, bayWidth, 0.045, 0.13)
    box(iron, bayX, roof + 0.21, bayZ - 0.54, bayWidth + 0.41, 0.21, 2.24)
  }

  // Flat roof and mumty. The raised stair enclosure stays small even on
  // deep plots. Keep access to the tank and condensers around the panel rack.
  // The roof and parapet follow both legs of the footprint. No slab
  // crosses the open rear court or the drying terrace.
  const lip = (a: number, e: number, v: number) => {
    box(wall, (a + e) / 2, roof + 0.52, v, e - a, 0.97, 0.22)
    box(trim, (a + e) / 2, roof + 1.03, v, e - a, 0.13, 0.33)
  }
  for (const [x, start] of [
    [room, rear],
    [kitchen, upper],
  ]) {
    const length = front - start,
      mid = (start + front) / 2
    box(roofTint, x, roof + 0.04, mid, edge, 0.11, length - 0.1)
    const outside = 2 * x - Math.sign(x) * 0.14
    box(wall, outside, roof + 0.51, mid, 0.23, 0.97, length)
    box(trim, outside, roof + 1.03, mid, 0.31, 0.13, length)
    lip(x - edge / 2, x + edge / 2, start + 0.14)
  }
  box(wall, -services * 0.12, roof + 0.51, (rear + upper) / 2, 0.23, 0.97, upper - rear)
  box(trim, -services * 0.12, roof + 1.03, (rear + upper) / 2, 0.31, 0.13, upper - rear)
  if (floors === 1) {
    lip(-edge + 0.13, gx - 0.58, front - 0.14)
    lip(gx + 0.58, edge - 0.13, front - 0.14)
  } else lip(-edge + 0.14, edge - 0.14, front - 0.14)
  drum(pipe, -services * (edge + 0.21), roof / 2, rear + 0.38, 0.141, roof + 0.15)
  box(pipe, -services * edge, roof, rear + 0.38, 0.68, 0.16, 0.16)
  const stair = services * (-edge + 2.27 + r() * 0.19)
  const stairZ = rear + 2.77 + r() * Math.min(5.41, depth * 0.31)
  box(wall, stair, roof + 1.47, stairZ, 3.17, 2.86, 3.63)
  box(trim, stair, roof + 2.99, stairZ, 3.66, 0.22, 4.04)
  box(wood, stair - 0.41, roof + 1.18, stairZ + 1.87, 0.93, 2.22, 0.13)
  box(glass, stair + 0.72, roof + 1.84, stairZ + 1.85, 0.89, 0.71, 0.14)
  for (const t of sides)
    box(lead, stair + services * 1.82, roof + 1.78, stairZ + t * 0.31, 0.096, 3.57, 0.083)
  for (let j = 0; j < 8; j++)
    box(lead, stair + services * 1.82, roof + 0.41 + j * 0.36, stairZ, 0.081, 0.089, 0.68)
  const tank = r() > 0.43 ? '#e6e6db' : '#516274'
  const tankHeight = 0.95 + r() * 0.78
  const tankX = stair + 0.51 * services
  // Some rooflines have only a rendered tank enclosure and a hatch.
  if (plan() < 0.44) {
    const h = tankHeight * 0.72
    box(finish, tankX, roof + 3.1 + h / 2, stairZ, 1.88, h, 2.54)
    box(trim, tankX, roof + 3.14 + h, stairZ, 2.07, 0.13, 2.73)
    box(lead, tankX, roof + 3.25 + h, stairZ - 0.48, 0.67, 0.095, 0.67)
  } else {
    drum(tank, tankX, roof + 3.1 + tankHeight / 2, stairZ, 1.59, tankHeight)
    for (const k of [0.14, 0.7, 0.96])
      drum(lead, tankX, roof + 3.1 + k * tankHeight, stairZ, 1.64, 0.065)
    drum(tank, tankX, roof + 3.16 + tankHeight, stairZ, 0.91, 0.16)
  }
  if (plan() < 0.59) {
    const z = stairZ - 1.84
    box(blinds, stair, roof + 2.08, z, 1.4, 0.61, 0.11)
    for (let j = -1; j <= 1; j++) box(lead, stair, roof + 2.08 + j * 0.175, z - 0.09, 1.47, 0.073, 0.13)
  }
  if (r() < 0.37) {
    const x = stair - 0.93 * services,
      v = stairZ + 0.67
    drum(lead, x, roof + 3.49, v, 0.089, 0.83)
    part('drum', trim, x, roof + 3.91, v, 0.91, 0.082, 1.07, 0.52, 0.68)
    part('box', lead, x + 0.12, roof + 4.08, v + 0.23, 0.044, 0.049, 0.63, 0.52, -0.38)
  }
  if (r() < 0.78) {
    const n = Math.min(r() < 0.36 ? 4 : 5, Math.floor((edge - 0.53) / 1.21))
    const x = services * (edge - (1.21 * n) / 2 - 0.5),
      z = upper + Math.min((front - upper) * 0.5, 3.45 + Math.max(0, depth - 11) * r() * 0.22)
    for (const t of sides) {
      const high = 1.02 - t * 0.257
      box(lead, x, roof + high, z + 1.49 * t, n * 1.21, 0.091, 0.11)
      for (const g of sides)
        box(lead, x + g * n * 0.49, roof + high / 2, z + 1.49 * t, 0.095, high, 0.095)
    }
    for (let i = 0; i < n; i++)
      for (const t of sides) {
        const v = x + 1.21 * (i - (n - 1) / 2)
        part('box', '#c5ccca', v, roof + 1.07 - t * 0.172, z + t * 0.981, 1.19, 0.091, 1.96, 0, 0.175)
        part('box', '#304963', v, roof + 1.136 - t * 0.172, z + t * 0.981, 1.09, 0.064, 1.84, 0, 0.175)
      }
  }

  if (depth > 15 && plan() < 0.61) {
    // Two slim clotheslines and a few cloths leave the middle roof usable.
    const v = front - 2.08
    for (const t of sides) {
      box(lead, gx + t * 1.71, roof + 0.92, v, 0.074, 1.74, 0.074)
      box(lead, gx + t * 1.71, roof + 1.78, v, 0.077, 0.074, 0.87)
      box(iron, gx, roof + 1.78, v + 0.34 * t, 3.51, 0.028, 0.023)
    }
    if (r() < 0.65)
      for (let j = 0; j < 3; j++)
        box(
          pick(['#398489', '#d2ad60', '#de7367', '#f5e8d5']),
          gx + j * 0.89 - 0.91,
          roof + 1.32,
          v + 0.34,
          0.73,
          0.96,
          0.05,
        )
  }
  const paint = pick(['#f6f3ea', '#b4b9bf', '#455360', '#ebece6', '#66636a'])
  const cz = front + 3.18
  box(iron, gx, 0.74, cz, 1.83, 0.54, 4.03)
  box(paint, gx, 1.01, cz, 1.89, 0.67, 4.39)
  box(glass, gx, 1.48, cz - 0.26, 1.71, 0.62, 2.69)
  box(paint, gx, 1.82, cz - 0.29, 1.68, 0.16, 2.3)
  box(iron, gx, 0.94, cz + 2.21, 0.86, 0.34, 0.066)
  for (const t of sides) {
    box('#fff7c9', gx + t * 0.641, 1.07, cz + 2.21, 0.41, 0.22, 0.078)
    box(paint, gx + t * 0.87, 1.52, cz - 0.31, 0.072, 0.6, 0.117)
    box(paint, gx + t * 0.97, 1.45, cz + 0.69, 0.24, 0.13, 0.19)
    box('#b34138', gx + t * 0.61, 1.06, cz - 2.2, 0.53, 0.2, 0.087)
    for (const j of sides)
      part('drum', iron, gx + t * 0.89, 0.59, cz + j * 1.42, 0.68, 0.26, 0.68, pi / 2, pi / 2)
  }
  return { centres: [gx * mirror], width: gateW }
}
