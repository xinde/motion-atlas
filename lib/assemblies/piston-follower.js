import { place, pin, slotted, orange } from '../solid.js'
import { cylinder, piston, mountCylinder } from '../cylinder.js'

// The historical parallel motions are approximate. A short transverse
// slot accommodates their residual lateral error without bending a rod.
export function follower(g, x, y, span, h, z = 1.213, L = 2 * span + 1.093) {
  const C = y - L,
    p = piston(g, x, C, z, 0.491, L - 0.192)
  cylinder(g, x, C, z, 0.491, span * 2)
  mountCylinder(g, x, C, z, h, span * 2)
  const slot = slotted(p, orange, 0.532, 0, 0.185, 0.132, 0, 0.532, 0.093, [])
  place(slot, [-0.266, L])
  const stem = pin(g, x, y, 0.623, z + 0.145, 0.082)
  return {
    p,
    slot,
    set(q) {
      p.position.y = q[1] - L
      place(stem, q)
    },
  }
}
