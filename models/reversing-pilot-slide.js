import {
  model,
  pick,
  range,
  box,
  iron,
  dark,
  steel,
  group,
  orange,
  teal,
  rodX,
  brass,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, blue, rig } from '../lib/assemblies/exhibit.js'
import { pipe, flow, vapor } from '../lib/flow.js'

export default model({
  refs: [],
  project: 128,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['流体 → 流体', '直线 → 直线'],
    purpose: ['切换与联锁', '换向'],
    scene: ['管道系统', '家用电器'],
  },
  title: '热泵四通换向阀',
  type: '流体 → 流体',
  desc: '先导阀改变主滑块两侧压力，让不同管口成对相连。',
  detail:
    '先导阀先换位，使主活塞两端受压状态互换。下方滑块的凹槽随之平移，跨接中间回气口和一侧支管，另一侧则与上方入口相通。',
  english: {
    title: 'Reversing pilot slide',
    summary: 'A pilot reverses pressure across a four-way shuttle.',
    detail:
      'The lower recess pairs a side branch with the middle return. Switching pilot pressure moves the recess to the other branch, connecting the remaining branch to the top supply.',
  },
  keywords: '先导状态 滑块行程',
  angle: 106,
  controls: [pick('先导状态', ['左先导', '右先导'], 0), range('滑块行程', 1.18, 1.75, 0.01, 1.52)],
  build(g, [pilot, stroke]) {
    panel(g, 7.812, 4.743)
    for (const s of [-1, 1]) {
      box(g, iron, 1.824 * s, 0.776, 0.177, 3.047, 0.239, 0.331)
      box(g, dark, s * 3.126, -0.014, 0.174, 0.367, 1.491, 0.312)
      box(g, steel, (stroke + 0.343) * s, -0.913, 0.181, 0.258, 0.675, 0.321)
    }
    const plate = group(g)
    box(plate, orange, 0, 0.336, 0.203, stroke + 0.821, 0.373, 0.365)
    for (const s of [-1, 1]) {
      box(plate, teal, s * (stroke / 2 + 0.268), -0.185, 0.208, 0.241, 0.721, 0.389)
      box(plate, iron, s * 1.93, -0.008, 0.179, 0.172, 1.068, 0.322)
    }
    rodX(plate, steel, 0, 0.238, 0.204, 0.095, 3.87)
    const ports = [-1, 0, 1]
    for (const k of ports) {
      box(g, k ? brass : blue, k * stroke, -1.56, 0.18, 0.473, 1.235, 0.322)
      pipe(
        g,
        [
          [k * stroke, -1.857, 0.394],
          [k * stroke, -0.669, 0.394],
        ],
        0.172
      )
    }
    box(g, iron, 0, 1.597, 0.152, 3.659, 0.619, 0.271)
    const trigger = box(g, orange, 0, 1.588, 0.378, 0.481, 0.414, 0.152)
    const circuits = [-1, 1].flatMap(s => [
      {
        s,
        fn: flow(g, [
          [s * stroke, -1.947, 0.471],
          [s * stroke, -0.414, 0.478],
          [0, -0.353, 0.485],
          [0, -1.988, 0.475],
        ]),
      },
      {
        s,
        fn: flow(
          g,
          [
            [0, 1.386, 0.49],
            [0, 0.585, 0.517],
            [-s * stroke, 0.452, 0.506],
            [-s * stroke, -1.996, 0.497],
          ],
          { m: vapor }
        ),
      },
    ])
    return rig(
      (t, u) => {
        const side = pilot ? -1 : 1,
          v = side * (2 * smooth(phase(u, 0.365, 0.68)) - 1)
        trigger.position.x = side * (2 * smooth(phase(u, 0.166, 0.387)) - 1)
        plate.position.x = (stroke * v) / 2
        for (const { s, fn } of circuits) fn(t * 3, s * v > 0.88)
      },
      tag('先导滑阀', trigger, 0, 0.024, 0.116),
      tag('主滑块', plate, 0, 0.328, 0.394, -1),
      tag('公共回口', g, 0, -1.443, 0.471, 1, 1)
    )
  },
})
