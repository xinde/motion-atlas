import { group, pin, orange, disc, dark, brass } from '../solid.js'
import { gear } from '../gears.js'

export function rollerDrive(g, n, m, x = 0, y = 0) {
  const p = group(g, x, y, 0)
  const wheel = gear(p, 0, 0, 0, n, m, orange, { d: 0.32, add: 0.883, width: 0.18, window: 0 })
  pin(p, 0, 0, -0.443, 0.715, 0.086)
  return { p, wheel }
}

export function stud(g, x, y, m, z = -0.376) {
  disc(g, brass, x, y, z + 0.281, m * 0.361, 0.563, 18)
  disc(g, dark, x, y, z + 0.57, m * 0.269, 0.017, 14)
}
