import {
  PI,
  bore,
  brass,
  box,
  bolt,
  pin,
  group,
  rodY,
  ring,
  iron,
  dark,
  orange,
  steel,
  paint,
} from './solid.js'
import { gearbox, lateral, bevel, bevelAngle } from './bevel.js'

export function bearing(g, x, y, h) {
  box(g, paint, x, (y + h - 0.173) / 2, 0, 0.46, y - h - 0.173, 0.645)
  ring(g, iron, x, y, 0, 0.339, 0.123, 0.51, 0.021).rotation.y = PI / 2
  bolt(g, x, (h + y) / 2, 0.334, 0.108)
}

export function trio(
  g,
  n,
  m,
  { z = 0, x = 0, y = 0, carrier = false, cut = null, stem = 0.31, balance = true } = {}
) {
  const main = group(g, x, y, z),
    fork = carrier ? group(main) : main
  const G = gearbox(main),
    V = carrier ? gearbox(fork) : G
  const upright = bevel(V, n, n, m, orange, PI / 2, { cut })
  const A = lateral(G, -1),
    B = lateral(G)
  const l = bevel(A, n, n, m, iron),
    r = bevel(B, n, n, m, steel),
    w = l.userData.d
  pin(V, 0, 0, carrier ? 0.118 : stem, w + 0.212)
  if (carrier) {
    ring(fork, dark, 0, 0, 0, 0.236, bore, 0.416).rotation.y = PI / 2
    if (balance) rodY(fork, brass, 0, -0.327, 0, 0.12, 0.298)
    if (balance) rodY(fork, iron, 0, -0.612, 0, 0.299, 0.361)
  }
  const turn = t => {
    upright.rotation.z = t
    l.rotation.z = bevelAngle(t, n, n, -1)
    r.rotation.z = bevelAngle(t, n, n)
  }
  return { A, B, l, r, w, turn, upright, fork, V }
}
