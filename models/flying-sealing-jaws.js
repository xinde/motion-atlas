import {
  model,
  range,
  box,
  teal,
  orange,
  group,
  dark,
  steel,
  brass,
  iron,
  disc,
  mod,
  TAU,
  phase,
  smooth,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 118,
  modern: true,
  cat: '输送',
  facets: { motion: ['直线 → 直线', '往复 → 步进'], purpose: ['密封', '切削与成形'], scene: ['包装设备'] },
  title: '随动热封横刀',
  type: '直线 → 直线',
  desc: '上下封口块闭合后跟随薄膜走一段，再张开快速返回。',
  detail:
    '热封块在接触前先加速，在夹紧时与薄膜同速前进。松开后，滑座走回程迎接下一个封口位置。橙色条纹是连续薄膜上的印刷标记。',
  english: {
    title: 'Flying sealing jaws',
    summary: 'Sealing jaws travel with the moving web during closure.',
    detail:
      'The carriage accelerates before making contact, tracks the film during the seal and returns with the jaws apart. Orange registration marks move continuously along the web.',
  },
  keywords: '膜速 随动时间',
  angle: 127,
  controls: [range('走膜速度', 0.84, 1.53, 0.03, 1.23), range('随动时间', 0.17, 0.48, 0.01, 0.33)],
  build(g, [speed, dwell]) {
    panel(g, 8.331, 4.224)
    const web = box(g, teal, 0, 0, 0.229, 7.343, 0.159, 0.417)
    const marks = Array.from({ length: 6 }, () =>
      visual(box(g, orange, 0, 0, 0.464, 0.074, 0.163, 0.029, 0.009))
    )
    const carriage = group(g)
    const press = [-1, 1].map(s => {
      box(g, dark, 0, 1.669 * s, 0.211, 6.471, 0.355, 0.39)
      const jaw = group(carriage)
      box(jaw, steel, 0, 0.282 * s, 0.241, 1.641, 0.403, 0.446)
      box(jaw, brass, 0, 0.063 * s, 0.242, 1.367, 0.091, 0.438)
      box(jaw, iron, 0, s * 0.661, 0.238, 0.559, 0.437, 0.422)
      return [jaw, s]
    })
    for (const s of [-1, 1]) disc(g, iron, 3.416, s * 0.589, 0.228, 0.462, 0.418)
    return rig(
      t => {
        const u = mod(t / TAU, 1),
          a = 0.168,
          b = a + dwell,
          v = speed * 4.132
        const q = 0.112
        const pos =
          v *
          (u < a
            ? -0.5 * (dwell + q) + 0.5 * q * phase(u, a - q, a) ** 2
            : u <= b
              ? u - a - dwell / 2
              : u < b + q
                ? dwell / 2 + q * 0.5 * (1 - (1 - (u - b) / q) ** 2)
                : (dwell + q) * (0.5 - smooth(phase(u, b + q, 0.998))))
        carriage.position.x = pos
        const close = smooth(phase(u, 0.022, a)) - smooth(phase(u, b, b + 0.104))
        for (const [o, s] of press) o.position.y = s * (0.102 + 0.488 * (1 - close))
        marks.forEach((o, i) => (o.position.x = mod(i * 1.257 + (v * t) / TAU, 7.542) - 3.771))
      },
      tag('随动封口块', press[1][0], 0.198, 0.206, 0.474),
      tag('连续薄膜', web, -2.133, 0, 0.459, -1, 1)
    )
  },
})
