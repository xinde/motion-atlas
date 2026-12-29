import {
  T,
  PI,
  TAU,
  sin,
  cos,
  box,
  ring,
  plate,
  hole,
  bolt,
  dark,
  bright,
  iron,
  paint,
  group,
  disc,
  brass,
  teal,
  black,
} from '../solid.js'

export function housing(g, R, h = -2.31, z = -0.515, dy = 0) {
  ring(g, iron, 0, 0, 0, R + 0.167, R, 0.813)
  ring(g, bright, 0, 0, 0.418, R + 0.143, R + 0.048, 0.048, 0.008)
  const rear = new T.Shape()
  rear.absarc(0, 0, R + 0.072, 0, TAU)
  hole(rear, 0, dy, 0.134)
  plate(g, paint, rear, 0, 0, z, 0.14, 0.012)
  for (const s of [-1, 1]) {
    box(g, dark, s * 0.923, (h - R + 0.078) / 2, 0, 0.381, -R - h + 0.078, 0.651)
    for (let i = 0; i < 5; i++) {
      const a = ((i + 0.5) * PI) / 5
      bolt(g, s * (R + 0.094) * cos(a), s * (R + 0.094) * sin(a), 0.451, 0.057)
    }
  }
}

export function apertures(g, R, y, z = -0.454) {
  return [-1, 1].map(i => {
    const p = group(g, i * R, y, z)
    disc(p, black, 0, 0, 0, 0.146, 0.046)
    ring(p, i > 0 ? teal : brass, 0, 0, 0.027, 0.18, 0.125, 0.015, 0.007)
    return p
  })
}
