import {
  model,
  range,
  box,
  dark,
  brass,
  group,
  iron,
  polygon,
  orange,
  steel,
  bright,
  teal,
  ball,
  atan2,
  place,
  tan,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 38,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['状态变化 → 位移', '柔性变形'],
    purpose: ['计数与测量'],
    scene: ['音响与电子'],
    also: ['光学'],
  },
  title: '光学触控笔压感悬架',
  type: '状态变化 → 位移',
  desc: '笔尖压缩微型弹性梁，反射片的偏转放大微小位移。',
  detail:
    '笔尖载荷使悬臂梁挠曲，梁端反射片跟随末端斜率转动。光斑在感光条上的位移比笔尖更明显。厚度和力为相对值，按小挠度梁的比例演示。',
  english: {
    title: 'Stylus force flexure',
    summary: 'A stylus flexure converts tip pressure to a mirror angle.',
    detail:
      'The reflector follows the end slope of a cantilever. The spot travels farther on the detector than the tip does. Relative load and thickness use a small-deflection beam approximation.',
  },
  keywords: '笔尖载荷 簧片厚度',
  angle: 161,
  controls: [range('笔尖载荷', 0.3, 1.1, 0.05, 0.8), range('簧片厚度', 0.08, 0.15, 0.01, 0.11)],
  build(g, [force, thick]) {
    panel(g, 5.818, 4.481)
    const anchor = box(g, dark, -1.749, -0.258, 0.172, 0.524, 0.606, 0.298)
    const spring = ribbon(g, brass, 0.2, thick, 0.339, 36)
    const nib = group(g, 1.142, 0, 0.191)
    box(nib, iron, 0, -0.394, 0, 0.249, 0.752, 0.327)
    polygon(
      nib,
      orange,
      [
        [-0.181, -0.741],
        [0, -1.277],
        [0.181, -0.741],
      ],
      0,
      0.324
    )
    for (const x of [0.817, 1.467]) box(g, steel, x, -0.861, 0.142, 0.221, 0.422, 0.248)
    const mirror = box(g, bright, 0, 0, 0.207, 0.582, 0.087, 0.363)
    const src = box(g, teal, 1.142, 1.599, 0.187, 0.453, 0.412, 0.322)
    box(g, iron, 0.334, 1.654, 0.119, 1.043, 0.218, 0.216)
    const input = ray(g, cyan),
      out = ray(g),
      spot = visual(ball(g, laser, 0, 0, 0.254, 0.083))
    return rig(
      (t, u) => {
        const h = 0.441 * force * u * (0.08 / thick) ** 3
        const a = atan2(1.5 * h, 2.611)
        spring.bend(v => [-1.469 + 2.611 * v, -0.253 + (h * v * v * (3 - v)) / 2])
        nib.position.y = h - 0.273 - thick / 2
        const y = -0.253 + thick / 2 + h + 0.072
        place(mirror, [1.142, y], a)
        const x = 1.142 - (1.6 - y - 0.047) * tan(2 * a + atan2(0.182, 1.344 - y))
        input.join([1.324, 1.391, 0.269], [1.142, y + 0.047, 0.269])
        out.join([1.142, y + 0.047, 0.269], [x, 1.6, 0.269])
        spot.position.x = x
        spot.position.y = 1.6
      },
      tag('弹性悬臂', anchor, 0.181, 0.166, 0.151, -1),
      tag('触控笔尖', nib, 0, -0.958, 0.152, 1, 1),
      tag('发光元件', src, 0, 0, 0.166)
    )
  },
})
