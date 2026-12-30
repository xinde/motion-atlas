import {
  model,
  range,
  sector,
  PI,
  group,
  disc,
  steel,
  iron,
  box,
  orange,
  teal,
  brass,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, blade, rubber, stud, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 69,
  modern: true,
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '曲线轨迹'], purpose: ['计时', '导向与支承'], scene: ['汽车'] },
  title: '雨刷双臂异步防碰',
  type: '摆动 → 摆动',
  desc: '两根雨刷扫过交叠区，比较不同相位下的扫掠范围。',
  detail:
    '左右刮片各绕固定轴扫动。副臂稍晚离开停车位，并在回程先收回。在重叠区采用前后分层的装配示意，配合透明扫掠区比较相位差对会车时刻的影响。',
  english: {
    title: 'Opposed wiper timing',
    summary: 'Two wipers sweep overlapping sectors with a timing offset.',
    detail:
      'One arm leaves the park position later and returns first. Transparent swept areas mark the overlap. The assemblies occupy separate depth planes so the paths remain visible.',
  },
  keywords: '相位差 刮片长度',
  angle: 71,
  controls: [range('相位差', 0.04, 0.35, 0.01, 0.2), range('刮片长度', 1.57, 2.38, 0.03, 2.11)],
  build(g, [lag, length]) {
    panel(g, 7.567, 4.757)
    const wipers = [-1, 1].map((s, i) => {
      const x = s * 1.719,
        y = -1.571
      const r = 2.994
      visual(
        sector(
          g,
          i ? vapor : bubbles,
          x,
          y,
          0.024 + i * 0.025,
          r,
          r - length,
          i ? PI - 1.846 : 0.08,
          i ? PI - 0.08 : 1.846,
          0.006,
          0.001
        )
      )
      const z = i ? 0.674 : 0.263
      const arm = group(g, x, y, z)
      disc(g, steel, x, y, z / 2 - 0.029, 0.219, z - 0.128)
      blade(arm, iron, 0, 0, 0, 1.78, 0.133, 0.115, false)
      box(arm, i ? orange : teal, r - length / 2, 0.034, 0.158, length, 0.148, 0.134)
      box(arm, rubber, r - length / 2, 0.108, 0.174, length, 0.072, 0.168)
      disc(arm, brass, 1.779, 0, 0.073, 0.11, 0.084)
      stud(arm, 0, 0, 0.078, 0.111)
      return arm
    })
    return rig(
      (t, u) => {
        wipers[0].rotation.z = 0.08 + 1.766 * u
        wipers[1].rotation.z = PI - 0.08 - 1.766 * smooth(phase(u, lag, 1))
      },
      tag('主雨刷', wipers[0], 2.414, 0.12, 0.243, -1),
      tag('副雨刷', wipers[1], 2.377, 0.119, 0.246)
    )
  },
})
