import {
  TAU,
  PI,
  mod,
  clamp,
  ball,
  sin,
  cos,
  group,
  box,
  ring,
  disc,
  tag,
  model,
  range,
  bench,
  bolt,
  pin,
  arm,
  glass,
  paint,
  black,
  brass,
  steel,
  bright,
  orange,
  iron,
  round,
} from '../lib/solid.js'
import { sweep } from '../lib/helix.js'
import { visual, bubbles } from '../lib/flow.js'

const rb = 0.148
// Conjugate involutes separated by half a turn have a normal spacing of
// PI * rb. Subtract both half-thicknesses and a small running clearance.
export const orbitRadius = wall => PI * rb - wall - 0.014
// At a fixed contact the two involute parameters differ by PI. With
// clockwise input their shared parameter decreases, moving pockets inward.
// Track the midline of a wide section, never individual gas particles.
export function pocketMarker(t, wall, turns, offset = 0) {
  const a = mod(PI / 2 - t, TAU) + offset
  const e = orbitRadius(wall)
  const mid = rb * (a + PI / 2)
  return {
    a,
    x: rb * cos(a) + mid * sin(a) + (e * cos(t)) / 2,
    y: rb * sin(a) - mid * cos(a) - (e * sin(t)) / 2,
    size: clamp(Math.min(a - 1.77, 1.57 + turns * TAU - PI - a) * 1.8, 0, 1),
  }
}
function scroll(g, m, turns, wall, sign) {
  return sweep(
    g,
    m,
    u => {
      const a = 1.67 + u * TAU * turns
      return [
        [-1, -0.542],
        [1, -0.542],
        [1, 0.542],
        [-1, 0.542],
      ].map(([side, z]) => {
        const v = rb * a + (side * wall) / 2
        return [
          sign * (rb * cos(a) + v * sin(a)),
          sign * (rb * sin(a) - v * cos(a)),
          z + (sign > 0 ? -0.019 : 0.019),
        ]
      })
    },
    288
  )
}
export default model({
  refs: [],
  legacy: 18,
  modern: true,
  cat: '容积机械',
  facets: {
    motion: ['旋转 → 旋转', '机械运动 → 流体'],
    purpose: ['压缩', '泵送'],
    scene: ['泵与压缩机', '家用电器'],
    also: ['连杆'],
  },
  title: '空调涡旋压缩机',
  type: '偏心公转 → 气腔收缩',
  desc: '银色涡盘固定不动，橙色涡盘沿小圆平移。盯住一处月牙形空腔，看它怎样向中心收拢。',
  detail:
    '两条渐开线相差半圈。外周的偏心曲柄等长同相，使动涡盘只公转、不自转。调厚涡壁时，偏心距也随之减小。青色圆点标示气腔宽处，中心孔表示排气口。这里保留演示间隙，省略密封与热力学过程。',
  english: {
    title: 'Scroll compressor',
    summary:
      'The orange scroll orbits without spinning. Follow a crescent-shaped pocket as it travels toward the center.',
    detail:
      'The two involutes are offset by half a turn. Equal, synchronized cranks prevent the moving scroll from spinning. Thicker walls require a smaller orbit. Cyan dots highlight the wide parts of the pockets and the central hole marks discharge. Clearance is exaggerated. Sealing and thermodynamics are omitted.',
    keywords: 'air conditioner|heat pump|refrigerator|orbiting scroll|HVAC',
  },
  keywords: '空调 热泵 冰箱 制冷 压缩机 动涡盘 静涡盘 渐开线 现代生活',
  angle: 125,
  controls: [range('涡壁厚度', 0.144, 0.226, 0.002, 0.196), range('涡线圈数', 1.65, 2.15, 0.05, 2.05, ' 圈')],
  build(g, [wall, turns]) {
    const e = orbitRadius(wall)
    bench(g, -3.83, 7.6, 3.12)
    ring(g, paint, 0, 0, -0.732, 3.39, 0.168, 0.334)
    ring(g, black, 0, 0, -0.931, 3.29, 0.183, 0.078)
    ring(g, bright, 0, 0, -0.718, 3.425, 3.38, 0.29, 0.008)
    for (const side of [-1, 1]) {
      box(g, iron, side * 1.013, -3.49, -0.69, 0.5, 0.679, 1.06)
      box(g, paint, side * 1.013, -3.772, -0.64, 1.351, 0.117, 1.59)
      bolt(g, side * 1.45, -3.712, -0.251, 0.096, true)
    }
    const fixed = scroll(g, steel, turns, wall, 1)
    const moving = group(g)
    const orbit = scroll(moving, orange, turns, wall, -1)
    const cover = glass.clone()
    cover.opacity = 0.058
    cover.userData.owned = true
    disc(moving, cover, 0, 0, 0.595, 2.797, 0.063, 96)
    ring(moving, iron, 0, 0, 0.627, 3.319, 2.786, 0.113, 0.009)
    ring(moving, bright, 0, 0, 0.691, 3.305, 3.192, 0.04, 0.006)
    box(moving, orange, 0, 3.027, 0.708, 0.23, 0.292, 0.043, 0.011)
    const markers = []
    for (let k = 0; k < 2; k++) {
      for (let j = -2; j <= 2; j++) {
        const dot = visual(ball(g, bubbles, 0, 0, 0.404, 0.075))
        markers.push({ dot, k, j })
      }
    }
    const cranks = []
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + 0.389
      const x = 3.055 * cos(a),
        y = 3.055 * sin(a)
      const p = group(g, x, y)
      disc(g, iron, x, y, -0.471, 0.225, 0.181)
      disc(g, steel, x, y, -0.025, 0.086, 1.064)
      arm(p, brass, e, 0.432, 0.145, 0.145, {
        holes: [
          [0, 0, 0.093],
          [e, 0, 0.087],
        ],
        bush: false,
        flat: true,
      })
      pin(p, e, 0, 0.35, 0.568, 0.078, 0)
      disc(moving, orange, x, y, 0.708, 0.175, 0.06)
      bolt(moving, x, y, 0.738, 0.089)
      cranks.push(p)
    }
    for (let j = 0; j < 18; j++) {
      const a = ((j + 0.5) * TAU) / 18 + 0.389
      bolt(moving, 3.067 * cos(a), 3.067 * sin(a), 0.681, 0.062)
    }
    return {
      move(t) {
        moving.position.set(e * cos(t), -e * sin(t), 0)
        for (const crank of cranks) crank.rotation.z = -t
        for (const { dot, k, j } of markers) {
          const p = pocketMarker(t, wall, turns, k * TAU + j * 0.143)
          dot.visible = p.size > 0
          dot.scale.setScalar(0.001 + p.size * (0.95 - 0.11 * Math.abs(j)) * Math.min(1, 0.34 + p.a * 0.09))
          dot.position.set(p.x, p.y, 0.411)
        }
      },
      labels: [
        tag('动涡盘', orbit, -rb, rb * TAU, 0.573, -1),
        tag('静涡盘', fixed, -rb * PI * 3.5, -rb, 0.536, -1, 1),
        tag('偏心曲柄', cranks[0], e, 0, 0.744),
      ],
      metric: '公转半径 ' + round(e, 3),
    }
  },
})
