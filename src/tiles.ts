import { districtDetails } from './districts'
import { homeHeight } from './housing/fringe'
import { Homes } from './housing/streets'
import { Gardens } from './housing'
import * as T from 'three'
import { city, base, type Tile, type Index, type Frontage, type Apron, type RoofRoom } from './cities'
import { Batch, tree, release, random } from './geometry'

import { Facades, decorate } from './buildings'
import { inside, reservations, streets } from './roads'
function build(tile: Tile, near: boolean, fronts: Map<number[], Frontage>) {
  const reserved = reservations(tile)
  const group = new T.Group(),
    ground = new Batch(),
    b = new Batch()
  for (const [kind, p] of tile.g) {
    ground.polygon(p, 0.025 + kind * 0.009, ['#a4bb6f', '#a8c97b', '#79babb'][kind])
    if (kind !== 0) continue
    const r = random(Math.round(p[0] * 9999)),
      xs = p.filter((_, i) => !(i % 2)),
      zs = p.filter((_, i) => i % 2)
    const x0 = Math.min(...xs),
      z0 = Math.min(...zs),
      w = Math.max(...xs) - x0,
      d = Math.max(...zs) - z0
    for (let i = 0; i < Math.min(2300, (w * d) / (near ? 149 : 340)); i++) {
      const x = x0 + r() * w,
        z = z0 + r() * d
      if (
        inside(p, x, z) &&
        !reserved(x, z) &&
        !tile.sites?.some(([kind, ring]) => kind !== 'burial' && inside(ring, x, z)) &&
        !city.landmarks.some((l) => Math.hypot(x - l.x, z - l.z) < (l.model === 'stadium' ? 102 : 28))
      )
        tree(b, x, z, 4 + r() * 7, r, false)
    }
  }
  districtDetails(ground, b, tile, near)
  streets(ground, b, tile, near, reserved)
  const facades = new Facades()
  for (const [i, [h, p, kind, source]] of tile.b.entries()) {
    const fit = fronts.get(p)
    if (near && fit?.length === 8) continue
    const house = !!fit
    facades.block(
      b,
      house ? homeHeight(h, source) : h,
      p,
      kind,
      house,
      tile.profile,
      tile.designs?.[i],
      tile.plans?.[i],
    )
  }
  facades.finish(group)
  for (const [x, z] of tile.t ?? []) {
    if (tile.sites?.some(([kind, ring]) => kind !== 'park' && kind !== 'burial' && inside(ring, x, z)))
      continue
    const r = random(Math.round(x * 7831 + z * 437))
    tree(b, x, z, 4 + r() * 6.6, r, near)
  }
  ground.finish(group, false)
  b.finish(group)
  return group
}

