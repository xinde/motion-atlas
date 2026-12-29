import {
  PI,
  model,
  range,
  round,
  group,
  bench,
  bore,
  ring,
  disc,
  rodX,
  rodY,
  tag,
  orange,
  iron,
  steel,
  bright,
  brass,
  dark,
} from '../lib/solid.js'
import { trio, bearing } from '../lib/transmission.js'
import { bevel, bevelAngle } from '../lib/bevel.js'
import { load } from '../lib/hoist.js'

export default model({
  refs: [372],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 旋转'],
    purpose: ['计数与测量', '运动合成'],
    scene: ['仪器仪表', '发动机'],
    also: ['轮系'],
  },
  title: '怀特差动测功器',
  type: '传递转矩 → 框架反力',
  desc: '四只锥齿轮装在同一环架中。固定环架，输入轴会带动输出轴反向旋转，松开后框架也可以转动。',
  detail:
    '调节环架跟随程度，比较同一输入下两根轴的转速。当环架被约束时，挂在带子上的砝码可用来衡量反力矩。这里只展示不同约束下的差动关系。',
  english: {
    title: 'White’s dynamometer',
    summary:
      'Four bevel gears share a carrier. Hold it still to make the shafts turn opposite ways, then release it.',
    detail:
      'Vary how closely the carrier follows the input and compare both shaft speeds. When the carrier is restrained, a weight on a band can measure the reaction torque. This model shows the differential motion under different constraints.',
  },
  controls: [range('环架跟随', 0, 100, 1, 0, '%'), range('轮齿数', 16, 24, 2, 18, ' 齿')],

  build(g, [v, n]) {
    const h = -2.534
    bench(g, h, 6.338, 4.526)
    const { l, r, upright, fork } = trio(g, n, 1.756 / n, { carrier: true, balance: false })
    const axis = group(fork)
    axis.rotation.x = PI / 2
    const lower = bevel(axis, n, n, 1.756 / n, orange)
    const support = ring(fork, dark, 0, 0, 0, 1.908, 1.729, 0.576, 0.023)
    support.rotation.y = PI / 2
    for (const i of [-1, 1]) {
      bearing(g, i * 2.512, 0, h)
      ring(fork, iron, 0, i * 1.474, 0, 0.213, bore, 0.517).rotation.x = PI / 2
      rodY(fork, bright, 0, i * 1.273, 0, 0.094, 0.957)
    }
    rodX(g, steel, 0, 0, 0, 0.104, 5.821)
    if (!v) {
      rodY(g, brass, 0, -0.314, 1.96, 0.036, 2.382)
      load(g, 0, -1.482, 1.941, 0.607, 0.589)
      disc(g, iron, 0, 0.783, 1.949, 0.079, 0.241)
    }
    return {
      move(t) {
        const c = (v / 100) * t
        fork.rotation.x = c
        r.rotation.z = bevelAngle(0, n, n, 1) + t
        l.rotation.z = bevelAngle(0, n, n, -1) + t - 2 * c
        upright.rotation.z = c - t
        lower.rotation.z = c - t
      },
      labels: [tag('环架', fork, 0, 1.819, 0, -1), tag('传动轮', r, 0, 0, 1.062)],
      metric: '输出相对转速 ' + round(v / 50 - 1, 2) + '×',
    }
  },
})
