import {
  T,
  PI,
  TAU,
  asin,
  atan2,
  xy,
  place,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  plate,
  hole,
  tag,
  brass,
  orange,
  dark,
  steel,
} from '../lib/solid.js'
import { housing, apertures } from '../lib/assemblies/rotor-housing.js'

export default model({
  refs: [427],
  cat: '活塞',
  facets: { motion: ['旋转 → 直线', '流体 → 机械运动'], purpose: ['动力转换'], scene: ['发动机'] },
  title: '偏轴径向滑片机',
  type: '偏轴回转 → 滑片伸缩',
  desc: '转子轴低于缸心。两片滑板穿过转子上的活动密封块，板端始终指向外壳的圆心。',
  detail:
    '本演示把两枚铜色导套装在转子同一直径的两端，便于比较两侧滑片的伸缩。它们会跟着转子走，也能在各自的孔里转向。滑板端点沿缸壁走一整圈，两片滑板相对缸心的夹角持续变化。',
  english: {
    title: 'Offset vane rotor',
    summary:
      'The rotor axis lies below the cylinder center. Pivoting seals guide both vanes along radii of the cylinder.',
    detail:
      'The model places the two bronze guides at opposite ends of a rotor diameter for comparison. They travel with the rotor and turn in their bores. As the vane tips travel around the wall, the angle between them at the cylinder center keeps changing.',
  },
  controls: [range('轴线偏置', 0.171, 0.399, 0.003, 0.348), range('密封块半径', 0.205, 0.295, 0.003, 0.244)],

  build(g, [e, r]) {
    const R = 1.97,
      h = -2.478,
      D = R - e - 0.033,
      b = D - r - 0.049
    bench(g, h, 5.77, 3.27)
    housing(g, R, h, -0.515, -e)
    post(g, 0, -e, h, -1.039, 0.517)
    apertures(g, 0.673, 1.581)
    const p = group(g, 0, -e)
    const s = new T.Shape()
    s.absarc(0, 0, D, 0, TAU)
    hole(s, 0, 0, 0.128)
    for (const i of [-1, 1]) hole(s, i * b, 0, r + 0.019)
    plate(p, steel, s, 0, 0, -0.242, 0.318, 0.009)
    ring(p, dark, 0, 0, 0.074, 0.286, bore, 0.351)
    const guides = [-1, 1].map(i => {
      const q = group(g)
      const a = asin(0.072 / (r - 0.007))
      for (const angle of [0, PI]) {
        const part = new T.Shape()
        part.absarc(0, 0, r - 0.008, angle + a, angle + PI - a)
        part.closePath()
        plate(q, brass, part, 0, 0, 0.007, 0.69, 0.006)
      }
      const blade = box(g, orange, 0, 0, 0.141, 1.227, 0.108, 0.354, 0.029)
      return { i, q, blade }
    })
    return {
      move(t) {
        p.rotation.z = t
        for (const { i, q, blade } of guides) {
          const P = xy(0, -e, i * b, t),
            u = atan2(P[1], P[0])
          place(q, P, u)
          place(blade, xy(0, 0, R - 0.637, u), u)
        }
      },
      labels: [tag('偏轴', p, 0, 0, 0.602, -1), tag('转向密封块', guides[1].q, 0, 0.136, 0.358)],
    }
  },
})
