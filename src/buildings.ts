import { domesticWall, streetEdge } from './housing/fringe'
import * as T from 'three'
import { Batch, paint, random } from './geometry'
import { sign } from './signs'
import { design, frame, mumty, roofYard } from './housing/craft'
import type { Tile, RoofRoom, Apron } from './cities'
import { inside } from './roads'

// Render the whole street elevation at every level of detail. One repeating bay
// per style keeps windows visible on the skyline without thousands of meshes.
const walls = [
  '#edb57e',
  '#f6ce94',
  '#f2c5a6',
  '#f5dfbf',
  '#e6aa87',
  '#c88366',
  '#f7e5c8',
  '#d4c4a5',
  '#f5ddad',
  '#a6cdc4',
  '#ccaaa3',
  '#f5ebd4',
  '#edbc72',
  '#aec5cc',
  '#edd4c8',
]
const roofs = [
  '#d0b3a7',
  '#bdbcb8',
  '#d8bdb1',
  '#bd9581',
  '#b8b5ae',
  '#afb4b3',
  '#c6a28c',
  '#dccab8',
  '#c99d8c',
  '#e3d1b8',
]
const awnings = ['#c75137', '#358b92', '#af6453', '#4c7698', '#f3b543', '#478360', '#b74039', '#e6dfcf']
const pick = (a: string[], r: () => number) => a[Math.floor(r() * a.length)]
const materials = new Map<number, T.MeshStandardMaterial>()
function elevation(style: number) {
  if (materials.has(style)) return materials.get(style)!
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')!
  function fill(col: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = col
    ctx.fillRect(x, y, w, h)
  }
  fill('#ffffff', 0, 0, 256, 128)
  fill('#ede8e1', 0, 0, 256, 9)
  fill('#d6cabc', 0, 10, 256, 4)
  fill('#d5c8bc', 0, 122, 256, 6)
  if (style === 3) {
    fill('#e2e9ec', 0, 0, 256, 128)
    for (let j = 0; j < 256; j += 8) fill('#b9bec2', j, 0, 1.2, 128)
    fill('#697f85', 0, 15, 256, 21)
    for (let j = 0; j < 256; j += 24) fill('#dde3e1', j, 15, 3, 21)
    fill('#c9cbce', 0, 103, 256, 25)
  } else {
    for (let i = 0; i < 2; i++) {
      const w = style === 2 ? 108 : style === 4 ? 67 : i ? 56 : 73,
        x = 64 - w / 2 + 128 * i,
        h = style === 2 ? 76 : 61
      fill('#e5dacb', x - 6, 28, w + 12, h + 11)
      fill('#444a54', x, 28, w, h)
      fill('#6f909d', x + 4, 34, w - 8, h - 11)
      fill('#86a6b2', x + 5, 35, w - 10, h * 0.43)
      fill('#53626e', x + w * 0.5 - 1, 28, 3, h)
      fill('#eff2ee', x + w * 0.5 + 1, 28, 2, h)
      fill('#ecefe9', x, 43, w, 2)
      fill('#cbc2b9', x - 6, 28 + h, w + 12, 4)
      fill('#fffefa', x - 8, 28 + h + 4, w + 16, 5)
      if (style === 2) for (let j = 1; j < 4; j++) fill('#bfcac9', x + (w * j) / 4, 28, 2, h)
      if (style === 1 && !i) {
        fill('#79929b', x - 10, 88, w + 20, 14)
        for (let j = x - 10; j < x + w + 10; j += 9) fill('#e9ede1', j, 88, 2, 14)
        fill('#fff9f0', x - 12, 103, w + 24, 7)
      }
    }
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.95,
    shadowSide: T.BackSide,
  })
  materials.set(style, mat)
  return mat
}

