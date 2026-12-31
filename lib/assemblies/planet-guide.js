import { ring, pin, group, arm, PI, steel, iron, brass, orange } from '../solid.js'
import { gear, annulus } from '../gears.js'

// Ring on the datum, carrier behind the teeth and adjustable crank in
// front. The angular offset puts a tooth in a space at zero carrier angle.
export function rollingCrank(g, ratio, offset, phase = 0) {
  const R = 1.72,
    r = R / ratio,
    orbit = R - r,
    n = 20,
    module = (2 * r) / n
  annulus(g, 0, 0, 0.317, n * ratio, module, iron, { rim: 0.21, d: 0.21, detail: false })
  const carrier = group(g)
  const lever = arm(carrier, brass, orbit, 0.113, 0.145, 0.125, {
    bush: false,
    flat: true,
    holes: [
      [0, 0, 0.072],
      [orbit, 0, 0.072],
    ],
  })
  pin(g, 0, 0, 0, 0.198, 0.061, 0)
  pin(carrier, orbit, 0, 0.04, 0.592, 0.061, 0)
  ring(g, iron, 0, 0, 0.104, 1.91, 1.847, 0.204, 0.005)
  const wheel = gear(carrier, orbit, 0, 0.317, n, module, orange, {
    d: 0.194,
    h: 0.073,
    detail: false,
    window: 5,
  })
  const crank = arm(wheel, steel, offset, 0.191, 0.107, 0.113, {
    bush: false,
    flat: true,
    holes: [
      [0, 0, 0.071],
      [offset, 0, 0.071],
    ],
  })
  crank.rotation.z = phase - PI / n
  const stud = pin(crank, offset, 0, -0.062, 0.271, 0.06)
  return {
    wheel,
    lever,
    stud,
    move(t) {
      carrier.rotation.z = t
      wheel.rotation.z = PI / n - ratio * t
    },
  }
}
