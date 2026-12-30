import { type Design, type Frame, screen } from './craft'

// Shallow bowed balcony above the entrance. Each rail follows the slab,
// with the outer posts sharing the end positions of the side returns.
export function galleryRail(
  f: Frame,
  look: Design,
  x: number,
  y: number,
  z: number,
  w: number,
  fine: boolean,
) {
  const curved =
    w > 2.7 &&
    w < 7.8 &&
    ((look.style === 'o' && look.variant < 2) ||
      (look.style === 't' && look.variant === 2) ||
      (look.style === 'c' && look.variant === 3))
  if (!curved || !fine) {
    screen(f, look, x, y, z, w, fine)
    return false
  }
  const { put, box } = f
  const { trim, accent, iron } = look
  const steel = look.style === 't' ? '#abb7b6' : iron
  const n = w > 5 ? 10 : 8
  const sag = Math.min(0.379, w * 0.106)
  const point = (j: number) => {
    const t = (j * 2) / n - 1
    return [x + t * w * 0.5, z + sag * (1 - t * t)]
  }
  for (let j = 0; j <= n; j++) {
    const [u, v] = point(j)
    put('drum', steel, u, y + 0.466, v, 0.066, 0.952, 0.066)
    put('drum', trim, u, y + 0.088, v, 0.118, 0.136, 0.118)
    if (j % 2 === 0) put('ball', '#bc904c', u, y + 0.76, v, 0.107, 0.127, 0.107)
    if (!j) continue
    const [a, b] = point(j - 1)
    const yaw = Math.atan2(b - v, u - a)
    const mid = (a + u) / 2,
      end = (b + v) / 2,
      length = Math.hypot(u - a, v - b) + 0.017
    // Rectangular tread strips overlap the straight edge of the floor.
    box(trim, mid, y - 0.12, (z + end) * 0.5 - 0.029, w / n + 0.002, 0.205, end - z + 0.127)
    put('box', accent, mid, y - 0.098, end + 0.027, length, 0.19, 0.105, yaw)
    put('box', trim, mid, y - 0.215, end + 0.041, length, 0.052, 0.131, yaw)
    for (const line of [0.27, 0.45, 0.63, 0.944])
      put('box', steel, mid, y + line, end, length, line > 0.9 ? 0.081 : 0.034, 0.056, yaw)
  }
  return true
}

// A narrow tiled entrance return is visible even on an attached plot.
// Avoid the bell, electric meter and lamp at the centre of each pier.
export function jambTiles(f: Frame, look: Design, x: number, z: number, w: number, h: number) {
  if (w < 1.97 || look.style === 'y' || look.style === 'p') return
  const { box, put } = f
  const check = look.style === 'b' || (look.style === 'o' && look.detail % 2 === 0)
  const stone = look.style === 'v' || look.style === 't'
  const light = look.trim
  const deep = check ? '#964633' : look.accent
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 + 0.119)
    box(deep, u, 1.052, z, 0.227, 1.875, 0.056)
    if (check) {
      for (let j = 0; j < 8; j++) {
        const pos = u + (j % 2 ? -0.057 : 0.057)
        box(light, pos, 0.26 + j * 0.229, z + 0.036, 0.108, 0.207, 0.032)
      }
    } else if (stone) {
      for (let j = 0; j < 6; j++)
        box(
          j % 3 === look.variant % 3 ? light : look.wood,
          u,
          0.29 + j * 0.296,
          z + 0.036,
          0.222,
          0.236,
          0.041,
        )
    } else {
      box(light, u, 1.06, z + 0.04, 0.136, 1.6, 0.081)
      for (let j = 0; j < 3; j++)
        put('box', '#ab7f45', u, 0.486 + j * 0.564, z + 0.094, 0.12, 0.12, 0.047, 0, 0, Math.PI / 4)
    }
    box(light, u, 0.225, z + 0.047, 0.235, 0.134, 0.074)
    box(light, u, Math.min(h - 0.17, 1.99), z + 0.048, 0.235, 0.09, 0.084)
  }
}

