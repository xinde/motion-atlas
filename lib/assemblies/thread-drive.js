import { group, box, disc, ring, pin, iron, brass, steel, orange, PI, TAU } from '../solid.js'
import { screw, nut } from '../helix.js'
export function screwAxis(g, x = 0, y = 0, z = 0.49) {
  const frame = group(g, x, y, z)
  frame.rotation.y = PI / 2
  return frame
}
// Set zero phase at the middle of each nut. With this convention the
// displacement of a non-rotating nut is minus lead times shaft turns.
export function feedSpindle(g, pitch, split = true) {
  const frame = group(g)
  const axis = screwAxis(frame),
    shaft = group(axis)
  const stops = split ? [-1, 1] : [0]
  const nuts = stops.map(hand => {
    const center = hand * 1.39
    screw(shaft, steel, 0, 0, center, 0.153, 0.221, pitch, split ? 2.734 : 5.48, { hand: hand || 1 })
    const block = nut(axis, brass, 0, 0, center, 0.153, 0.221, pitch, 0.465, {
      outer: 0.354,
      sides: 8,
      hand: hand || 1,
    })
    return { block, hand: hand || 1, center }
  })
  if (split) disc(shaft, iron, 0, 0, 0, 0.149, 0.055)
  for (const s of [-1, 1]) {
    disc(shaft, steel, 0, 0, s * 2.966, 0.142, 0.427)
    ring(axis, iron, 0, 0, 2.963 * s, 0.264, 0.156, 0.31, 0.005)
    box(frame, iron, s * 2.963, 0, 0.116, 0.33, 0.311, 0.228)
  }
  disc(shaft, orange, 0, 0, -3.255, 0.441, 0.147)
  disc(shaft, iron, 0.31, 0, -3.354, 0.061, 0.053)
  return {
    frame,
    shaft,
    move(turns) {
      shaft.rotation.z = turns * TAU
      return nuts.map(({ block, hand, center }) => (block.position.z = center - hand * turns * pitch))
    },
  }
}
export function trunnion(root, front = 1.248) {
  return pin(root, 0, 0, 0.851, front, 0.061)
}
export function fixedThread(g, z, r, R, p, h = 0.49, hand = 1) {
  const block = nut(g, brass, 0, 0, z, r, R, p, 0.736, { hand, outer: h, sides: 8 })
  box(g, iron, 0, -0.5 * (1.31 + h), z, 0.416, 1.32 - h, 0.626)
  return block
}
