import * as T from 'three'
import { city } from './cities'
import { Batch } from './geometry'

const models: Record<string, (b: Batch) => void> = {}
for (const mod of Object.values(
  import.meta.glob<Record<string, (b: Batch) => void>>('./blocks/*.ts', { eager: true }),
))
  Object.assign(models, mod)
export function landmarks(scene: T.Scene) {
  for (const place of city.landmarks) {
    const group = new T.Group(),
      b = new Batch()
    const build = models[place.model]
    if (!build) throw new Error('Missing landmark model ' + place.model)
    build(b)
    b.finish(group)
    group.position.set(place.x, 0, place.z)
    scene.add(group)
  }
}
