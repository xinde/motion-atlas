import {
  model,
  range,
  box,
  steel,
  orange,
  iron,
  teal,
  disc,
  brass,
  group,
  bright,
  strut,
  sin,
  min,
  crossing,
  face,
  place,
  angle,
  between,
  tag,
} from '../lib/solid.js'
import { panel, blade, rubber, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 161,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '直线 → 直线'],
    purpose: ['平衡与补偿', '导向与支承'],
    scene: ['公共交通'],
  },
  title: '高铁受电弓',
  type: '摆动 → 摆动',
  desc: '弓架随接触线高度变化，平衡拉杆维持弓头姿态。',
  detail:
    '接触线高度变化时，由上下臂长度反求肘部位置。平行拉杆约束弓头姿态，升弓力不足时滑板会短暂离线。接触状态采用相对行程阈值示意。',
  english: {
    title: 'Pantograph current collector',
    summary: 'A linkage holds the collector shoe level under a changing wire height.',
    detail:
      'The elbow is solved from the two arm lengths. A parallel rod maintains head attitude. Limited lift can allow temporary loss of contact in this travel-based illustration.',
  },
  keywords: '接触线起伏 升弓力',
  angle: 96,
  controls: [range('接触线起伏', 0.1, 0.51, 0.01, 0.32), range('相对升弓力', 0.27, 0.92, 0.01, 0.65)],
  build(g, [wave, force]) {
    panel(g, 7.763, 5.849)
    const start = [-1.261, -1.881],
      L = 2.628,
      H = 2.336
    box(g, steel, -0.58, -2.287, 0.189, 4.724, 0.413, 0.326)
    const lower = blade(g, orange, ...start, 0.236, L, 0.254, 0.199)
    const upper = blade(g, iron, 0, 0, 0.536, H, 0.252, 0.214)
    const bar = blade(g, teal, 0, 0, 1.317, H, 0.129, 0.102, false)
    const base = blade(g, steel, 0, 0, 0.781, 0.531, 0.138, 0.102, false)
    disc(base, brass, 0.531, 0, 0.266, 0.081, 0.39)
    const suspension = group(g)
    box(suspension, iron, 0, 0.178, 1.124, 2.807, 0.163, 0.219)
    box(suspension, rubber, 0, 0.336, 1.131, 2.087, 0.126, 0.198)
    disc(suspension, bright, 0, 0, 0.854, 0.117, 0.235)
    disc(suspension, brass, 0.531, 0, 1.141, 0.11, 0.202)
    const supply = box(g, copper, 0, 0, 0.141, 6.818, 0.121, 0.217)
    disc(g, iron, ...start, 0.066, 0.149, 0.104)
    disc(g, steel, -1.844, -2.121, 0.758, 0.159, 0.779)
    const cylinder = strut(g, brass, [-1, -2, 0.909], [0.107, -0.483, 0.909], 0.059)
    return rig(
      t => {
        const y = (supply.position.y = 1.95 + wave * sin(t))
        const tip = [0.322, min(y - 0.488, 1.079 + force * 0.979)]
        const elbow = crossing(start, tip, L, H, 1)
        face(lower, start, elbow)
        face(upper, elbow, tip)
        place(base, elbow)
        place(bar, [elbow[0] + 0.531, elbow[1]], angle(elbow, tip))
        place(suspension, tip)
        cylinder.join([-1.844, -2.121, 1.222], [...between(start, elbow, 0.528), 1.222])
      },
      tag('集电滑板', suspension, 0.217, 0.355, 1.221),
      tag('平衡拉杆', bar, 1.071, 0, 0.091, -1),
      tag('升弓缸', cylinder, 0, 0.188, 0.152, -1, 1)
    )
  },
})
