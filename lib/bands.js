import { T, PI, TAU, V, mod, xy, acos, cos, sin, atan2, hypot, mix, clamp, sign, mesh, belt } from './solid.js'

// Walk a set of circles in the specified winding order. A negative radius
// means a reverse wrap. Zero radii are useful for fixed rope endpoints.
export function tangent(a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = hypot(dx, dy)
  if (d < Math.abs(a[2] - b[2])) throw Error('带轮间距不足')
  const u = atan2(dy, dx) - acos((a[2] - b[2]) / d)
  return [xy(a[0], a[1], a[2], u), xy(b[0], b[1], b[2], u), u]
}
export function routing(circles, closed = true) {
  const N = circles.length
  const spans = circles.slice(0, closed ? N : N - 1).map((c, i) => tangent(c, circles[(i + 1) % N]))
  let L = 0
  const parts = []
  spans.forEach(([p, q, theta], i) => {
    const c = circles[i],
      s = sign(c[2]),
      r = Math.abs(c[2])
    if (r && (closed || i)) {
      const start = spans[(i + N - 1) % N][2],
        turn = s * mod(s * (theta - start))
      const length = Math.abs(turn) * r
      if (length > 1e-7) {
        parts.push({ arc: true, L, length, i, point: u => xy(c[0], c[1], c[2], start + turn * u), turn })
        L += length
      }
    }
    const length = hypot(p[0] - q[0], p[1] - q[1])
    parts.push({ L, length, i, point: u => [mix(p[0], q[0], u), mix(p[1], q[1], u)] })
    L += length
  })
  function point(s) {
    const l = closed ? mod(s, L) : clamp(s, 0, L)
    const p = parts.find(el => el.L + el.length >= l)
    return p.point(clamp((l - p.L) / p.length, 0, 1))
  }
  return { L, parts, point }
}
// A closed flat belt. Crossed runs change their axial level smoothly between
// tangency points and clear each other in depth, even when wheel sizes differ.
export function band(g, wheels, z = 0, width = 0.291, thick = 0.059, lift = null, m = belt, closed = true) {
  const path = routing(
    wheels.map(([x, y, r]) => [x, y, r + sign(r) * (thick / 2 + 0.0065)]),
    closed
  )
  const pts = []
  for (const p of path.parts) {
    const n = p.arc ? Math.ceil(Math.abs(p.turn) * 23) : lift ? 36 : 6
    for (let k = 0; k < n; k++) {
      const u = k / n
      pts.push([...p.point(u), z + (!p.arc && lift ? lift(p.i, u) : 0)])
    }
  }
  const pos = [],
    idx = [],
    N = pts.length
  for (let k = 0; k < N; k++) {
    const a = pts[!closed && k === 0 ? k : (k + N - 1) % N],
      b = pts[!closed && k === N - 1 ? k : (k + 1) % N],
      p = pts[k]
    const u = atan2(b[1] - a[1], b[0] - a[0]) + PI / 2
    for (const [i, j] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      pos.push(...xy(p[0], p[1], (i * thick) / 2, u), p[2] + (j * width) / 2)
    }
    if (!closed && k === N - 1) break
    for (let i = 0; i < 4; i++) {
      const n = (k + 1) % N,
        j = (i + 1) % 4
      idx.push(k * 4 + i, k * 4 + j, n * 4 + i, k * 4 + j, n * 4 + j, n * 4 + i)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  const flat = geo.toNonIndexed()
  flat.computeVertexNormals()
  geo.dispose()
  return mesh(g, flat, m)
}
// Reusable, deformable cord, with no allocations of GPU resources per frame.
export function cord(g, m, r = 0.044, count = 96, sides = 8, closed = false) {
  const geo = new T.BufferGeometry()
  const attr = new T.BufferAttribute(new Float32Array((count + 1) * sides * 3), 3)
  geo.setAttribute('position', attr)
  const index = []
  for (let i = 0; i < count; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides)
      index.push(a, b, a + sides, a + sides, b, b + sides)
    }
  geo.setIndex(index)
  const o = mesh(g, geo, m)
  o.frustumCulled = false
  const tangent = V(),
    normal = V(),
    axis = V(),
    right = V(1, 0, 0),
    pts = Array.from({ length: count + 1 }, () => V())
  o.setPath = fn => {
    for (let i = 0; i <= count; i++) pts[i].set(...fn(i / count))
    normal.set(0, 0, 1)
    for (let i = 0; i <= count; i++) {
      tangent
        .subVectors(
          pts[i === count ? (closed ? 1 : i) : i + 1],
          pts[i === 0 ? (closed ? count - 1 : 0) : i - 1]
        )
        .normalize()
      if (Math.abs(tangent.dot(normal)) > 0.999) normal.copy(Math.abs(tangent.x) > 0.99 ? V(0, 1, 0) : right)
      axis.crossVectors(tangent, normal).normalize()
      normal.crossVectors(axis, tangent).normalize()
      for (let j = 0; j < sides; j++) {
        const a = (TAU * j) / sides,
          c = r * cos(a),
          s = r * sin(a),
          v = pts[i]
        attr.setXYZ(
          i * sides + j,
          v.x + normal.x * c + axis.x * s,
          v.y + normal.y * c + axis.y * s,
          v.z + normal.z * c + axis.z * s
        )
      }
    }
    attr.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
    return o
  }
  o.wrap = (wheels, z = 0) => {
    const v = routing(
      wheels.map(([x, y, R]) => [x, y, R + sign(R) * (r + 0.009)]),
      closed
    )
    return o.setPath(u => [...v.point(v.L * u), z])
  }
  return o
}
