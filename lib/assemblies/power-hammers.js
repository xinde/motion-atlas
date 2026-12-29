import { box, steel, iron, paint, group, rodY, brass, orange, dark, bright } from '../solid.js'

export function anvil(g, x, h, top) {
  const H = top - h
  box(g, iron, x, h + H * 0.246, 0, 1.458, H * 0.494, 1.276)
  box(g, paint, x, h + H * 0.662, 0, 1.073, H * 0.491, 0.987)
  box(g, steel, x, top - 0.089, 0, 1.316, 0.177, 0.947)
}

export function hammer(g, x, r, L) {
  const p = group(g, x)
  rodY(p, brass, 0, 0, 0, r - 0.016, 0.369)
  rodY(p, steel, 0, 0, 0, r - 0.009, 0.117)
  rodY(p, bright, 0, -L / 2, 0, 0.127, L)
  rodY(p, dark, 0, -L + 0.233, 0, 0.239, 0.29)
  box(p, orange, 0, -L, 0, 0.872, 0.513, 0.852)
  box(p, dark, 0, -L - 0.304, 0, 0.818, 0.11, 0.788, 0.019)
  return p
}
