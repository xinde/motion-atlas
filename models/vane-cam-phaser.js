import {
  model,
  range,
  bench,
  group,
  disc,
  iron,
  ring,
  dark,
  orange,
  teal,
  box,
  bright,
  PI,
  sector,
  steel,
  water,
  deg,
  mix,
  xy,
  tag,
} from '../lib/solid.js'
import { pillar, stud, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor } from '../lib/flow.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 77,
  modern: true,
  cat: '水力',
  facets: {
    motion: ['旋转 → 旋转', '流体 → 流体'],
    purpose: ['计时', '行程调节'],
    scene: ['发动机', '汽车'],
    also: ['配气'],
  },
  title: '叶片式凸轮相位器',
  type: '旋转 → 旋转',
  desc: '壳体与内转子之间的油腔交替扩张，改变配气相位。',
  detail:
    '正反压差作用在叶片两侧，改变内转子相对壳体的角度。蓝色油腔扩大时邻腔相应缩小。外圈标记与中央指针的夹角表示提前或滞后相位。',
  english: {
    title: 'Vane cam phaser',
    summary: 'Oil pressure across each vane changes cam timing.',
    detail:
      'As the blue chambers expand, the neighboring pockets shrink. Compare the pointer with the outer timing mark to read the relative advance or retard.',
  },
  keywords: '腔间压差 调相范围',
  angle: 96,
  controls: [range('腔间压差', -1, 1, 0.05, 0.75), range('调相范围', 12, 33, 1, 26, '°')],
  build(g, [pressure, spanAngle]) {
    bench(g, -2.443, 5.451, 3.493)
    pillar(g, 0, -2.443, 0, -0.687, 0.671, 0.514)
    const shell = group(g),
      hub = group(g)
    disc(shell, iron, 0, 0, -0.268, 2.031, 0.272)
    ring(shell, dark, 0, 0, 0.091, 2.083, 1.812, 0.411)
    disc(shell, orange, 0, 1.947, 0.319, 0.117, 0.051)
    disc(hub, teal, 0, 0, 0.086, 0.794, 0.371)
    box(hub, bright, 0, 0.529, 0.356, 0.089, 1.035, 0.093)
    stud(hub, 0, 0, 0.368, 0.213)
    const fluid = []
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2
      sector(shell, steel, 0, 0, 0.093, 1.845, 0.823, a - 0.067, a + 0.067, 0.388)
      sector(hub, orange, 0, 0, 0.097, 1.781, 0.769, a + PI / 4 - 0.081, a + PI / 4 + 0.081, 0.377)
      for (const s of [-1, 1]) fluid.push({ a, s, o: visual(gridSurface(shell, s > 0 ? vapor : water, 24, 2)) })
    }
    return rig(
      (t, u) => {
        shell.rotation.z = t
        const v = pressure * spanAngle * deg * u
        hub.rotation.z = t + v
        for (const { a, s, o } of fluid)
          o.reshape((x, w) => {
            const phi = mix(a + (s > 0 ? PI / 2 - 0.089 : 0.089), a + PI / 4 + v + s * 0.102, x)
            return [...xy(0, 0, 0.835 + 0.945 * w, phi), 0.197]
          })
      },
      tag('凸轮转子', hub, 0, 0.486, 0.388),
      tag('正时壳体', shell, -1.939, 0.256, 0.327, -1),
      tag('调相叶片', hub, 1.018, 1.033, 0.323)
    )
  },
})
