import * as T from 'three'
import type { Batch } from './geometry'

type Board = {
  text: string
  x: number
  y: number
  z: number
  w: number
  h: number
  yaw: number
  bg: string
  fg: string
}
const pending = new WeakMap<Batch, Board[]>()

export function sign(
  batch: Batch,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
  bg: string,
  fg: string,
) {
  let boards = pending.get(batch)
  if (!boards) pending.set(batch, (boards = []))
  boards.push({ text, x, y, z, w, h, yaw, bg, fg })
}

// One texture per site keeps the shop signs legible without a draw call per letter.
export function finishSigns(batch: Batch, group: T.Group) {
  const boards = pending.get(batch)
  if (!boards) return
  for (let start = 0; start < boards.length; start += 64) {
    const set = boards.slice(start, start + 64)
    const canvas = document.createElement('canvas')
    canvas.width = 512 * Math.min(4, set.length)
    canvas.height = 128 * Math.ceil(set.length / 4)
    const ctx = canvas.getContext('2d')!
    const xyz: number[] = [],
      uv: number[] = []
    set.forEach(({ text, x, y, z, w, h, yaw, bg, fg }, i) => {
      const left = (i % 4) * 512,
        top = Math.floor(i / 4) * 128
      ctx.fillStyle = bg
      ctx.fillRect(left, top, 512, 128)
      ctx.save()
      ctx.translate(left + 256, top + 64)
      ctx.scale((4 * h) / w, 1)
      ctx.font = 'bold 88px Arial, sans-serif'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillStyle = fg
      ctx.fillText(text, 0, 4, (118 * w) / h)
      ctx.restore()
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      for (const [a, d] of [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 1],
        [1, 0],
        [0, 0],
      ]) {
        xyz.push(x + c * (a - 0.5) * w + s * 0.035, y + (0.5 - d) * h, z - s * (a - 0.5) * w + c * 0.035)
        uv.push((left + 3 + 506 * a) / canvas.width, 1 - (top + 3 + 122 * d) / canvas.height)
      }
    })
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const mat = new T.MeshBasicMaterial({
      map,
      transparent: true,
      alphaTest: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
    group.add(new T.Mesh(geo, mat))
  }
}
