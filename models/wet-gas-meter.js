import {
  T,
  PI,
  TAU,
  asin,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  disc,
  plate,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  glass,
  water,
} from '../lib/solid.js'
import { flow, visual, vapor } from '../lib/flow.js'
import { vanes } from '../lib/runner.js'

export default model({
  refs: [481],
  cat: '气动',
  facets: {
    motion: ['流体 → 机械运动'],
    purpose: ['计数与测量'],
    scene: ['仪器仪表', '管道系统'],
    also: ['量具'],
  },
  title: '湿式气体流量计',
  type: '分室进气 → 转数计量',
  desc: '转鼓有若干个容积相同的气室。气体轮流顶开各室内的水，气室转过上方后再重新进水。',
  detail:
    '水面略高于轴心，使各室轮流形成水封。观察进气口附近的弯叶，再调整气室数量。完整转过一周，各室都完成一次充气和排气。',
  english: {
    title: 'Wet gas meter',
    summary:
      'Gas displaces water from equal chambers in a rotating drum. Each chamber refills with water after passing the top.',
    detail:
      'The water level lies just above the axis, sealing each chamber in turn. Watch the curved vanes near the inlet and vary the chamber count. Each chamber fills with gas and empties once per revolution.',
  },
  controls: [range('气室数量', 3, 6, 1, 4, ' 室'), range('水面高于轴心', 0.066, 0.339, 0.003, 0.192)],

  build(g, [n, level]) {
    const R = 1.882,
      h = -2.513
    bench(g, h, 5.38, 3.605)
    post(g, 0, 0, h, -1.323, 0.836)
    ring(g, iron, 0, 0, 0, R + 0.282, R + 0.116, 1.348)
    ring(g, dark, 0, 0, -0.663, R + 0.139, bore, 0.111)
    disc(g, glass, 0, 0, 0.671, R + 0.11, 0.054)
    for (const i of [-1, 1]) box(g, paint, i * 0.886, h + 0.36, 0, 0.271, 0.72, 0.674)
    const drum = group(g)
    ring(drum, steel, 0, 0, -0.462, R, bore, 0.156)
    vanes(drum, 0.249, R, n, -1.18, 0.036, 0.894, orange, 0.068)
    ring(drum, bright, 0, 0, 0.481, R, R - 0.054, 0.082)
    ring(drum, brass, 0, 0, 0.02, 0.217, bore, 1.026)
    const s = new T.Shape(),
      a = asin(level / (R + 0.064))
    s.absarc(0, 0, R + 0.064, PI - a, TAU + a)
    s.closePath()
    visual(plate(g, water, s, 0, 0, 0, 1.164, 0.009))
    const air = flow(
      g,
      [
        [0, level, 0],
        [-0.08, 0.46, 0.027],
        [-0.264, 0.931, 0.041],
        [-0.341, 1.662, 0.116],
      ],
      { count: 10, m: vapor }
    )
    return {
      move(t) {
        drum.rotation.z = t
        air(t * n)
      },
      labels: [tag('转鼓', drum, 1.416, 0.323, 0.546), tag('水封', g, -1.188, level, 0.648, -1)],
    }
  },
})