type Wall = { xyz: number[]; rgb: number[]; uv: number[]; idx: number[] }
export class Facades {
  styles = new Map<number, Wall>()
  block(
    b: Batch,
    h: number,
    p: number[],
    kind = 1,
    house = false,
    profile?: Tile['profile'],
    code?: string,
    plan?: string,
  ) {
    const r = random(Math.round(p[0] * 15093 + p[1] * 7987))
    const rural = profile === 'fields' || profile === 'village'
    const dense = profile === 'lanes' || profile === 'works'
    const exposed = house && r() < (rural ? 0.68 : dense ? 0.4 : 0.1)
    const base =
      kind === 3
        ? pick(['#dbc5a6', '#e4d3c2', '#c0c9cc', '#c8bbac'], r)
        : kind === 4
          ? '#f7dfbd'
          : house
            ? exposed
              ? pick(['#b77457', '#ba7b60', '#cc9579', '#ba8166', '#c2805d'], r)
              : pick(['#e1d2bc', '#efe2c9', '#d1b08c', '#d3c9bf', '#e3ddd1', '#c79174'], r)
            : pick(walls, r)
    const finish =
      house && code ? design(code, Math.round(p[0] * 19337 + p[1] * 3779) >>> 0, plan) : undefined
    const roof = kind === 3 ? pick(['#7491a7', '#b4c0c6', '#99acaf', '#bb8f79'], r) : pick(roofs, r)
    b.polygon(p, h, roof)
    if (!this.styles.has(kind)) this.styles.set(kind, { xyz: [], rgb: [], uv: [], idx: [] })
    const { xyz, rgb, uv, idx } = this.styles.get(kind)!
    const floors = kind === 3 ? 1 : Math.max(1, Math.round(h / 3.4))
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length,
        x = p[i],
        z = p[i + 1],
        u = p[j],
        v = p[j + 1]
      const n = xyz.length / 3,
        w = Math.hypot(u - x, v - z)
      if (w < 0.02) continue
      xyz.push(x, 0, z, u, 0, v, x, h, z, u, h, v)
      const { r: red, g, b: blue } = paint(finish?.wall ?? base)
      for (const light of [0.59, 0.59, 1, 1]) rgb.push(red * light, g * light, blue * light)
      const columns = w < 1.6 ? 0 : Math.max(0.5, Math.round(w / (kind === 3 ? 5 : 3.15)) * 0.5)
      if (house) uv.push(0, 0.75, 0, 0.75, 0, 0.75, 0, 0.75)
      else uv.push(0, 0, columns, 0, 0, floors, columns, floors)
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
    }
  }
  finish(group: T.Group) {
    for (const [style, part] of this.styles) {
      const geo = new T.BufferGeometry()
      geo.setIndex(part.idx)
      for (const [name, attr, size] of [
        ['position', part.xyz, 3],
        ['color', part.rgb, 3],
        ['uv', part.uv, 2],
      ] as const)
        geo.setAttribute(name, new T.Float32BufferAttribute(attr, size))
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, elevation(style))
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)
    }
  }
}

