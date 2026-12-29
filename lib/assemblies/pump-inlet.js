import { bench, box, paint, rodY, glass } from '../solid.js'
import { flow, socket } from '../flow.js'

export function foundation(g, h, width = 5.011) {
  bench(g, h, width, 3.274)
  box(g, paint, 0, h + 0.073, 0, width - 0.419, 0.149, 1.697)
}

export function intake(g, x, y, h) {
  rodY(g, glass, x, (y + h) / 2, 0, 0.191, y - h)
  socket(g, x, h + 0.217, 0, 0.199)
  return flow(
    g,
    [
      [x, h + 0.159, 0],
      [x, y - 0.14, 0],
      [x, y + 0.334, 0],
    ],
    { count: 8, r: 0.051 }
  )
}
