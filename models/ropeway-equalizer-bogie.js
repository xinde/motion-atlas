import {
  model,
  range,
  min,
  teal,
  steel,
  orange,
  disc,
  dark,
  brass,
  box,
  iron,
  asin,
  sin,
  cos,
  place,
  between,
  tag,
} from '../lib/solid.js'
import { panel, drum, span, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 168,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['平衡与补偿', '导向与支承'],
    scene: ['公共交通', '起重搬运'],
    also: ['滑轮'],
  },
  title: '缆车支索轮自动均载架',
  type: '摆动 → 摆动',
  desc: '多级摇架允许各只托索轮随索线高低摆动，分担载荷。',
  detail:
    '下层摇架分别支承成对托轮，上层摇架再连接相邻支点。给定索线曲率后逐级求各杆中点，使托轮围绕支点随动。几何模型说明均载原理，不计算实际索力。',
  english: {
    title: 'Ropeway equalizer bogie',
    summary: 'Nested rockers distribute a rope across multiple sheaves.',
    detail:
      'Each upper equalizer supports the centers of two lower rockers. Circular placement of the wheel centers preserves the rocker spans as the track shifts. Reactions are not computed.',
  },
  keywords: '索线曲率 摇架级数',
  angle: 58,
  controls: [range('索线曲率', 0.04, 0.13, 0.005, 0.095), range('均载级数', 1, 3, 1, 2)],
  build(g, [curve, layers]) {
    const N = 2 ** layers,
      w = 7.166 / N,
      r = min(0.671, w * 0.333)
    panel(g, 9.271, 5.713)
    const rollers = Array.from({ length: N }, () => drum(g, teal, 0, 0, 0.235, r, 0.396))
    const rockers = Array.from({ length: layers }, (_, i) =>
      Array.from({ length: N / 2 ** (i + 1) }, () =>
        span(g, i % 2 ? steel : orange, 0.61 + i * 0.211, 0.146, 0.127)
      )
    )
    const pins = rockers.map((level, i) =>
      level.map(() => disc(g, dark, 0, 0, 0.717 + i * 0.211, 0.067, 0.054))
    )
    const rope = ribbon(g, brass, 0.183, 0.112, 0.194, 106)
    box(g, iron, 0, -2.681, 0.613, 5.866, 0.118, 1.187)
    const frame = span(g, iron, 0.861 + 0.211 * (layers - 1), 0.387, 0.186)
    return rig(
      t => {
        const R = 1 / curve,
          alpha = asin(w / (2 * R)) * 2,
          theta = 0.098 * sin(t)
        const arc = (v, d = 0) => [(R + d) * sin(v), 0.636 + (R + d) * cos(v) - R]
        let pts = rollers.map((o, i) => {
          const p = arc((i - (N - 1) / 2) * alpha + theta)
          place(o, p, -t)
          return p
        })
        rockers.forEach((rows, i) => {
          pts = rows.map((o, k) => {
            const a = pts[2 * k],
              b = pts[2 * k + 1],
              mid = between(a, b)
            o.between(...a, ...b)
            place(pins[i][k], mid)
            return mid
          })
        })
        rope.bend(v => arc((v - 0.5) * alpha * (N + 0.337) + theta, r + 0.078))
        frame.between(pts[0][0], -2.592, ...pts[0])
      },
      tag('托索轮', rollers[0], 0, 0.084, 0.292, -1),
      tag('均载摇架', rockers.at(-1)[0], 0, 0.019, 0.093),
      tag('承载索', rope, 0.562, 1.292, 0.269)
    )
  },
})