// Shaded open-air sitting space at the upper end of a walled terrace.
// Keep the service side free for the stair room, water tank and wiring.
export function roofShade(f: Frame, look: Design, x: number, y: number, z: number) {
  const { box, put } = f
  const { iron, wood, trim } = look
  const canvas = look.style === 'b' ? '#9e5440' : look.style === 'v' ? '#646862' : '#46786f'
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      box(iron, x + side * 1.37, y + 1.129, z + end * 0.977, 0.069, 2.25, 0.071)
      box(trim, x + side * 1.37, y + 0.119, z + end * 0.977, 0.184, 0.232, 0.181)
    }
    box(iron, x, y + 2.247, z + side * 0.977, 2.96, 0.079, 0.083)
    put('box', iron, x, y + 2.394, z + side * 0.509, 2.98, 0.075, 1.158, 0, side * 0.286)
    put('box', canvas, x, y + 2.451, z + side * 0.509, 3.048, 0.042, 1.158, 0, side * 0.286)
    box(canvas, x, y + 2.179, z + side * 1.047, 3.048, 0.191, 0.056)
  }
  box(iron, x, y + 2.613, z, 3.09, 0.084, 0.098)
  for (let j = -3; j <= 3; j++) box(wood, x, y + 0.471, z + j * 0.123, 2.01, 0.063, 0.107)
  for (const side of [-1, 1]) {
    box(wood, x + side * 0.929, y + 0.252, z, 0.088, 0.458, 0.889)
    box(trim, x + side * 0.738, y + 0.599, z, 0.472, 0.179, 0.683)
  }
}

// Recess the main room to leave a usable court alongside the driveway.
// All landscaping and the pedestrian entrance stay within the fitted lot.
export function gardenWall(
  f: Frame,
  look: Design,
  left: number,
  right: number,
  street: number,
  recess: number,
  fine: boolean,
) {
  const { box, put } = f
  const { trim, accent, iron, wood, variant } = look
  const door = left + 0.67
  const start = door + 0.714
  const end = right - 0.18
  const n = Math.max(1, Math.round((end - start) / 2.55))
  const span = (end - start) / n
  const level = look.style === 'c' ? 1.17 : 0.89
  const steel = variant % 2 === 0
  const depth = street - recess
  box('#ddd0bf', door, 0.196, street - depth / 2, 1.205, 0.048, depth + 0.424)
  box('#8ca760', (start + end) / 2, 0.19, street - depth / 2, end - start, 0.058, depth)
  box(iron, door, 1.209, street, 1.121, 2.126, 0.117)
  box(trim, door, 2.42, street, 1.56, 0.167, 0.541)
  for (const u of [door - 0.57, door + 0.57]) {
    box(accent, u, 1.22, street, 0.185, 2.417, 0.342)
  }
  if (fine) {
    for (let i = -3; i <= 3; i++) box(wood, door + i * 0.124, 1.221, street + 0.069, 0.106, 1.967, 0.061)
    box('#ccaa69', door + 0.303, 1.234, street + 0.127, 0.042, 0.504, 0.068)
    for (let i = 0; i < 5; i++)
      box('#9f9587', door, 0.224, street - i * depth * 0.2, 1.207, 0.012, 0.027)
    box(iron, door + 0.497, 1.683, street + 0.189, 0.108, 0.292, 0.057)
  }
  for (let j = 0; j < n; j++) {
    const mid = start + (j + 0.5) * span
    box(accent, mid, level / 2, street, span, level, 0.18)
    box(trim, mid, level + 0.044, street, span, 0.089, 0.28)
    if (fine) {
      if (steel) {
        for (let m = 1; m < 5; m++) box(iron, mid, level + 0.077 + 0.164 * m, street, span, 0.038, 0.066)
        box(iron, mid, level + 0.408, street, 0.064, 0.691, 0.073)
      } else {
        for (let m = 1; m < 8; m++)
          box(wood, mid + ((m - 4) * span) / 8, level + 0.384, street, span / 13, 0.567, 0.076)
        box(iron, mid, level + 0.714, street, span, 0.08, 0.082)
      }
      const shade = j % 2 ? '#7d954d' : '#506f42'
      const v = street - depth * 0.41
      for (let m = -1; m <= 1; m++) {
        const x = mid + m * span * 0.239
        put('bush', shade, x, 0.629, v, 0.685, 0.957, 0.649)
        put('bush', '#739252', x, 0.961, v, 0.478, 0.524, 0.466)
        if (look.detail % 2)
          put('ball', m ? '#b34454' : '#fff1ba', x, 1.17, v + 0.13, 0.151, 0.183, 0.137)
      }
      for (let m = 0; m < 3; m++)
        box(look.wall, mid, 0.304 + m * 0.203, street + 0.107, span - 0.266, 0.039, 0.047)
    }
  }
  for (let j = 1; j <= n; j++) {
    const u = start + span * j
    box(look.wall, u, 1.038, street, 0.267, 2.02, 0.309)
    box(trim, u, 2.035, street, 0.345, 0.152, 0.36)
    if (fine) {
      box(iron, u, 1.721, street + 0.197, 0.14, 0.31, 0.109)
      box('#ffe7b0', u, 1.717, street + 0.257, 0.119, 0.244, 0.072)
    }
  }
}
