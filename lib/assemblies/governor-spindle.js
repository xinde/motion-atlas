import { PI, group, bench, ring, rodY, iron, bright, dark, range } from '../solid.js'

export function spindle(g, h = -2.687, top = 2.768) {
  bench(g, h, 5.996, 4.213)
  const frame = group(g)
  rodY(frame, bright, 0, (top + h) / 2, 0, 0.104, top - h)
  ring(g, dark, 0, h + 0.328, 0, 0.426, 0.119, 0.647, 0.024).rotation.x = PI / 2
  rodY(frame, iron, 0, top, 0, 0.274, 0.194)
  return frame
}

export function collar(frame, y, m = iron, r = 0.326) {
  const p = group(frame, 0, y)
  ring(p, m, 0, 0, 0, r, 0.118, 0.453, 0.019).rotation.x = PI / 2
  for (const u of [-1, 1]) ring(p, bright, 0, u * 0.201, 0, r + 0.037, 0.121, 0.067, 0.012).rotation.x = PI / 2
  return p
}

export const rate = range('相对转速', 0.69, 1.35, 0.01, 1, '×')
