import { gardenWall, galleryRail, jambTiles, roofShade } from './elevations'
import { porchCrown, cornerBay, surround, veranda } from './bays'
import type { Lot } from './lot'
import { Batch, random } from '../geometry'
import { arch, frame, gate, mumty, flower, screen, type Design } from './craft'

// Narrow attached plots, including one-sided verandas, recessed upper
// galleries, corbelled fronts and deep walled yards. +Z is the street.
export function rowHouse(b: Batch, lot: Lot, look: Design, fine: boolean) {
  const { x, z, w, d, yaw, seed, floors } = lot
  const r = random(seed ^ 0x78430e1)
  const mirror = look.mirror ?? (r() < 0.5 ? 1 : -1)
  const f = frame(b, x, z, yaw, mirror)
  const { box, put } = f
  const { style, wall, wood, trim, iron, accent, variant } = look
  const period = style === 'c',
    modern = style === 'v',
    rural = style === 'y'
  const exposed = style === 'b' || rural
  const two = floors === 2
  const left = -w / 2,
    right = w / 2,
    front = d / 2,
    rear = -front
  const height = 3.18 + r() * 0.45 + (period ? 0.21 : modern ? 0.1 : 0)
  const top = floors * height
  const gateWidth = Math.min(w * 0.52, 3.3 + r() * 0.76)
  const entry = left + 0.26 + gateWidth / 2
  const spine = left + gateWidth + 0.53
  const span = right - spine,
    bay = spine + span * 0.5
  const garden = span >= 4.38 && d >= 12.7 && (modern || period || (style === 't' && variant % 2 === 1))
  const inset = Math.min(d * 0.34, (garden ? 3.84 : rural ? 3.4 : modern ? 2.2 : 1.38) + r() * 1.9)
  const outer = front - 0.34
  const lobby = front - inset
  const terrace = Math.min(d * 0.28, (period ? 1.54 : modern ? 2.08 : 1.02) + r() * 1.56)
  const openBay = rural || variant === 1 || (variant === 3 && !modern)
  const facade = openBay ? front - terrace : front - 0.51
  const well = d > 11 && w > 5.8 && variant % 2 === 0 ? Math.min(2.2, d * 0.11) : 0
  const back = rear + well
  const shade = ['#456072', '#435454', '#4b6768', '#3f4e57'][variant]
  const sill = period ? '#c99867' : trim
  const glazed = (u: number, y: number, v: number, width: number, h: number, bars = false) => {
    box(iron, u, y, v + 0.027, width + 0.13, h + 0.11, 0.112)
    box(shade, u, y, v + 0.1, width, h, 0.057)
    box(sill, u, y + h / 2 + 0.113, v + 0.137, width + 0.27, 0.13, 0.31)
    if (!fine) return
    box('#819998', u, y + 0.39 * h, v + 0.14, width - 0.046, h * 0.186, 0.038)
    const n = Math.min(5, Math.ceil(width / (look.detail % 2 ? 0.71 : 1.07)))
    if (look.detail % 3 === 1) box(iron, u, y + h * 0.244, v + 0.17, width, 0.048, 0.057)
    for (let j = 1; j < n; j++) box(trim, u + width * (j / n - 0.5), y, v + 0.17, 0.043, h, 0.05)
    box(trim, u, y - h / 2 - 0.09, v + 0.1, width + 0.2, 0.11, 0.23)
    if (bars)
      for (let j = 1; j < 7; j++) box(iron, u, y + h * (j / 7 - 0.5), v + 0.198, width, 0.028, 0.033)
  }
  // The L-shaped lower floor and the entry court are separate volumes.
  const floor = (u: number, width: number, y: number, v: number, color: string) => {
    box(color, u, y, (v + back) / 2, width, height, v - back)
    box(trim, u, y + height / 2 - 0.06, (v + back) / 2, width, 0.16, v - back + 0.04)
  }
  floor(0, w, height * 0.5, lobby, wall)
  box('#b8a394', 0, 0.095, front - inset / 2, w, 0.14, inset)
  const publicRoom = rural ? lobby : garden ? outer - 2.39 - 0.227 * variant : outer
  if (!rural) {
    box(wall, bay, height * 0.5, (lobby + publicRoom) / 2, span, height, publicRoom - lobby)
    if (garden) gardenWall(f, look, spine, right, outer, publicRoom, fine)
    if (fine && (variant === 0 || period))
      box(accent, bay, height * 0.49, publicRoom, span - 0.08, height * 0.974, 0.06)
  } else {
    box(wall, bay, 1.02, outer, span, 2.04, 0.21)
    box(trim, bay, 2.12, outer, span + 0.08, 0.17, 0.31)
    if (fine && span > 2.1) flower(f, bay, 0.17, front - 0.94, 1.38)
  }
  for (const k of [-1, 1]) {
    box(wall, k * (right - 0.09), height * 0.49, (lobby + outer) / 2, 0.18, height * 0.98, outer - lobby)
    box(
      variant % 2 ? trim : accent,
      entry + k * (gateWidth / 2 + 0.12),
      height * 0.48,
      outer,
      0.24,
      height * 0.96,
      0.36,
    )
  }
  box(trim, entry, height - 0.14, outer, gateWidth + 0.52, 0.29, 0.55)
  gate(f, look, entry, outer, gateWidth, Math.min(height - 0.49, 2.81), fine)
  box(wood, entry, 1.37, lobby + 0.045, Math.min(gateWidth - 0.14, 1.75), 2.64, 0.11)
  const groundX = garden ? bay + 0.607 : bay
  const glassWidth = Math.min(2.81, span * 0.62, garden ? span - 2.13 : span)
  glazed(groundX, 1.76, publicRoom, glassWidth, 1.51, true)
  if (garden) box(trim, spine, height * 0.5, outer - 0.097, 0.18, height, 0.364)
  if (fine) {
    if (!rural && look.detail !== 0) jambTiles(f, look, entry, outer + 0.207, gateWidth, height - 0.49)
    if (span >= 2.3) surround(f, look, groundX, 1.76, publicRoom, glassWidth, 1.51)
    if (garden || span > 5.43) {
      box(iron, spine + 0.69, 1.26, publicRoom + 0.046, 0.99, 2.52, 0.12)
      box(wood, spine + 0.69, 1.27, publicRoom + 0.12, 0.85, 2.33, 0.055)
      box('#e6bb71', spine + 1.01, 1.19, publicRoom + 0.16, 0.045, 0.38, 0.067)
    }
    box('#485759', spine - 0.155, 1.51, outer + 0.191, 0.29, 0.39, 0.115)
    box('#8da29b', spine - 0.155, 1.555, outer + 0.253, 0.2, 0.188, 0.031)
    if (!rural) {
      for (const side of [-1, 1]) {
        const u = entry + side * (gateWidth / 2 + 0.109)
        box(iron, u, 2.41, outer + 0.2, 0.163, 0.42, 0.086)
        box('#f8daa0', u, 2.42, outer + 0.254, 0.117, 0.324, 0.048)
      }
    }
  }
  if (two) {
    if (rural) box(wall, spine, height * 0.5, (outer + lobby) / 2, 0.18, height, outer - lobby)
    const divider = spine - left
    floor(left + divider / 2, divider, height * 1.5, front - terrace, wall)
    floor(bay, span, height * 1.5, facade, modern ? accent : wall)
    box(trim, 0, height - 0.058, front - terrace / 2, w, 0.238, terrace)
    glazed(entry, height + 1.32, front - terrace, Math.min(2.95, gateWidth * 0.81), 2.46)
    glazed(bay, height + 1.59, facade, Math.min(3.54, span * 0.633), 1.97, exposed)
    if (fine && span > 2.55 && !openBay)
      surround(f, look, bay, height + 1.59, facade, Math.min(3.54, span * 0.633), 1.97)
    const railWidth = openBay ? w - 0.35 : divider - 0.32
    const railCentre = left + (openBay ? w : divider) / 2
    const curved = galleryRail(f, look, railCentre, height + 0.054, front - 0.125, railWidth, fine)
    if (fine && railWidth > 2.57 && variant !== 2)
      flower(f, railCentre + railWidth * 0.32, height + 0.056, front - 0.576, 0.92)
    for (const k of [-1, 1])
      box(wall, (right - 0.083) * k, height + 0.57, front - terrace / 2, 0.166, 1.09, terrace)
    if (fine && !curved && look.detail >= 5 && railWidth > 2.58) {
      const u = railCentre - railWidth * 0.239
      box('#9a6041', u, height + 0.736, front - 0.281, 1.03, 0.243, 0.308)
      for (let i = -2; i <= 2; i++) {
        const at = u + i * 0.2
        put('bush', i % 2 ? '#486338' : '#74904b', at, height + 0.959, front - 0.167, 0.33, 0.38, 0.33)
        put(
          'ball',
          i % 2 ? '#d67882' : '#ffffd5',
          at,
          height + 1.049,
          front - 0.039,
          0.142,
          0.131,
          0.126,
        )
      }
    }
    if (fine && openBay && !period && !modern && span > 2.27 && look.detail !== 0) {
      veranda(f, look, bay, front, span - 0.05, terrace, height)
    }
    if (fine && !openBay && span > 2.61 && (style === 't' || modern || style === 'b')) {
      // Stagger the stair blade above the parapet and around the upper bay.
      const u = right - 0.296
      const high = top + (look.detail % 2 ? 0.67 : 1.25)
      box(accent, u, high / 2, front - 0.204, 0.441, high, 0.471)
      for (let j = 0; j < 17; j++)
        box(
          j % 3 === 1 ? wood : accent,
          u,
          ((j + 0.5) * high) / 17,
          front + 0.059,
          0.434,
          high / 17 - 0.023,
          0.071,
        )
      box(trim, u, high + 0.052, front - 0.201, 0.543, 0.108, 0.596)
      box(trim, bay, height - 0.079, front - 0.214, span, 0.182, 0.61)
      if (!modern) box(accent, bay, top + 0.21, front - 0.381, span, 0.294, 0.76)
    }
    if (period) {
      // Moulded capitals carry a curved portico over the terrace.
      const pitch = gateWidth + 0.11
      for (const k of [-1, 1]) {
        const u = entry + (k * pitch) / 2
        put(variant % 2 ? 'box' : 'drum', trim, u, height + 1.61, front - 0.25, 0.31, 3.21, 0.31)
        for (const y of [0.29, 2.62]) box(sill, u, height + y, front - 0.25, 0.438, 0.235, 0.438)
      }
      if (fine && variant === 1 && pitch > 3) {
        put('drum', trim, entry, height + 1.57, front - 0.25, 0.192, 3.14, 0.192)
        for (const k of [-1, 1])
          arch(f, trim, entry + k * pitch * 0.25, height + 2.652, front - 0.26, pitch / 2, 0.495, 0.15)
      } else if (fine && variant !== 2)
        arch(f, trim, entry, height + 2.61, front - 0.26, pitch, 0.69, 0.209)
      else box(trim, entry, top - 0.28, front - 0.218, pitch + 0.165, 0.41, 0.253)
      box(trim, entry, top + 0.018, front - terrace / 2, pitch + 0.44, 0.29, terrace + 0.04)
      box(sill, entry, top + 0.207, front - 0.178, pitch + 0.52, 0.095, 0.3)
    } else if (modern) {
      const frameWidth = openBay ? w : span
      const mid = openBay ? 0 : bay
      for (const k of [-1, 1])
        box(
          trim,
          mid + k * (frameWidth / 2 - 0.136),
          height * 1.56,
          front - 0.223,
          0.27,
          height * 1.15,
          0.435,
        )
      box(trim, mid, top + 0.24, front - 0.38, frameWidth, 0.36, 0.76)
      if (fine && w > 5.5)
        for (let i = 0; i < 4; i++)
          box(wood, left + 0.26 + i * 0.155, height * 1.55, front - 0.32, 0.071, height * 0.93, 0.21)
    } else if (variant === 2) {
      for (let i = 0; i < (fine ? 7 : 2); i++) {
        const t = i / (fine ? 6 : 1)
        box(wood, entry + gateWidth * (t - 0.5), top - 0.09, front - terrace / 2, 0.094, 0.193, terrace)
      }
      box(iron, entry, top - 0.152, front - 0.123, gateWidth + 0.19, 0.187, 0.19)
    }
  } else if (!rural) {
    box(trim, 0, top - 0.07, front - inset / 2, w, 0.219, inset)
    if (fine && variant !== 1) porchCrown(f, look, entry, top, outer, gateWidth + 0.34)
    else if (fine) screen(f, look, entry, top + 0.04, outer, gateWidth, true)
  }
  // End the parapets at the true front of each wing, with a raised screen
  // on a subset of the narrow terraces. Leave the open court uncovered.
  const first = two ? front - terrace : rural ? lobby : front
  const second = two ? facade : first
  const ledge = exposed ? wall : trim
  for (const [u, a] of [
    [left + 0.093, first],
    [right - 0.093, second],
  ]) {
    box(wall, u, top + 0.38, (a + back) / 2, 0.186, 0.766, a - back)
    box(ledge, u, top + 0.79, (a + back) / 2, 0.198, 0.088, a - back)
  }
  box(ledge, 0, top + 0.36, back + 0.091, w, 0.73, 0.18)
  if (!two && !rural) {
    box(wall, bay, top + 0.39, first - 0.178, span, 0.76, 0.18)
  } else {
    box(ledge, entry, top + 0.36, first - 0.108, gateWidth + 0.51, 0.73, 0.19)
    box(wall, bay, top + 0.38, second - 0.1, span, 0.76, 0.18)
    if (second - first > 0.11)
      box(wall, spine, top + 0.36, (first + second) / 2, 0.16, 0.73, second - first)
  }
  if (fine && look.detail % 3 === 1 && second - back > 4.8) {
    // Short jali privacy panel overlooking the adjoining terrace.
    const x = right - 0.121
    for (let j = 0; j < 6; j++) box(wall, x, top + 1.26, second - 0.19 - j * 0.446, 0.155, 0.94, 0.14)
    for (let j = 0; j < 4; j++) box(ledge, x, top + 1 + j * 0.232, second - 1.287, 0.2, 0.084, 2.47)
  }
  if (fine && span > 2.6 && look.detail >= 3 && (two || !rural)) {
    const u = right - 0.58
    for (const k of [-1, 1]) box(ledge, u + k * 0.283, top + 0.86, second - 0.153, 0.108, 0.47, 0.235)
    box(accent, u, top + 0.875, second - 0.153, 0.469, 0.375, 0.179)
    box(trim, u, top + 1.134, second - 0.153, 0.79, 0.112, 0.281)
  }
  // Finish exposed party walls at the slab and add a service court,
  // washing line, meters, ventilators and rainwater downpipes.
  if (well) {
    box('#aa9481', 0, 0.093, rear + well / 2, w, 0.16, well)
    box(wall, 0, 1.18, rear + 0.1, w, 2.36, 0.2)
    for (const k of [-1, 1]) box(wall, k * (right - 0.095), 1.18, rear + well / 2, 0.19, 2.36, well)
  }
  const rearOpen = well > 0 || look.walls?.[1] !== '0'
  if (rearOpen) box(iron, -w * 0.17, 2.29, back, 0.85, 0.63, 0.103)
  if (two && rearOpen) box(shade, w * 0.17, top - 1.61, back, 1.3, 1.36, 0.106)
  if (fine) {
    for (const k of [-1, 1]) {
      box('#ad9d8e', k * right, height - 0.12, (lobby + back) / 2, 0.061, 0.172, lobby - back)
      const exposure = look.walls?.[k * mirror === -1 ? 0 : 2]
      if (exposure === '0') continue
      if (exposure === '2' && Math.min(lobby, first, second, -back) > 1.13) {
        const side = k * mirror
        cornerBay(
          frame(
            b,
            x + Math.cos(yaw) * side * right,
            z - Math.sin(yaw) * side * right,
            yaw + (side * Math.PI) / 2,
          ),
          look,
          top,
        )
        continue
      }
      box('#665f59', k * right, top * 0.5, back + 0.68, 0.095, top, 0.086)
      if (exposed && d > 8) {
        for (let j = 0; j < 7; j++)
          box(
            '#a6634b',
            k * right,
            top - 0.38 - j * 0.16,
            back + 0.29 + j * 0.071,
            0.031,
            0.108,
            0.372 + (j % 2) * 0.238,
          )
      }
      if (k === 1 || variant === 1) {
        box('#4a5552', k * right, top - 0.87, back + 1.88, 0.05, 0.39, 0.83)
        box(trim, k * right, top - 0.607, back + 1.88, 0.133, 0.091, 1.02)
      }
    }
    if (well && w > 6.6) {
      // A separate back door and two steps face the recessed service yard.
      const u = right - 1.02
      box(trim, u, 1.303, back - 0.065, 1.157, 2.41, 0.175)
      box(iron, u, 1.267, back - 0.153, 0.953, 2.261, 0.084)
      for (let i = -2; i <= 2; i++) box(wood, u + i * 0.166, 1.197, back - 0.209, 0.145, 1.832, 0.039)
      box('#b4925e', u + 0.32, 1.34, back - 0.252, 0.057, 0.245, 0.071)
      box(trim, u, 0.268, back - 0.309, 1.19, 0.224, 0.628)
      box('#ab9f93', u, 0.205, back - 0.785, 1.19, 0.095, 0.339)
      for (let i = -1; i <= 1; i++) box(trim, u, 2.232 + i * 0.061, back - 0.223, 0.792, 0.026, 0.036)
    }
    box('#827970', left + 0.37, top * 0.5, back - 0.043, 0.079, top, 0.08)
    if (two && rearOpen) {
      box(trim, w * 0.17, top - 0.868, back - 0.158, 1.56, 0.14, 0.41)
      box(iron, w * 0.17, top - 1.61, back - 0.067, 0.064, 1.36, 0.05)
      for (let j = -2; j <= 2; j++)
        box(iron, w * 0.17, top - 1.61 + j * 0.21, back - 0.096, 1.3, 0.03, 0.027)
      if (well && w > 6) {
        box('#e7dfcd', -w * 0.22, top - 1.335, back - 0.196, 1.07, 0.73, 0.43)
        for (let j = -2; j <= 2; j++)
          box('#817b74', -w * 0.22, top - 1.335 + j * 0.109, back - 0.417, 0.9, 0.033, 0.027)
      }
    }
  }
  if (fine && w > 7 && first - back > 9) {
    // Joint lines across the cement roof.
    const depth = first - back - 0.43
    const n = Math.ceil(depth / 3.6)
    for (let j = 1; j < n; j++)
      box('#c4b5a1', 0, top + 0.024, back + 0.21 + (j * depth) / n, w - 0.414, 0.012, 0.022)
    for (let i = -1; i <= 1; i++)
      box('#c4b5a1', i * w * 0.25, top + 0.024, (first + back) * 0.5, 0.022, 0.012, depth)
  }
  if (fine && first - back > 8.8 && w > 5.8 && (look.detail === 2 || look.detail === 6)) {
    // A woven charpai on the open roof, clear of the stair and washing line.
    const u = left + 1.83,
      v = first - 1.31
    const rope = look.detail === 2 ? '#ccae79' : '#768f87'
    for (const i of [-1, 1]) {
      for (const j of [-1, 1])
        put('drum', wood, u + i * 0.936, top + 0.267, v + j * 0.425, 0.113, 0.495, 0.113)
      box(wood, u + i * 0.929, top + 0.416, v, 0.077, 0.099, 0.91)
      box(wood, u, top + 0.416, v + i * 0.414, 1.93, 0.094, 0.08)
    }
    box(rope, u, top + 0.424, v, 1.832, 0.048, 0.776)
    for (let i = -6; i <= 6; i++)
      box(i % 3 ? '#f1d497' : '#a85139', u + i * 0.133, top + 0.46, v, 0.057, 0.022, 0.806)
    box('#efe2c2', u + 0.608, top + 0.529, v, 0.366, 0.129, 0.643)
  }
  if (fine && w > 6.3 && first - back > 8.85 && look.detail === 3 && variant !== 1)
    roofShade(f, look, left + 2.11, top, first - 1.695)
  const k = Math.min(1, (first - back - 0.46) / 3.78, (w - 0.59) / 3.38)
  if (k > 0.72 && d > 6.7 && seed % 9 !== 1) {
    const centre = left + 0.29 + 1.69 * k
    mumty(f, look, centre, top, back + 0.27 + 1.89 * k, k, fine, seed % 4 !== 1)
  } else if (d > 6.4) put('drum', '#e6d7ba', left + 1.18, top + 0.64, back + 1.13, 1.17, 1.28, 1.17)
  if (w > 6.35 && second - back > 5.2 && seed % 5 < 3) {
    const n = Math.min(5, Math.floor((w - 3.99) / 1.06))
    for (let j = 0; j < n; j++) {
      const u = right - 0.941 - j * 1.068
      put('box', '#29445a', u, top + 0.96, back + 2.31, 1.025, 0.089, 2.15, 0, 0.256)
      if (fine) {
        for (const v of [-1, 1])
          box(iron, u, top + 0.47 - v * 0.11, back + 2.31 + v * 0.83, 0.073, 0.94 - v * 0.22, 0.077)
        for (let i = -2; i <= 2; i++)
          box('#839aa4', u, top + 1.013 - i * 0.092, back + 2.31 + i * 0.349, 1.026, 0.014, 0.019)
      }
    }
  } else if (fine && d > 9 && w > 5.65) {
    const t = right - 1.02
    for (const j of [-1, 1]) box(iron, t, top + 0.88, back + 3 + j * 1.57, 0.046, 1.76, 0.046)
    box(iron, t, top + 1.74, back + 3, 0.024, 0.024, 3.14)
    for (let i = 0; i < 3; i++)
      box(['#fbf2d9', '#817da1', '#bd5c45'][i], t, top + 1.36, back + 2.1 + i * 0.81, 0.05, 0.76, 0.59)
  }
  return { centres: [entry * mirror], width: gateWidth }
}
