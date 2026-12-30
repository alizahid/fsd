import type { Tile, Frontage, RoofRoom } from './cities'

// Format 1. A line of JSON holds the less repetitive fields and the string
// labels. The remaining bytes are signed base-128 integers (zigzag encoding).
// Positions in the footprint stream are relative to the last vertex, while
// fitted rectangles and roof rooms use the building's first vertex as origin.
export function unpackTile(bytes: Uint8Array): Tile {
  let p = bytes.indexOf(10)
  if (p < 0) throw Error('Missing map tile header')
  const { labels, count, fronts, rooms, ...tile } = JSON.parse(
    new TextDecoder().decode(bytes.subarray(0, p++)),
  )
  function get() {
    let value = 0
    for (let shift = 0; shift <= 28 && p < bytes.length; shift += 7) {
      const byte = bytes[p++]
      value |= (byte & 127) << shift
      if (byte < 128) return (value >>> 1) ^ -(value & 1)
    }
    throw Error('Invalid map tile integer')
  }
  const last = [0, 0]
  const b: Tile['b'] = []
  for (let i = 0; i < count; i++) {
    const height = get() / 100,
      kind = get(),
      source = get()
    const size = get(),
      scale = size < 0 ? 1000 : 10
    const points = []
    for (let j = 0; j < Math.abs(size); j++) {
      const axis = j % 2
      const v = (Math.round(last[axis] * scale) + get()) / scale
      points.push(v)
      last[axis] = v
    }
    const row: Tile['b'][number] = [height, points, kind, source]
    if (labels[i] !== undefined) row.push(labels[i])
    b.push(row)
  }
  tile.b = b
  function rows<T extends Frontage | RoofRoom>(length: number, scales: number[], shortLength: number) {
    let index = 0
    const result: T[] = []
    for (let i = 0; i < length; i++) {
      const n = get()
      index += Math.abs(n) - 1
      const row = [index]
      const origin = b[index][1]
      const fields = n < 0 ? shortLength : scales.length
      for (let j = 0; j < fields; j++) {
        const scale = scales[j]
        const offset = scale < 0 ? Math.round(origin[-scale - 1] * 100) : 0
        row.push((get() + offset) / (scale < 0 ? 100 : scale))
      }
      result.push(row as T)
    }
    return result
  }
  if (fronts !== undefined) tile.h = rows<Frontage>(fronts, frontScales, 1)
  if (rooms !== undefined) tile.rooms = rows<RoofRoom>(rooms, roomScales, 4)
  if (p !== bytes.length) throw Error('Trailing map tile data')
  return tile
}

// Negative scales encode the X and Z offsets in centimetres.
export const frontScales = [10000, -1, -2, 10, 10, 100000, 10]
export const roomScales = [-1, -2, 100000, 100, -1, -2]