type Chunk = {
  fronts: Map<number[], Frontage>
  homes?: Homes
  data: Tile
  group: T.Group
  near: boolean
  aprons: Map<number, Apron>
  rooms: Map<number, RoofRoom>
  details: Map<string, T.Group>
}
// Decorate only 100 m blocks close to the camera. Drop GPU buffers on exit.
export class Districts {
  private gardens?: Gardens
  chunks = new Map<string, Chunk>()
  loading = new Set<string>()
  wanted = new Map<string, boolean>()
  available: Set<string>
  revision = 0
  last = ''
  constructor(
    private scene: T.Scene,
    index: Index,
    private render: () => void,
  ) {
    if (city.blocks?.includes('abdullah')) this.gardens = new Gardens(scene)
    this.available = new Set(index.tiles)
  }
  update(x: number, z: number, dist: number) {
    const key = [Math.round(x / 50), Math.round(z / 50), Math.round(dist / 50)].join()
    if (this.last === key) return
    this.revision++
    this.last = key
    // Keep nearby chunks warm when briefly crossing the overview threshold.
    if (dist >= 4000) return
    this.gardens?.update(x, z, dist)
    this.wanted.clear()
    const range = Math.min(3900, Math.max(460, dist * Math.max(1.65, (innerWidth / innerHeight) * 0.73)))
    const queue = []
    for (const id of this.available) {
      const [a, b] = id.split('_').map(Number)
      const dx = Math.max(0, Math.abs(x - a * 1000) - 500),
        dz = Math.max(0, Math.abs(z - b * 1000) - 500)
      const d = Math.hypot(dx, dz)
      if (d > range) continue
      this.wanted.set(id, d < 430 && dist < 800)
      if (!this.chunks.has(id) && !this.loading.has(id)) queue.push({ id, d })
    }
    for (const [id, chunk] of this.chunks) {
      if (!this.wanted.has(id)) {
        release(chunk.group)
        this.chunks.delete(id)
        continue
      }
      if (chunk.near !== this.wanted.get(id)) {
        release(chunk.group)
        chunk.near = !chunk.near
        chunk.group = build(chunk.data, chunk.near, chunk.fronts)
        chunk.homes = chunk.near ? new Homes(chunk.group, chunk.data) : undefined
        this.scene.add(chunk.group)
        chunk.details.clear()
      }
      if (chunk.near) this.detail(chunk, x, z, dist)
    }
    for (const { id } of queue.sort((a, b) => a.d - b.d).slice(0, Math.max(0, 4 - this.loading.size)))
      void this.load(id)
  }
  private async load(id: string) {
    this.loading.add(id)
    try {
      const res = await fetch(base + id + '.json')
      if (!res.ok) throw Error(res.statusText)
      const data: Tile = await res.json()
      if (!this.wanted.has(id)) return
      const near = this.wanted.get(id)!
      const fronts = new Map((data.h ?? []).map((f) => [data.b[f[0]][1], f] as const))
      const group = build(data, near, fronts)
      this.chunks.set(id, {
        fronts,
        homes: near ? new Homes(group, data) : undefined,
        data,
        group,
        near,
        aprons: new Map((data.aprons ?? []).map((row) => [row[0], row])),
        rooms: new Map((data.rooms ?? []).map((row) => [row[0], row])),
        details: new Map(),
      })
      this.scene.add(group)
    } catch (e) {
      this.available.delete(id)
      console.error('Could not load map tile', id, e)
      document.querySelector('#error')!.textContent = 'Part of the map failed to load. Reload to retry.'
    } finally {
      this.loading.delete(id)
      this.last = ''
      this.render()
    }
  }
  private detail(chunk: Chunk, x: number, z: number, dist: number) {
    chunk.homes?.update(x, z, dist)
    const needed = new Map<string, Batch>()
    const active = new Set<string>()
    const arrays = new Set(chunk.data.solar?.map(([idx]) => chunk.data.b[idx][1]))
    for (const [index, [h, p, kind, source, name]] of chunk.data.b.entries()) {
      const a = Math.round(p[0] / 100),
        b = Math.round(p[1] / 100),
        id = a + '_' + b + (dist < 470 ? 'd' : 'm')
      if (dist > 795 || Math.hypot(a * 100 - x, b * 100 - z) > Math.min(430, dist * 1.17 + 85)) continue
      const fit = chunk.fronts.get(p)
      if (fit?.length === 8) continue
      active.add(id)
      if (chunk.details.has(id)) continue
      if (!needed.has(id)) needed.set(id, new Batch())
      const house = !!fit
      decorate(
        needed.get(id)!,
        house ? homeHeight(h, source) : h,
        p,
        kind,
        dist < 470,
        name,
        fit?.[1],
        arrays.has(p),
        chunk.data.profile,
        chunk.data.designs?.[index],
        chunk.rooms.get(index),
        chunk.aprons.get(index),
        chunk.data.plans?.[index],
      )
    }
    for (const [id, b] of needed) {
      const group = new T.Group()
      b.finish(group)
      chunk.details.set(id, group)
      chunk.group.add(group)
    }
    for (const [id, g] of chunk.details)
      if (!active.has(id)) {
        release(g)
        chunk.details.delete(id)
      }
  }
}
