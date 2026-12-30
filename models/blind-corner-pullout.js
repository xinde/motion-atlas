import {
  model,
  range,
  bench,
  box,
  group,
  steel,
  PI,
  rodY,
  dark,
  orange,
  teal,
  iron,
  bright,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { pine, frame, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 6,
  modern: true,
  cat: '滚动导向',
  facets: { motion: ['直线 → 直线', '空间复合运动'], purpose: ['导向与支承', '进给'], scene: ['建筑与家具'] },
  title: '转角柜联动拉篮',
  type: '直线 → 直线',
  desc: '外篮拉出并让位，里篮沿另一轨道横移到门口。',
  detail:
    '先拉出靠门的篮筐，向侧面移开，内篮才沿柜底导轨补到门口。观察回程次序，内篮必须先退出两条轨道的交会区。',
  english: {
    title: 'Blind-corner pullout',
    summary: 'The front basket clears the doorway before the rear one moves across.',
    detail:
      'A staged slide moves the first basket outward and sideways. The inner basket then follows a separate rail. On return, the side rail must clear the crossing first.',
  },
  keywords: '开口宽 让位行程',
  angle: 118,
  controls: [range('柜口宽度', 2.26, 2.88, 0.02, 2.6), range('外篮伸距', 2.04, 2.56, 0.02, 2.24)],
  build(g, [width, reach]) {
    bench(g, -1.37, 7.31, 5.2, 0, 0.8)
    const y = -1.252
    box(g, pine, 0, y, -0.5, 6.61, 0.228, 2.48)
    box(g, pine, 0, 0.018, -1.684, 6.61, 2.604, 0.121)
    for (const s of [-1, 1]) box(g, pine, s * 3.236, 0.018, -0.5, 0.133, 2.604, 2.406)
    box(g, pine, -width / 2, 0.018, 0.657, 6.354 - width, 2.602, 0.106)
    function basket(m) {
      const p = group(g, 0, -0.778, 0)
      for (let i = 0; i < 2; i++) {
        const h = i * 0.945
        box(p, m, 0, h, 0, 2.038, 0.125, 1.576)
        frame(p, steel, 0, h + 0.34, 0, 2.02, 1.548, 0.072, 0.093).rotation.x = PI / 2
      }
      for (const s of [-1, 1]) for (const q of [-1, 1]) rodY(p, dark, s * 0.935, 0.641, q * 0.693, 0.043, 1.351)
      return p
    }
    const outer = basket(orange),
      inner = basket(teal)
    const cx = 3.173 - width / 2
    const track = box(g, steel, -0.13, -1.104, -1.024, 5.634, 0.071, 0.25)
    box(inner, iron, 0, -0.184, -0.509, 0.712, 0.207, 0.278)
    const slide = group(g, cx, -0.982, -0.08)
    const cross = box(slide, iron, 0, 0, 0, 1, 0.071, 0.28, 0)
    box(outer, bright, 0, -0.118, 0.41, 0.347, 0.069, 0.266)
    const guide = box(g, dark, cx, -1.076, 0, 0.275, 0.081, 1, 0)
    return rig(
      (t, u) => {
        const z = reach * smooth(phase(u, 0, 0.35))
        outer.position.x = cx - 3.57 * smooth(phase(u, 0.35, 0.67))
        outer.position.z = z - 0.49
        slide.position.z = z - 0.08
        cross.position.x = (outer.position.x - cx) / 2
        cross.scale.x = cx - outer.position.x + 0.4
        inner.position.x = -1.495 + (cx + 1.495) * smooth(phase(u, 0.67, 1))
        inner.position.z = -0.49
        guide.position.z = z / 2 - 0.08
        guide.scale.z = z + 0.41
      },
      tag('外篮', outer, 0.771, 0.94, 0.769),
      tag('内篮', inner, -0.748, 0.94, 0.77, -1),
      tag('横移导轨', track, 1, 0.03, 0.1, 1, 1)
    )
  },
})
