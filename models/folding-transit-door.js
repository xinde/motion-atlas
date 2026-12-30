import {
  model,
  range,
  bench,
  rodY,
  steel,
  box,
  iron,
  teal,
  orange,
  group,
  glass,
  brass,
  mix,
  asin,
  cos,
  sin,
  sqrt,
  atan2,
  tag,
} from '../lib/solid.js'
import { pillar, frame, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 164,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['公共交通'],
    also: ['连杆'],
  },
  title: '公交车内摆折门',
  type: '摆动 → 摆动',
  desc: '门轴带动内扇，外扇末端受顶部导槽约束而对折。',
  detail:
    '内门扇由竖轴转动，外门扇末端滚轮只能沿顶轨平移。利用门扇宽度求滚轮与轨道的交点，铰缝随之向车内折起。俯看可观察偏置对折叠深度的影响。',
  english: {
    title: 'Folding transit door',
    summary: 'A driven inner door folds the outer leaf against a guide roller.',
    detail:
      'The outer edge stays on a straight overhead track. Its location is the intersection of that track and a circle centered at the hinge. Orbit above to inspect inward clearance.',
  },
  keywords: '两扇宽度 轨道位置',
  angle: 114,
  controls: [range('门扇宽度', 1.6, 2.1, 0.02, 1.84), range('导槽偏置', 0.04, 0.33, 0.01, 0.18)],
  build(g, [width, offset]) {
    bench(g, -2.321, 6.622, 4.41, 0, 0.669)
    const x = -2.151
    rodY(g, steel, x, -0.046, 0, 0.111, 4.486)
    box(g, iron, 0.086, 2.201, offset, 5.328, 0.193, 0.44)
    pillar(g, 2.716, -2.321, 2.225, offset, 0.231, 0.539)
    const panels = [teal, orange].map(m => {
      const o = group(g)
      frame(o, m, width / 2, 0, 0, width - 0.278, 3.993, 0.129, 0.091)
      box(o, glass, width / 2, 0, 0, width - 0.526, 3.682, 0.069)
      return o
    })
    const axis = rodY(g, steel, 0, 0, 0, 0.108, 4.041)
    const roller = rodY(g, brass, 0, 2.052, offset, 0.123, 0.076)
    return rig(
      (t, u) => {
        const a = mix(asin(offset / (2 * width)), 1.197, u)
        const px = x + width * cos(a),
          pz = width * sin(a)
        const end = px + sqrt(width ** 2 - (pz - offset) ** 2)
        panels[0].position.x = x
        panels[0].rotation.y = -a
        panels[1].position.set(px, 0, pz)
        panels[1].rotation.y = atan2(pz - offset, end - px)
        axis.position.set(px, 0, pz)
        roller.position.x = end
      },
      tag('内扇', panels[0], width / 2, 0.517, 0, -1),
      tag('外扇', panels[1], width / 2, 0.812, 0),
      tag('导槽滚轮', roller, 0, 0.038, 0)
    )
  },
})
