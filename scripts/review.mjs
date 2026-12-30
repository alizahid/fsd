import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const slug = process.argv[2] ?? 'faisalabad'
const city = read('cities/' + slug + '.json')
const path = 'public/cities/' + slug + '/'
const index = read(path + 'index.json')
const sheets = {}
const refs = city.aerialRegions ? read('surveys/' + slug + '/references.json') : {}
const baseline = city.doorBaseline ? read('surveys/' + slug + '/' + city.doorBaseline) : null
const lots = {}
const uncertain = new Set(
  city.aerialRegions
    ? read('surveys/' + slug + '/access.json').map(({ outline }) => outline.join(','))
    : [],
)
const blocks = city.blocks.map((b) => read('blocks/' + b + '.json'))
const outlines = new Set(blocks.flatMap((b) => (b.homes ?? []).map(([, p]) => p.join(','))))
for (const region of city.surveyRegions) {
  const aerial = city.aerialRegions?.includes(region)
    ? read('surveys/' + slug + '/' + region + '-aerial.json')
    : {}
  const doors = city.doorRegions?.includes(region)
    ? read('surveys/' + slug + '/' + region + '-doors.json')
    : null
  const houses = city.houseRegions?.includes(region)
    ? read('surveys/' + slug + '/' + region + '-houses.json')
    : null
  for (const [id, [style, note]] of Object.entries(read('surveys/' + slug + '/' + region + '.json'))) {
    const tile = read(path + id + '.json')
    if (tile.profile !== style || !index.survey[id]) throw new Error('Recompose ' + id)
    if (houses && (!houses[id] || (tile.h?.length && tile.designs?.length !== tile.b.length)))
      throw new Error('Refresh the house survey for ' + id)
    if (baseline && !baseline[id]?.every((index, j) => tile.doors?.[j] === index))
      throw new Error('Earlier house selections changed in ' + id)
    if (
      doors &&
      (tile.doors ?? []).join() !==
        doors[id]
          .slice(1)
          .map(([i]) => i)
          .join()
    )
      throw new Error('Refresh individual house designs for ' + id)
    sheets[id] = {
      aerial: aerial[id]?.[0],
      marks: aerial[id]?.slice(1) ?? [],
      reference: refs[id],
      style,
      note,
      region,
      parts: tile.b.length,
      ...index.survey[id],
      houses: houses?.[id],
      doorNote: doors?.[id][0],
      doorCount: tile.doors?.length,
      earlier: baseline?.[id].length,
      plottedDesigns: tile.doors?.filter((i) => outlines.has(tile.b[i][1].join(','))).length,
      sites: [],
      labels: [],
    }
  }
}
const sheet = (x, z) => sheets[Math.floor(x / 1000 + 0.5) + '_' + Math.floor(z / 1000 + 0.5)]
for (const p of [...city.landmarks, ...blocks.flatMap((b) => b.places)]) {
  const key = sheet(p.x, p.z)
  if (key) key.sites.push([p.name, p.model])
}
for (const block of blocks)
  for (const [, p, yaw] of block.homes ?? []) {
    const xs = p.filter((_, i) => i % 2 === 0),
      zs = p.filter((_, i) => i % 2 === 1)
    const centre = (a) => Math.round(a.reduce((s, v) => s + v, 0) / a.length / 1000)
    const x = centre(xs),
      z = centre(zs),
      id = x + '_' + z
    if (!sheets[id]) throw new Error('Home outside survey ' + id)
    const flagged = uncertain.delete(p.join(','))
    if (flagged) sheets[id].unconfirmed = (sheets[id].unconfirmed ?? 0) + 1
    ;(lots[id] ??= []).push([
      Number(flagged),
      +yaw.toFixed(4),
      ...p.map((v, i) => Math.round(10 * (v + 500 - (i % 2 ? z : x) * 1000)) / 10),
    ])
  }
if (uncertain.size) throw new Error('Re-run scripts/check-plots.py')
writeFileSync(path + 'plots.json', JSON.stringify(lots))
for (const [name, x, z] of city.districtLabels ?? []) {
  const group = sheet(x, z)
  if (group) group.labels.push(name)
}
for (const [name, x, z, k] of index.places) {
  const key = sheet(x, z)
  if (
    !key ||
    ![
      'town',
      'residential',
      'village',
      'suburb',
      'neighbourhood',
      'park',
      'university',
      'college',
      'railway_station',
      'mall',
      'factory',
    ].includes(k)
  )
    continue
  if (!key.labels.includes(name)) key.labels.push(name)
}
writeFileSync(
  path + 'sheets.json',
  JSON.stringify({ name: city.name, radius: city.radiusKm, origin: city.origin, sheets }),
)
