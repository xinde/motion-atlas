import { PI, cos, sin, bore, pulley, ring, bolt, dark, bright, iron } from '../solid.js'

export function balancedWheel(g, x, y, r, z = -0.295, R = 1.715) {
  const w = pulley(g, x, y, z, R, iron, 0.465, 6)
  for (const side of [-1, 1]) {
    if (side === 1) ring(w, dark, 0, 0, 0, R + 0.051, R, 0.599, 0.013)
    ring(w, bright, 0, 0, side * 0.299, R + 0.052, R * 0.9, 0.044, 0.012)
    ring(w, iron, 0, 0, side * 0.32, R * 0.971, R * 0.918, 0.02, 0.005)
    for (let j = 0; j < 6; j++)
      bolt(w, R * 0.939 * cos((j * PI) / 3), R * 0.939 * sin((j * PI) / 3), side * 0.331, 0.049).rotation.y =
        side < 0 ? PI : 0
  }
  ring(w, bright, 0, 0, 0, R + 0.06, R + 0.049, 0.081, 0.003)
  ring(w, dark, 0, 0, 0.316, 0.37, bore, 0.091, 0.009)
  ring(w, bright, 0, 0, 0.383, 0.258, bore, 0.043, 0.006)
  return w
}
