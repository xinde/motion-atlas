import {
  model,
  range,
  iron,
  disc,
  orange,
  group,
  box,
  steel,
  teal,
  bright,
  deg,
  xy,
  place,
  between,
  angle,
  tag,
} from '../lib/solid.js'
import { panel, drum, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 137,
  modern: true,
  cat: '凸轮',
  facets: { motion: ['旋转 → 摆动', '直线 → 直线'], purpose: ['导向与支承', '行程调节'], scene: ['运动器材'] },
  title: '花样冰鞋刀架调节座',
  type: '旋转 → 摆动',
  desc: '前后两只偏心座分别调整刃架横移和偏转。',
  detail:
    '两个偏心销各自在长槽中横向推移刀架。两端同向转动时以平移为主，反向时刀架偏转。取两销连线确定刀架方向，长槽吸收销距变化。',
  english: {
    title: 'Adjustable blade carrier',
    summary: 'Two eccentric adjusters translate and yaw a skate blade carrier.',
    detail:
      'The line through both pins sets the blade orientation. Slots accommodate changes in pin spacing. Compare turning the adjusters in the same and opposite directions.',
  },
  keywords: '前偏心角 后偏心角',
  angle: 129,
  controls: [range('前偏心角', -85, 85, 5, 60, '°'), range('后偏心角', -85, 85, 5, -45, '°')],
  build(g, [front, rear]) {
    panel(g, 7.83, 3.999)
    const length = 3.788
    const cams = [-1, 1].map(s => {
      const hub = drum(g, iron, (s * length) / 2, 0, 0.211, 0.736, 0.383)
      disc(hub, orange, 0.384, 0, 0.404, 0.116, 0.383)
      return hub
    })
    const blade = group(g)
    for (const s of [-1, 1]) box(blade, steel, 0, 0.29 * s, 0.663, 5.935, 0.263, 0.329)
    for (const x of [-2.882, 0, 2.882]) box(blade, iron, x, 0, 0.638, 0.173, 0.443, 0.313)
    box(blade, teal, 0, 0, 0.916, 6.929, 0.18, 0.14)
    box(blade, bright, 0, 0.125, 0.906, 7.091, 0.081, 0.081)
    return rig(
      (t, u) => {
        const q = cams.map((o, i) => {
          const a = (o.rotation.z = deg * (i ? front : rear) * u)
          return xy((i - 0.5) * length, 0, 0.384, a)
        })
        place(blade, between(...q), angle(...q))
      },
      tag('前调节座', cams[1], 0.23, 0.498, 0.26),
      tag('后调节座', cams[0], 0.022, -0.562, 0.181, -1, 1),
      tag('刃架', blade, 0.066, 0, 0.936)
    )
  },
})
