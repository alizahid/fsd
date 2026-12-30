import { frame as houseFrame, gate as streetGate } from './craft'
import type { Lot } from './lot'
import { Batch, tree, random } from '../geometry'

// Local references and limits of the reconstruction are in docs/ayesha-homes.md.
// Variants use a shared structural grid. V increases towards the street.
const porcelain = '#f5efe1'
const iron = '#33383c'
const brass = '#bc9255'
const steel = '#606968'
const pewter = '#85888a'
const glow = '#ffe0a4'
const shade = '#373f43'
const sides = [-1, 1]
const finishes = [
  ['#e7e1d9', '#ece6d3', '#b0a99e', '#4e4740', '#7d6352'],
  ['#f2e4d3', '#ddd5c4', '#978277', '#5c5652', '#a16139'],
  ['#f6ebcd', '#eee2ca', '#bea583', '#66645d', '#926146'],
]
type V = [number, number, number]
export function contemporary(b: Batch, lot: Lot) {
  const { x, z, yaw, w, d, variant: v, floors } = lot
  const r = random(lot.seed)
  const mirror = lot.mirror ?? (r() < 0.5 ? 1 : -1)
  const ca = Math.cos(yaw),
    sa = Math.sin(yaw)
  const point = (u: number, y: number, t: number): V => [
    x + mirror * u * ca + t * sa,
    y,
    z - mirror * u * sa + t * ca,
  ]
  const box = (
    color: string,
    u: number,
    y: number,
    t: number,
    width: number,
    h: number,
    depth: number,
    rot = 0,
    pitch = 0,
    roll = 0,
  ) => b.add('box', color, ...point(u, y, t), width, h, depth, yaw + mirror * rot, pitch, mirror * roll)
  const round = (color: string, u: number, y: number, t: number, width: number, h: number) =>
    b.add('drum', color, ...point(u, y, t), width, h, width, yaw)
  const bush = (
    color: string,
    u: number,
    y: number,
    t: number,
    width: number,
    h: number,
    depth: number,
  ) => b.add('ball', color, ...point(u, y, t), width, h, depth, yaw)
  // Define walls and slabs by opposing corners so recesses stay aligned on narrow plots.
  const span = (color: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    box(color, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)
  const [wall, light, stone, accent, wood] = finishes[v]
  const glass = ['#45606b', '#43535a', '#4f6a76', '#527072'][Math.floor(r() * 4)]
  const roofTone = ['#b8a496', '#c8baa8', '#d2bbab'][Math.floor(r() * 3)]
  const half = w / 2,
    end = d / 2,
    post = end - 0.84 - r() * 0.43
  const cut = 0.51 + Math.min(1.34, (w - 11) * (0.05 + r() * 0.065))
  const left = -half + cut,
    right = half - cut
  const bay = Math.min(7.2, (right - left) * (0.445 + r() * 0.045))
  const spine = left + bay,
    drive = left + bay / 2
  const rear = -end + 1.46 + Math.min(3.5, (d - 20) * 0.13) + r() * 0.53
  const veranda = post - 0.54
  const court = veranda - 5.83 - r() * 0.66
  // Keep street-facing choices stable when varying the service and roof layout.
  const service = random(Math.imul(lot.seed ^ 0x39827c61, 0x45d9f3b))
  const wet = service() < 0.5 ? -1 : 1
  const recess = floors === 2 && court - rear > 13 && service() < 0.46 ? 1.42 + service() * 1.67 : 0
  const back = rear + recess
  const windowPlane = veranda - [1.46, 2.08, 3.79][v] - (d - 20) * 0.055
  const hall = spine + Math.min(1.86, (right - spine) * 0.31)
  const living = (hall + right) / 2,
    wide = right - hall
  const h = 3.45 + r() * 0.18,
    slab = 0.43,
    balcony = slab + h,
    top = slab + h * floors

  function panes(u: number, base: number, t: number, width: number, height: number, n: number) {
    box(shade, u, base + height / 2, t + 0.038, width + 0.22, height + 0.18, 0.12)
    box(glass, u, base + height / 2, t + 0.114, width, height, 0.055)
    // A cooler transom and two drawn curtains give the glass some depth.
    box('#779397', u, base + height * 0.895, t + 0.149, width - 0.036, height * 0.19, 0.015)
    for (const side of sides)
      box(
        '#657275',
        u + side * width * 0.438,
        base + height * 0.395,
        t + 0.149,
        width * 0.121,
        height * 0.76,
        0.015,
      )
    for (let i = 1; i < n; i++)
      box(iron, u - width / 2 + (i * width) / n, base + height / 2, t + 0.167, 0.072, height, 0.085)
    box(pewter, u, base + height * 0.79, t + 0.175, width, 0.064, 0.066)
    box(light, u, base - 0.108, t + 0.13, width + 0.42, 0.13, 0.38)
  }
  function sconce(u: number, y: number, t: number) {
    box(iron, u, y, t, 0.18, 0.47, 0.17)
    box(glow, u, y, t + 0.094, 0.138, 0.29, 0.065)
  }
  function rail(u0: number, u1: number, t: number, base: number) {
    const mid = (u0 + u1) / 2,
      len = u1 - u0
    for (let j = 0; j <= 4; j++) box(iron, u0 + (j * len) / 4, base + 0.48, t, 0.068, 0.99, 0.068)
    box(iron, mid, base + 1, t, len + 0.12, 0.07, 0.12)
    if (v === 0) box('#819995', mid, base + 0.48, t, 0.99 * len, 0.78, 0.034)
    else if (v === 1) {
      for (let j = 1; j <= 3; j++) box(iron, mid, base + j * 0.25, t, len, 0.045, 0.056)
    } else {
      box(iron, mid, base + 0.14, t, len, 0.069, 0.087)
      for (let j = 0; j < 8; j++)
        box(iron, u0 + ((j + 0.5) * len) / 8, base + 0.55, t, 0.045, 0.82, 0.05)
    }
  }
  // Boundary, paved passages, setback and rear service yard.
  span('#c7bca9', -half + 0.02, half - 0.02, 0.02, 0.13, -end + 0.02, end - 0.02)
  span(stone, -half + 0.04, half - 0.04, 0.13, 1.95, -end + 0.04, -end + 0.23)
  for (const t of sides) {
    const u = t * (half - 0.14)
    span(wall, u - 0.093, u + 0.093, 0.13, 1.99, -end + 0.23, post)
    span(stone, u - 0.119, u + 0.119, 1.99, 2.07, -end + 0.23, post)
  }
  const gate = bay - 0.8
  const edge = drive + gate / 2
  const path = spine + 1.58
  const tile = v === 0 ? '#8c8885' : v === 1 ? '#b5aa99' : '#7d7d77'
  span(tile, left - 0.24, path, 0.13, 0.173, court - 0.1, end - 0.04)
  if (v === 2) {
    // Subdivide the front apron as one surface instead of stacking tiny paving boxes.
    const count = 10,
      a = (path - left) / count,
      n = Math.floor((end - court - 0.11) / a)
    for (let i = 0; i < count; i++)
      for (let j = i % 2; j < n; j += 2) {
        const u = left + i * a,
          t = end - 0.065 - (j + 1) * a
        b.quad(
          point(u, 0.18, t),
          point(u, 0.18, t + a),
          point(u + a, 0.18, t + a),
          point(u + a, 0.18, t),
          '#d3cec2',
        )
      }
  } else {
    for (let i = 0; i <= 5; i++)
      span(
        porcelain,
        left + (i * (path - left)) / 5,
        left + (i * (path - left)) / 5 + 0.06,
        0.173,
        0.182,
        court,
        end - 0.057,
      )
    for (let j = 1; j <= 6; j++)
      span(stone, left, path, 0.174, 0.184, end - j * 1.21, end - j * 1.21 + 0.04)
  }

  // Main rooms, forward bay and street-facing carport.
  span(stone, left, right, 0.13, slab, rear, court)
  if (recess) span(wall, left, right, slab, balcony, rear, back)
  span(wall, left, right, slab, top, back, court)
  span(stone, hall, right, 0.13, slab, court, windowPlane)
  span(light, hall, right, slab, top, court, windowPlane)
  span(wall, spine, hall, slab, top, court, court + 1.38)
  span(wood, spine + 0.08, hall - 0.08, 0.32, slab + 2.64, court + 1.38, court + 1.46)
  box(brass, spine + 0.38, 1.56, court + 1.51, 0.058, 0.96, 0.081)
  span(stone, spine - 0.12, hall, 0.17, 0.33, court + 1.4, court + 2.53)
  span(light, spine - 0.12, hall, 0.33, 0.44, court + 1.4, court + 2.08)
  panes(drive, slab + 0.94, court, bay * 0.52, 1.61, 3)
  panes(living, slab + 0.58, windowPlane, wide * 0.7, 2.16, 3)
  for (let j = 0; j < 5; j++)
    box(iron, living, slab + 0.92 + j * 0.31, windowPlane + 0.232, wide * 0.71, 0.04, 0.054)
  const nose = veranda + 0.15
  span(
    v === 0 ? iron : stone,
    left - 0.22,
    hall + 0.11,
    balcony - 0.34,
    balcony + 0.04,
    court - 0.1,
    nose,
  )
  span(
    v === 2 ? wood : accent,
    left + 0.19,
    hall - 0.18,
    balcony - 0.41,
    balcony - 0.34,
    court + 0.04,
    veranda - 0.05,
  )
  for (const u of [left + 0.22, spine + 0.13]) {
    box(v === 0 ? accent : wall, u, balcony / 2, veranda - 0.35, 0.46, balcony, 0.46)
    box(stone, u, 0.42, veranda - 0.35, 0.55, 0.56, 0.54)
    sconce(u, 2.35, veranda - 0.08)
    for (let i = 0; i < 2; i++)
      round(glow, u + 0.69, balcony - 0.437, court + 1.37 + 3.12 * i, 0.21, 0.06)
  }
  span(light, left - 0.17, left + 0.04, balcony, balcony + 0.95, court, nose)
  span(light, hall - 0.06, hall + 0.12, balcony, balcony + 0.95, windowPlane, nose)
  rail(left + 0.11, hall - 0.2, veranda - 0.045, balcony + 0.04)

  // Upper room opens onto the terrace above the parking bay.
  const upper = floors === 1 ? court : Math.min(windowPlane - 0.26, court + [1.76, 1.16, 2.31][v])
  if (floors === 2) {
    span(light, left, hall, balcony + 0.03, top, court, upper)
    panes(drive, balcony + 0.24, upper, bay * 0.74, 2.5, 3)
    if (v === 2 || wide > 6) {
      for (const t of sides)
        panes(living + t * wide * 0.237, balcony + 0.46, windowPlane, wide * 0.302, 2.28, 2)
    } else panes(living, balcony + 0.5, windowPlane, wide * 0.74, 2.28, 3)
    span(stone, left - 0.11, hall, top - 0.22, top + 0.12, court, upper + 0.22)
    span(roofTone, left, hall, top + 0.12, top + 0.17, court, upper)
  }
  // A fluted central pier and projecting charcoal slab, a timber screen and
  // open pergola, or a cream loggia with a recessed terrace.
  if (v === 0) {
    const face = windowPlane + 0.38
    span(stone, spine, hall, balcony - 0.11, top + 1.36, court + 0.9, face)
    for (let j = 0; j < 9; j++)
      box(
        j % 3 === 0 ? accent : porcelain,
        spine + 0.095 + (j * (hall - spine - 0.19)) / 8,
        (top + balcony + 1.27) / 2,
        face + 0.09,
        0.084,
        top - balcony + 1.49,
        0.21,
      )
    const blade = floors === 1 ? court + 0.57 : windowPlane + 0.4
    span(accent, left - 0.33, spine + 0.25, top + 0.73, top + 1.03, court - 0.22, blade)
    span(wood, left - 0.29, spine, top + 0.65, top + 0.73, upper, blade - 0.14)
    span(light, left - 0.21, left + 0.07, balcony + 0.05, top + 0.74, court, windowPlane + 0.38)
    for (const u of [hall + 0.15, right - 0.15])
      box(porcelain, u, (slab + top + 0.64) / 2, windowPlane + 0.17, 0.36, top - slab + 0.64, 0.64)
    for (let j = 0; j < 8; j++)
      box('#d6c8ad', hall + 0.14, slab + 0.22 + j * 0.41, windowPlane + 0.51, 0.35, 0.028, 0.032)
    for (const y of floors === 2 ? [balcony, top + 0.67] : [top + 0.67])
      box(porcelain, living, y, windowPlane + 0.17, wide + 0.2, 0.44, 0.66)
  } else if (v === 1) {
    const face = windowPlane + 0.42
    const pergola = top + (floors === 2 ? 1 : 2.53)
    for (const u of [left + 0.28, spine - 0.28]) {
      const center = (balcony + pergola) / 2
      box(accent, u, center, veranda - 1.26, 0.32, pergola - balcony, 0.43)
      if (floors === 1) box(accent, u, center, upper + 0.18, 0.32, pergola - balcony, 0.43)
      span(accent, u - 0.17, u + 0.17, pergola - 0.19, pergola + 0.07, upper - 0.09, veranda - 0.87)
    }
    for (let j = 0; j < 8; j++)
      box(
        wood,
        drive,
        pergola,
        upper + 0.14 + (j * (veranda - 1.15 - upper)) / 7,
        bay + 0.24,
        0.19,
        0.19,
      )
    span(wood, spine - 0.02, hall + 0.14, balcony - 0.12, top + 1.27, court + 1.49, face)
    for (let j = 0; j < 6; j++)
      box(
        accent,
        spine + 0.16 + (j * (hall - spine - 0.16)) / 5,
        (balcony + top + 1.22) / 2,
        face + 0.12,
        0.085,
        top + 1.22 - balcony,
        0.28,
      )
    for (let j = 0; j < 8; j++)
      box(stone, right - 0.15, slab + 0.22 + j * 0.41, windowPlane + 0.045, 0.32, 0.038, 0.09)
    for (const y of floors === 2 ? [balcony, top + 0.26] : [top + 0.26]) {
      box(accent, living, y, face, wide + 0.47, 0.22, 0.86)
      for (let j = 0; j < 4; j++)
        box(j % 2 ? wood : '#b2794b', living, y - 0.55 + j * 0.19, face + 0.23, wide + 0.24, 0.184, 0.49)
    }
    if (floors === 2) rail(hall + 0.12, right - 0.17, face + 0.51, balcony + 0.22)
  } else {
    const front = windowPlane + 1.12
    span(
      light,
      floors === 1 ? hall - 0.27 : left - 0.2,
      right + 0.18,
      top + 0.48,
      top + 0.79,
      court - 0.37,
      front,
    )
    span(wood, hall, right, top + 0.4, top + 0.48, windowPlane, front - 0.11)
    for (const u of [left + 0.16, spine - 0.1, hall + 0.14, right - 0.16]) {
      const start = u < hall ? balcony : 0.16
      box(
        u < hall ? wall : stone,
        u,
        (start + top + 0.5) / 2,
        front - 0.23,
        0.36,
        top + 0.5 - start,
        0.45,
      )
      box(wall, u, top + 0.24, front - 0.23, 0.62, 0.34, 0.68)
    }
    if (floors === 2) {
      span(stone, hall, right, balcony - 0.26, balcony, windowPlane, front)
      rail(hall + 0.47, right - 0.48, front - 0.23, balcony)
    }
    if (floors === 2)
      for (let i = 0; i < 5; i++)
        box(
          stone,
          spine + 0.13 + (i * (hall - spine - 0.26)) / 4,
          (top + balcony) / 2,
          upper + 0.12,
          0.072,
          top - balcony,
          0.16,
        )
  }

  // Vernacular flat roof and screened service terrace.
  span(roofTone, left, right, top - 0.04, top + 0.09, back, court)
  span(roofTone, hall, right, top - 0.04, top + 0.09, court, windowPlane)
  for (const u of [left, right]) {
    const face = u === left ? upper : windowPlane
    span(wall, u - 0.1, u + 0.1, top, top + 0.95, back, face)
    span(stone, u - 0.14, u + 0.14, top + 0.95, top + 1.03, back, face)
  }
  for (const [u0, u1, t] of [
    [left, right, back],
    [left, floors === 1 ? spine : hall, upper],
    [hall, right, windowPlane],
  ]) {
    span(wall, u0, u1, top, top + 0.9, t - 0.09, t + 0.09)
    span(stone, u0, u1, top + 0.9, top + 0.98, t - 0.14, t + 0.14)
  }
  span(wall, hall - 0.09, hall + 0.09, top, top + 0.89, upper, windowPlane)
  if (floors === 1) span(roofTone, spine, hall, top, top + 0.095, court, court + 1.38)
  // Only an aisle with enough clearance gets a full window. Leave the
  // close-facing return plain, with a small ventilator at most.
  const run = court - back
  const utility = service() < 0.43 ? '#b9b6aa' : '#a6a29b'
  const finish = ['#ccc3b6', '#d8ccbc', '#c8bfae', '#e3dbcd'][Math.floor(service() * 4)]
  for (const side of sides) {
    const u = side < 0 ? left : right
    const narrow = cut < 0.85 || (side !== wet && service() < 0.6)
    const axis = back + run * (0.25 + 0.26 * service())
    const vent = (y: number, t: number, width: number, height: number) => {
      box(shade, u + side * 0.039, y, t, 0.11, height + 0.13, width + 0.11)
      box(glass, u + side * 0.106, y, t, 0.047, height, width)
      box(light, u + side * 0.14, y + height * 0.5 + 0.12, t, 0.37, 0.13, width + 0.27)
      box(iron, u + side * 0.144, y, t, 0.054, height, 0.063)
      box(iron, u + side * 0.15, y + height * 0.21, t, 0.055, 0.052, width)
    }
    if (narrow) {
      // Weathered render stops short of the front cladding.
      const length = run * (0.58 + 0.35 * service())
      box(finish, u + side * 0.013, (top + slab) / 2, back + length / 2, 0.035, top - slab, length)
      if (service() < 0.36) vent(top - 0.67, axis + 1.2, 0.85, 0.47)
    } else {
      const t = back + run * (0.69 + 0.12 * service())
      vent(slab + 2.31, axis - 0.99, 0.82, 0.79)
      vent(slab + 1.68, t, 1.48, 1.59)
      if (floors === 2) {
        if (service() < 0.64) vent(balcony + 1.83, t + 0.31, 1.52, 1.86)
        vent(balcony + 2.19, axis + 1.33, 1.06, 0.85)
        if (service() < 0.43)
          box(stone, u + side * 0.057, balcony - 0.15, back + run * 0.55, 0.16, 0.18, run * 0.9)
      }
    }
    if (side === wet) {
      // One soil stack follows the washroom wall, with an offset branch and
      // collars at the slab. No corresponding stack on the opposite wall.
      const t = axis + 0.17
      round(utility, u + side * 0.163, top / 2 + 0.27, t, 0.138, top + 0.48)
      box(utility, u + side * 0.155, 1.22, t - 0.38, 0.091, 0.082, 0.84)
      for (const y of [1.39, top - 0.32]) box(steel, u + side * 0.13, y, t, 0.21, 0.075, 0.205)
      if (cut > 1.1) {
        const mid = u + side * cut * 0.4
        box('#a9a299', mid, 0.149, back + run / 2, cut * 0.74, 0.025, run)
        for (let i = 0; i < 4; i++)
          box(stone, mid, 0.169, back + (run * (i + 0.5)) / 4, cut * 0.72, 0.019, 0.29)
      }
    }
  }

  // Rear wash court: service entrance, shaded kitchen window and an
  // occasional first-floor terrace opening off the landing.
  const doorX = wet * (right - 1.22 - service() * 0.78),
    kitchen = -wet * (right * (0.44 + 0.18 * service()))
  const screen = service() < 0.47
  const rearPane = (u: number, y: number, t: number, width: number, height: number, grille: boolean) => {
    box(iron, u, y, t - 0.044, width + 0.16, height + 0.15, 0.12)
    box(glass, u, y, t - 0.112, width, height, 0.065)
    box(iron, u, y, t - 0.174, 0.067, height, 0.055)
    box(iron, u, y + 0.23 * height, t - 0.174, width, 0.068, 0.058)
    box(light, u, y + 0.5 * height + 0.17, t - 0.211, width + 0.43, 0.16, 0.49)
    box(stone, u, y - 0.5 * height - 0.12, t - 0.133, width + 0.23, 0.13, 0.35)
    if (grille)
      for (let k = -2; k <= 2; k++)
        box(iron, u, y + k * height * 0.16, t - 0.24, width + 0.12, 0.041, 0.048)
  }
  box(finish, 0, slab + h * 0.5, rear - 0.016, right * 2, h, 0.046)
  box(shade, doorX, slab + 1.23, rear - 0.062, 1.21, 2.53, 0.12)
  box(wood, doorX, slab + 1.18, rear - 0.123, 1.07, 2.38, 0.08)
  box(stone, doorX, 0.29, rear - 0.38, 1.69, 0.29, 0.77)
  box(light, doorX, slab + 2.71, rear - 0.36, 1.69, 0.14, 0.73)
  rearPane(kitchen, slab + 1.71, rear, 1.67 + 0.57 * service(), 1.39, true)
  if (w > 18.5) {
    // The extra bay on wider plots serves the wash or utility room.
    const x = wet * (right * 0.39)
    rearPane(x, slab + 2.18, rear, 1.12, 0.71, false)
    box(stone, x, 0.56, rear - 0.32, 1.73, 0.84, 0.63)
    box(light, x, 1.03, rear - 0.35, 1.79, 0.11, 0.68)
    box(steel, x, 1.102, rear - 0.38, 0.85, 0.062, 0.41)
  }
  const pipe = wet * 0.16
  round(utility, pipe, balcony / 2, rear - 0.18, 0.132, balcony)
  box(utility, pipe + wet * 0.37, 1.11, rear - 0.14, 0.77, 0.082, 0.09)
  if (floors === 2) {
    const t = back
    const width = Math.min(3.43, 1.66 + w * 0.038 + service() * 0.64)
    rearPane(-wet * right * 0.5, balcony + 1.71, t, width, 1.87, screen)
    if (recess) {
      span(roofTone, left, right, balcony - 0.19, balcony + 0.045, rear - 0.14, back)
      // Some terraces stop against an enclosed stair bay. The remaining
      // balustrade and entrance shorten together to keep the landing open.
      const returnWidth = recess > 1.78 && service() < 0.67 ? Math.min(4.15, right * 0.59) : 0
      const center = (-wet * returnWidth) / 2
      const halfSpan = right - returnWidth / 2
      const door = returnWidth ? wet * (right - returnWidth - 0.89) : doorX
      span(wall, center - halfSpan, center + halfSpan, balcony, balcony + 0.56, rear - 0.15, rear + 0.11)
      box(iron, center, balcony + 1.04, rear - 0.035, 2 * halfSpan, 0.07, 0.09)
      for (let i = 0; i <= 7; i++)
        box(iron, center + halfSpan * (i / 3.5 - 1), balcony + 0.8, rear - 0.035, 0.059, 0.55, 0.063)
      for (const a of sides)
        box(wall, center + a * halfSpan, balcony + 0.52, (rear + back) / 2, 0.21, 1.04, recess)
      box(wood, door, balcony + 1.23, t - 0.07, 1.12, 2.46, 0.14)
      box(glass, door, balcony + 1.61, t - 0.159, 0.79, 1.27, 0.061)
      if (returnWidth) {
        const u = wet * halfSpan
        box(finish, u, balcony + h / 2, (rear + back) / 2, returnWidth, h + 0.04, recess)
        box(light, u, top + 0.08, (rear + back) / 2, returnWidth + 0.32, 0.21, recess + 0.22)
        box(stone, u, top + 0.53, rear, returnWidth, 0.88, 0.14)
        for (const a of sides)
          box(stone, u + a * (returnWidth / 2 - 0.08), top + 0.53, (rear + back) / 2, 0.16, 0.88, recess)
        rearPane(u, balcony + 2.08, rear, 1.21, 0.97, false)
      }
      if (service() < 0.48) {
        box(light, center, top - 0.18, t - 0.52, 2 * halfSpan, 0.21, 1.14)
        for (const a of sides)
          box(porcelain, center + a * (halfSpan - 0.26), balcony + h / 2, t - 0.77, 0.23, h, 0.24)
      }
      for (let i = 0; i < 3; i++) {
        const u = -wet * (right - 0.7 - i * 0.57)
        round(stone, u, balcony + 0.29, rear + 0.68, 0.47, 0.44)
        bush(i % 2 ? '#537b50' : '#7d9749', u, balcony + 0.94, rear + 0.68, 0.66, 0.87 + i * 0.14, 0.62)
      }
    } else if (service() < 0.73) {
      rearPane(doorX, balcony + 2.19, t, 1.18, 0.81, false)
    }
    round(utility, pipe, balcony + h * 0.5, t - 0.18, 0.127, h + 0.21)
    if (recess) box(utility, pipe, balcony + 0.15, (rear + back) / 2 - 0.18, 0.14, 0.14, recess + 0.12)
  }
  // Some wash yards have a wall-mounted condenser. Refrigerant lines and
  // a small drain end on the same wall as the service door.
  if (service() < 0.51) {
    const unit = pipe + wet * 0.81
    box(utility, unit, 2.71, rear - 0.31, 1.07, 0.76, 0.47)
    b.add('drum', steel, ...point(unit, 2.7, rear - 0.573), 0.54, 0.072, 0.54, yaw, Math.PI / 2)
    box(pewter, unit, 2.29, rear - 0.32, 1.15, 0.077, 0.6)
    box(utility, pipe + wet * 0.39, 2.58, rear - 0.18, 0.82, 0.066, 0.086)
  }
  if (rear + end > 2.45) {
    span('#acaaa0', left, right, 0.13, 0.168, -end + 0.28, rear - 0.075)
    const lineHalf = right * 0.58
    if (service() < 0.58) {
      const t = -end + 0.81
      for (const a of sides) round(steel, a * lineHalf, 1.18, t, 0.057, 2.08)
      box(steel, 0, 2.13, t, 2 * lineHalf, 0.033, 0.034)
      for (let k = -1; k <= 1; k++)
        box(['#928280', '#e5e2d5', '#758697'][k + 1], k * 0.92, 1.73, t, 0.64 + 0.1 * k, 0.84, 0.047)
    } else {
      for (let j = 0; j < 4; j++)
        bush(
          j % 2 ? '#5e834d' : '#718949',
          kitchen + j * 0.72 - 1.08,
          0.68,
          -end + 0.69,
          0.95,
          1.11,
          0.83,
        )
    }
  }
  const mx = v === 2 ? right - 2.04 : left + 2.09,
    mt = back + 2.5 + r() * (court - back - 6)
  box(wall, mx, top + 1.53, mt, 3.18, 2.86, 3.63)
  box(accent, mx, top + 2.93, mt, 3.61, 0.24, 4.12)
  box(light, mx, top + 3.13, mt, 3.68, 0.17, 4.16)
  box(wood, mx - 0.73, top + 1.25, mt + 1.86, 1, 2.26, 0.14)
  box(brass, mx - 0.44, top + 1.2, mt + 1.971, 0.091, 0.31, 0.071)
  box(glass, mx + 0.64, top + 1.83, mt + 1.85, 0.97, 0.89, 0.14)
  box(stone, mx + 0.64, top + 1.42, mt + 1.97, 1.16, 0.16, 0.35)
  // A narrow band of roof tiles and a raised skylight break up larger roofs.
  const roofWidth = right - left
  const roofLength = court - back
  const gutters = v === 0 ? '#b59480' : '#a3917e'
  for (let i = 1; i < 5; i++) {
    box(
      gutters,
      left + (i * roofWidth) / 5,
      top + 0.096,
      (court + back) / 2,
      0.038,
      0.011,
      roofLength - 0.25,
    )
    box(gutters, 0, top + 0.096, back + (i * roofLength) / 5, roofWidth - 0.25, 0.011, 0.038)
  }
  const wellZ = back + 0.29 * roofLength
  const wellX = mx > 0 ? -0.34 : 0.34
  box(stone, wellX, top + 0.31, wellZ, 1.92, 0.51, 2.16)
  box(glass, wellX, top + 0.59, wellZ, 1.74, 0.095, 2)
  for (const a of sides) box(light, wellX + a * 0.33, top + 0.65, wellZ, 0.059, 0.08, 2)
  box(light, wellX, top + 0.65, wellZ, 1.76, 0.08, 0.075)
  const tank = r() < 0.45 ? '#5e8795' : '#c1c3b6'
  const access = service()
  if (access < 0.34) {
    // Rendered tank enclosure and an inspection hatch.
    box(wall, mx, top + 3.85, mt - 0.37, 2.14, 1.28, 2.12)
    box(light, mx, top + 4.56, mt - 0.37, 2.31, 0.15, 2.28)
    box(iron, mx - 0.49, top + 4.65, mt - 0.48, 0.65, 0.09, 0.58)
  } else {
    round(tank, mx, top + 3.98, mt - 0.31, 1.51, 1.53)
    for (const y of [3.55, 4.34, 4.75]) round(pewter, mx, top + y, mt - 0.31, 1.55, 0.069)
    round(iron, mx, top + 4.82, mt - 0.31, 0.53, 0.11)
  }
  if (access > 0.65) {
    for (const a of sides) box(steel, mx + a * 0.31, top + 1.85, mt - 1.99, 0.07, 3.46, 0.077)
    for (let i = 0; i < 9; i++) box(steel, mx, top + 0.51 + i * 0.33, mt - 1.99, 0.67, 0.062, 0.067)
  } else {
    box(glass, mx, top + 2.14, mt - 1.86, 1.06, 0.64, 0.13)
    box(light, mx, top + 2.56, mt - 1.95, 1.35, 0.14, 0.41)
  }
  round(pewter, mx + 1.87, top + 2.12, mt - 0.31, 0.081, 3.95)
  box(pewter, mx + 1.27, top + 4.08, mt - 0.31, 1.27, 0.078, 0.078)
  const AC = mx < 0 ? right - 1.29 : left + 1.29
  for (const t of service() < 0.53 ? [back + 1.52] : [back + 1.44, back + 2.72]) {
    box(porcelain, AC, top + 0.69, t, 1.31, 1.01, 0.56)
    b.add('drum', steel, ...point(AC, top + 0.67, t + 0.315), 0.7, 0.11, 0.7, yaw, Math.PI / 2)
  }
  if (r() < 0.78) {
    // A short rack on compact roofs and larger elevated arrays on deeper plots.
    const count = roofLength > 19 ? 3 + (Math.abs(lot.seed) % 3) : 2
    const cols = roofWidth > 14 ? (service() < 0.34 ? 5 : 4) : 3
    const span = cols * 1.42
    const sx = (mx < 0 ? 1 : -1) * (roofWidth / 2 - 0.48 - span / 2)
    const st = back + roofLength * 0.67
    const a = (r() < 0.5 ? 1 : -1) * (0.15 + 0.16 * service())
    const lift = count > 3 || service() < 0.24 ? 1.68 + 0.56 * service() : 0.7 + 0.33 * service()
    for (let j = 0; j < count; j++) {
      const zz = st + (j - (count - 1) / 2) * 2.05
      box(pewter, sx, top + lift, zz, span, 0.095, 1.97, 0, a)
      for (let i = 0; i < cols; i++)
        box('#374e62', sx + (i - (cols - 1) / 2) * 1.42, top + lift + 0.07, zz, 1.37, 0.055, 1.87, 0, a)
      for (const side of sides)
        box(steel, sx + side * (span / 2 - 0.25), top + lift / 2 + 0.04, zz, 0.085, lift - 0.08, 0.11)
      box('#91a0a6', sx, top + lift + 0.11, zz, span, 0.026, 0.054)
    }
  }
  // Courtyard walls, pedestrian door, metalwork and street-side planting.
  const gateH = v === 1 ? 2.37 : 2.15
  const frame = v === 0 ? stone : light
  const door = edge + 1.02
  const pier = door + 0.84
  for (const u of [drive - gate / 2 - 0.16, edge + 0.16, pier, half - 0.27]) {
    box(frame, u, 1.48, post, 0.43, 2.76, 0.43)
    box(accent, u, 2.86, post, 0.5, 0.092, 0.49)
  }
  span(wall, -half + 0.07, drive - gate / 2, 0.13, 2.19, post - 0.141, post + 0.14)
  span(wood, edge + 0.26, pier, 0.18, 2.43, post - 0.052, post + 0.06)
  box(brass, door + 0.42, 1.41, post + 0.127, 0.05, 0.71, 0.081)
  box(iron, door, 2.51, post, 1.75, 0.17, 0.69)
  for (const a of sides)
    box(v === 0 ? iron : accent, door + 0.46 * a, 1.39, post + 0.089, 0.065, 1.96, 0.065)
  sconce(pier, 2.05, post + 0.23)
  span(frame, pier, half - 0.16, 0.13, 1.79, post - 0.14, post + 0.14)
  span(light, pier, half - 0.16, 1.79, 1.89, post - 0.205, post + 0.205)
  const inset = (pier + half - 0.25) / 2,
    length = half - 0.25 - pier
  if (v === 1) {
    // Short timber louvres on the wall continue the pergola motif.
    box(accent, inset, 1.22, post + 0.166, length * 0.82, 0.94, 0.12)
    for (let j = 0; j < 4; j++)
      box(wood, inset, 0.91 + j * 0.21, post + 0.25, length * 0.79, 0.14, 0.096)
  } else if (v === 2) {
    // Sand-coloured boundary panels between tall planted stone piers.
    for (let j = 0; j < 5; j++) {
      const u = pier + 0.46 + (j * (length - 0.92)) / 4
      box(stone, u, 1.24, post + 0.197, 0.14, 1.7, 0.13)
      box(iron, u, 2.08, post + 0.197, 0.17, 0.12, 0.17)
    }
  } else {
    box(accent, inset, 1.3, post + 0.166, length * 0.83, 0.68, 0.123)
    box(glass, inset, 1.3, post + 0.246, length * 0.77, 0.47, 0.07)
    for (const y of [0.47, 0.73, 0.89])
      box('#a19a8f', inset, y, post + 0.151, length - 0.24, 0.028, 0.04)
  }
  if (lot.look?.walls)
    streetGate(houseFrame(b, x, z, yaw, mirror), lot.look, drive, post, gate, gateH, true)
  else {
    for (const y of [0.32, gateH]) box(iron, drive, y, post, gate, 0.11, 0.13)
    if (v === 0) {
      // The two leaves rise together at the centre, with brass diamonds at the latch.
      box(iron, drive, 0.64, post, gate, 0.71, 0.09)
      for (let j = 0; j <= 16; j++) {
        const f = j / 16,
          height = gateH + 0.48 * Math.sin(Math.PI * f)
        box(iron, drive + (f - 0.5) * gate, height / 2 + 0.16, post, 0.092, height - 0.22, 0.09)
      }
      for (const t of sides) {
        box(
          iron,
          drive + t * gate * 0.25,
          gateH + 0.26,
          post,
          gate * 0.52,
          0.11,
          0.09,
          0,
          0,
          -t * Math.atan(0.96 / gate),
        )
        for (const k of sides)
          box(
            brass,
            drive + t * 0.26,
            1.68 + k * 0.29,
            post + 0.093,
            0.82,
            0.09,
            0.078,
            0,
            0,
            -t * k * 0.83,
          )
      }
    } else if (v === 1) {
      for (let j = 0; j < 12; j++)
        box(j % 3 === 1 ? '#915634' : wood, drive, 0.42 + 0.166 * j, post, gate, 0.137, 0.111)
      for (const u of [drive - gate / 2, drive, drive + gate / 2])
        box(iron, u, 1.3, post + 0.061, 0.12, 2.22, 0.066)
    } else {
      for (let j = 0; j <= 16; j++)
        box(iron, drive + (j / 16 - 0.5) * gate, 1.23, post, 0.078, 1.86, 0.084)
      for (const y of [0.69, 1.82]) box(iron, drive, y, post, gate, 0.073, 0.14)
      for (const t of sides) sconce(drive + t * (gate / 2 + 0.17), 2.19, post + 0.23)
    }
  }
  const lawnStart = Math.max(windowPlane + (v === 2 ? 1.25 : 0.65), court + 2.5)
  const lawnEnd = post - 0.26
  span('#839856', hall + 0.1, right, 0.14, 0.22, lawnStart, lawnEnd)
  const green = ['#7d9e4e', '#5e8143', '#609247', '#558160']
  for (let i = 0; i < 6; i++) {
    const u = hall + 0.52 + (i * (wide - 1.03)) / 5
    bush(green[i % 4], u, 0.59, lawnEnd - 0.33, 0.78, 0.86, 0.64)
    if (i % 2 === 1) bush(v === 2 ? '#bd5269' : '#d3b351', u, 0.84, lawnEnd - 0.35, 0.45, 0.38, 0.38)
  }
  if (v === 2 || wide > 4.4) {
    const [tx, , tz] = point(right - 1.48, 0, (lawnStart + lawnEnd) / 2)
    tree(b, tx, tz, Math.min(3.41, 2.67 + (lawnEnd - lawnStart) * 0.21), r, true)
  }
  // Balcony jardinieres, one long trough or a loose group of terracotta pots.
  if (v === 1) {
    const pu = left + 1.42
    box('#c38961', pu, balcony + 0.26, veranda - 0.48, 1.98, 0.43, 0.54)
    for (let j = 0; j < 5; j++)
      bush(
        j % 3 ? '#77944f' : '#aa5652',
        pu - 0.79 + j * 0.38,
        balcony + 0.72,
        veranda - 0.51,
        0.49,
        0.81,
        0.51,
      )
  } else {
    for (const [i, u] of [left + 0.54, left + 1.12, hall - 0.74].entries()) {
      round(v === 0 ? stone : '#b77650', u, balcony + 0.31, veranda - 0.76, 0.48, 0.52)
      bush(green[i], u, balcony + 0.89, veranda - 0.76, 0.64, 0.94 + i * 0.11, 0.68)
      if (i !== 1)
        bush(v === 2 ? '#b65876' : '#cf7f64', u, balcony + 1.21, veranda - 0.76, 0.53, 0.48, 0.48)
    }
  }
  const borderT = (post + end + 0.21) / 2
  span('#829759', pier + 0.28, half - 0.2, 0.132, 0.196, post + 0.24, end - 0.049)
  for (let j = 0; j < 5; j++) {
    const u = pier + 0.54 + (j * (half - pier - 1.1)) / 4
    bush(green[j % 4], u, 0.57, borderT, 0.46, 0.8, 0.41)
    if (v === 2 || j % 2 === 0) bush(v === 2 ? '#cc527c' : '#d29a54', u, 0.91, borderT, 0.34, 0.34, 0.32)
  }
  // Covered parking. Vehicle colours vary independently of the masonry.
  const car = drive - 0.44,
    t = veranda - 2.79
  const enamel = ['#faf6ee', '#d2d3d0', '#5f747e', '#ab5545', '#e4e8e4'][Math.floor(5 * r())]
  box(enamel, car, 0.81, t, 1.88, 0.68, 4.29)
  box(shade, car, 1.31, t - 0.17, 1.74, 0.65, 2.95)
  box(enamel, car, 1.65, t - 0.23, 1.76, 0.13, 2.48)
  box(iron, car, 0.74, t + 2.16, 0.68, 0.22, 0.06)
  for (const t1 of sides) {
    box(glow, car + t1 * 0.63, 0.93, t + 2.16, 0.43, 0.15, 0.07)
    box(enamel, car + t1 * 0.88, 1.3, t - 0.35, 0.078, 0.59, 0.12)
    for (const k of sides)
      b.add(
        'drum',
        iron,
        ...point(car + t1 * 0.92, 0.5, t + k * 1.39),
        0.65,
        0.19,
        0.65,
        yaw,
        0,
        Math.PI / 2,
      )
  }
  return { centres: [drive * mirror], width: gate }
}
