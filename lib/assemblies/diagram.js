// A joint name is shared by all the links on its axle. A layer is a
// machining plane, measured from the front face of the bearing plate.
import {
  T,
  group,
  arm,
  pin,
  disc,
  ring,
  sector,
  polygon,
  slotted,
  angle,
  dist,
  rotate,
  face,
  place,
  tag,
  TAU,
  brass,
  orange,
  bright,
  iron,
  steel,
  teal,
} from '../solid.js'
import { panel, blue } from './exhibit.js'
import { measured } from './instruments.js'
import { visual } from '../flow.js'

export const difference = (p, q) => [p[0] - q[0], p[1] - q[1]]
export const sum = (p, q) => [p[0] + q[0], p[1] + q[1]]
export function localPoint(a, b, u, v = 0) {
  const [x, y] = difference(b, a)
  return [a[0] + u * x - v * y, a[1] + u * y + v * x]
}

const depth = 0.114
export const level = i => 0.116 + 0.224 * i
const ink = new T.LineBasicMaterial({ color: 0x63f4db })
const amber = new T.LineBasicMaterial({ color: 0xffb053 })
function line(g, points, z, color) {
  const geo = new T.BufferGeometry().setFromPoints(points.map(([x, y]) => new T.Vector3(x, y, z)))
  const trace = visual(new T.Line(geo, color))
  g.add(trace)
}

// Each rigid link lists its end bores, followed by any intermediate bores.
// For a guide use the two endpoints of the slot, then specify the sliding
// pin(s) separately. Only real bores receive an axle or retaining washer.
export function diagram(
  g,
  solve,
  links,
  {
    fixed = '',
    trace = '',
    labels,
    readout,
    unit = '',
    width,
    height,
    center,
    hardware,
    front = '',
    races = [],
  }
) {
  const poses = Array.from({ length: 181 }, (_, i) => solve((i * TAU) / 180))
  const start = poses[0],
    points = poses.flatMap(p => Object.values(p))
  const bounds = [0, 1].map(i => {
    const a = points.map(p => p[i])
    return [Math.min(...a), Math.max(...a)]
  })
  const [x, y] = center || bounds.map(([a, b]) => (a + b) / 2)
  const [w, h] = bounds.map(([a, b], i) => 2 * Math.max(b - [x, y][i], [x, y][i] - a) + 0.88)
  panel(g, width || Math.max(3.5, w), height || Math.max(2.65, h))
  const root = group(g, -x, -y, 0),
    axles = {},
    updates = [],
    bars = []
  const colors = [orange, steel, blue, brass, teal, bright]
  for (const [index, [names, layer, finish, slides = '', pivot = '']] of links.entries()) {
    const [a, b] = names
    const z = level(layer),
      material = finish || colors[index % colors.length]
    const L = dist(start[a], start[b])
    const origin = p => rotate(difference(start[p], start[a]), -angle(start[a], start[b]))
    const joints = slides ? pivot + slides : names
    for (const id of joints) (axles[id] ??= []).push(z)
    const holes = [...(slides ? pivot : names)].map(id => [...origin(id), 0.073])
    let link
    if (slides) {
      const from = pivot.includes(a) ? 0.255 : 0,
        to = pivot.includes(b) ? L - 0.255 : L
      link = slotted(root, material, L, z, 0.153, depth, from, to, 0.081, holes)
    } else if (holes.every(([px, py]) => Math.abs(py) < 0.00001 && px >= -0.00001 && px <= L + 0.00001)) {
      link = arm(root, material, L, z, 0.132, depth, { bush: false, holes, flat: true })
    } else {
      // Convex hull of equal bearing pads, in link-local coordinates.
      const pads = holes.flatMap(([x, y]) =>
        Array.from({ length: 24 }, (_, k) => [
          x + 0.132 * Math.cos((k * TAU) / 24),
          y + 0.132 * Math.sin((k * TAU) / 24),
        ])
      )
      pads.sort((p, q) => p[0] - q[0] || p[1] - q[1])
      function chain(points) {
        const out = []
        for (const p of points) {
          while (out.length > 1) {
            const a = out.at(-2),
              b = out.at(-1)
            if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break
            out.pop()
          }
          out.push(p)
        }
        return out.slice(0, -1)
      }
      link = group(root, 0, 0, z)
      polygon(link, material, [...chain(pads), ...chain(pads.reverse())], 0, depth, holes, 0.008)
    }
    if (slides && !pivot && layer === 0) {
      // Feet on the back of a fixed guide, clear of the travelling pin.
      for (const end of [0, L])
        for (const side of [-1, 1]) disc(link, iron, end, side * 0.119, -0.087, 0.026, 0.058)
    }
    bars.push(link)
    updates.push(p => face(link, p[a], p[b]))
  }
  // A circular slide runs between two stationary concentric rails.
  for (const [centerId, pinId, halfArc] of races) {
    const [x, y] = start[centerId],
      radius = dist(start[pinId], start[centerId])
    for (const offset of [-0.139, 0.139]) {
      const r = radius + offset
      if (halfArc) sector(root, iron, x, y, 0.076, r + 0.051, r - 0.051, -halfArc, halfArc, 0.148, 0.006)
      else ring(root, iron, x, y, 0.076, r + 0.057, r - 0.057, 0.148, 0.006)
    }
    ;(axles[pinId] ??= []).push(level(0))
  }
  const pins = {}
  // A double crank can sweep over the opposite bearing. Support the
  // second journal from the other side of the mechanism in that case.
  for (const id of front) {
    const [px, py] = start[id],
      z = level(Math.max(...links.map(l => l[1]))) + 0.245
    const top = y + (height || h) / 2 - 0.146
    disc(root, iron, px, top, z / 2, 0.116, z)
    const bridge = arm(root, iron, top - py, z, 0.147, 0.123, {
      bush: false,
      holes: [[0, 0, 0.073]],
      flat: true,
    })
    place(bridge, start[id], Math.PI / 2)
  }
  for (const [id, zs] of Object.entries(axles)) {
    const lo = Math.min(...zs),
      hi = Math.max(...zs),
      anchored = fixed.includes(id)
    const shaft = pin(
      root,
      0,
      0,
      anchored ? 0.002 : lo - 0.068,
      front.includes(id) ? hi + 0.318 : hi + 0.068,
      0.061,
      front.includes(id) ? -1 : 1
    )
    if (anchored && !hardware) ring(shaft, iron, 0, 0, (lo - 0.061) / 2, 0.133, 0.07, lo - 0.061, 0.004)
    if (trace.includes(id)) disc(shaft, brass, 0, 0, hi + 0.151, 0.053, 0.014)
    pins[id] = shaft
    updates.push(p => place(shaft, p[id]))
  }
  for (const [i, id] of [...trace].entries())
    line(
      root,
      poses.map(p => p[id]),
      0.014 + i * 0.002,
      i ? amber : ink
    )
  const extra = hardware?.(root, start, bars, level)
  let current = start
  const rig = measured(
    t => {
      current = solve(t)
      for (const update of updates) update(current)
      extra?.(t, current)
    },
    readout[0],
    () => readout[1](current),
    unit,
    ...labels.map(([id, label, dx, dy]) => tag(label, pins[id], 0, 0, Math.max(...axles[id]) + 0.15, dx, dy))
  )
  // Pose data allows the tests to verify the constraints against the actual
  // axes after a manual seek, without parsing a rendered frame.
  return { ...rig, links, fixed, front, joints: pins, pose: () => current }
}
