import { MapCamera, pixel, wheelFactor, type Pixel, type Pose } from './navigation'

type Finger = { at: Pixel; start: Pixel; time: number; touch: boolean; orbit: boolean; label: boolean }
function pair(a: Pixel, b: Pixel) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  return {
    mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    span: Math.max(2, Math.hypot(dx, dy)),
    angle: Math.atan2(dy, dx),
  }
}
const separation = (a: Pixel, b: Pixel) => Math.hypot(a.x - b.x, a.y - b.y)
type Gesture = {
  pose: Pose
  grip?: ReturnType<MapCamera['grab']>
  pair?: ReturnType<typeof pair>
  mode?: 'tilt' | 'transform'
}

export function installControls(
  canvas: HTMLCanvasElement,
  labels: HTMLElement,
  map: MapCamera,
  stopOrbit: () => void,
  clearSelection: () => void,
  redraw: () => void,
) {
  const pointers = new Map<number, Finger>()
  const position = (e: MouseEvent) => pixel(e, canvas.getBoundingClientRect())
  let gesture: Gesture | undefined
  let lastTap: { at: Pixel; time: number } | undefined
  let touch = false
  let moved = false
  let trackpad: { pose: Pose; grip: ReturnType<MapCamera['grab']> } | undefined

  // Rebase after a finger is added or lifted. During a drag every sample is
  // measured from that fixed pose, independent of event rate and coalescing.
  function begin() {
    const [a, b] = pointers.values()
    gesture = undefined
    if (!a || pointers.size > 2) return
    a.start = a.at
    if (b) b.start = b.at
    gesture = { pose: { ...map.state }, pair: b ? pair(a.at, b.at) : undefined }
  }
  function cancel() {
    pointers.clear()
    trackpad = gesture = lastTap = undefined
    canvas.classList.remove('moving')
  }
  function down(e: PointerEvent) {
    if (e.button > 2) return
    trackpad = undefined
    stopOrbit()
    map.stop()
    if (!pointers.size) moved = false
    const at = position(e)
    touch = e.pointerType === 'touch'
    const label = e.currentTarget === labels
    if (!touch && !label) e.preventDefault()
    if (!label) {
      canvas.focus({ preventScroll: true })
      canvas.setPointerCapture(e.pointerId)
    }
    pointers.set(e.pointerId, {
      start: at,
      at,
      time: e.timeStamp,
      touch,
      label,
      orbit: !touch && (e.button !== 0 || e.shiftKey || e.ctrlKey),
    })
    if (pointers.size > 1) {
      moved = true
      lastTap = undefined
    }
    begin()
  }
  function move(e: PointerEvent) {
    const finger = pointers.get(e.pointerId)
    if (!finger) return
    finger.at = position(e)
    if (!gesture) return
    const g = gesture
    const start = g.pose
    let at: Pixel, origin: Pixel
    const change: Partial<Pose> = {}
    if (g.pair) {
      const [a, b] = pointers.values()
      const base = g.pair,
        next = pair(a.at, b.at)
      const dx = next.mid.x - base.mid.x,
        dy = next.mid.y - base.mid.y
      const zoom = base.span / next.span
      const angle = next.angle - base.angle
      const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
      if (!g.mode) {
        // A browser sends one event per finger, including for a parallel slide.
        const parallel = (a.at.y - a.start.y) * (b.at.y - b.start.y) > 0
        if (
          parallel &&
          Math.abs(dy) > 6 &&
          Math.abs(dy) > 1.7 * Math.abs(dx) &&
          Math.abs(turn) < 0.1 &&
          Math.abs(zoom - 1) < 0.09
        )
          g.mode = 'tilt'
        else if (
          (a.at === a.start || b.at === b.start) &&
          Math.abs(dy) > Math.abs(dx) &&
          Math.abs(dy) < 24
        )
          return
        else if (Math.abs(zoom - 1) > 0.03 || Math.abs(turn) > 0.05 || Math.hypot(dx, dy) > 6)
          g.mode = 'transform'
        else return
      }
      origin = base.mid
      at = g.mode === 'tilt' ? origin : next.mid
      if (g.mode === 'tilt') change.tilt = start.tilt - dy * 0.0045
      else {
        change.distance = map.distance(start.distance * zoom)
        change.yaw = start.yaw + turn
      }
    } else {
      origin = finger.start
      if (!g.grip && separation(finger.at, origin) < (finger.touch || finger.label ? 4 : 1)) return
      at = finger.orbit ? origin : finger.at
      if (finger.orbit) {
        change.yaw = start.yaw - (finger.at.x - origin.x) * 0.005
        change.tilt = start.tilt + (finger.at.y - origin.y) * 0.004
      }
    }
    if (!g.grip) {
      if (finger.label && canvas.hasPointerCapture(e.pointerId) === false)
        canvas.setPointerCapture(e.pointerId)
      g.grip = map.grab(origin)
      moved = true
      lastTap = undefined
      clearSelection()
      canvas.classList.add('moving')
    }
    map.move(start, g.grip, at, change)
    redraw()
  }
  function end(e: PointerEvent) {
    const f = pointers.get(e.pointerId)
    if (!f) return
    pointers.delete(e.pointerId)
    if (
      e.type === 'pointerup' &&
      f.touch &&
      !f.label &&
      !moved &&
      e.timeStamp - f.time < 300 &&
      separation(position(e), f.start) < 8
    ) {
      if (lastTap && e.timeStamp - lastTap.time < 330 && separation(f.start, lastTap.at) < 28) {
        zoom(0.5, f.start)
        lastTap = undefined
      } else lastTap = { time: e.timeStamp, at: f.start }
    }
    if (!pointers.size) canvas.classList.remove('moving')
    begin()
  }
  function zoom(factor: number, at?: Pixel) {
    stopOrbit()
    map.zoom(factor, at)
    redraw()
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    if (pointers.size || trackpad) return
    const at = position(e)
    stopOrbit()
    if (e.shiftKey) map.rotate(-(e.deltaX || e.deltaY) * 0.003, at)
    else if (e.deltaY) map.zoom(wheelFactor(e.deltaY, e.deltaMode, e.ctrlKey, map.height), at)
    else if (e.deltaX) map.pan(-e.deltaX, 0)
    redraw()
  }
  // WebKit can send native trackpad gestures instead of Ctrl-wheel.
  // Touchscreen events are already handled by the active pointer pair.
  function gestureEvent(event: Event) {
    event.preventDefault()
    if (event.type === 'gestureend' || pointers.size) {
      trackpad = undefined
      return
    }
    const e = event as MouseEvent & { scale: number; rotation: number }
    if (event.type === 'gesturestart') {
      stopOrbit()
      map.stop()
      const at = Number.isFinite(e.clientX + e.clientY) ? position(e) : { x: 0, y: 0 }
      trackpad = { pose: { ...map.state }, grip: map.grab(at) }
    } else if (trackpad && Number.isFinite(e.scale) && e.scale > 0) {
      const { pose, grip } = trackpad
      map.move(pose, grip, grip.at, {
        distance: map.distance(pose.distance / e.scale),
        yaw: pose.yaw + ((e.rotation || 0) * Math.PI) / 180,
      })
      redraw()
    }
  }
  for (const el of [canvas, labels]) {
    for (const type of ['gesturestart', 'gesturechange', 'gestureend'])
      el.addEventListener(type, gestureEvent, { passive: false })
    el.oncontextmenu = (e) => e.preventDefault()
    el.onpointerdown = down
    el.addEventListener('wheel', wheel, { passive: false })
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  canvas.onlostpointercapture = end
  window.addEventListener('blur', cancel)
  canvas.ondblclick = (e) => {
    e.preventDefault()
    if (!touch) zoom(e.shiftKey ? 2 : 0.5, position(e))
  }
  canvas.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const delta: Record<string, [number, number]> = {
      ArrowUp: [0, 65],
      ArrowDown: [0, -65],
      ArrowLeft: [65, 0],
      ArrowRight: [-65, 0],
    }
    const key = e.key.toLowerCase()
    if (delta[key]) {
      stopOrbit()
      map.pan(...delta[key])
      clearSelection()
    } else if (key === '=' || key === '+') zoom(0.72)
    else if (key === '-') zoom(1 / 0.72)
    else if (key === 'q' || key === 'e') {
      stopOrbit()
      map.rotate(key === 'q' ? -0.22 : 0.22)
    } else return
    e.preventDefault()
    redraw()
  }
  return { zoom, cancel }
}
