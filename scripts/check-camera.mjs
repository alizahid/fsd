import assert from 'node:assert/strict'
import * as T from 'three'
import { MapCamera, configure, pixel, top, wheelFactor } from '../src/navigation.ts'
import { surfacePicker } from '../src/picking.ts'

// Check against the renderer, including a CSS canvas offset and fractional DPR.
// Repeat at intermediate animation frames, not just the final camera pose.
let checks = 0
const center = { x: 0, y: 0 }
const pose = { x: 320, z: -240, focusY: 4, distance: 170, tilt: 0.8, yaw: 0.49 }
function make(v = pose, width = 1440, height = 900, pick) {
  const map = new MapCamera(v, 12500, pick)
  map.resize(width, height)
  return map
}
function check(map, point, p) {
  const camera = map.camera
  configure(camera, map.state, map.aspect)
  const v = point.clone().project(camera)
  const error = Math.hypot((v.x * map.width) / 2 - p.x, (-v.y * map.height) / 2 - p.y)
  assert(error < 0.0001, 'anchor moved ' + error + ' px at ' + JSON.stringify(map.state))
  checks++
}
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [978.5, 677.25],
]) {
  const rect = { width, height, left: 31.125, top: 33.75 }
  assert.deepEqual(
    pixel({ clientX: rect.left + width / 2, clientY: rect.top + height / 2 }, rect),
    center,
  )
  for (const tilt of [0.4, 0.92, 1.44, top]) {
    for (const distance of [35, 540, 2380, 4580, 17000]) {
      for (const yaw of [-2.81, 0, 1.88]) {
        for (const [sx, sy] of [
          [0, 0],
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ]) {
          const v = { ...pose, tilt, distance, yaw }
          const map = make(v, width, height)
          const p = { x: sx * width * 0.286, y: sy * height * 0.176 }
          const q = { x: p.x - width * 0.054, y: p.y + height * 0.041 }
          const grip = map.grab(p)
          check(map, grip.point, p)
          map.move(v, grip, q)
          check(map, grip.point, q)
          map.move(v, grip, p, { yaw: yaw + 0.48, tilt: tilt - 0.17 })
          check(map, grip.point, p)
          map.move(v, grip, q, { yaw: yaw - 0.29, distance: distance * 0.75 })
          check(map, grip.point, q)
          map.set(v)
          map.zoom(0.59, p)
          for (const dt of [8, 16, 28, 64, 20]) {
            map.step(dt, false)
            check(map, grip.point, p)
          }
          // The next wheel sample arrives before the last one settles.
          const next = map.grab(q)
          map.zoom(1.7, q)
          map.step(16, false)
          check(map, next.point, q)
          map.step(16, true)
          check(map, next.point, q)
        }
      }
    }
  }
}
// A real raised surface must be held, including inside an instanced model
// translated away from the origin. Test occlusion and depth clipping too.
const scene = new T.Scene()
const block = new T.Group()
block.position.set(320, 0, -240)
const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2)
mesh.castShadow = true
for (let i = 0; i < 2; i++)
  mesh.setMatrixAt(i, new T.Matrix4().makeScale(50, 5 + 10 * i, 50).setPosition(0, 2.5 + 5 * i, 0))
block.add(mesh)
scene.add(block)
scene.updateMatrixWorld()
const pick = surfacePicker(scene)
const roof = make(pose, 1440, 900, pick)
const grip = roof.grab(center)
assert(Math.abs(grip.point.y - 15) < 1e-4)
roof.zoom(0.2)
while (roof.step(16, false)) check(roof, grip.point, center)
check(roof, grip.point, center)
const ray = new T.Ray(new T.Vector3(320, 60, -240), new T.Vector3(0, -1, 0))
assert(!pick(ray, 0, 44))
assert.equal(pick(ray, 50, 60).y, 5)
// No jump or unbounded motion when the pointer crosses the skyline.
for (const tilt of [0.04, 0.1, 0.18, 0.31]) {
  const start = { ...pose, tilt, distance: 40 }
  const m = make(start)
  const g = m.grab(center)
  let last
  for (let y = -450; y <= 450; y += 2) {
    m.move(start, g, { x: -110, y })
    const { x, z, focusY } = m.state
    assert(Number.isFinite(x + z + focusY) && Math.hypot(x - start.x, z - start.z) < 200)
    if (last) assert(Math.hypot(x - last.x, z - last.z) < 2, 'discontinuous pan at horizon')
    last = { x, z }
  }
}
const flight = make()
flight.fly({ x: 4800, z: -5300, distance: 2000 })
flight.step(14, false)
const start = { ...flight.state }
const spot = { x: -124, y: 77 }
const point = flight.grab(spot).point
flight.zoom(0.75, spot)
flight.step(18, true)
assert.equal(flight.state.distance, start.distance * 0.75)
check(flight, point, spot)
for (const mode of [0, 1, 2])
  assert(Math.abs(wheelFactor(-15, mode, false, 900) * wheelFactor(15, mode, false, 900) - 1) < 1e-8)
console.log('Camera projection checks', checks)
