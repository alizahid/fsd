import { MapCamera, configure, top, type Pose } from './navigation'
import { installControls } from './controls'
import { surfacePicker } from './picking'
import { tour } from './housing/tour'
import * as T from 'three'
import type { MapData } from './map-data'
import { city, type Index, type Place } from './cities'
import { Districts } from './tiles'
import { landmarks } from './landmarks'

export const $ = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!
const clamp = T.MathUtils.clamp
const moods = {
  Daylight: ['#fffdf9', '#dce7ed', '#fff0da', '#f2f7ff', '#dddbdf', 2.13, 1.89, 1.28],
  Sunset: ['#ffd5ac', '#ffd2af', '#ffb478', '#ffe6d1', '#dcadbf', 2.8, 1.68, 0.59],
  Twilight: ['#a1a9b9', '#adb7d4', '#ffcf99', '#c4ceff', '#8299ae', 1.35, 1.24, 0.72],
} as const
export type Mood = keyof typeof moods

const initial = () => ({
  focusY: city.landmarks[0]?.focusY ?? 8,
  x: 0,
  z: 0,
  yaw: city.landmarks[0]?.yaw ?? 0.34,
  tilt: city.landmarks[0]?.tilt ?? 0.83,
  distance: (city.landmarks[0]?.distance ?? 350) * (innerWidth < 620 ? 1.28 : 1),
})
const pins = city.landmarks.map((l) => {
  const el = document.createElement('button')
  el.className = 'pin'
  el.textContent = l.name
  $('#labels').append(el)
  return { ...l, el }
})
const roads = city.streets.map(([name, x, z]) => {
  const el = document.createElement('span')
  el.className = 'road'
  el.textContent = name
  $('#labels').append(el)
  return { el, x, z }
})
export function createViewer(index: Index, data: MapData) {
  // A small label pool covers named roads outside the curated radial market.
  const areas = (city.districtLabels ?? []).map(([name, x, z]) => {
    const el = document.createElement('span')
    el.textContent = name
    el.className = 'area-name'
    el.hidden = true
    $('#labels').append(el)
    return { name, x, z, el }
  })
  const localNames = Array.from({ length: 6 }, () => {
    const el = document.createElement('span')
    el.className = 'road'
    $('#labels').append(el)
    return el
  })
  const nearby = Array.from({ length: 10 }, () => {
    const el = document.createElement('button')
    el.className = 'nearby'
    $('#labels').append(el)
    return el
  })
  const districtsOnly = new Set([
    'residential',
    'suburb',
    'neighbourhood',
    'quarter',
    'town',
    'village',
    'locality',
  ])
  const canvas = $<HTMLCanvasElement>('#map')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  let shadowKey = ''
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const sun = new T.DirectionalLight()
  const sky = new T.HemisphereLight()
  const extent = city.radiusKm * 1000 + 500
  const shape = new T.Shape([
    new T.Vector2(-extent, -extent),
    new T.Vector2(-extent, extent),
    new T.Vector2(extent, extent),
    new T.Vector2(extent, -extent),
  ])
  for (const cut of index.cuts ?? []) {
    const path = new T.Path()
    for (let i = 0; i < cut.length; i += 2) {
      if (!i) path.moveTo(cut[i], -cut[i + 1])
      else path.lineTo(cut[i], -cut[i + 1])
    }
    shape.holes.push(path)
  }
  const terrain = new T.ShapeGeometry(shape)
  const uv = terrain.getAttribute('uv')
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + uv.getX(i) / (extent * 2), 0.5 + uv.getY(i) / (extent * 2))
  const groundMaterial = new T.MeshStandardMaterial()
  if (city.sentinel) {
    const texture = new T.TextureLoader().load(data.url('land.webp'), () => invalidate())
    texture.colorSpace = T.SRGBColorSpace
    groundMaterial.map = texture
  }
  const plane = new T.Mesh(terrain, groundMaterial)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  scene.add(plane, sun, sun.target, sky)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(2048)
  sun.shadow.normalBias = 0.12
  sun.shadow.bias = -0.00013
  const fog = (scene.fog = new T.Fog('#fff6e6'))
  scene.background = fog.color
  // A city-scale map takes over above street-detail range. This keeps full
  // extent navigation independent of the number of street meshes in the city.
  const atlas = new T.Mesh(
    new T.PlaneGeometry(extent * 2, extent * 2),
    new T.MeshBasicMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      fog: false,
    }),
  )
  atlas.rotation.x = -Math.PI / 2
  atlas.renderOrder = 10000
  atlas.visible = false
  scene.add(atlas)
  let loadingAtlas = false
  landmarks(scene)
  const map = new MapCamera(initial(), extent, surfacePicker(scene))
  const { state, goal, camera: cam } = map
  let mood: Mood = 'Daylight',
    frame = 0
  const districts = new Districts(scene, index, invalidate, data)
  const marker = document.createElement('button')
  marker.className = 'pin result'
  marker.hidden = true
  marker.title = 'Dismiss result'
  $('#labels').append(marker)
  let found: { x: number; z: number } | undefined
  function dismiss() {
    found = undefined
    marker.hidden = true
    invalidate()
  }
  const review = tour(jump, invalidate)
  const inGardens = () =>
    !!city.blocks?.includes('abdullah') && Math.hypot(goal.x - 8430, goal.z + 3550) < 1000
  const updateUrl = (id?: string, point?: string, view?: string) => {
    const url = new URL(location.href)
    url.searchParams.delete('camera')
    if (id) url.searchParams.set('place', id)
    else url.searchParams.delete('place')
    if (view) url.searchParams.set('view', view)
    else url.searchParams.delete('view')
    if (point) url.searchParams.set('at', point)
    else url.searchParams.delete('at')
    if (url.href !== location.href) history.replaceState(null, '', url)
  }
  marker.onclick = () => {
    dismiss()
    updateUrl()
  }
  const select = (i: number, view?: string) => {
    if (!view && (i >= 0 || !review.nearby(goal.x, goal.z))) review.el.hidden = true
    const active = document.querySelectorAll<HTMLElement>('#places button')[i]
    if (active) {
      const strip = $('#places')
      strip.scrollTo({
        left: active.offsetLeft + (active.offsetWidth - strip.clientWidth) / 2,
        behavior: 'smooth',
      })
      updateUrl(i > 0 ? city.landmarks[i].model : undefined, undefined, view)
    } else if (found) updateUrl(undefined, found.x + ',' + found.z)
    else if (document.querySelector('#places [aria-pressed=true]')) updateUrl()
    if (i >= 0) dismiss()
    document
      .querySelectorAll('#places button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function light(value: Mood) {
    mood = value
    const [ground, haze, key, ambient, bounce, a, b] = moods[value]
    plane.material.color.set(ground)
    if (!city.sentinel) plane.material.color.multiply(new T.Color('#ded4bd'))
    fog.color.set(haze)
    sun.color.set(key)
    sun.intensity = a
    sky.color.set(ambient)
    sky.groundColor.set(bounce)
    sky.intensity = b
    invalidate()
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    const ratio = Math.min(2, devicePixelRatio)
    if (width === map.width && height === map.height && ratio === renderer.getPixelRatio()) return
    controls.cancel()
    districts.last = ''
    map.resize(width, height)
    renderer.setDrawingBufferSize(width, height, ratio)
    invalidate()
  }
  function framing(p: Place, stop?: string) {
    if (stop === 'plan') return Math.min(1.25, Math.max(1, 0.51 / map.aspect))
    if (map.width >= 620) return 1
    if (p.model === 'tower') return 1.28
    if (['fountain', 'gate', 'jet'].includes(p.model)) return 1.55
    if (stop === 'gate' || stop === 'kfc' || stop === 'mcdonalds') return 2.1
    if (stop === 'lane') return 1
    if (stop && p.distance < 90) return 1.48
    return Math.max(1.25, Math.min(2.14, 0.9 / map.aspect))
  }
  function jump(place: Place, key?: string) {
    const stop = review.show(place, key)
    const p = stop ? { ...place, ...stop } : place
    setOrbit(false)
    const target: Pose = {
      focusY: p.focusY ?? Math.min(8, p.distance * 0.041),
      x: p.x,
      z: p.z,
      yaw: p.yaw + 2 * Math.PI * Math.round((state.yaw - p.yaw) / (2 * Math.PI)),
      distance: p.distance * framing(p, stop?.id),
      tilt: p.tilt ?? (p.model === 'gate' || p.model === 'fountain' ? 0.58 : 0.83),
    }
    // Fly between nearby views, cut across long stretches at street height.
    const cut =
      state.distance > 3000 ||
      Math.hypot(state.x - p.x, state.z - p.z) > (stop ? 135 : 1000) ||
      (stop && (state.tilt === top || target.tilt === top))
    map.fly(target, cut ? target.distance * (stop ? 1 : 1.24) : undefined)
    select(
      city.landmarks.findIndex((q) => q.model === p.model),
      stop?.id,
    )
    invalidate()
  }
  function locate(x: number, z: number, name?: string) {
    setOrbit(false)
    dismiss()
    review.el.hidden = true
    if (!name) updateUrl()
    if (name) {
      marker.textContent = name + '  ×'
      found = { x, z }
    }
    const cut = state.distance > 3000 || Math.hypot(state.x - x, state.z - z) > 1000
    map.fly({ x, z, focusY: 6, tilt: 0.8, distance: 323 }, cut ? 420 : undefined)
    select(-1)
    invalidate()
  }
  const v = new T.Vector3()
  function project(x: number, y: number, z: number) {
    v.set(x, y, z).project(cam)
    return [(v.x + 1) * 0.5 * map.width, (1 - v.y) * 0.5 * map.height, v.z]
  }
  function overlay() {
    if (orbiting) return
    const { distance, yaw } = state
    const indicator = $('#overview span')
    // The inset is cropped to the city radius. Pin the dot at the edge
    // while the street camera is over the outer half of the last tile.
    const insetPosition = (v: number) => clamp(50 + v / (city.radiusKm * 20), 0, 100) + '%'
    indicator.style.left = insetPosition(state.x)
    indicator.style.top = insetPosition(state.z)
    $('#north svg').style.transform = 'rotate(' + yaw + 'rad)'
    $('#dimension').textContent = goal.tilt === top || goal.distance >= 5050 ? '3D' : '2D'
    const mpp = map.scale,
      n =
        [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]
          .filter((n) => n / mpp < 90)
          .pop() || 1
    $('#scale').style.width = n / mpp + 'px'
    $('#scale').textContent = n >= 1000 ? n / 1000 + ' km' : n + ' m'
    const dock = $('#places').getBoundingClientRect()
    const rects: number[][] = [
      [map.width / 2, dock.top + dock.height / 2, dock.width / 2, dock.height / 2],
    ]
    function place(el: HTMLElement, x: number, y: number, w: number, h: number, valid: boolean) {
      el.hidden =
        !valid ||
        x < w ||
        y < h + 4 ||
        x > map.width - w ||
        y > map.height - h ||
        rects.some(([a, b, u, v]) => Math.abs(a - x) < w + u && Math.abs(b - y) < h + v)
      if (!el.hidden) {
        rects.push([x, y, w, h])
        el.style.left = x + 'px'
        el.style.top = y + 'px'
      }
    }
    if (found) {
      const [x, y, k] = project(found.x, 11, found.z)
      place(marker, x, y - 37, 84, 21, k <= 1 && k >= -1)
    }
    const showRoads = $<HTMLInputElement>('#names').checked
    // Keep neighbourhood names stable as the view crosses the atlas threshold.
    // Unlike pins these labels let drag and wheel events through.
    for (const { el, x, z, name } of areas) {
      if (!showRoads || distance < 2100 || found) {
        el.hidden = true
        continue
      }
      const [u, v, k] = project(x, 0, z)
      place(
        el,
        u,
        v,
        name.length * 4.16 + 10,
        19,
        k <= 1 && k >= -1 && v > 95 && v < dock.top - 26 && u < map.width - 75,
      )
    }
    const showPins =
      distance < 7000 &&
      (review.el.hidden || (inGardens() && distance > 400 && goal.tilt !== top)) &&
      $<HTMLInputElement>('#pins').checked
    for (const p of [...pins].sort(
      (a, b) => Math.hypot(a.x - state.x, a.z - state.z) - Math.hypot(b.x - state.x, b.z - state.z),
    )) {
      const [x, y, k] = project(p.x, p.height, p.z)
      place(
        p.el,
        x,
        y - 39,
        Math.max(67, 4 * p.name.length + 22),
        22,
        k <= 1 &&
          k >= -1 &&
          showPins &&
          Math.hypot(p.x - state.x, p.z - state.z) > 5 &&
          !found &&
          Math.hypot(p.x - state.x, p.z - state.z) < distance * 1.3,
      )
    }
    for (const { x, z, el } of roads) {
      if (Math.hypot(state.x, state.z) > distance * 0.74) {
        el.hidden = true
        continue
      }
      let t = clamp(distance / 405, 0.46, 1.35)
      const initialY = project(x * t, 1, z * t)[1]
      if (initialY > dock.top - 55)
        t *= Math.max(0.57, (dock.top - 55 - map.height / 2) / (initialY - map.height / 2))
      const [u, w, k] = project(x * t, 1, z * t)
      const [a, b] = project(x * (t + 0.15), 1, z * (t + 0.15))
      let angle = Math.atan2(b - w, a - u)
      if (Math.abs(angle) > Math.PI / 2) angle += Math.PI
      el.style.transform = 'translate(-50%,-50%) rotate(' + angle + 'rad)'
      place(
        el,
        u,
        w,
        50,
        26,
        k <= 1 && k >= -1 && showRoads && distance < 900 && distance > 111 && !found,
      )
    }
    let count = 0
    if (showRoads && !found && distance < 1800 && Math.hypot(state.x, state.z) > 300) {
      for (const [name, x, z] of index.roads) {
        if (
          Math.abs(x - state.x) > distance ||
          Math.abs(z - state.z) > distance ||
          Math.hypot(x, z) < 280
        )
          continue
        const [a, b, k] = project(x, 3, z)
        const el = localNames[count]
        place(el, a, b, Math.min(162, 4 * name.length + 12), 24, k >= -1 && k <= 1 && b > 90)
        if (!el.hidden) {
          el.textContent = name
          if (++count === localNames.length) break
        }
      }
    }
    for (; count < localNames.length; count++) localNames[count].hidden = true
    count = 0
    if (!found && $<HTMLInputElement>('#local').checked) {
      const named = index.places.filter(
        ([name, x, z, category]) =>
          Math.abs(x - state.x) < distance &&
          Math.abs(z - state.z) < distance &&
          name.length < 42 &&
          (distance < 680 ||
            districtsOnly.has(category) ||
            category === 'university' ||
            category === 'park'),
      )
      named.sort(
        (a, b) =>
          Math.hypot(a[1] - state.x, a[2] - state.z) - Math.hypot(b[1] - state.x, b[2] - state.z),
      )
      for (const [name, x, z] of named) {
        const [a, b, k] = project(x, 9, z)
        const el = nearby[count]
        place(el, a, b, Math.min(155, 4 * name.length + 18), 23, b > 94 && k >= -1 && k <= 1)
        if (!el.hidden) {
          el.textContent = name
          el.onclick = () => locate(x, z, name)
          if (++count >= nearby.length) break
        }
      }
    }
    for (; count < nearby.length; count++) nearby[count].hidden = true
  }
  let orbiting = false
  const orbit = $('#orbit')
  function setOrbit(value: boolean) {
    if (value) map.stop()
    if (value === orbiting) return
    orbiting = value
    if (value && goal.tilt === top) goal.tilt = 0.64
    document.querySelector('main')!.classList.toggle('cinema', value)
    orbit.setAttribute('aria-pressed', String(value))
    orbit.title = value ? 'Stop orbit' : 'Orbit this view'
    orbit.setAttribute('aria-label', orbit.title)
    invalidate()
  }
  orbit.onclick = () => setOrbit(!orbiting)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) setOrbit(false)
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let last = 0
  function draw(now: number) {
    frame = 0
    const elapsed = now - last
    if (orbiting) {
      goal.yaw += Math.min(100, now - last) * 0.000105
      invalidate()
    }
    last = now
    if (map.step(elapsed, reduced.matches)) invalidate()
    const { x, z, distance: d } = state
    const { lift } = configure(cam, state, map.aspect)
    const shadowRadius = clamp(d * 0.78, 42, 1710)
    sun.position.set(x - 1.05 * shadowRadius, shadowRadius * moods[mood][7], z + 0.46 * shadowRadius)
    sun.target.position.set(x, 0, z)
    const sc = sun.shadow.camera
    sc.left = sc.bottom = -shadowRadius
    sc.right = sc.top = shadowRadius
    sc.far = 4 * shadowRadius
    sc.updateProjectionMatrix()
    fog.near = (lift - 0.01) * d
    fog.far = Math.max((lift + 1.44) * d, 135)
    if (d > 2150 && !loadingAtlas) {
      loadingAtlas = true
      new T.TextureLoader().load(
        data.url('atlas.webp'),
        (texture) => {
          texture.colorSpace = T.SRGBColorSpace
          texture.anisotropy = 4
          atlas.material.map = texture
          atlas.material.needsUpdate = true
          invalidate()
        },
        undefined,
        () => {
          loadingAtlas = false
        },
      )
    }
    atlas.visible = !!atlas.material.map && d > 2400
    atlas.material.opacity = clamp((d - 2400) / 1600, 0, 1)
    districts.update(x, z, d, cam)
    // Camera rotation leaves the sun and geometry fixed.
    const nextShadow = [x, z, shadowRadius, mood, districts.revision, sun.castShadow].join()
    if (shadowKey !== nextShadow) {
      renderer.shadowMap.needsUpdate = true
      shadowKey = nextShadow
    }
    overlay()
    renderer.render(scene, cam)
    if (districts.chunks.size || !districts.loading.size) $('#loader').hidden = true
  }
  const controls = installControls(
    canvas,
    $('#labels'),
    map,
    () => setOrbit(false),
    () => select(-1),
    invalidate,
  )
  pins.forEach((p, i) => (p.el.onclick = () => jump(city.landmarks[i])))
  $('#plus').onclick = () => controls.zoom(0.72)
  $('#minus').onclick = () => controls.zoom(1 / 0.72)
  $('#dimension').onclick = () => {
    setOrbit(false)
    if (goal.distance >= 5050) map.fly({ distance: 1550, tilt: 0.83 })
    else if (goal.tilt === top) map.fly({ tilt: 0.83 })
    else map.fly({ tilt: top, yaw: Math.round(goal.yaw / (Math.PI * 2)) * 2 * Math.PI })
    invalidate()
  }
  $('#north').onclick = () => {
    setOrbit(false)
    map.fly({ yaw: Math.round(goal.yaw / (Math.PI * 2)) * 2 * Math.PI })
    invalidate()
  }
  $('#home').onclick = () => {
    setOrbit(false)
    const target = initial()
    target.yaw += 2 * Math.PI * Math.round((state.yaw - target.yaw) / (2 * Math.PI))
    map.fly(target, state.distance > 3000 || Math.hypot(state.x, state.z) > 1000 ? 290 : undefined)
    select(0)
    invalidate()
  }
  $('#options').onchange = () => {
    sun.castShadow = $<HTMLInputElement>('#shadows').checked
    invalidate()
  }
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('resize', resize)
  light(mood)
  resize()
  // A review link preserves the camera even after leaving a named view.
  function restoreCamera(raw: string) {
    const values = raw.split(',').map(Number)
    if (values.length !== 6 || !values.every(Number.isFinite)) return
    const [x, z, yaw, tilt, distance, focusY] = values
    if (
      Math.max(Math.abs(x), Math.abs(z)) > extent ||
      Math.abs(yaw) > 7 ||
      tilt < 0.04 ||
      tilt > Math.PI / 2 ||
      distance < 14 ||
      distance > city.radiusKm * 15000 ||
      focusY < 0 ||
      focusY > 100
    )
      return
    setOrbit(false)
    dismiss()
    review.el.hidden = true
    updateUrl()
    const url = new URL(location.href)
    url.searchParams.set('camera', raw)
    history.replaceState(null, '', url)
    // A shared view may be at street level. Keep the subject clear of labels.
    document.querySelector('#places [aria-pressed=true]')?.setAttribute('aria-pressed', 'false')
    $<HTMLInputElement>('#pins').checked = false
    map.set({
      x,
      z,
      yaw,
      tilt: Math.abs(top - tilt) < 0.000001 ? top : Math.min(top, tilt),
      distance,
      focusY,
    })
    invalidate()
  }
  function reviewLinks() {
    const url = new URL(location.href)
    for (const k of ['view', 'place', 'at']) url.searchParams.delete(k)
    const { x, z, yaw, tilt, distance, focusY } = state
    url.searchParams.set(
      'camera',
      [x, z, yaw % (2 * Math.PI), tilt, distance, focusY].map((v) => Number(v.toFixed(6))).join(','),
    )
    const [lon, lat] = city.origin
    const target = [lat - z / 110880, lon + x / (111320 * Math.cos((lat * Math.PI) / 180))]
      .map((v) => v.toFixed(6))
      .join(',')
    const heading = (360 - (((yaw * 180) / Math.PI) % 360)) % 360
    return {
      url: url.href,
      satellite: 'https://www.google.com/maps/@' + target + ',19z/data=!3m1!1e3',
      panorama:
        'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' +
        target +
        '&heading=' +
        Math.round(heading),
    }
  }
  return { jump, light, locate, restoreCamera, reviewLinks }
}
