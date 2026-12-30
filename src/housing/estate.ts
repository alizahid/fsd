import type { Lot } from './lot'
import { Batch, random } from '../geometry'

type Point = [number, number, number]
const sides = [-1, 1]
const pi = Math.PI
const white = '#f9f6eb',
  ivory = '#e9dec6',
  stone = '#b9ad98',
  trim = '#d2c7b1'
const wood = '#82553a',
  iron = '#3c4141',
  slate = '#474c54',
  glass = '#405d68',
  brass = '#bb9249'

// Ayesha Block. A shared compound with two mirrored houses, or one portico villa.
// Both arrangements retain the broad lawn and service setbacks seen from above.
export function estate(b: Batch, lot: Lot) {
  const r = random(Math.imul(lot.seed, 0x45d9f3b))
  const twin = lot.variant === 0
  const ca = Math.cos(lot.yaw),
    sa = Math.sin(lot.yaw)
  const half = lot.w / 2,
    end = lot.d / 2
  const yard = -end + 2.65 + r() * 1.4
  const details = random(Math.imul(lot.seed ^ 0x25459b21, 0x45d9f3b))
  // Mirror the same service layout for paired houses on a shared plot.
  const extension = details() < 0.78 ? 1.72 + details() * 1.1 : 0
  const rear = yard + extension
  const stackRatio = 0.31 + 0.19 * details()
  const roofTank = details() < 0.51
  const sunroom = details() < 0.55
  const rackRows = details() < 0.55 ? 3 : 4
  const front = lot.d * (r() * 0.04 - 0.074)
  const wall = end - 1.42
  const outer = -half + 2.15
  const inner = twin ? -0.78 : -outer
  const garage = twin ? 5.93 + r() * 0.51 : 7.44 + r() * 0.81
  const drive = outer + garage / 2
  const port = outer + garage
  const entrance = twin ? port + 1.68 : (port + inner) / 2
  const gate = garage - 0.93
  const floor = 4.22,
    roof = 7.93
  const carport = front + 5.88
  const sand = r() < 0.5 ? '#d8c6aa' : '#e3d6be'
  const grass = r() < 0.5 ? '#8aaf60' : '#7fa258'
  const solarTilt = r() < 0.5 ? 0.193 : -0.193
  const mirror = r() < 0.5 ? -1 : 1
  const point = (u: number, y: number, v: number): Point => [
    lot.x + ca * u + sa * v,
    y,
    lot.z + ca * v - sa * u,
  ]
  const box = (
    c: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) => b.add('box', c, ...point(u, y, v), w, h, d, lot.yaw + a, pitch, roll)
  const drum = (c: string, u: number, y: number, v: number, w: number, h: number) =>
    b.add('drum', c, ...point(u, y, v), w, h, w, lot.yaw)
  const bush = (c: string, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.add('ball', c, ...point(u, y, v), w, h, d, lot.yaw)
  const panel = (c: string, u: number, y: number, v: number, w: number, d: number) =>
    b.quad(
      point(u - w / 2, y, v - d / 2),
      point(u - w / 2, y, v + d / 2),
      point(u + w / 2, y, v + d / 2),
      point(u + w / 2, y, v - d / 2),
      c,
    )
  const cap = (u: number, v: number, h: number, w: number, d: number) => {
    box(white, u, h, v, w + 0.42, 0.23, d + 0.42)
    box(stone, u, h + 0.17, v, w + 0.54, 0.11, d + 0.54)
  }
  function tree(u: number, v: number, h: number) {
    drum('#89684a', u, h * 0.33, v, 0.067 * h, h * 0.63)
    bush('#497552', u, h * 0.65, v, h * 0.62, h * 0.66, h * 0.56)
    bush('#74934e', u - 0.13 * h, h * 0.79, v + 0.07 * h, h * 0.47, h * 0.57, h * 0.42)
  }
  function palm(u: number, v: number) {
    const h = 4.5 + r() * 0.8
    drum('#996e4d', u, h * 0.5, v, 0.34, h)
    drum('#79613e', u, h - 0.35, v, 0.57, 1.09)
    for (let j = 0; j < 9; j++) {
      const a = (j * 2 * pi) / 9
      const t = j % 2 === 0
      box(
        t ? '#587f3e' : '#719148',
        u + Math.sin(a) * 0.88,
        h + (t ? -0.14 : 0.47),
        v + Math.cos(a) * 0.88,
        0.58,
        0.18,
        2.37,
        a,
        t ? 0.34 : -0.39,
      )
    }
  }
  function lamp(u: number, v: number) {
    box(iron, u, 0.68, v, 0.09, 1.12, 0.09)
    box('#ffe5aa', u, 1.33, v, 0.23, 0.28, 0.23)
    box(iron, u, 1.53, v, 0.32, 0.12, 0.32)
  }
  // Four roof planes and a short ridge. The surrounding flat decks remain open.
  function hip(u: number, v: number, w: number, d: number) {
    const base = roof + 0.74,
      ridge = base + Math.min(2.33, d * 0.31)
    const rw = w * 0.26
    box(white, u, base - 0.46, v, w - 0.6, 0.83, d - 0.64)
    box(iron, u, base - 0.066, v, w + 0.06, 0.14, d + 0.06)
    for (const a of sides) {
      const x0 = u - w / 2,
        x1 = u + w / 2,
        t = v + (a * d) / 2
      const p = point(u + a * rw, ridge, v)
      b.tri(
        point(u + (a * w) / 2, base, v - d / 2),
        point(u + (a * w) / 2, base, v + d / 2),
        p,
        '#5c6269',
      )
      b.quad(
        point(x0, base, t),
        point(x1, base, t),
        point(u + rw, ridge, v),
        point(u - rw, ridge, v),
        slate,
      )
      for (let k = 1; k < 8; k++) {
        const f = k / 8
        box(
          '#62676e',
          u,
          base + f * (ridge - base) + 0.007,
          v + ((a * d) / 2) * (1 - f),
          w * (1 - f) + rw * 2 * f,
          0.057,
          0.07,
        )
      }
    }
    box(iron, u, ridge, v, 2 * rw + 0.14, 0.12, 0.16)
  }
  function windowBay(u: number, y: number, v: number, w: number, h: number) {
    box(iron, u, y, v + 0.038, w + 0.17, h + 0.13, 0.18)
    box(glass, u, y, v + 0.146, w, h, 0.085)
    box('#83999a', u, y + h * 0.392, v + 0.203, w, 0.19 * h, 0.038)
    for (const t of sides) box(ivory, u + t * w * 0.18, y, v + 0.23, 0.068, h, 0.086)
    box(white, u, y + h * 0.285, v + 0.25, w, 0.075, 0.06)
    box(white, u, y - h / 2 - 0.11, v + 0.12, w + 0.47, 0.17, 0.53)
  }
  function column(u: number, v: number, h: number) {
    box(white, u, h / 2, v, 0.47, h, 0.47)
    box(stone, u, 0.54, v, 0.82, 0.8, 0.82)
    box(white, u, 1, v, 0.88, 0.13, 0.88)
    box(ivory, u, h - 0.36, v, 0.64, 0.57, 0.64)
    box(white, u, h - 0.17, v, 0.86, 0.22, 0.86)
  }
  function rail(u: number, v: number, w: number) {
    box(white, u, floor + 0.18, v, w, 0.34, 0.25)
    box(iron, u, floor + 1.12, v, w, 0.085, 0.12)
    box(iron, u, floor + 0.47, v, w, 0.065, 0.078)
    for (let i = 0; i <= 12; i++) box(iron, u + w * (i / 12 - 0.5), floor + 0.72, v, 0.066, 0.76, 0.061)
  }
  function car(u: number, v: number) {
    const paint = ['#f0f1eb', '#a8b1b2', '#737d84', '#b55242'][Math.floor(r() * 4)]
    box(paint, u, 0.91, v, 2.19, 0.94, 4.91)
    box(iron, u, 1.54, v - 0.21, 2.01, 0.73, 3.43)
    box(paint, u, 1.97, v - 0.28, 2.05, 0.17, 3.22)
    box(iron, u, 0.83, v + 2.48, 1.14, 0.38, 0.08)
    for (const t of sides) {
      box('#ffe2a2', u + t * 0.83, 1.09, v + 2.48, 0.46, 0.21, 0.077)
      box(paint, u + t * 1.01, 1.63, v - 0.35, 0.09, 0.55, 0.16)
      for (const k of sides)
        b.add(
          'drum',
          iron,
          ...point(u + t * 1.02, 0.56, v + k * 1.49),
          0.79,
          0.28,
          0.79,
          lot.yaw,
          0,
          pi / 2,
        )
    }
  }
  // Raised racks have two sloping rails and a set of tiled module faces.
  function panels(u: number, v: number, cols: number, rows: number) {
    const width = cols * 1.15,
      length = rows * 1.91,
      base = roof + 1.84
    const pointY = (t: number) => base - t * Math.tan(solarTilt)
    for (const t of [-length * 0.42, 0, length * 0.42]) {
      const h = pointY(t) - roof
      box(iron, u, roof + h - 0.13, v + t, width, 0.17, 0.16)
      for (const a of sides) box(iron, u + a * (width * 0.5 - 0.21), roof + h / 2, v + t, 0.14, h, 0.14)
    }
    box('#a3a8aa', u, base, v, width, 0.104, length / Math.cos(solarTilt), 0, solarTilt)
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const t = (i - (rows - 1) / 2) * 1.91
        box(
          j % 3 === 0 ? '#33475e' : '#364e67',
          u + (j - (cols - 1) / 2) * 1.15,
          pointY(t) + 0.071,
          v + t,
          1.095,
          0.03,
          1.846 / Math.cos(solarTilt),
          0,
          solarTilt,
        )
      }
  }
  // House-local U runs from the outside drive to the inner rooms. In a
  // paired compound the second house reverses this axis, including its gate.
  function wing(sign: number) {
    const width = inner - outer,
      mid = (sign * (inner + outer)) / 2,
      depth = front - rear
    const center = sign * entrance,
      carU = sign * drive
    box(sand, mid, roof / 2, (rear + front) / 2, width, roof, depth)
    box(stone, mid, 0.38, (rear + front) / 2, width + 0.19, 0.6, depth + 0.22)
    box(ivory, mid, floor, (rear + front) / 2, width + 0.33, 0.28, depth + 0.41)
    cap(mid, (rear + front) / 2, roof, width, depth)
    box('#c8b6a4', mid, roof + 0.27, (rear + front) / 2, width - 0.16, 0.12, depth - 0.16)
    for (const t of sides) {
      box(white, mid + (t * width) / 2, roof + 0.68, (rear + front) / 2, 0.27, 1.13, depth + 0.19)
      box(white, mid, roof + 0.68, (rear + front) / 2 + (t * depth) / 2, width, 1.13, 0.27)
    }
    // The party walls in the central slot of a paired compound are blind.
    // Wider outer alleys get kitchen vents, a landing and a screened window.
    for (const t of sides) {
      const edge = mid + (t * width) / 2
      const stack = rear + stackRatio * depth
      const blind = twin && t === sign
      const u = edge + t * 0.17
      function sideWindow(v: number, y: number, w: number, h: number) {
        box(iron, edge + t * 0.05, y, v, 0.11, h + 0.19, w + 0.17)
        box(glass, edge + t * 0.13, y, v, 0.072, h, w)
        box(white, edge + t * 0.23, y + h / 2 + 0.18, v, 0.61, 0.19, w + 0.43)
        box(ivory, edge + t * 0.19, y, v, 0.061, h, 0.069)
        box(ivory, edge + t * 0.19, y + 0.21 * h, v, 0.061, 0.067, w)
      }
      drum('#a4a090', u, roof / 2 + 0.36, stack, 0.169, roof + 0.41)
      for (const y of [1.22, 4.38, 7.52]) box(stone, edge + t * 0.114, y, stack, 0.29, 0.107, 0.26)
      if (blind) continue
      if (t === -sign) {
        sideWindow(rear + 2.31, 2.54, 1.32, 1.21)
        sideWindow(stack + 1.63, 3.38, 1.28, 2.52)
        sideWindow(front - 3.47, 5.97, 2.12, 1.97)
        // Side service entrance off the long paved drive.
        box(wood, u, 1.63, front - 2.75, 0.15, 2.59, 1.26)
        box(stone, edge + t * 0.59, 0.33, front - 2.75, 1.15, 0.35, 1.91)
        box(white, edge + t * 0.6, 3.16, front - 2.75, 1.33, 0.18, 2.12)
        panel('#b1aea0', edge + t * 1.05, 0.186, (yard + front) / 2, 1.72, front - yard)
      } else {
        sideWindow(stack - 1.25, 6.29, 1.31, 1.04)
        sideWindow(front - 4.55, 2.19, 3.21, 2.37)
        sideWindow(front - 4.55, 6.15, 2.58, 1.85)
        for (let i = 0; i < 6; i++)
          bush('#74965b', edge + t * 0.99, 0.81, front - 2.32 - i, 1.28, 1.48, 1.27)
      }
    }
    const doorX = sign * (inner - 2.12),
      drain = sign * (inner - 4.28)
    const kitchen = mid - sign * width * 0.23
    function rearWindow(u: number, y: number, v: number, w: number, h: number) {
      box(iron, u, y, v - 0.06, w + 0.18, h + 0.19, 0.17)
      box(glass, u, y, v - 0.16, w, h, 0.07)
      for (const t of sides) box(ivory, u + t * w * 0.17, y, v - 0.22, 0.066, h, 0.067)
      box(ivory, u, y + 0.24 * h, v - 0.21, w, 0.057, 0.072)
      box(white, u, y + h / 2 + 0.19, v - 0.29, w + 0.41, 0.22, 0.68)
    }
    if (extension) {
      box(ivory, mid, floor / 2, (yard + rear) / 2, width, floor, extension)
      box(stone, mid, floor - 0.071, (yard + rear) / 2, width + 0.25, 0.28, extension + 0.46)
      box(white, mid, floor + 0.41, yard - 0.13, width, 0.76, 0.27)
      for (const y of [floor + 0.93, floor + 1.24]) box(iron, mid, y, yard - 0.13, width, 0.06, 0.064)
      const n = Math.ceil(width / 2.3)
      for (let j = 0; j <= n; j++)
        box(iron, mid + (j / n - 0.5) * width, floor + 1.02, yard - 0.13, 0.066, 0.52, 0.066)
      for (const t of sides)
        box(white, mid + t * (width / 2 - 0.15), floor + 0.68, (rear + yard) / 2, 0.28, 1.21, extension)
      box(white, mid, roof - 0.19, rear - 0.72, width + 0.26, 0.24, 1.54)
      box(wood, doorX, floor + 1.43, rear - 0.086, 1.45, 2.63, 0.19)
      box(glass, doorX, floor + 1.69, rear - 0.19, 1.02, 1.69, 0.07)
    } else rearWindow(doorX, 6.48, rear, 1.15, 0.91)
    if (extension) {
      for (const t of sides) {
        for (let i = 0; i < 3; i++) {
          const u = mid + t * (width / 2 - 0.85 - i * 0.68)
          drum(trim, u, floor + 0.32, yard + 0.49, 0.6, 0.5)
          bush(i % 2 ? '#64864f' : '#798e49', u, floor + 0.94, yard + 0.49, 0.77, 1.02 + i * 0.18, 0.76)
        }
      }
    }
    // One utility door and a covered kitchen window serve the back court.
    box(wood, doorX, 1.59, yard - 0.086, 1.31, 2.61, 0.19)
    box(stone, doorX, 0.29, yard - 0.45, 1.8, 0.28, 0.92)
    box(white, doorX, 3.07, yard - 0.52, 1.91, 0.19, 1.15)
    rearWindow(kitchen, 2.04, yard, 2.38, 1.84)
    for (let j = 0; j < 4; j++) box(iron, kitchen, 1.39 + j * 0.38, yard - 0.29, 2.44, 0.043, 0.055)
    rearWindow(mid, 6.17, rear, twin ? 2.68 : 4.04, 2.16)
    rearWindow(kitchen, 6.42, rear, 1.84, 1.35)
    const gardenBay = mid + sign * (width * 0.062)
    if (sunroom || !twin) {
      const sz = Math.min(width * 0.238, 6.41)
      box(ivory, gardenBay, 2.08, yard - 0.63, sz, 3.76, 1.39)
      box(white, gardenBay, 3.88, yard - 0.71, sz + 0.43, 0.21, 1.83)
      rearWindow(gardenBay, 2.05, yard - 1.32, sz - 0.65, 2.69)
    } else rearWindow(gardenBay, 2.28, yard, 2.23, 1.66)
    if (!twin) {
      // A return from the upper rooms divides the long gallery into
      // discrete sections on the larger detached lots.
      if (extension) {
        const u = mid - sign * width * 0.358,
          span = width * 0.194
        box(sand, u, 6.09, (yard + rear) / 2, span, 3.71, extension)
        box(white, u, roof, (yard + rear) / 2, span + 0.28, 0.28, extension + 0.38)
        rearWindow(u, 6.27, yard, span * 0.72, 1.86)
      }
      rearWindow(mid + sign * width * 0.308, 2.13, yard, 3.52, 2.09)
      if (width > 40) {
        const x = mid + sign * width * 0.418
        rearWindow(x, 6.44, rear, 1.64, 1.23)
        box(stone, x, 1.33, yard - 0.13, 1.21, 2.09, 0.26)
        for (let k = 0; k < 5; k++) box(iron, x, 0.67 + k * 0.33, yard - 0.27, 1.09, 0.073, 0.06)
      }
      rearWindow(mid + sign * width * 0.276, 6.11, rear, 3.61, 2.06)
      rearWindow(mid - sign * width * 0.405, 2.29, yard, 2.69, 1.97)
    }
    drum('#9a9c95', drain, floor / 2, yard - 0.23, 0.17, floor)
    drum('#9a9c95', drain, (floor + roof) / 2, rear - 0.23, 0.17, roof - floor)
    if (extension) box('#9a9c95', drain, floor + 0.06, (rear + yard) / 2 - 0.23, 0.17, 0.17, extension)
    for (const t of [-1, 1]) {
      const ux = kitchen + t * (width < 17 ? 1.92 : 2.38)
      box(white, ux, 3.18, yard - 0.32, 1.04, 0.72, 0.55)
      b.add('drum', iron, ...point(ux, 3.18, yard - 0.63), 0.52, 0.095, 0.52, lot.yaw, pi / 2)
    }
    panel('#b7b2a4', mid, 0.179, (yard - end) / 2, width, end + yard - 0.27)
    for (let i = 0; i < 8; i++) {
      bush(
        i % 3 ? '#6c9050' : '#5b834e',
        mid + ((i - 3.5) * width) / 9,
        0.79,
        -end + 0.74,
        width * 0.12,
        1.24,
        0.88,
      )
    }
    // Outer drive and terrace. The inner aisle leads to the raised entrance.
    box(stone, carU, 0.178, (front + end) / 2, garage + 0.13, 0.093, end - front - 0.08)
    const driveW = garage - 0.25
    panel('#c5baab', carU, 0.231, (front + end) / 2, driveW, end - front - 0.16)
    for (const t of sides)
      panel(ivory, carU + t * (driveW / 2 - 0.27), 0.239, (front + end) / 2, 0.15, end - front - 0.18)
    for (let j = 0; j < 14; j++) panel('#958979', carU, 0.24, front + 1.99 * j, driveW, 0.064)
    box(
      twin ? white : ivory,
      carU,
      floor - 0.18,
      (front + carport) / 2,
      garage + 0.56,
      0.5,
      carport - front + 0.69,
    )
    box(wood, carU, floor - 0.46, (front + carport) / 2, garage - 0.27, 0.113, carport - front - 0.2)
    box(sand, carU, floor + 0.05, carport + 0.26, garage + 0.79, 0.16, 0.37)
    for (const t of sides) {
      column(carU + t * (garage / 2 - 0.24), carport - 0.14, floor - 0.31)
      box(
        white,
        carU + (t * garage) / 2,
        floor + 0.52,
        (front + carport) / 2,
        0.25,
        0.91,
        carport - front + 0.46,
      )
      windowBay(carU + t * garage * 0.215, 2.37, front, garage * 0.28, 2.11)
    }
    windowBay(carU, 6.02, front, garage * 0.59, 2.58)
    rail(carU, carport + 0.15, garage)
    car(carU + 0.53, front + 3.1)
    if (!twin) car(carU - 2.13, front + 3.1)
    // Garden-facing entrance with sidelights and a deep columned porch.
    const porch = twin ? 3.22 : 6.45,
      doorZ = front + 0.46
    box(white, center, roof / 2 + 0.28, front + 0.16, porch, roof, 0.54)
    box(wood, center, 2.04, doorZ, 0.56 * porch, 3.02, 0.23)
    box(iron, center, 2.04, doorZ + 0.13, 0.073, 3.06, 0.068)
    windowBay(center, 6.08, doorZ, porch * 0.67, 2.55)
    const porchFront = front + (twin ? 3.67 : 4.75)
    for (let j = 0; j < 4; j++) {
      const z = porchFront + 0.98 - j * 0.34
      box(
        j % 2 ? trim : ivory,
        center,
        0.17 + j * 0.076,
        (front + z) / 2,
        porch + 0.11,
        0.25 + j * 0.15,
        z - front,
      )
    }
    for (const t of sides) {
      box(brass, center + t * 0.14, 2.02, doorZ + 0.21, 0.067, 0.78, 0.083)
      column(center + t * (porch / 2 - 0.24), porchFront - 0.53, twin ? floor : roof + 0.54)
      if (!twin) {
        column(center + t * (porch / 2 - 0.24), porchFront - 1.58, roof + 0.54)
        box(glass, center + t * porch * 0.365, 2.15, doorZ + 0.14, 0.57, 2.69, 0.13)
      }
    }
    const capH = twin ? floor : roof + 0.55
    box(
      white,
      center,
      capH - 0.13,
      (front + porchFront) / 2,
      porch + 0.33,
      0.42,
      porchFront - front + 0.36,
    )
    cap(center, (front + porchFront) / 2, capH + 0.14, porch + 0.14, porchFront - front + 0.22)
    if (twin) {
      rail(center, porchFront, porch - 0.16)
      box(white, center, roof + 0.76, front + 0.31, porch + 0.32, 1.48, 0.93)
    } else {
      box(ivory, center, capH + 0.62, porchFront, porch + 0.45, 0.62, 0.59)
      box(white, center, capH + 0.99, porchFront, porch + 0.75, 0.21, 0.81)
    }
    // Two-level projecting bay windows on the lawn side. White villa bays
    // carry a hipped roof, paired houses have a low parapet and cream cornice.
    function rooms(u0: number, u1: number) {
      const u = (sign * (u0 + u1)) / 2,
        w = u1 - u0,
        face = front + (twin ? 2.29 : 2.97)
      box(twin ? ivory : white, u, roof / 2 + 0.16, (front + face) / 2, w, roof, face - front)
      const count = w > 11 ? 3 : 2
      for (let j = 0; j < count; j++) {
        const x = u + ((j - (count - 1) / 2) * w) / count
        const spacing = w / count
        for (const base of [0.57, floor]) {
          windowBay(x, base + 1.76, face, spacing * 0.58, 2.27)
          box(white, x, base + 3.08, face + 0.25, spacing * 0.68, 0.126, 0.71)
        }
        box(trim, x, 0.49, face + 0.79, spacing * 0.79, 0.57, 0.71)
        for (let k = -1; k <= 1; k++) {
          const a = x + k * spacing * 0.25
          bush(k === 1 ? '#71924e' : '#53784b', a, 0.96, face + 0.8, spacing * 0.38, 0.82, 0.72)
        }
        if (!twin) {
          box(iron, x, floor + 1.25, face + 0.42, spacing * 0.67, 0.066, 0.085)
          for (const t of sides)
            box(iron, x + t * spacing * 0.32, floor + 0.74, face + 0.42, 0.07, 1.04, 0.08)
        }
      }
      for (const side of sides)
        box(white, u + side * (w / 2 - 0.25), 4.15, face + 0.21, 0.55, 7.77, 0.57)
      for (const y of [0.49, floor, roof])
        box(twin ? sand : trim, u, y, face + 0.27, w + 0.34, 0.37, 0.73)
      cap(u, (front + face) / 2, roof + 0.27, w + 0.24, face - front + 0.83)
      if (!twin) hip(u, face - 2.67, w + 0.88, 7.14)
      else {
        box(white, u, roof + 0.87, face + 0.14, w + 0.29, 0.95, 0.33)
        box(white, u, roof + 1.34, face + 0.14, w + 0.49, 0.18, 0.56)
      }
    }
    rooms(entrance + porch / 2, inner)
    if (!twin) rooms(port, entrance - porch / 2)
    // One mumty per home, with a supply pipe and a rooftop water tank.
    const stair = sign * (inner - 2.78),
      stairZ = rear + 4.61
    box(ivory, stair, roof + 1.76, stairZ, 3.85, 3.02, 4.38)
    cap(stair, stairZ, roof + 3.32, 3.98, 4.5)
    box(wood, stair - sign * 0.81, roof + 1.48, stairZ + 2.22, 1.06, 2.41, 0.13)
    windowBay(stair + sign * 0.72, roof + 2.11, stairZ + 2.22, 1.18, 0.9)
    rearWindow(stair, roof + 2.26, stairZ - 2.18, 1.14, 0.72)
    if (roofTank) {
      drum('#9aa6a6', stair, roof + 4.39, stairZ, 1.86, 1.7)
      for (const h of [3.82, 4.88, 5.21]) drum('#606e74', stair, roof + h, stairZ, 1.94, 0.088)
      box(iron, stair - sign * 2.15, roof + 2.39, stairZ, 0.092, 4.17, 0.092)
      box(iron, stair - sign * 1.52, roof + 4.43, stairZ, 1.36, 0.09, 0.09)
    } else {
      const u = stair - sign * 1.12
      box(white, stair, roof + 4.16, stairZ, 2.81, 1.32, 3.04)
      box(stone, stair, roof + 4.9, stairZ, 3.07, 0.17, 3.27)
      box(iron, u, roof + 5.07, stairZ, 0.58, 0.14, 0.67)
    }
    const n = Math.min(9, Math.floor((width - 7) / 1.15))
    panels(sign * (outer + 1.13 + n * 0.575), rear + 6.14, n, rackRows)
    if (!twin) panels(sign * (inner - 10.1), rear + 6.14, 6, 7 - rackRows)
    // Roof paving joints and a second ventilator on the wider span.
    for (let i = 1; i < 5; i++) {
      panel('#b5a491', mid, roof + 0.337, rear + (depth * i) / 5, width - 0.47, 0.043)
      panel(
        '#b5a491',
        mid + width * (i / 5 - 0.5),
        roof + 0.337,
        (rear + front) / 2,
        0.049,
        depth - 0.47,
      )
    }
    if (!twin) {
      const u = sign * (inner - 5.53),
        z = front - 6.92
      box(stone, u, roof + 0.49, z, 2.39, 0.56, 2.87)
      box(glass, u, roof + 0.81, z, 2.21, 0.14, 2.64)
      for (const a of sides) box(white, u + a * 0.38, roof + 0.91, z, 0.064, 0.084, 2.69)
    }
    for (let i = 0; i < 3; i++) {
      const u = sign * (inner - 1.41),
        z = rear + 8.46 + i * 1.39
      box('#dfe0d8', u, roof + 0.88, z, 1.47, 1.12, 0.76)
      b.add('drum', iron, ...point(u, roof + 0.9, z + 0.424), 0.88, 0.115, 0.88, lot.yaw, pi / 2)
    }
    const hatch = sign * (outer + 3.79)
    box(stone, hatch, roof + 0.47, front - 4.47, 2.48, 0.49, 2.56)
    box(glass, hatch, roof + 0.75, front - 4.47, 2.27, 0.12, 2.34)
    for (const t of sides) box(white, hatch + t * 0.43, roof + 0.83, front - 4.47, 0.065, 0.1, 2.34)
    // Freestanding gate piers and a matching pair of sliding leaves.
    for (const t of sides) {
      const x = carU + t * (gate / 2 + 0.31)
      column(x, wall, 2.86)
      box('#fcdba4', x, 3.06, wall, 0.34, 0.44, 0.34)
      box(iron, x, 3.34, wall, 0.51, 0.14, 0.51)
      box(twin ? '#624538' : iron, carU + t * gate * 0.25, 1.39, wall, gate * 0.49, 2.26, 0.17)
      for (let j = 0; j < 7; j++)
        box(
          twin ? wood : '#60605b',
          carU + t * gate * 0.25,
          0.49 + j * 0.29,
          wall + 0.101,
          gate * 0.46,
          0.059,
          0.06,
        )
      box(brass, carU + t * 0.24, 1.41, wall + 0.17, 0.065, 0.66, 0.09)
    }
    box(
      ivory,
      sign * (-half + (drive - gate / 2 + half) / 2),
      1.22,
      wall,
      drive - gate / 2 + half - 0.18,
      2.14,
      0.37,
    )
  }
  box('#d2c4b4', 0, 0.09, 0, lot.w - 0.06, 0.14, lot.d - 0.06)
  box(ivory, 0, 1.17, -end + 0.19, lot.w - 0.16, 2.11, 0.29)
  for (const k of sides) {
    box(ivory, k * (half - 0.19), 1.18, (wall - end) / 2, 0.24, 2.13, wall + end)
    box(white, k * (half - 0.19), 2.28, (wall - end) / 2, 0.33, 0.13, wall + end)
  }
  if (twin) {
    wing(1)
    wing(-1)
  } else wing(mirror)
  const u0 = port + 0.46,
    u1 = twin ? -u0 : half - 1.18
  const gx = twin ? 0 : (mirror * (u0 + u1)) / 2,
    gz = (carport + wall) / 2
  const gw = u1 - u0,
    gd = wall - carport - 1.77
  box(grass, gx, 0.213, gz, gw, 0.082, gd)
  const gardenStart = gz - gd / 2
  for (let i = 0; i < 6; i++)
    panel('#86a65e', gx, 0.257, gardenStart + (gd * (i + 0.5)) / 6, gw - 0.1, gd / 12)
  if (twin) {
    // Concentric rounded rectangles keep a consistent width through all bends.
    const ex = gw / 2 - 2.29,
      ez = gd / 2 - 2.07,
      radius = Math.min(ex, ez) * 0.63
    function corner(i: number) {
      const angle = (Math.floor(i / 9) * pi) / 2,
        start = angle + pi / 4
      const x = (ex - radius) * Math.sign(Math.cos(start)),
        z = (ez - radius) * Math.sign(Math.sin(start))
      const a = angle + ((i % 9) * pi) / 16
      return (dr: number) =>
        point(gx + x + (radius + dr) * Math.cos(a), 0.278, gz + z + (radius + dr) * Math.sin(a))
    }
    for (let i = 0; i < 36; i++) {
      const a = corner(i),
        d = corner((i + 1) % 36)
      for (const [lo, hi, color] of [
        [-0.73, -0.61, stone],
        [-0.61, 0.61, '#e6cfad'],
        [0.61, 0.73, stone],
      ] as const)
        b.quad(a(lo), a(hi), d(hi), d(lo), color)
    }
    for (const k of sides) {
      const u = k * (ex - radius),
        length = gardenStart + 1.88 - (front + 4.53)
      panel('#d9c6ac', u, 0.283, front + 4.53 + length * 0.5, 1.23, length)
      panel(
        '#d9c6ac',
        (u + entrance * k) / 2,
        0.284,
        front + 4.68,
        Math.abs(entrance * k - u) + 1.23,
        1.22,
      )
    }
  } else {
    // Cross the motor court to the central porch, keeping the lawn uninterrupted.
    const u = (mirror * (port + entrance)) / 2
    box('#bbb19e', u, 0.207, front + 5.88, entrance - port + 3.15, 0.071, 2.16)
    for (let i = 0; i < 7; i++)
      panel(ivory, u, 0.25, front + 5.01 + i * 0.29, entrance - port + 3.14, 0.109)
    for (const k of sides) {
      panel('#dfc7a3', gx + k * (gw / 2 - 0.85), 0.277, gz, 1.04, gd - 1)
      panel('#dfc7a3', gx, 0.277, gz + k * (gd / 2 - 0.85), gw - 1.07, 1.04)
    }
  }
  // Plant the outer verges, leaving both vehicle aisles clear.
  for (const k of sides) {
    const border = gx + k * (gw / 2 - 0.31)
    for (let i = 0; i < 17; i++) {
      const t = gardenStart + 0.77 + (i * (gd - 1.54)) / 16
      bush(i % 3 ? '#628f44' : '#49754d', border, 0.54, t, 0.84, 0.67, gd / 13)
      if (i % 2) bush(k === 1 ? '#da826d' : '#b05869', border, 0.81, t, 0.52, 0.45, 0.63)
    }
    for (let j = 0; j < 3; j++) {
      const t = gz + (j - 1) * gd * 0.37
      if (j === 0) palm(border - k * 0.87, t)
      else tree(border - k * 0.67, t, 3.7 + r() * 1.64)
      lamp(border - k * 1.23, t + 1.75)
    }
    const x = k * (half - 1.18)
    box('#8e9d61', x, 0.22, gz, 0.96, 0.091, gd - 0.53)
    for (let j = 0; j < 6; j++) {
      const z = gardenStart + 1.86 + ((gd - 3.73) * j) / 5
      bush('#58814f', x, 1.04, z, 1.12, 1.82, 1.24)
    }
  }
  // The perimeter beds stop before the inward bends of the shared path.
  for (let j = 0; j < 19; j++) {
    const u = gx + gw * (j / 20 - 0.45),
      v = gz + gd / 2 - 0.32
    bush(j % 2 ? '#52794a' : '#609342', u, 0.59, v, gw / 15, 0.91, 0.67)
    if (j % 3 === 0) bush('#c06662', u, 0.94, v, 0.64, 0.45, 0.51)
  }
  if (!twin) {
    for (const a of sides) {
      const u = mirror * (entrance + a * 5.12)
      lamp(u, front + 6.83)
      drum(white, u, 0.51, front + 5, 1.14, 0.68)
      bush('#688549', u, 1.32, front + 5, 1.48, 1.73, 1.47)
    }
  }
  const start = drive + gate / 2 + 0.49,
    finish = twin ? -start : half - 0.22
  const wallWidth = finish - start,
    wallCenter = twin ? 0 : (mirror * (finish + start)) / 2
  box(sand, wallCenter, 0.82, wall, wallWidth, 1.4, 0.39)
  box(white, wallCenter, 1.56, wall, wallWidth, 0.13, 0.46)
  box(iron, wallCenter, 2.19, wall, wallWidth, 0.091, 0.1)
  const fences = Math.ceil(wallWidth / 3.7)
  for (let i = 0; i <= fences; i++) {
    const u = wallCenter - wallWidth / 2 + ((i + 0.06) * wallWidth) / (fences + 0.12)
    box(white, u, 1.34, wall, 0.41, 2.41, 0.46)
    box(stone, u, 2.54, wall, 0.58, 0.16, 0.61)
  }
  for (let i = 0; i < fences * 8; i++) {
    const u = wallCenter - wallWidth / 2 + ((i + 0.5) * wallWidth) / (fences * 8)
    box(iron, u, 1.89, wall, 0.062, 0.64, 0.065)
  }
  return { centres: twin ? [drive, -drive] : [drive * mirror], width: gate }
}
