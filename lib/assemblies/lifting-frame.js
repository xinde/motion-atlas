import { strut, box, dark, iron, paint, cos, clamp, smooth } from '../solid.js'

export function support(g, h, top) {
  box(g, paint, 0, (h + top) / 2, -1.432, 0.247, top - h, 0.239)
  box(g, iron, 0, top, -0.667, 0.251, 0.187, 1.69)
  const wire = strut(g, dark, [0, top, 0], [0, 0, 0], 0.065)
  return y => wire.join([0, top - 0.096, 0], [0, y, 0])
}

export function cycle(t) {
  const u = (1 - cos(t)) * 0.5
  return [smooth(clamp(u / 0.356, 0, 1)), smooth(clamp((u - 0.356) / 0.644, 0, 1))]
}
