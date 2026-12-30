import {
  model,
  range,
  box,
  iron,
  group,
  steel,
  orange,
  teal,
  disc,
  brass,
  PI,
  xy,
  between,
  abs,
  dist,
  tag,
} from '../lib/solid.js'
import { panel, pine, ceramic, blue, stud, span, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 7,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '摆动 → 直线'],
    purpose: ['平衡与补偿', '折叠与展开'],
    scene: ['建筑与家具'],
  },
  title: '翻床配重支撑',
  type: '摆动 → 摆动',
  desc: '气弹簧作用线随床板翻转，比较重力矩和支撑力矩。',
  detail:
    '从侧面看床板的重心绕根部转动。气弹簧通过两端铰点伸缩，蓝色指示杆表示支撑力矩，行程按辅助力大小给定，不计算真实负载。',
  english: {
    title: 'Counterbalanced wall bed',
    summary: 'The bed swings down while the gas strut changes length.',
    detail:
      'The strut connects the two marked pivots. Its moment arm changes as the bed folds. The blue indicator scales with assist torque, not a measured load.',
  },
  keywords: '铰点位置 支撑力',
  angle: 106,
  controls: [range('下铰高度', 0.65, 1.32, 0.01, 0.92), range('支撑比', 0.4, 1.2, 0.05, 0.8)],
  build(g, [anchor, support]) {
    panel(g, 7, 5.72)
    const x = -1.984,
      y = -1.907
    box(g, pine, x - 0.36, 0.116, 0.131, 0.251, 5.247, 0.219)
    box(g, iron, x, -2.37, 0.124, 0.389, 0.98, 0.238)
    const bed = group(g, x, y, 0.458)
    box(bed, pine, 2.03, 0, 0, 4.364, 0.286, 0.377)
    box(bed, ceramic, 2.12, 0.323, 0, 3.944, 0.356, 0.344)
    box(bed, blue, 0.708, 0.57, 0, 0.997, 0.14, 0.292)
    stud(bed, 0, 0, 0.202, 0.122)
    const jack = span(g, steel, 0.87, 0.111, 0.121)
    const body = span(g, orange, 0.87, 0.214, 0.202)
    const gauge = box(g, teal, 0, -2.596, 0.122, 1, 0.14, 0.2, 0)
    const A = [x - 0.962, y + anchor]
    disc(g, brass, ...A, 0.381, 0.09, 0.735)
    disc(bed, brass, 2.32, 0, 0.205, 0.084, 0.175)
    return rig(
      (t, u) => {
        const a = (PI / 2) * (1 - u)
        bed.rotation.z = a
        const b = xy(x, y, 2.32, a),
          c = between(A, b, 0.522)
        body.between(...A, ...c)
        jack.between(...c, ...b)
        const width =
          0.06 + (support * 1.96 * abs((b[1] - y) * (A[0] - x) - (b[0] - x) * (A[1] - y))) / dist(A, b)
        gauge.scale.x = width
        gauge.position.x = -1.56 + width / 2
      },
      tag('床板', bed, 3.46, 0, 0.233),
      tag('气弹簧', body, 0, 0, 0.113, -1),
      tag('助力矩', gauge, 0.5, 0, 0.11, 1, 1)
    )
  },
})
