import * as T from 'three'
import type { Pick } from './navigation'

// Pick once at the start of a gesture. A city block can contain tens of
// thousands of instanced parts. Reject distant instances in batch-local
// coordinates before running triangle tests on the few under the pointer.
export function surfacePicker(scene: T.Scene): Pick {
  const caster = new T.Raycaster()
  const inverse = new T.Matrix4(),
    local = new T.Ray(),
    transform = new T.Matrix4()
  const single = new T.Mesh()
  const hits: T.Intersection[] = []
  function instances(batch: T.InstancedMesh) {
    if (!batch.boundingSphere) batch.computeBoundingSphere()
    local.copy(caster.ray).applyMatrix4(inverse.copy(batch.matrixWorld).invert())
    if (!local.intersectsSphere(batch.boundingSphere!)) return
    const a = batch.instanceMatrix.array
    const { origin: o, direction: d } = local
    single.geometry = batch.geometry
    single.material = batch.material
    // Batch primitives all fit in the unit cube, centred at local zero.
    for (let j = 0; j < batch.count; j++) {
      const i = j * 16
      const x = a[i + 12] - o.x,
        y = a[i + 13] - o.y,
        z = a[i + 14] - o.z
      const along = x * d.x + y * d.y + z * d.z
      const dx = x - along * d.x,
        dy = y - along * d.y,
        dz = z - along * d.z
      const diameter2 =
        a[i] ** 2 +
        a[i + 1] ** 2 +
        a[i + 2] ** 2 +
        a[i + 4] ** 2 +
        a[i + 5] ** 2 +
        a[i + 6] ** 2 +
        a[i + 8] ** 2 +
        a[i + 9] ** 2 +
        a[i + 10] ** 2
      if (4 * (dx * dx + dy * dy + dz * dz) > diameter2) continue
      batch.getMatrixAt(j, transform)
      single.matrixWorld.multiplyMatrices(batch.matrixWorld, transform)
      single.raycast(caster, hits)
    }
  }
  return (ray, near, far) => {
    caster.ray.copy(ray)
    caster.near = near
    caster.far = far
    scene.traverseVisible((obj) => {
      if (!(obj instanceof T.Mesh) || !obj.castShadow) return
      if (obj instanceof T.InstancedMesh) instances(obj)
      else obj.raycast(caster, hits)
    })
    let nearest: T.Intersection | undefined
    for (const hit of hits) if (!nearest || hit.distance < nearest.distance) nearest = hit
    hits.length = 0
    return nearest?.point
  }
}
