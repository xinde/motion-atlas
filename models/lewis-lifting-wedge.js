import {
  PI,
  tan,
  round,
  deg,
  model,
  range,
  group,
  bench,
  box,
  rodY,
  ring,
  polygon,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { support, cycle } from '../lib/assemblies/lifting-frame.js'

export default model({
  refs: [493],
  cat: '起重',
  facets: {
    motion: ['直线 → 直线'],
    purpose: ['夹紧', '升降'],
    scene: ['起重搬运', '建筑与家具'],
    also: ['夹持'],
  },
  title: '楔式吊石器',
  type: '竖直提拉 → 横向胀紧',
  desc: '中楔下宽上窄。它向上移动时，两块侧楔被推向槽壁。楔块抵住槽壁后，吊具和石块一起上升。',
  detail:
    '从剖面观察，中楔和侧楔接触面的斜率相同。这里根据楔角和上提行程计算侧移，省略了实际夹持所需的摩擦、材料强度和承载条件。',
  english: {
    title: 'Lewis lifting wedge',
    summary:
      'Pulling up the center wedge spreads two side wedges against the slot walls. Once they grip, the stone rises.',
    detail:
      'The center wedge widens toward the bottom. In the cutaway, compare the matching slopes of all three wedges. The model computes sideways travel from the wedge angle and lift. It omits friction, material strength and load limits.',
  },
  controls: [range('楔面斜角', 6, 13, 1, 10, '°'), range('提拉行程', 0.218, 0.5, 0.003, 0.41)],
  angle: 54,
  build(g, [v, d]) {
    const h = -2.263,
      k = tan(v * deg),
      r = 0.813
    bench(g, h, 5.781, 3.791)
    const hang = support(g, h, 3.956)
    const stone = group(g)
    polygon(
      stone,
      iron,
      [
        [-2.145, h + 0.016],
        [2.145, h + 0.016],
        [2.145, 0],
        [r, 0],
        [r, -1.973],
        [-r, -1.973],
        [-r, 0],
        [-2.145, 0],
      ],
      0,
      1.785,
      [],
      0.014
    )
    box(stone, paint, 0, -0.976, -0.976, 2 * r, 1.967, 0.198)
    const wedge = group(g)
    const width = y => 0.168 + k * (0.396 - y)
    polygon(
      wedge,
      orange,
      [
        [-width(0.396), 0.396],
        [width(0.396), 0.396],
        [width(-1.356), -1.356],
        [-width(-1.356), -1.356],
      ],
      0,
      1.298,
      [],
      0.009
    )
    box(wedge, orange, 0, 0.521, 0, 0.316, 0.365, 0.517)
    ring(wedge, brass, 0, 1.102, 0, 0.551, 0.349, 0.272)
    ring(wedge, steel, 0, 1.761, 0, 0.436, 0.319, 0.126).rotation.y = PI / 2
    rodY(wedge, dark, 0, 2.483, 0, 0.072, 0.569)
    const jaws = [-1, 1].map(i =>
      polygon(
        g,
        steel,
        [
          [r - 0.025, -1.269],
          [r - 0.025, -0.053],
          [width(-0.053) + 0.028, -0.053],
          [width(-1.269) + 0.028, -1.269],
        ].map(([x, y]) => [x * i, y]),
        0,
        1.492,
        [],
        0.007
      )
    )
    return {
      move(t) {
        const [tight, lift] = cycle(t),
          a = (1 - tight) * d,
          Y = lift * 0.888
        stone.position.y = Y
        wedge.position.y = Y - a
        hang(wedge.position.y + 2.772)
        jaws.forEach((o, j) => o.position.set((1 - 2 * j) * k * a, Y, 0))
      },
      labels: [tag('中楔', wedge, 0, -0.696, 0.667, -1), tag('侧楔', jaws[1], 0.676, -0.253, 0.763)],
      metric: '每边胀开 ' + round(k * d, 3),
    }
  },
})
