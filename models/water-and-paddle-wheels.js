import {
  PI,
  round,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  ring,
  sector,
  bore,
  tag,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'
import { wheel, vanes } from '../lib/runner.js'
import { trough } from '../lib/assemblies/millrace.js'

export default model({
  refs: [430, 431, 432, 487],
  cat: '水轮',
  facets: {
    motion: ['流体 → 机械运动', '机械运动 → 流体'],
    purpose: ['动力转换', '推进与操舵'],
    scene: ['风能与水能', '船舶', '农业机械'],
  },
  title: '立式水轮与明轮',
  type: '水流 ⇄ 转动',
  desc: '改变水流进入的位置，比较叶板两侧的受力方向。把动力接到轴端，轮子也可以反过来拨水推进。',
  detail:
    '上射水轮把水接在高处的斗格里，依靠水的重力转动。下射水轮受轮底水流推动。胸射水轮在轴线附近进水，弧槽帮助斗格留住水。明轮由轴带动，以叶板拨水。流点表示方向，轮速由播放器控制。',
  english: {
    title: 'Water and paddle wheels',
    summary:
      'Vary where water enters the wheel, then drive the shaft instead to see the paddles push water for propulsion.',
    detail:
      'An overshot wheel turns under the weight of water in its upper buckets. A stream drives an undershot wheel from below. A breastshot wheel takes water near axle height and holds it against a curved channel. In paddle mode the shaft drives the blades. Dots indicate flow direction, and playback sets the wheel speed.',
    aliases: {
      430: 'Overshot wheel',
      431: 'Undershot wheel',
      432: 'Breastshot wheel',
      487: 'Marine paddle wheel',
    },
    keywords: 'water wheel|paddle wheel|ship propulsion',
  },
  controls: [
    pick('工作方式', ['上射进水', '下射进水', '胸射进水', '明轮推进']),
    range('叶板数量', 10, 22, 1, 16, ' 片'),
    range('轮宽', 0.669, 1.422, 0.003, 1.038),
  ],
  aliases: { 430: '上射水轮', 431: '下射水轮', 432: '胸射水轮', 487: '船用明轮' },
  presets: { 431: [1, 16, 1.038], 432: [2, 18, 1.179], 487: [3, 12, 1.269] },
  keywords: '水车 桨轮 船舶 推进',
  build(g, [k, n, w]) {
    const R = 1.947,
      h = -2.568
    bench(g, h, 7.734, 3.747)
    pool(g, 0, -1.474, 0, 7.41, 2.206, 0.997)
    post(g, 0, 0, h, -1.464, w / 2 + 0.278)
    const p = group(g)
    for (const i of [-1, 1])
      wheel(p, k === 1 || k === 3 ? 1.585 : R, 6, i * (w / 2 + 0.064), 0.096, steel, 0.121)
    ring(p, dark, 0, 0, 0, 0.277, bore, w + 0.242)
    if (k === 0) ring(p, iron, 0, 0, 0, 1.427, 1.364, w)
    const blades = vanes(p, 1.408, R, n, k === 0 ? -0.269 : 0, 0, w, k === 3 ? iron : orange, 0.085)
    const flows = []
    if (k === 0) {
      trough(g, -1.41, 2.228, 0, 3.775, w)
      box(g, paint, -3.094, (2.192 + h) / 2, 0, 0.329, 2.192 - h, 0.879)
      flows.push(
        flow(
          g,
          [
            [-3.293, 2.361, 0],
            [0.323, 2.361, 0],
            [0.982, 1.758, 0],
            [1.634, 0.006, 0],
            [1.652, -0.933, 0],
            [2.221, -1.486, 0],
          ],
          { count: 22, fill: 0.093 }
        )
      )
    } else if (k === 2) {
      trough(g, 2.855, -0.028, 0, 1.565, w)
      box(g, paint, 3.225, h / 2, 0, 0.253, -h, 0.718)
      sector(g, iron, 0, 0, 0, R + 0.173, R + 0.067, -PI / 2, 0, w + 0.297, 0.017)
      flows.push(
        flow(
          g,
          [
            [3.545, 0.092, 0],
            [2.139, 0.092, 0],
            [1.749, -0.606, 0],
            [1.013, -1.39, 0],
            [-0.249, -1.722, 0],
          ],
          { count: 17, fill: 0.112 }
        )
      )
    }
    const sign = k === 0 || k === 3 ? -1 : 1
    for (const z of [-0.346, 0.545])
      flows.push(
        flow(
          g,
          [
            [-3.605 * sign, -1.494, z],
            [0, -1.511, z],
            [sign * 3.605, -1.478, z],
          ],
          { count: 14, r: 0.054 }
        )
      )
    return {
      move(t) {
        p.rotation.z = sign * t
        for (const f of flows) f(2 * t)
      },
      labels: [tag('叶板', blades.children[1], 1.677, 0, w / 2, -1), tag('轮轴', p, 0, 0, w / 2 + 0.353)],
      metric: '相邻叶板夹角 ' + round(360 / n, 1) + '°',
    }
  },
})
