import {
  PI,
  xy,
  post,
  bench,
  box,
  ring,
  bore,
  bolt,
  dark,
  steel,
  paint,
  mix,
  group,
  disc,
  brass,
  black,
} from '../solid.js'
import { flow } from '../flow.js'

export function drum(g, R) {
  const h = -R - 0.614
  bench(g, h, 6.083, 3.747)
  post(g, 0, 0, h, -1.122, 0.681)
  ring(g, paint, 0, 0, -0.542, R + 0.088, bore, 0.123)
  ring(g, steel, 0, 0, -0.041, R + 0.145, R, 0.881)
  for (let j = 0; j < 12; j++) {
    const a = ((j + 0.5) * PI) / 6
    bolt(g, ...xy(0, 0, R + 0.076, a), 0.424, 0.057)
  }
  for (const i of [-1, 1]) box(g, dark, i * 0.913, h + 0.356, 0, 0.329, 0.712, 0.539)
}

export function passages(g, a, b, R) {
  for (const u of [a, b]) {
    const port = group(g)
    port.rotation.z = u
    disc(port, black, R - 0.196, 0, -0.468, 0.139, 0.037)
    ring(port, brass, R - 0.196, 0, -0.448, 0.186, 0.138, 0.028, 0.008)
  }
  const feed = flow(g, u => [...xy(0, 0, R - 0.186, mix(a, b, u)), 0.311], { count: 24, r: 0.057 })
  return feed
}
