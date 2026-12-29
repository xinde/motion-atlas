import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  round,
  deg,
  model,
  range,
  group,
  bench,
  box,
  ball,
  ring,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  glass,
  water,
} from '../lib/solid.js'
import { pool, flow, visual } from '../lib/flow.js'
import { vanes } from '../lib/runner.js'

export default model({
  refs: [443],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '农业机械'],
    also: ['螺旋'],
  },
  title: '阿基米德螺旋泵',
  type: '斜轴旋转 → 沿轴提水',
  desc: '水流推动低处的叶轮，带着整根斜筒转动。被螺旋隔开的水团留在各自的低处，逐圈向上移动。',
  detail:
    '沿斜轴看，水团总在通道下侧。侧面看，通道转一圈，水团沿轴线前进一个螺距。这里采用原图的螺旋管形式，并把外筒做成透明剖视。',
  english: {
    title: 'Archimedes’ screw',
    summary:
      'Water drives a wheel at the lower end of an inclined screw. The low point of each coil carries water uphill.',
    detail:
      'Look along the shaft to see water stay in the lower part of each turn. From the side, watch it advance one pitch along the axis per revolution. The model follows the original helical tube layout and uses a transparent outer casing.',
    keywords: 'screw pump|water lift|Archimedean screw',
  },
  controls: [range('螺旋圈数', 4, 9, 1, 6, ' 圈'), range('轴线仰角', 22, 48, 1, 34, '°')],
  keywords: '螺杆 提水 阿基米德',
  build(g, [n, angle]) {
    const a = angle * deg,
      L = 5.289,
      X = cos(a),
      Y = sin(a),
      h = -(L / 2 + 0.338) * Y - 1.626
    bench(g, h, 8.463, 3.712)
    pool(g, 1.567, h + 1.313, 0, 4.863, 3.216, 1.216)
    const frame = group(g)
    frame.rotation.z = PI / 2 - a
    const shaft = group(frame)
    shaft.rotation.x = -PI / 2
    const p = group(shaft)
    disc(p, steel, 0, 0, 0, 0.163, L + 0.984)
    const R = 0.457
    const path = u => [R * cos(-TAU * n * u), R * sin(-TAU * n * u), L * (u - 0.5)]
    tube(
      p,
      brass,
      Array.from({ length: n * 35 + 1 }, (_, i) => path(i / (n * 35))),
      0.096
    )
    ring(p, glass, 0, 0, 0, 0.589, 0.564, L)
    for (const i of [-1, 1]) {
      ring(p, iron, 0, 0, (i * L) / 2, 0.611, 0.16, 0.113)
      const d = i * (L / 2 + 0.389)
      ring(shaft, dark, 0, 0, d, 0.28, 0.18, 0.193)
      const x = -d * X,
        y = d * Y
      box(g, paint, x, (h + y) / 2, -0.927, 0.229, y - h, 0.254)

      disc(g, iron, x, y, -0.67, 0.121, 0.818)
    }
    const w = group(p, 0, 0, -L / 2 + 0.48)
    ring(w, iron, 0, 0, 0, 0.714, 0.554, 0.521)
    vanes(w, 0.679, 1.236, 11, 0.161, 0, 0.537, orange, 0.064)
    ring(w, steel, 0, 0, 0.256, 1.245, 1.124, 0.072)
    const packets = Array.from({ length: n }, () => visual(ball(shaft, water, -R, 0, 0, 0.152)))
    const input = flow(
      g,
      [
        [2.316, h + 1.255, -1.499],
        [2.036, h + 1.299, 0],
        [1.951, h + 1.281, 1.458],
      ],
      { count: 10 }
    )
    const outlet = flow(g, u => [(-L * X) / 2 - R * Y - u * 0.491, (L * Y) / 2 - R * X - u * u * 1.384, 0.1], {
      count: 8,
    })
    return {
      move(t) {
        p.rotation.z = t
        packets.forEach((v, j) => (v.position.z = L * ((j + mod((t - PI) / TAU, 1)) / n - 0.5)))
        input(t * 3)
        outlet(t * 3, sin(t - PI / 2) > 0)
      },
      labels: [tag('螺旋管', p, -R, 0, L * 0.261, -1), tag('驱动叶轮', w, 0.921, 0, 0.271)],
      metric: '每转提升高度 ' + round((L * Y) / n),
    }
  },
})
