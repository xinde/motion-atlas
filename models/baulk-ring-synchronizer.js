import {
  model,
  range,
  bench,
  group,
  rodX,
  steel,
  iron,
  ring,
  teal,
  PI,
  brass,
  box,
  bright,
  orange,
  cos,
  sin,
  turned,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 71,
  modern: true,
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '直线 → 直线'],
    purpose: ['离合', '切换与联锁'],
    scene: ['汽车'],
    also: ['齿轮'],
  },
  title: '变速箱同步器',
  type: '旋转 → 旋转',
  desc: '摩擦锥先拉近转速，锁环对正后接合套才可继续前进。',
  detail:
    '先看两侧标记的相对转动。拨叉把接合套推到同步环处，锥面摩擦使相对转速降到零，对正后接合齿才交错进入。回程退套，开始下一轮同步。',
  english: {
    title: 'Baulk-ring synchronizer',
    summary: 'A synchronizer matches shaft speeds before the dogs engage.',
    detail:
      'Watch the two phase marks. The sleeve pauses at the baulk ring while cone friction reduces relative speed. The dog teeth interleave only after alignment. Retraction starts the next demonstration.',
  },
  keywords: '转速差 拨叉行程',
  angle: 125,
  controls: [range('初始转速差', -1.2, 1.2, 0.1, 0.8), range('拨叉行程', 0.99, 1.55, 0.02, 1.31)],
  build(g, [diff, stroke]) {
    bench(g, -1.749, 7.837, 3.919)
    for (const x of [-3.317, 3.174]) pillar(g, x, -1.749, -0.268, 0, 0.502, 0.99)
    const input = group(g),
      output = group(g)
    rodX(input, steel, -1.826, 0, 0, 0.236, 3.496)
    rodX(output, iron, 1.846, 0, 0, 0.241, 3.598)
    const sleeve = group(input)
    ring(sleeve, teal, 0, 0, 0, 1.053, 0.729, 0.817).rotation.y = PI / 2
    ring(sleeve, iron, -0.322, 0, 0, 0.746, 0.269, 0.153).rotation.y = PI / 2
    const hub = group(output, 0.937, 0, 0)
    rodX(hub, iron, 0.257, 0, 0, 1.278, 0.637)
    ring(hub, brass, -0.104, 0, 0, 0.729, 0.292, 0.153).rotation.y = PI / 2
    for (let i = 0; i < 10; i++) {
      for (const [o, side] of [
        [sleeve, 1],
        [hub, -1],
      ]) {
        const a = ((i + (side < 0 ? 0.5 : 0)) * PI) / 5
        box(
          o,
          i ? bright : orange,
          side * (side === 1 ? 0.705 : 0.36),
          0.936 * cos(a),
          0.936 * sin(a),
          0.609,
          0.192,
          0.165,
          0.023
        ).rotation.x = a
      }
    }
    const collar = ring(g, orange, 0, 0, 0, 1.282, 1.081, 0.237)
    collar.rotation.y = PI / 2
    box(collar, orange, 0, 1.532, 0, 0.237, 0.688, 0.221)
    const cone = turned(
      input,
      brass,
      0,
      0,
      0,
      [
        [-0.352, 0.452],
        [0.352, 0.677],
      ],
      0.258
    )
    cone.rotation.y = PI / 2
    return rig(
      (t, u) => {
        const sync = smooth(phase(u, 0.299, 0.74)),
          finish = smooth(phase(u, 0.741, 1))
        input.rotation.x = 2.63 * t
        output.rotation.x = input.rotation.x + diff * 1.56 * (1 - sync) * sin(t)
        collar.position.x = sleeve.position.x =
          -0.197 - stroke * (1 - smooth(phase(u, 0, 0.296))) - 0.756 * (1 - finish)
        cone.position.x = 0.128 + 0.245 * smooth(phase(u, 0.112, 0.312))
      },
      tag('接合套', sleeve, 0, 0.561, 0.834, -1),
      tag('同步锥', cone, 0, 0.096, 0.542),
      tag('接合齿', hub, -0.26, 0.237, 0.953)
    )
  },
})
