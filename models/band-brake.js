import {
  TAU,
  xy,
  model,
  range,
  group,
  bench,
  post,
  pin,
  pulley,
  disc,
  place,
  tag,
  sector,
  iron,
  dark,
  orange,
  steel,
  belt,
  strut,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [242],
  cat: '摩擦',
  facets: { motion: ['摆动 → 直线', '触发 → 启停'], purpose: ['制动与止逆'], scene: ['起重搬运', '工业传动'] },
  title: '带式制动器',
  type: '杠杆下压 → 抱紧轮缘',
  desc: '向下压手柄，带子的自由端被拉向固定端，包围鼓轮的带子收紧。',
  detail:
    '拉紧量增加时，制动带的工作段靠向圆周。示例按设定的制动程度显示鼓轮转速变化，未模拟摩擦热和真实制动距离。',
  english: {
    title: 'Band brake',
    summary:
      'Press the lever down to draw the free end of the band toward its fixed end and tighten it around the drum.',
    detail:
      'As you increase braking, the working length of the band draws closer to the rim. The model varies drum speed with the selected brake setting. It does not calculate frictional heating or stopping distance.',
  },
  controls: [range('制动程度', 0, 100, 1, 43, '%'), range('轮鼓半径', 1.039, 1.639, 0.005, 1.404)],
  stationaryWhen: ([v]) => v === 100,
  build(g, [v, r]) {
    const x = -1.064,
      h = -2.159,
      q = v / 100,
      gap = 0.195 * (1 - q)
    bench(g, h, 7.492, 3.147)
    post(g, x, 0, h, -0.831, 0.482)
    const drum = pulley(g, x, 0, 0, r, iron, 0.651, 6)
    const B = [x + r + 0.755, -0.294]
    post(g, ...B, h, -0.934, 0.576)
    const arm = connecting(g, orange, 2.166, 0.332, 0.204)
    const angle = 0.414 - 0.664 * q
    place(arm, B, angle)
    const P = xy(...B, 0.633, angle)
    const ribbon = group(g, x)
    const R = r + gap + 0.066
    sector(ribbon, belt, 0, 0, 0, R + 0.041, R - 0.041, 0.621, TAU - 0.621, 0.459, 0.008)
    for (const side of [-1, 1]) {
      const C = xy(x, 0, R, 0.621 * side)
      const f = side > 0 ? P : B
      strut(g, dark, [...C, 0], [...f, 0], 0.068)
      disc(g, steel, ...C, 0, 0.082, 0.463)
    }
    pin(arm, 0.633, 0, -0.436, 0.151, 0.081)
    disc(arm, dark, 2.057, 0, 0, 0.248, 0.287)
    return {
      move(t) {
        drum.rotation.z = t * (1 - q)
      },
      labels: [tag('制动带', ribbon, -R, 0, 0.22, -1), tag('手柄', arm, 1.593, 0, 0.094)],
      metric: v === 100 ? '制动保持' : '示意转速 ' + (100 - v) + '%',
    }
  },
})
