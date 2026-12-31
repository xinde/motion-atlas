import { pin, disc, arm, PI, brass, steel, iron, orange } from '../solid.js'
import { gear } from '../gears.js'

// Pitch radii follow the spacing of the two fixed journals. All gear
// teeth are clocked independently of the mounting angle of each crank.
export function spurPair(root, left, right, ratio = 1) {
  const n = 22,
    m = (2 * (right[0] - left[0])) / (n * (ratio + 1))
  const make = (p, z, material) =>
    gear(root, ...p, 0.117, z, m, material, { d: 0.164, h: 0.073, detail: false })
  const driver = make(left, n * ratio, brass),
    output = make(right, n, steel)
  return t => {
    driver.rotation.z = t
    output.rotation.z = PI / n - t * ratio
  }
}

// A rail slot on the front face, secured from the rear outside the travel.
export function journal(g, p, z = 0.29) {
  return pin(g, ...p, 0, z, 0.061, 0)
}
export function smallArm(g, r, z, finish = orange) {
  return arm(g, finish, r, z, 0.119, 0.119, {
    flat: true,
    bush: false,
    holes: [
      [0, 0, 0.073],
      [r, 0, 0.073],
    ],
  })
}
export function gearRow(g, p, teeth, module) {
  let [x, y] = p
  const gears = teeth.map((z, i) => {
    if (i) x += ((z + teeth[i - 1]) * module) / 2
    journal(g, [x, y], 0.255)
    const wheel = gear(g, x, y, 0.138, z, module, i % 2 ? iron : brass, { h: 0.072, d: 0.176, detail: false })
    disc(wheel, orange, z * module * 0.38, 0, 0.097, 0.04, 0.018)
    return wheel
  })
  return {
    gears,
    move(t) {
      gears.forEach((wheel, i) => {
        wheel.rotation.z = (i % 2 ? PI - t * teeth[0] : t * teeth[0]) / teeth[i]
      })
    },
  }
}
