import { min, belt, xy, PI, group, pin, pulley, iron } from '../solid.js'
import { cord } from '../bands.js'

export function winding(g, parts, r = 0.047) {
  const t = cord(g, belt, r, parts.length * 54, 10, true)
  t.setPath(u => {
    const i = min(parts.length - 1, Math.floor(u * parts.length))
    return parts[i](parts.length * u - i)
  })
}

export function line(p, q) {
  return u => p.map((x, i) => x + (q[i] - x) * u)
}

export function bow(x, y, r, a, b, z = 0) {
  return u => [...xy(x, y, r, a + (b - a) * u), z]
}

export function turnwheel(g, x, y, z, r, ax) {
  const hub = group(g, x, y, z)
  if (ax === 'x') hub.rotation.y = PI / 2
  if (ax === 'y') hub.rotation.x = -PI / 2
  pin(hub, 0, 0, -0.654, 0.337)
  return pulley(hub, 0, 0, 0, r, iron, 0.498, 6)
}
