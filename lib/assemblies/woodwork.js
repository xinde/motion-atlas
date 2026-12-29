import { mat, polygon, iron } from '../solid.js'

export const timber = mat(0xc48a52, 0.196, 0.573)

export const wood = mat(0xc18c5b, 0.176, 0.526)

export function blade(g, l, h, z, m = iron) {
  const pts = [
    [0, h],
    [0, 0],
  ]
  const n = Math.floor(l / 0.119)
  for (let i = 0; i < n; i++) pts.push([((i + 0.73) * l) / n, -0.092], [((i + 1) * l) / n, 0])
  pts.push([l, h])
  return polygon(g, m, pts, z, 0.081, [], 0.005)
}
