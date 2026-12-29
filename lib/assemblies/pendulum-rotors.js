import { TAU, group, bore, box, ring, disc, brass, dark, steel } from '../solid.js'

export function triplet(g, x, y, z, R, m = steel) {
  const p = group(g, x, y, z)
  ring(p, dark, 0, 0, 0, 0.271, bore, 0.197)
  for (let i = 0; i < 3; i++) {
    const a = group(p)
    a.rotation.z = (TAU * i) / 3
    box(a, m, R / 2 + 0.068, 0, 0, R - 0.215, 0.108, 0.141)
    disc(a, brass, R - 0.071, 0, 0, 0.078, 0.181)
    disc(a, dark, 0.383, 0, 0.183, 0.069, 0.296)
  }
  return p
}
