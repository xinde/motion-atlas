// Shared finishes are created once. Per-instance materials must set
// userData.owned if they need disposal when the viewer changes models.
import { MeshStandardMaterial, DoubleSide } from 'three'

export const mat = (color, metalness = 0.47, roughness = 0.36, opts = {}) =>
  new MeshStandardMaterial({ color, metalness, roughness, ...opts })
const metal = (color, metalness = 0.78, roughness = 0.32) => mat(color, metalness, roughness)
export const steel = metal(0xbcc5ce),
  bright = metal(0xd3dae1, 0.929, 0.198),
  dark = metal(0x404957, 0.71, 0.33),
  iron = metal(0x717b86),
  black = metal(0x1d242c, 0.55, 0.38),
  orange = metal(0xff6305, 0.3, 0.289),
  brass = metal(0xe9a253, 0.65, 0.28),
  paint = metal(0x303943, 0.38, 0.42)

export const belt = mat(0x21292e, 0.15, 0.58),
  teal = mat(0x087f8d),
  rope = mat(0xb57731, 0.18, 0.55),
  red = mat(0xb8341a)
export const glass = mat(0x81bdd2, 0.05, 0.18, {
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
  side: DoubleSide,
})
export const water = mat(0x0c8aad, 0.1, 0.18, { transparent: true, opacity: 0.62, depthWrite: false })
