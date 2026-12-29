import {
  PI,
  TAU,
  xy,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  polygon,
  bolt,
  tag,
  brass,
  orange,
  dark,
  steel,
  paint,
} from '../lib/solid.js'
import { flow, bubbles, vapor } from '../lib/flow.js'
import { vanes, cascade } from '../lib/runner.js'

export default model({
  refs: [437, 497],
  cat: '水轮',
  facets: {
    motion: ['流体 → 机械运动', '机械运动 → 流体'],
    purpose: ['动力转换', '泵送'],
    scene: ['风能与水能', '泵与压缩机'],
  },
  title: '蜗壳叶轮',
  type: '径向流动 ⇄ 旋转',
  desc: '从切向送水，水流推动叶片后从中心排出。反过来给叶轮输入动力，也能从中心吸气、沿蜗壳送风。',
  detail:
    '蜗壳沿圆周逐渐改变过流面积。水轮工况下，蓝色流点沿逐渐变窄的通道走向中心。换成鼓风机，气流进入中央后由叶片甩向外缘，汇入越来越宽的通道。',
  english: {
    title: 'Volute wheel',
    summary:
      'Water entering tangentially drives the wheel and exits at the center. Drive the wheel to blow air outward instead.',
    detail:
      'The passage changes in area around the volute. In turbine mode the blue dots follow the narrowing channel toward the center. In blower mode the blades draw air in at the center and throw it outward into the widening passage.',
    aliases: { 437: 'Volute turbine', 497: 'Centrifugal blower' },
    keywords: 'fan|impeller|blower',
  },
  controls: [
    pick('工况', ['水轮机', '鼓风机']),
    range('径向叶片', 6, 15, 1, 8, ' 片'),
    range('蜗壳扩张量', 0.511, 0.991, 0.003, 0.829),
  ],
  aliases: { 437: '蜗壳水轮机', 497: '离心鼓风机' },
  presets: { 497: [1, 11, 0.94] },
  keywords: '风扇 叶轮 风机',
  build(g, [fan, n, d]) {
    const h = -2.648
    bench(g, h, 6.471, 3.442, -0.373)
    post(g, 0, 0, h, -1.099, 0.684)
    const spiral = (u, b) => xy(0, 0, 1.58 + d * u + b, PI / 2 + TAU * u)
    const trace = Array.from({ length: 120 }, (_, i) => spiral(i / 119, 0))
    const outline = [...trace, ...trace.map((p, i) => spiral(i / 119, 0.163)).reverse()]
    polygon(g, steel, outline, 0, 0.87)
    polygon(g, paint, [...trace, [-3.372, 1.58 + d], [-3.372, 1.58]], -0.485, 0.107, [[0, 0, bore]])
    for (const i of [0, d]) box(g, steel, -1.661, 1.658 + i, 0, 3.391, 0.157, 0.871)
    for (const i of [-1, 1]) box(g, dark, i * 0.674, h + 0.421, -0.548, 0.339, 0.842, 0.433)
    for (let i = 0; i < 9; i++) bolt(g, ...spiral((i + 0.5) / 9, 0.079), 0.447, 0.068)
    const p = group(g)
    ring(p, dark, 0, 0, -0.341, 1.493, bore, 0.095)
    ring(p, brass, 0, 0, 0.05, 0.231, bore, 0.841)
    vanes(p, 0.711, 1.472, n, fan ? -0.254 : 0, 0, 0.593, orange, 0.086)
    if (!fan) cascade(p, 0.236, 0.73, 4, 0.526, 0, 0.493, brass)
    const points = [
      [-3.265, 1.638 + 0.5 * d, 0],
      [-0.751, 1.638 + 0.5 * d, 0],
    ]
    for (let i = 0; i < 11; i++) points.push([...spiral(1 - i / 13, (-d * (1 - i / 13)) / 2), 0.041])
    points.push([-0.615, 0.701, 0.314], [-0.373, 0.258, 0.789], [-0.344, 0.263, 1.449])
    const stream = flow(g, fan ? points.reverse() : points, { count: 42, r: 0.066, m: fan ? vapor : bubbles })
    return {
      move(t) {
        p.rotation.z = fan ? t : -t
        stream(2 * t)
      },
      labels: [tag(fan ? '出风口' : '进水口', g, -3, 1.647 + d, 0.44, -1), tag('叶轮', p, 0.94, 0.311, 0.309)],
    }
  },
})
