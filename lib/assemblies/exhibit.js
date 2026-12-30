// Sectioned mechanisms sit on a common datum. Z=0 is the front face of the
// mounting plate, positive Z points toward the observer.
import {
  TAU,
  sin,
  cos,
  atan2,
  hypot,
  min,
  group,
  box,
  disc,
  ring,
  plate,
  capsule,
  rodY,
  bolt,
  bench,
  mat,
  iron,
  paint,
  black,
  steel,
  bright,
  orange,
  dark,
  brass,
} from '../solid.js'

export const pine = mat(0xd6a069, 0.09, 0.55)
export const ceramic = mat(0xe4edf2, 0.15, 0.42)
export const rubber = mat(0x222e3b, 0.06, 0.66)
export const copper = mat(0xcc703e, 0.7, 0.26)
export const blue = mat(0x2478ae, 0.42, 0.35)

export function panel(g, w = 6, h = 3.6, depth = 2.1) {
  bench(g, -h / 2, w + 0.75, depth, 0, 0.21)
  const plate = group(g)
  box(plate, paint, 0, 0, -0.177, w, h, 0.214, 0.07)
  box(plate, dark, 0, 0.028, -0.036, w - 0.146, h - 0.14, 0.072, 0.031)
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      disc(plate, iron, s * (w / 2 - 0.234), k * (h / 2 - 0.248), 0.002, 0.072, 0.007, 20)
      disc(plate, black, s * (w / 2 - 0.234), k * (h / 2 - 0.248), 0.007, 0.038, 0.005, 6)
    }
  return plate
}

// A frame with a real opening, useful for cutaways and appliance panels.
export function frame(g, m, x, y, z, w, h, b = 0.16, d = 0.22) {
  const f = group(g, x, y, z)
  for (const s of [-1, 1]) {
    box(f, m, 0, (s * (h - b)) / 2, 0, w, b, d, min(0.035, b / 4, d / 4))
    box(f, m, (s * (w - b)) / 2, 0, 0, b, h - 2 * b, d, min(0.027, b / 5, d / 5))
  }
  return f
}
export function pillar(g, x, low, top, z = 0, w = 0.4, d = 0.45) {
  const p = group(g, x, low, z)
  box(p, iron, 0, (top - low) / 2, 0, w, top - low, d)
  box(p, paint, 0, 0.072, 0, w + 0.5, 0.144, d + 0.32)
  for (const s of [-1, 1]) bolt(p, s * (w / 2 + 0.116), 0.14, 0, 0.068, true)
  return p
}
export function stud(g, x, y, z, r = 0.088) {
  const p = group(g, x, y, z)
  disc(p, dark, 0, 0, 0.012, r * 1.19, 0.024, 24)
  disc(p, bright, 0, 0, 0.036, r, 0.026, 24)
  disc(p, black, 0, 0, 0.051, r * 0.45, 0.007, 6)
  return p
}
// Flat plate link. The optional end caps indicate the pin centers on
// the exposed face. Adjacent link layers use their own bearing faces.
export function blade(g, m, x, y, z, len, width = 0.23, depth = 0.14, caps = true) {
  const o = group(g, x, y, z)
  plate(o, m, capsule(len, width / 2 - 0.008), 0, 0, 0, depth, 0.008)
  if (caps) for (const s of [0, len]) stud(o, s, 0, depth / 2, width * 0.29)
  return o
}
export function drum(g, m, x, y, z, r, d = 0.19) {
  const p = group(g, x, y, z)
  disc(p, m, 0, 0, 0, r, d, 48)
  ring(p, m === steel ? iron : bright, 0, 0, d / 2 + 0.007, r * 0.944, r * 0.847, 0.016, 0.002)
  disc(p, paint, 0, 0, d / 2 + 0.022, r * 0.329, 0.048, 24)
  disc(p, brass, 0, 0, d / 2 + 0.063, r * 0.196, 0.034, 16)
  disc(p, m === orange ? black : orange, r * 0.658, 0, d / 2 + 0.011, r * 0.098, 0.023, 18)
  return p
}
export function dial(g, x, y, z, r, count = 24) {
  const p = group(g, x, y, z)
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count
    box(
      p,
      i % 5 ? steel : orange,
      r * cos(a),
      r * sin(a),
      0,
      i % 5 ? 0.078 : 0.127,
      0.025,
      0.021,
      0.005
    ).rotation.z = a
  }
  return p
}
export function washerY(g, m, x, y, z, r, bore, h) {
  const o = ring(g, m, x, y, z, r, bore, h, 0.005)
  o.rotation.x = -Math.PI / 2
  return o
}
export function knob(g, x, y, z, r = 0.21) {
  const k = group(g, x, y, z)
  rodY(k, dark, 0, 0.046, 0, r, 0.092)
  rodY(k, orange, 0, 0.126, 0, r * 0.935, 0.071)
  return k
}
// Adjustable span in the XY plane. The local X coordinate runs from -.5 to .5.
export function span(g, m, z, width = 0.113, depth = 0.124) {
  const segment = box(g, m, 0, 0, z, 1, width, depth, 0)
  segment.between = (x, y, X, Y) => {
    segment.position.x = (x + X) / 2
    segment.position.y = (y + Y) / 2
    segment.rotation.z = atan2(Y - y, X - x)
    segment.scale.x = Math.max(0.0001, hypot(X - x, Y - y))
    return segment
  }
  return segment
}

// The clock is absolute so dragging a phase slider back and forth is reversible.
export function rig(animate, ...labels) {
  function move(t) {
    animate(t, (1 - cos(t)) / 2)
  }
  move(0)
  return { move, labels }
}
