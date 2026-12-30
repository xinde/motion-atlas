import {
  model,
  range,
  bench,
  disc,
  steel,
  group,
  iron,
  ring,
  bright,
  dark,
  xy,
  PI,
  box,
  orange,
  water,
  sin,
  TAU,
  sqrt,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, stud, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 23,
  modern: true,
  cat: '流体传动',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['平衡与补偿', '减振与缓冲'],
    scene: ['家用电器'],
    also: ['振动'],
  },
  title: '洗衣机液环平衡器',
  type: '旋转 → 旋转',
  desc: '偏载滚筒带动环腔旋转，比较配重液体的相对分布。',
  detail:
    '橙块标出偏载，蓝色液层在环腔内重新分布。转速越高，示意液层越集中到偏载对侧。采用连续的等效厚度分布，未解算自由液面和共振过程。',
  english: {
    title: 'Liquid balance ring',
    summary: 'An annular liquid layer redistributes around an unbalanced drum.',
    detail:
      'Orange represents the eccentric load. The blue layer shifts toward the opposite side as speed rises. Its thickness is a continuous illustration, without a free-surface or resonance calculation.',
  },
  keywords: '偏心量 转速',
  angle: 42,
  controls: [range('偏心量', 0.24, 0.81, 0.03, 0.54), range('相对转速', 0.5, 2, 0.05, 1.35)],
  build(g, [load, speed]) {
    bench(g, -2.469, 5.576, 3.148)
    pillar(g, 0, -2.469, 0, -0.754, 0.801, 0.461)
    disc(g, steel, 0, 0, -0.389, 0.429, 0.309)
    const rotor = group(g)
    disc(rotor, iron, 0, 0, -0.115, 1.946, 0.19)
    ring(rotor, bright, 0, 0, 0.216, 1.986, 1.884, 0.437)
    ring(rotor, steel, 0, 0, 0.216, 1.445, 1.349, 0.437)
    for (let i = 0; i < 12; i++) disc(rotor, dark, ...xy(0, 0, 1.174, (i * PI) / 6), 0.006, 0.106, 0.053)
    const weight = box(rotor, orange, 0.616 + load * 0.615, 0, 0.167, 0.438, 0.476, 0.309)
    disc(rotor, dark, 0, 0, 0.083, 0.379, 0.196)
    stud(rotor, 0, 0, 0.181, 0.197)
    const fluid = visual(gridSurface(g, water, 120, 4))
    const a = load * 0.22 * (1 - Math.exp(-speed))
    return rig(
      t => {
        const turn = t * speed
        rotor.rotation.z = turn
        const opposite = turn + PI + (0.5 / (0.5 + speed)) * sin(t)
        fluid.reshape((u, v, i, j) => {
          const phi = u * TAU
          const r = j === 1 || j === 2 ? 1.874 : sqrt(1.659 ** 2 - 3.3 * a * cos(phi - opposite))
          return [r * cos(phi), r * sin(phi), j === 2 || j === 3 ? 0.339 : 0.021]
        })
      },
      tag('偏心衣物', weight, 0, 0.131, 0.163),
      tag('平衡液', fluid, -1.745, 0.236, 0.343, -1)
    )
  },
})
