import { group, ring, sector, disc, box, iron, steel, teal, orange, PI } from '../solid.js'

// Mount the cutaway along local +X. The piston and stem share a rigid
// translation. Blue indicates filled volume, with pressure not simulated.
export function linearActuator(g, x, y, r = 0.29, length = 1.64) {
  const base = group(g, x, y, 0.425),
    tube = group(base)
  tube.rotation.y = PI / 2
  sector(tube, iron, 0, 0, 0, r + 0.086, r, -PI * 0.63, PI * 0.63, 1.484, 0.003)
  disc(tube, teal, 0, 0, -0.795, r + 0.084, 0.102)
  ring(tube, steel, 0, 0, 0.79, r + 0.083, 0.106, 0.092, 0.005)
  box(base, iron, -0.798, 0, -0.363, 0.1, 0.306, 0.124)
  const piston = group(tube),
    body = disc(piston, orange, 0, 0, 0, r - 0.012, 0.179)
  disc(piston, steel, 0, 0, (length + 0.091) / 2, 0.092, length - 0.091)
  const fluid = disc(tube, teal, 0, 0, -0.4, r - 0.028, 1)
  return {
    base,
    piston,
    body,
    move(u) {
      const end = u - 0.104
      fluid.scale.z = end + 0.737
      fluid.position.z = (end - 0.737) / 2
      piston.position.z = u
    },
  }
}
