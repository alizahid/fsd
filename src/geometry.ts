import { finishSigns } from './signs'
import * as T from 'three'

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const palette = new Map<string, T.Color>()
export function paint(color: string) {
  if (!palette.has(color)) palette.set(color, new T.Color(color))
  return palette.get(color)!
}

const surface = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 1,
  side: T.DoubleSide,
  shadowSide: T.BackSide,
  flatShading: true,
})
const solid = new T.MeshStandardMaterial({ roughness: 1, flatShading: true })
const primitives = {
  box: new T.BoxGeometry(),
  ball: new T.IcosahedronGeometry(0.5, 0),
  bush: new T.IcosahedronGeometry(0.5, 1),
  drum: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  disk: new T.CylinderGeometry(0.5, 0.5, 1, 48),
  cone: new T.CylinderGeometry(0.04, 0.5, 1, 8),
}
type Kind = keyof typeof primitives
const matrix = new T.Matrix4(),
  position = new T.Vector3(),
  scale = new T.Vector3(),
  orientation = new T.Quaternion(),
  angles = new T.Euler()
type Point = [number, number, number]

// Batch arbitrary footprints in a single mesh and repeat street furniture via instances.
export class Batch {
  vertices: number[] = []
  colors: number[] = []
  instances = new Map<Kind, number[]>()
  add(
    kind: Kind,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    if (!this.instances.has(kind)) this.instances.set(kind, [])
    const list = this.instances.get(kind)!
    matrix.compose(
      position.set(x, y, z),
      orientation.setFromEuler(angles.set(pitch, yaw, roll, 'YXZ')),
      scale.set(w, h, d),
    )
    const { r, g, b } = paint(c)
    list.push(...matrix.elements, r, g, b)
  }
  box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
    this.add('box', c, x, y, z, w, h, d, yaw)
  }
  tri(a: Point, b: Point, c: Point, color: string, shadeA = 1, shadeB = 1, shadeC = 1) {
    this.vertices.push(...a, ...b, ...c)
    const { r, g, b: blue } = paint(color)
    for (const v of [shadeA, shadeB, shadeC]) this.colors.push(r * v, g * v, blue * v)
  }
  quad(a: Point, b: Point, c: Point, d: Point, color: string, shadow = 1) {
    this.tri(a, b, c, color, shadow, shadow, 1)
    this.tri(c, d, a, color, 1, 1, shadow)
  }
  polygon(p: number[], y: number, c: string) {
    const pts = []
    for (let i = 0; i < p.length; i += 2) pts.push(new T.Vector2(p[i], p[i + 1]))
    const point = (i: number): Point => [p[2 * i], y, p[2 * i + 1]]
    for (const [a, b, d] of T.ShapeUtils.triangulateShape(pts, []))
      this.tri(point(a), point(d), point(b), c)
  }
  finish(group: T.Group, shadow = true) {
    finishSigns(this, group)
    if (this.vertices.length) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, surface)
      mesh.receiveShadow = true
      mesh.castShadow = shadow
      group.add(mesh)
    }
    for (const [kind, list] of this.instances) {
      const mesh = new T.InstancedMesh(primitives[kind], solid, list.length / 19)
      const col = new T.Color()
      for (let i = 0; i < mesh.count; i++) {
        mesh.setMatrixAt(i, matrix.fromArray(list, i * 19))
        mesh.setColorAt(i, col.fromArray(list, i * 19 + 16))
      }
      mesh.receiveShadow = true
      mesh.castShadow = shadow
      group.add(mesh)
    }
  }
}

export function release(group: T.Group) {
  group.removeFromParent()
  group.traverse((child) => {
    if (child instanceof T.InstancedMesh) child.dispose()
    else if (child instanceof T.Mesh) {
      child.geometry.dispose()
      if (child.material instanceof T.MeshBasicMaterial) {
        child.material.map?.dispose()
        child.material.dispose()
      }
    }
  })
}

export function tree(b: Batch, x: number, z: number, h: number, r: () => number, detail = true) {
  const greens = ['#668e45', '#7f9e4b', '#658952', '#578762', '#87ac5d', '#94b24e', '#457853']
  const c = greens[Math.floor(r() * greens.length)]
  b.add(detail ? 'drum' : 'box', '#816044', x, h * 0.24, z, h * 0.074, h * 0.5, h * 0.074)
  b.add(detail ? 'bush' : 'ball', c, x, h * 0.67, z, h * 0.72, h * 0.82, h * 0.72, r() * 6)
  if (detail) {
    b.add('ball', c, x + h * 0.22, h * 0.55, z + h * 0.14, h * 0.55, h * 0.58, h * 0.5, r() * 6)
    b.add('ball', c, x - h * 0.23, h * 0.6, z - h * 0.05, h * 0.5, h * 0.56, h * 0.54, r() * 6)
  }
}
