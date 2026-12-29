import {
  PI,
  TAU,
  cos,
  xy,
  deg,
  model,
  range,
  group,
  bench,
  box,
  rodY,
  ring,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
} from '../lib/solid.js'
import { flow } from '../lib/flow.js'
import { cascade } from '../lib/runner.js'

export default model({
  refs: [436],
  cat: '水轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能'] },
  title: '轴流式水轮机',
  type: '轴向过流 → 立轴旋转',
  desc: '水先通过静止导叶，接着推动下排转轮。两层叶片的倾斜方向不同，水流沿轴线排出。',
  detail:
    '从侧面看，两排叶片之间留有轴向间隔。导叶改变来流方向，下面的转轮与立轴连成一体。切换到俯视角，比较两排叶片的数量。',
  english: {
    title: 'Axial-flow turbine',
    summary:
      'Water passes through fixed guide vanes, drives the runner below, then leaves along the axis of the shaft.',
    detail:
      'From the side, compare the opposing blade angles and the axial gap between rows. The guide vanes redirect the incoming water. The lower runner turns with the vertical shaft. Look down from above to compare the blade counts.',
    aliases: { 436: 'Jonval turbine' },
  },
  controls: [
    range('导叶数', 6, 12, 1, 9, ' 片'),
    range('叶片数差', 1, 8, 1, 4, ' 片'),
    range('叶片扭角', 7, 19, 1, 15, '°'),
  ],
  aliases: { 436: '容瓦尔轴流水轮机' },
  build(g, [n, d, v]) {
    const h = -2.329
    bench(g, h, 5.152, 4.048)
    const G = group(g)
    G.rotation.x = -PI / 2
    rodY(g, bright, 0, -0.144, 0, 0.147, 4.36)
    rodY(g, iron, 0, h + 0.338, 0, 0.517, 0.676)
    const guides = cascade(G, 0.528, 1.642, n, 0.227, 0.539, 0.856, steel)
    ring(G, iron, 0, 0, 0.534, 0.554, 0.17, 0.982)
    ring(G, dark, 0, 0, 0.529, 1.783, 1.621, 0.946)
    const p = group(G)
    cascade(p, 0.485, 1.609, n + d, -v * deg, -0.529, 0.849, orange)
    ring(p, brass, 0, 0, -0.524, 0.521, 0.163, 0.939)
    ring(p, iron, 0, 0, -1, 1.63, 1.504, 0.105)
    for (const i of [-1, 1]) box(g, dark, i * 1.762, (h + 0.083) / 2, 0, 0.179, 0.083 - h, 0.26)
    const jets = Array.from({ length: 6 }, (_, i) =>
      flow(G, u => [...xy(0, 0, 1.149, (i * PI) / 3 + 0.234 * cos(u * TAU)), 1.718 - u * 3.37], {
        count: 8,
        r: 0.056,
      })
    )
    return {
      move(t) {
        p.rotation.z = t
        for (const f of jets) f(2 * t)
      },
      labels: [tag('固定导叶', guides, -0.999, 0, 0.545, -1), tag('转轮', p, 1.039, 0, -0.448, 1, 1)],
      metric: '转轮共 ' + (n + d) + ' 片叶片',
    }
  },
})
