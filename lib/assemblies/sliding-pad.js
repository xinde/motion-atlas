import { group, pin, box, orange, dark, iron } from '../solid.js'

export function pad(g, h, x, w, z = 1.069) {
  const slide = group(g)
  box(slide, orange, 0, 0, z, 0.622, 0.444, 0.393)
  pin(slide, 0, 0, z - 0.625, z - 0.202, 0.1, -1)
  box(g, iron, x, -0.341, z, w, 0.217, 0.647)
  for (const i of [-1, 1]) box(g, dark, x + (w * 0.5 - 0.194) * i, (h - 0.433) / 2, z, 0.304, -h - 0.433, 0.62)
  return slide
}
