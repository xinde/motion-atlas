import {
  PI,
  TAU,
  cos,
  xy,
  model,
  range,
  group,
  arm,
  post,
  bench,
  ring,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  steel,
  iron,
} from '../lib/solid.js'
import { band } from '../lib/bands.js'
import { housing, apertures } from '../lib/assemblies/rotor-housing.js'

export default model({
  refs: [428],
  cat: '活塞',
  facets: { motion: ['流体 → 机械运动', '旋转 → 旋转'], purpose: ['动力转换'], scene: ['发动机'] },
  title: '柔性衬套滚轮机',
  type: '滚轮公转 → 柔性边界变形',
  desc: '三根辐臂带着滚轮沿圆周移动。柔性衬套贴着滚轮外缘，把滚轮与外壳之间分成变化的空间。',
  detail:
    '衬套用相邻滚轮的公切线和包角构成。圆周上相同位置到衬套的距离随着滚轮经过而改变。这个几何模型忽略了衬套张力和内部压力变化。',
  english: {
    title: 'Flexible liner engine',
    summary:
      'Three arms carry rollers in a circle. A flexible liner wraps around them to form changing pockets in the casing.',
    detail:
      'Straight tangents join the sections of liner wrapped around adjacent rollers. Watch the gap between the liner and a fixed point on the casing as a roller passes. This geometric model omits liner tension and pressure changes.',
  },
  controls: [range('滚轮数', 3, 6, 1, 3, ' 个'), range('滚轮半径', 0.225, 0.396, 0.003, 0.345)],

  build(g, [n, r]) {
    const R = 2,
      h = -2.533,
      D = R - r - 0.116
    bench(g, h, 5.644)
    post(g, 0, 0, h, -0.932, 0.569)
    housing(g, R, h, -0.541)
    apertures(g, 1.693, 0.362, -0.469)
    const carrier = group(g)
    const wheels = [],
      route = []
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        P = xy(0, 0, D, a)
      const p = arm(carrier, orange, D, -0.299, 0.182, 0.151, { flat: true })
      p.rotation.z = a
      pin(carrier, ...P, -0.412, 0.39)
      const q = group(carrier, ...P)
      ring(q, steel, 0, 0, 0.069, r, bore, 0.481, 0.01)
      disc(q, brass, r * 0.73, 0, 0.326, 0.041, 0.033, 16)
      wheels.push(q)
      route.push([...P, r])
    }
    ring(carrier, iron, 0, 0, -0.091, 0.279, bore, 0.629)
    band(carrier, route, 0.068, 0.476, 0.071)
    return {
      move(t) {
        carrier.rotation.z = t
        for (const w of wheels) w.rotation.z = -(D / r + 1) * t
      },
      labels: [
        tag('滚轮', wheels[0], 0, 0, 0.433),
        tag('弹性衬套', carrier, ...xy(0, 0, D * cos(PI / n) + r + 0.041, PI / n), 0.294, -1),
      ],
    }
  },
})
