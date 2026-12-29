import {
  range,
  cos,
  PI,
  TAU,
  mod,
  floor,
  group,
  arm,
  pin,
  coil,
  bore,
  brass,
  orange,
  iron,
  polygon,
} from '../solid.js'
import { ratchetPawl } from '../ratchet.js'

export const toothCount = range('棘齿数', 10, 24, 1, 16, ' 齿'),
  steps = range('单程齿数', 1, 3, 1, 1, ' 齿')

export const lift = t => (1 - cos(t)) / 2

export function ratchetStep(t, s) {
  return (floor(t / TAU) + (mod(t) < PI ? lift(t) : 1)) * s
}

// Shaft, radial pawl follower and its carrying arm. The pivot is kept
// coaxial while the spring-loaded nose rises on the tooth's return flank.
export function driver(g, w, offset, z, m = orange, withSpring = false) {
  const { R } = w.rim
  const p = ratchetPawl(g, w, offset, m)
  const bar = arm(g, m, R + 0.189, z, 0.188, 0.131, { holes: [[0, 0, bore]], flat: true, bush: false })
  bar.position.x = w.position.x
  bar.position.y = w.position.y
  pin(bar, R + 0.181, 0, 0.254 - z, 0.109, 0.056, 0)
  if (withSpring) coil(bar, brass, [R * 0.5, 0, 0.116], [R + 0.16, 0, 0.116], 0.041, 0.009, 8)
  const u = group(g, w.position.x, w.position.y, 0)
  u.set = (motion, theta) => {
    p.set(motion, theta)
    bar.rotation.z = p.rotation.z
  }
  return { p, bar, set: u.set }
}

export function sawrack(g, x, y, w, count, p, z, d, m = iron, reverse = false) {
  const points = [
    [0, 0],
    [w, 0],
  ]
  for (let j = 0; j < count; j++) points.push([w + 0.172, p * j], [w, p * j + p * 0.969])
  points.push([0, count * p])
  const out = group(g, x, y, z)
  if (reverse) out.scale.x = -1
  polygon(out, m, points, 0, d, [], 0.006)
  return out
}
