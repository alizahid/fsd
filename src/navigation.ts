import { MathUtils, PerspectiveCamera, Raycaster, Vector2, Vector3, type Ray } from 'three'

export type Pose = { x: number; z: number; tilt: number; yaw: number; distance: number; focusY: number }
export type Pixel = { x: number; y: number }
export type Viewport = { width: number; height: number }
export type Pick = (ray: Ray, near: number, far: number) => Vector3 | undefined
export const top = Math.PI / 2 - 0.00001
const slope = Math.tan((37 * Math.PI) / 360)
const { clamp, smoothstep } = MathUtils
const centre = { x: 0, y: 0 }
const keys = ['x', 'z', 'distance', 'focusY', 'yaw', 'tilt'] as const

// The renderer and all input rays use this one camera model. Looking straight
// down uses a longer lens to approach a plan without changing the map scale.
export function configure(camera: PerspectiveCamera, pose: Pose, aspect: number) {
  const { x, z, focusY, distance, yaw } = pose
  const tilt = pose.tilt + (top - pose.tilt) * smoothstep(distance, 2200, 5050)
  const lift = 1 + 19 * clamp((tilt - 1.38) / (top - 1.38), 0, 1) ** 3
  const depth = distance * lift
  camera.aspect = aspect
  camera.fov = MathUtils.radToDeg(2 * Math.atan(slope / lift))
  camera.near = Math.max(0.35, depth - distance * 0.85 - Math.min(50, (lift - 1) * 20))
  camera.far = depth + 4 * distance + 160
  camera.updateProjectionMatrix()
  camera.rotation.set(-tilt, yaw, 0, 'YXZ')
  camera.position.set(x, focusY, z)
  camera.translateZ(depth)
  camera.updateMatrixWorld()
  return { depth, lift, tilt }
}

// CSS pixels relative to the canvas centre. Only WebGL needs device pixels.
export function pixel(
  client: { clientX: number; clientY: number },
  rect: Viewport & { left: number; top: number },
) {
  return {
    x: client.clientX - rect.left - rect.width / 2,
    y: client.clientY - rect.top - rect.height / 2,
  }
}

export function wheelFactor(delta: number, mode: number, pinch: boolean, viewport: number) {
  const pixels = delta * (mode === 1 ? 16 : mode === 2 ? viewport : 1)
  return Math.exp(clamp(pixels * (pinch ? 0.0095 : 0.00235), -0.68, 0.68))
}

type Grip = { at: Pixel; point: Vector3; depthOffset: number; focusY: number }
export class MapCamera {
  readonly state: Pose
  readonly goal: Pose
  readonly camera = new PerspectiveCamera()
  private probe = new PerspectiveCamera()
  private caster = new Raycaster()
  private lock?: Grip
  private pick?: Pick
  private extent: number
  width = 1
  height = 1

