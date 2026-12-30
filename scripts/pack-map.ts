import { createHash } from 'node:crypto'
import { cpSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { deepStrictEqual } from 'node:assert'
import sharp from 'sharp'
import type { Tile } from '../src/cities'
import { unpackTile, frontScales, roomScales } from '../src/tile-codec'

function pack(tile: Tile) {
  const { b, h, rooms, ...metadata } = tile
  const labels: Record<number, string> = {}
  const body: number[] = []
  function put(n: number) {
    if (!Number.isInteger(n) || n !== (n | 0)) throw Error('Invalid map integer')
    let v = ((n << 1) ^ (n >> 31)) >>> 0
    while (v >= 128) {
      body.push((v & 127) | 128)
      v >>>= 7
    }
    body.push(v)
  }
  const last = [0, 0]
  b.forEach(([height, points, kind, source, label], i) => {
    if (label !== undefined) labels[i] = label
    put(Math.round(height * 100))
    put(kind)
    put(source)
    const scale = points.every((v) => Math.round(v * 10) / 10 === v) ? 10 : 1000
    put(scale === 10 ? points.length : -points.length)
    points.forEach((v, j) => {
      const axis = j % 2
      put(Math.round(v * scale) - Math.round(last[axis] * scale))
      last[axis] = v
    })
  })
  function rows(records: number[][], scales: number[]) {
    let previous = 0
    for (const [index, ...values] of records) {
      if (index < previous) throw Error('Out of order house plans')
      put((index - previous + 1) * (values.length < scales.length ? -1 : 1))
      previous = index
      values.forEach((v, j) => {
        const scale = scales[j]
        put(
          scale < 0
            ? Math.round(v * 100) - Math.round(b[index][1][-scale - 1] * 100)
            : Math.round(v * scale),
        )
      })
    }
  }
  if (h) rows(h, frontScales)
  if (rooms) rows(rooms, roomScales)
  const header = JSON.stringify({
    ...metadata,
    labels,
    count: b.length,
    fronts: h?.length,
    rooms: rooms?.length,
  })
  const bytes = Buffer.concat([Buffer.from(header + '\n'), Buffer.from(body)])
  // Fail the build instead of rounding away a change in survey precision.
  // Match JSON serialization, which canonicalizes -0 to 0.
  deepStrictEqual(unpackTile(bytes), JSON.parse(JSON.stringify(tile)))
  return bytes
}

export async function packageMap(out: string) {
  for (const name of readdirSync('public')) {
    if (name !== 'cities' && !name.startsWith('.'))
      cpSync(join('public', name), join(out, name), { recursive: true })
  }
  for (const file of readdirSync('cities').filter((n) => n.endsWith('.json'))) {
    const slug = file.slice(0, -5)
    const source = join('public/cities', slug)
    const output = join(out, 'assets/maps', slug)
    const directory = join(out, 'cities', slug)
    mkdirSync(output, { recursive: true })
    mkdirSync(directory, { recursive: true })
    const manifest: Record<string, string> = {}
    let size = 0
    function emit(name: string, data: Buffer, ext: string) {
      const hash = createHash('sha256').update(data).digest('hex').slice(0, 16)
      const dest = name.replace(/\.[^.]+$/, '') + '-' + hash + '.' + ext
      manifest[name] = dest
      writeFileSync(join(output, dest), data)
      size += data.length
    }
    const index = JSON.parse(readFileSync(join(source, 'index.json'), 'utf8'))
    for (const id of index.tiles) {
      const name = id + '.json'
      try {
        const tile = JSON.parse(readFileSync(join(source, name), 'utf8'))
        emit(name, gzipSync(pack(tile), { level: 9 }), 'bin')
      } catch (error) {
        throw Error('Could not pack ' + name + ': ' + String(error).slice(0, 450), { cause: error })
      }
    }
    const files = readdirSync(source)
    for (const name of ['index.json', 'sheets.json', 'plots.json']) {
      if (files.includes(name))
        emit(name, gzipSync(readFileSync(join(source, name)), { level: 9 }), 'bin')
    }
    for (const [name, width, quality] of [
      ['land.webp', 1120, 61],
      ['atlas.webp', 3072, 74],
      ['overview.png', 520, 78],
    ] as const) {
      if (files.includes(name))
        emit(
          name,
          await sharp(join(source, name))
            .resize({ width, withoutEnlargement: true })
            .webp({ quality })
            .toBuffer(),
          'webp',
        )
    }
    writeFileSync(join(directory, 'manifest-v1.json'), JSON.stringify(manifest))
    console.log(
      slug,
      index.tiles.length + ' verified tiles, ' + (size / 1e6).toFixed(2) + ' MB of map assets',
    )
  }
}
