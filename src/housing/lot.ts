// Plot centre in city metres. Local +z faces the access street, yaw is about +Y.
export type Lot = {
  x: number
  z: number
  yaw: number
  w: number
  d: number
  seed: number
  floors: 1 | 2
  variant: number
  mirror?: number
  look?: import('./craft').Design
}
