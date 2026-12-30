import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { zipSync, unzipSync } from 'fflate'
import assert from 'node:assert/strict'

const files = {}
let total = 0
for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!path.isFile()) continue
  const file = join(path.parentPath, path.name)
  const name = relative('dist', file).replaceAll('\\', '/')
  const bytes = readFileSync(file)
  total += bytes.length
  files[name] = [bytes, { level: /\.(bin|webp|woff2)$/.test(name) ? 0 : 9 }]
}
for (const name of ['index.html', 'blocks.html', '_headers']) assert(files[name], name)
const archive = zipSync(files)
const restored = unzipSync(archive)
for (const [name, [bytes]] of Object.entries(files)) assert(bytes.equals(restored[name]), name)
writeFileSync('city-atlas.zip', archive)
console.log(
  Object.keys(files).length +
    ' files, ' +
    (total / 1e6).toFixed(2) +
    ' MB static site, ' +
    (archive.length / 1e6).toFixed(2) +
    ' MB in city-atlas.zip',
)
