import {
  model,
  range,
  bench,
  dark,
  box,
  iron,
  paint,
  steel,
  group,
  orange,
  black,
  bright,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { frame, blue, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 2,
  modern: true,
  cat: '滚动导向',
  facets: {
    motion: ['直线 → 直线', '空间复合运动'],
    purpose: ['导向与支承', '密封'],
    scene: ['建筑与家具', '公共交通'],
  },
  title: '嵌入式平移门',
  type: '直线 → 直线',
  desc: '门扇先脱离密封面，再沿平行导轨侧移。',
  detail: '滑车先沿短伸缩座把门板推离框口，再沿顶轨移到固定面板前方。回程时顺序反过来，门板最后贴向密封面。',
  english: {
    title: 'Plug sliding door',
    summary: 'The door clears the seal before moving sideways.',
    detail:
      'Two hangers first extend away from the jamb. The carriage can then pass the fixed panel. On return it moves sideways before drawing the door back in.',
  },
  keywords: '塞拉门 轨道交通 滑轨',
  angle: 103,
  controls: [range('离门量', 0.28, 0.82, 0.03, 0.55), range('侧移行程', 2.2, 3.2, 0.05, 3)],
  build(g, [offset, run]) {
    bench(g, -2.09, 7.44, 2.82, 0, 0.41)
    frame(g, dark, -1.58, -0.12, -0.25, 3.25, 3.94, 0.169, 0.48)
    box(g, iron, 1.64, -0.12, -0.261, 3.21, 3.94, 0.5)
    box(g, paint, 1.65, 0.356, 0.042, 2.37, 1.48, 0.104)
    box(g, blue, 1.65, 0.356, 0.108, 2.18, 1.29, 0.054)
    box(g, steel, 0, 1.989, -0.17, 6.56, 0.283, 0.34)
    const trolley = group(g)
    const leaf = group(trolley)
    frame(leaf, orange, 0, -0.131, 0, 3.064, 3.736, 0.155, 0.18)
    box(leaf, steel, 0, -0.131, 0, 2.76, 3.45, 0.119)
    box(leaf, dark, 0, 0.321, 0.079, 2.27, 1.36, 0.094)
    box(leaf, blue, 0, 0.321, 0.131, 2.067, 1.16, 0.037)
    box(leaf, black, -1.22, -0.725, 0.117, 0.091, 0.69, 0.135)
    const ext = []
    for (const x of [-0.93, 0.93]) {
      box(trolley, iron, x, 1.981, 0.122, 0.472, 0.225, 0.223)
      const s = box(trolley, bright, x, 1.981, 0, 0.139, 0.127, 1, 0)
      ext.push(s)
      box(leaf, paint, x, 1.897, 0, 0.227, 0.363, 0.213)
    }
    return rig(
      (t, u) => {
        trolley.position.x = -1.58 + run * smooth(phase(u, 0.24, 1))
        const z = 0.374 + offset * smooth(phase(u, 0, 0.23))
        leaf.position.z = z
        for (const s of ext) {
          s.position.z = (0.235 + z - 0.113) / 2
          s.scale.z = z - 0.348
        }
      },
      tag('塞拉门板', leaf, -1.39, 0.61, 0.123, -1),
      tag('伸缩吊座', ext[1], 0, 0.065, 0)
    )
  },
})