  constructor(initial: Pose, extent: number, pick?: Pick) {
    this.state = { ...initial }
    this.goal = { ...initial }
    this.extent = extent
    this.pick = pick
  }
  resize(width: number, height: number) {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    if (this.lock) this.stop()
  }
  get aspect() {
    return this.width / this.height
  }
  get scale() {
    return (this.state.distance * 2 * slope) / this.height
  }
  distance(d: number) {
    return clamp(d, 14, ((this.extent * 1.1) / slope) * Math.max(1, 1 / this.aspect))
  }
  private constrain(v: Pose) {
    v.x = clamp(v.x, -this.extent, this.extent)
    v.z = clamp(v.z, -this.extent, this.extent)
    v.tilt = clamp(v.tilt, 0.04, top)
    v.focusY = clamp(v.focusY, 0, 100)
  }
  stop() {
    this.lock = undefined
    Object.assign(this.goal, this.state)
  }
  fly(target: Partial<Pose>, cutDistance?: number) {
    this.lock = undefined
    Object.assign(this.goal, target)
    this.constrain(this.goal)
    if (cutDistance !== undefined) Object.assign(this.state, this.goal, { distance: cutDistance })
  }
  set(pose: Pose) {
    this.fly(pose, pose.distance)
  }
  private ray(v: Pose, p: Pixel) {
    const lens = configure(this.probe, v, this.aspect)
    this.caster.setFromCamera(new Vector2((2 * p.x) / this.width, (-2 * p.y) / this.height), this.probe)
    // Convert optical depth into distance along the ray, including at the corners.
    const secant = 1 / this.caster.ray.direction.dot(this.probe.getWorldDirection(new Vector3()))
    return { ...lens, ray: this.caster.ray, secant }
  }
  grab(at: Pixel): Grip {
    const v = this.state
    const { depth, ray, secant, tilt } = this.ray(v, at)
    const floor = ray.direction.y < -1e-6 ? -ray.origin.y / ray.direction.y : Infinity
    const horizon = (depth + v.distance * 1.35) * secant
    const limit = Math.min(floor, horizon)
    const hit =
      v.distance < 1100 && tilt < top ? this.pick?.(ray, this.probe.near * secant, limit) : undefined
    // Above the skyline there is no terrain intersection. Work at focus depth
    // instead of trying to drag a point infinitely far behind the city.
    const point = hit ?? ray.at(floor <= horizon ? floor : depth * secant, new Vector3())
    return {
      at,
      point,
      focusY: v.focusY,
      depthOffset: (point.distanceTo(ray.origin) / secant - depth) / v.distance,
    }
  }
  private align(v: Pose, grip: Grip, at: Pixel) {
    // Solve from the same height at every animation frame, including after
    // an interrupted flight or a change of lens at the atlas transition.
    v.focusY = grip.focusY
    const { depth, ray, secant } = this.ray(v, at)
    const expected = (depth + grip.depthOffset * v.distance) * secant
    const dy = grip.point.y - ray.origin.y
    // Drag on the horizontal plane through the picked surface. A nearly
    // horizontal ray has no stable intersection, so fall back to screen depth.
    const y = ray.direction.y
    // Continue with a bounded slope near the horizon. Dividing by an
    // upward ray here would reverse the drag as the cursor crosses the sky.
    const t = expected + (dy - expected * y) / Math.min(y, -0.085)
    // Leave space in front of a tall picked surface as we dolly towards it.
    const travel = clamp(
      t,
      Math.max(this.probe.near * secant, expected * 0.45, expected - v.distance * 0.85),
      expected + v.distance * 0.85,
    )
    const shift = grip.point.clone().sub(ray.at(travel, new Vector3()))
    v.x += shift.x
    v.z += shift.z
    v.focusY += shift.y
    this.constrain(v)
  }
  move(start: Pose, grip: Grip, at: Pixel, change: Partial<Pose> = {}) {
    const next = { ...start, ...change }
    this.constrain(next)
    this.align(next, grip, at)
    this.set(next)
  }
  zoom(factor: number, at: Pixel = centre) {
    // Accumulate wheel distance, but repick from the displayed image whenever
    // the cursor moves. A flight destination must never supply the anchor.
    const previous = this.lock
    const distance = this.distance((previous ? this.goal : this.state).distance * factor)
    const grip = previous && previous.at.x === at.x && previous.at.y === at.y ? previous : this.grab(at)
    this.stop()
    this.lock = grip
    this.goal.distance = distance
    this.align(this.goal, grip, at)
  }
  pan(dx: number, dy: number) {
    this.stop()
    this.align(this.goal, this.grab(centre), { x: dx, y: dy })
  }
  rotate(turn: number, at?: Pixel) {
    const yaw = this.goal.yaw + turn
    this.stop()
    this.goal.yaw = yaw
    if (at) {
      this.lock = this.grab(at)
      this.align(this.goal, this.lock, at)
    }
  }
  step(elapsed: number, reduced: boolean) {
    const v = this.state,
      to = this.goal
    const amount = reduced ? 1 : 1 - Math.exp(-clamp(elapsed, 1, 64) / (this.lock ? 48 : 78))
    let moving = false
    for (const k of keys) {
      if (this.lock && (k === 'x' || k === 'z' || k === 'focusY')) continue
      const delta = to[k] - v[k]
      const tolerance = k === 'tilt' || k === 'yaw' ? 0.00001 : 0.001
      if (amount === 1 || Math.abs(delta) < tolerance) v[k] = to[k]
      else {
        v[k] += delta * amount
        moving = true
      }
    }
    if (this.lock) {
      this.align(v, this.lock, this.lock.at)
      if (!moving) {
        this.lock = undefined
        Object.assign(v, to)
      }
    }
    return moving
  }
}
