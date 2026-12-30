export type Street = [string, number, number]
export interface Place {
  name: string
  model: string
  x: number
  z: number
  height: number
  distance: number
  yaw: number
  tilt?: number
  focusY?: number
  aliases?: string[]
}
export interface City {
  name: string
  native: string
  region: string
  radiusKm: number
  origin: [number, number]
  landmarks: Place[]
  streets: Street[]
  districtLabels?: Street[]
  marketRadius?: number
  sentinel?: string
  blocks?: string[]
  placeOrder?: string[]
  lowRiseHomes?: boolean
  details?: Record<string, number[]>
  neighborhoods?: Record<string, number[]>
  collections?: Record<string, string>
  tours?: Record<string, Array<Partial<Place> & { model: string; id?: string; title?: string }>>
}
const configs = import.meta.glob<City>('../cities/*.json', { eager: true, import: 'default' })
export const cities = Object.fromEntries(
  Object.entries(configs).map(([name, c]) => [name.split('/').pop()!.split('.')[0], c]),
)
const requested = new URLSearchParams(location.search).get('city') || ''
export const slug = Object.hasOwn(cities, requested) ? requested : 'faisalabad'
export const city = cities[slug]
const blocks = import.meta.glob<{ places: Place[]; masks: number[][]; treeMasks?: number[][] }>(
  '../blocks/*.json',
  { eager: true, import: 'default' },
)
export const areas = (city.blocks ?? []).map((key) => blocks['../blocks/' + key + '.json'])
const additions = areas.flatMap((a) => a.places)
const order = city.placeOrder ?? []
const rank = (p: Place) => (order.includes(p.model) ? order.indexOf(p.model) : order.length)
city.landmarks = [...city.landmarks, ...additions].sort((a, b) => rank(a) - rank(b))
export const base = '/cities/' + slug + '/'
export type Index = {
  tiles: string[]
  roads: Street[]
  counts: { osm: number; ms: number; google: number; msExtra: number; meshes: number; canopy: number }
  places: [string, number, number, string, string][]
  cuts: number[][]
  boundary: number[]
  heights: { mapped: number; temporal: number; fallback: number }
}
// Building index, outward bearing to nearest mapped street, optional fitted rectangle and clear entrance depth.
export type Frontage =
  [number, number] | [number, number, number, number, number, number, number, number]
// A roof-room clearance box fitted to a nonrectangular footprint.
export type Apron = [building: number, edge: number, depth: number]
export type RoofRoom = [
  building: number,
  x: number,
  z: number,
  yaw: number,
  scale: number,
  spareX?: number,
  spareZ?: number,
]
export type Tile = {
  designs?: string
  // Per building, style + bay + metalwork + roof detail + gate side + finish, then wall exposure.
  plans?: string[]
  doors?: number[]
  rooms?: RoofRoom[]
  aprons?: Apron[]
  profile?: 'lanes' | 'garden' | 'campus' | 'fields' | 'works' | 'mixed' | 'village'
  sites?: [string, number[], number[]][]
  surfaces?: ['earth' | 'green' | 'path' | 'court', number[]][]
  beds?: [number, number, number, number][]
  solar?: [number, number[]][]
  h?: Frontage[]
  r: [number, number[], number[]?, number?, number?][]
  t: number[][]
  b: [number, number[], number, number, string?][]
  g: [number, number[]][]
}
