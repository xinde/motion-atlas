import {
  model,
  range,
  iron,
  group,
  box,
  steel,
  teal,
  orange,
  strut,
  coil,
  bright,
  disc,
  brass,
  hypot,
  asin,
  xy,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, frame, stud, copper, rig } from '../lib/assemblies/exhibit.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 188,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['直线 → 摆动', '柔性变形'],
    purpose: ['配气与控流', '调速与稳速'],
    scene: ['建筑与家具', '家用电器'],
  },
  title: '形状记忆驱动通风口',
  type: '直线 → 摆动',
  desc: '记忆合金丝升温收缩，与偏置弹簧交替作用开闭风口。',
  detail:
    '升温使记忆合金丝缩短，经短摇臂放大后打开风口。降温时右侧弹簧把摇臂拉回。由变长边和定长摇臂构成的三角形求转角，温度响应按相对量演示。',
  english: {
    title: 'Shape-memory vent',
    summary: 'A contracting shape-memory wire lifts a vent against a bias spring.',
    detail:
      'The lever angle comes from the triangle between a fixed anchor, the wire and a short rocker. On cooling the bias spring returns the flap. Heating is represented by a normalized input.',
  },
  keywords: '收缩率 回复力',
  angle: 131,
  controls: [range('合金丝收缩率', 0.02, 0.08, 0.002, 0.054), range('偏置弹簧回复力', 0.19, 0.81, 0.02, 0.41)],
  build(g, [shrink, force]) {
    panel(g, 8.166, 4.481)
    const pivot = [0.491, 0.118],
      r = 0.426,
      D = 3.824
    const A = [pivot[0] - D, pivot[1]]
    frame(g, iron, 1.829, -1.367, 0.188, 3.183, 0.729, 0.151, 0.323)
    const gate = group(g, ...pivot, 0.514)
    box(g, steel, ...pivot, 0.179, 0.441, 0.492, 0.311)
    box(g, iron, A[0], A[1], 0.317, 0.314, 0.849, 0.593)
    box(g, iron, 3.594, 0.743, 0.297, 0.269, 1.327, 0.554)
    box(gate, teal, 1.417, 0, 0, 2.918, 0.224, 0.244)
    box(gate, orange, 0, 0.217, 0, 0.166, 0.565, 0.259)
    stud(gate, 0, 0, 0.151, 0.111)
    const wire = strut(g, copper, [...A, 0.774], [0, 0, 0.774], 0.046)
    const spring = coil(g, bright, [1, 0.7, 0.391], [2, 0.7, 0.391], 0.125, 0.016, 12)
    disc(gate, brass, 0, r, 0.197, 0.082, 0.168)
    disc(g, brass, ...A, 0.667, 0.128, 0.122)
    const current = flow(
      g,
      [
        [1.943, -1.623, 0.474],
        [1.867, -0.278, 0.415],
        [2.135, 1.616, 0.438],
      ],
      { r: 0.082 }
    )
    return rig(
      (t, u) => {
        const length = hypot(D, r) * (1 - (shrink * u) / (1 + 0.917 * force))
        const a = (gate.rotation.z = asin((D * D + r * r - length * length) / (2 * D * r)))
        const tip = xy(...pivot, r, PI / 2 + a)
        wire.join([A[0] + 0.14, A[1], 0.774], [tip[0] - 0.108, tip[1], 0.774])
        spring.join([tip[0] + 0.166, tip[1] + 0.11, 0.251], [3.402, 0.767, 0.251])
        current(t * 3.51, a > 0.177)
      },
      tag('形状记忆丝', wire, 0, 0, 0.046, -1),
      tag('风门', gate, 2.123, 0, 0.144),
      tag('偏置弹簧', spring, 0, 0.665, 0.144)
    )
  },
})