export function decorate(
  b: Batch,
  h: number,
  p: number[],
  kind = 1,
  near = true,
  name?: string,
  streetBearing?: number,
  covered = false,
  profile?: Tile['profile'],
  code?: string,
  room?: RoofRoom,
  apron?: Apron,
  plan?: string,
) {
  const street = streetBearing !== undefined ? streetEdge(p, streetBearing) : undefined
  const r = random(Math.round(p[0] * 19337 + p[1] * 3779))
  const floors = Math.max(1, Math.round(h / 3.4)),
    floor = h / floors
  const seed = Math.round(p[0] * 19337 + p[1] * 3779) >>> 0
  const look = streetBearing === undefined ? undefined : design(code, seed, plan)
  const trim = look?.trim ?? pick(['#fff4dc', '#f4ebdc', '#faf5ea', '#dcded8'], r)
  let x = 0,
    z = 0,
    angle = 0,
    longest = 0,
    front = 0
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length,
      a = p[i],
      d = p[i + 1],
      dx = p[j] - a,
      dz = p[j + 1] - d,
      len = Math.hypot(dx, dz),
      yaw = Math.atan2(-dz, dx)
    x += a
    z += d
    if (len > longest) {
      angle = yaw
      longest = len
      front = i
    }
    if (len < 0.75) continue
    const mx = a + dx / 2,
      mz = d + dz / 2
    b.box(trim, mx, h + 0.14, mz, len + 0.13, 0.44, 0.25, yaw)
    if (len < 2.8) continue
    // At neighbourhood scale keep the street side legible without repeating
    // windows around the entire outline. Other edges stay closed.
    if (!near) {
      if (street?.i === i) {
        const band = Math.min(len, 16)
        const w = Math.min(3.91, band * (len < 5.7 ? 0.51 : 0.44))
        const offset = look?.mirror ? -look.mirror * ((band - w) / 2 - 0.37) : band * 0.22
        const x = mx + offset * Math.cos(street.angle),
          z = mz - offset * Math.sin(street.angle)
        b.box(look?.iron ?? '#604536', x, 1.36, z, w, 2.72, 0.29, yaw)
        b.box(trim, x, 2.84, z, w + 0.32, 0.19, 1.12, yaw)
        if (h > 5) {
          b.box('#485c61', mx, h * 0.74, mz, Math.min(4.4, len * 0.64), 1.93, 0.18, yaw)
          b.box(trim, mx, h * 0.52, mz, Math.min(5.1, len * 0.87), 0.38, 1.47, yaw)
        }
      }
      continue
    }
    if (streetBearing !== undefined) {
      if (street && look && len >= 2.8) {
        const outward = inside(p, mx + 0.04 * Math.sin(yaw), mz + 0.04 * Math.cos(yaw))
          ? yaw + Math.PI
          : yaw
        domesticWall(
          b,
          { i, x: mx, z: mz, len, angle: outward },
          street,
          h,
          trim,
          r,
          look,
          apron?.[1] === i ? apron[2] : 0,
          seed,
        )
      }
    } else if (kind === 2) {
      const n = Math.max(1, Math.min(12, Math.round(len / 4.3)))
      const color = pick(awnings, r)
      for (let j = 0; j < n; j++) {
        const u = a + (dx * (j + 0.5)) / n,
          v = d + (dz * (j + 0.5)) / n,
          w = len / n
        b.box('#3b515c', u, 1.22, v, w * 0.85, 2.36, 0.15, yaw)
        b.box(j % 3 ? color : pick(awnings, r), u, 2.72, v, w * 0.95, 0.68, 0.47, yaw)
        b.box(j % 2 ? trim : color, u, 2.36, v, w * 0.98, 0.15, 1.54, yaw)
        b.box('#b1bcc1', u, 1.2, v, 0.068, 2.24, 0.24, yaw)
      }
      b.box(trim, mx, floor - 0.1, mz, len + 0.1, 0.25, 0.7, yaw)
    } else if (kind === 1 && len > 4) {
      const along = 0.25 + r() * 0.44
      const px = a + dx * along,
        pz = d + dz * along
      b.box(r() > 0.4 ? '#685441' : '#525458', px, 1.37, pz, Math.min(3.3, len * 0.45), 2.72, 0.21, yaw)
      b.box(trim, px, 2.91, pz, Math.min(3.65, len * 0.51), 0.22, 0.83, yaw)
      if (floors > 1 && r() > 0.43) {
        b.box(trim, mx, floor + 0.12, mz, len * 0.75, 0.29, 1.41, yaw)
        b.box('#879899', mx, floor + 0.55, mz, len * 0.74, 0.54, 1.29, yaw)
        b.box(trim, mx, floor + 0.87, mz, len * 0.75, 0.09, 1.39, yaw)
      }
    } else if (kind === 4) {
      b.box(trim, mx, h - 0.58, mz, len + 0.12, 0.26, 0.82, yaw)
      for (let j = 0; j < len; j += 4.1)
        b.box(trim, a + (dx * j) / len, h * 0.49, d + (dz * j) / len, 0.42, h * 0.98, 0.54, yaw)
    } else if (kind === 3 && len > 9) {
      b.box('#717e85', mx, 2, mz, 4.5, 4, 0.42, yaw)
      b.box(trim, mx, 4.25, mz, 5, 0.25, 1.8, yaw)
    }
  }
  if (name && near && longest >= 4) {
    const j = (front + 2) % p.length,
      x = (p[front] + p[j]) / 2,
      z = (p[front + 1] + p[j + 1]) / 2
    const yaw = angle + (inside(p, x + 0.12 * Math.sin(angle), z + 0.12 * Math.cos(angle)) ? Math.PI : 0)
    const w = Math.min(longest * 0.9, Math.max(4, name.length * 0.57)),
      y = kind === 2 ? 2.91 : Math.min(h - 0.47, 4.5)
    const tx = x + 0.46 * Math.sin(yaw),
      tz = z + 0.46 * Math.cos(yaw)
    const paint = kind === 4 ? '#355675' : kind === 5 ? '#14735a' : r() > 0.5 ? '#a9432e' : '#214654'
    b.box(paint, tx, y, tz, w, 0.98, 0.18, yaw)
    sign(
      b,
      name,
      tx + 0.09 * Math.sin(yaw),
      y,
      tz + 0.09 * Math.cos(yaw),
      w,
      0.97,
      yaw,
      paint,
      '#fffdea',
    )
  }
  if (covered) return
  if (look && code) {
    if (room) {
      const [, u, v, a, k, spareX, spareZ] = room
      const roof = frame(b, u, v, a)
      if (seed % 9 !== 0) {
        const yard = spareX !== undefined && spareZ !== undefined
        mumty(roof, look, 0, h, 0, k, near, seed % 5 < 3 && !(yard && look.detail === 3))
        if (yard) roofYard(frame(b, spareX, spareZ, a), look, h, near)
      } else {
        roofYard(roof, { ...look, detail: k === 1 ? 0 : 3 }, h, near)
      }
    }
    return
  }
  x /= p.length / 2
  z /= p.length / 2
  if (!inside(p, x, z) || longest < 4.4) return
  const c = Math.cos(angle),
    s = Math.sin(angle)
  function rooftop(dx: number, dz: number) {
    return [x + c * dx + s * dz, z - s * dx + c * dz] as const
  }
  function fits(w: number, l: number) {
    return [w, -w].every((a) => [l, -l].every((d) => inside(p, ...rooftop(a / 2, d / 2))))
  }
  if (kind === 3 && profile === 'works' && near && fits(9, 8)) {
    for (let i = -1; i <= 1; i++) {
      const [u, v] = rooftop(i * 2.87, 1.7)
      b.add('drum', '#687880', u, h + 1.11, v, 0.97, 1.84, 0.97)
      b.add('cone', '#d7d4c6', u, h + 2.23, v, 1.61, 0.58, 1.61)
    }
  }
  if (kind === 3) {
    const w = Math.min(60, longest * 0.74)
    for (let j = -4; j <= 4; j++) {
      const [ax, az] = rooftop(0, j * 5)
      if (inside(p, ...rooftop(-w / 2, j * 5)) && inside(p, ...rooftop(w / 2, j * 5))) {
        b.add('box', '#a3b1b7', ax - s * 1.17, h + 0.48, az - c * 1.17, w, 0.18, 2.53, angle, -0.31)
        b.add('box', '#ccd3d3', ax + s * 1.17, h + 0.48, az + c * 1.17, w, 0.18, 2.53, angle, 0.31)
        b.box('#e4ede7', ax, h + 0.94, az, w, 0.17, 0.36, angle)
      }
    }
    return
  }
  if (kind === 5 && fits(5, 5)) {
    b.add('drum', trim, x, h + 1, z, 4.6, 2, 4.6)
    b.add('bush', '#66aa91', x, h + 2.1, z, 5.2, 4.8, 5.2)
    b.add('cone', '#d9a445', x, h + 4.8, z, 0.64, 2, 0.64)
    b.add('drum', trim, p[0], h + 2, p[1], 1.6, 8.1, 1.6)
    b.add('drum', '#68a393', p[0], h + 5.8, p[1], 2.16, 0.66, 2.16)
    b.add('cone', '#67a68b', p[0], h + 7.7, p[1], 1.74, 3, 1.74)
    return
  }
  if (!fits(3.3, 3)) return
  let h0 = h
  if (r() < 0.63) {
    b.box(pick(['#ccb69d', '#ddc1a6', '#ebe2d4', '#d2a791'], r), x, h + 0.99, z, 3.28, 2, 2.84, angle)
    b.box(trim, x, h + 2, z, 3.54, 0.22, 3.07, angle)
    h0 += 2.1
    if (r() < 0.61) b.add('drum', r() < 0.33 ? '#439db3' : '#eeeadc', x, h0 + 0.76, z, 1.4, 1.52, 1.4)
  } else {
    const span = fits(6, 3) ? 2 : 1
    for (let i = -span; i <= span; i++)
      for (let j = 0; j < 2; j++) {
        const [a, d] = rooftop(i * 1.12, j * 1.26 - 0.61)
        b.add('box', '#375575', a, h + 0.6 - j * 0.22, d, 1.05, 0.16, 1.19, angle, 0.18)
      }
  }
  if (near && fits(7.2, 5)) {
    const [a, d] = rooftop(-2.6, 1)
    b.box('#eeeae2', a, h + 0.46, d, 1.4, 0.92, 1.31, angle)
    b.add('drum', '#787d7a', a, h + 0.94, d, 0.95, 0.04, 0.95)
    if (r() < 0.27) {
      const [px, pz] = rooftop(2.4, -1.2)
      b.add('drum', '#82786f', px, h + 0.74, pz, 0.12, 1.4, 0.12)
      b.add('drum', '#f3f2ec', px, h + 1.41, pz, 1.37, 0.16, 1.37, angle, 0.81)
    }
  }
}
