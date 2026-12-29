import { T, PI, rodY, mesh, dark, iron } from '../solid.js'

export function point(g, y) {
  const geo = new T.ConeGeometry(0.153, 0.437, 32)
  geo.rotateX(PI)
  mesh(g, geo, iron, 0, y, 0)
  rodY(g, dark, 0, y + 0.39, 0, 0.172, 0.418)
}
