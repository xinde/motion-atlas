import {
  PI,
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
  bright,
  steel,
  paint,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'
import { vanes } from '../lib/runner.js'
import { trough } from '../lib/assemblies/millrace.js'

export default model({
  refs: [433],
  cat: '水轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能'] },
  title: '卧式冲击水轮',
  type: '斜向水流 → 立轴旋转',
  desc: '水从斜槽落到水平轮盘的一侧，推着弯曲叶片绕竖直轴旋转。落水从叶片之间排走。',
  detail: '从俯视方向观察冲击位置和叶片弯曲方向。改变叶片数或曲率，比较水流在轮上遇到叶片的间隔。',
  english: {
    title: 'Horizontal water wheel',
    summary:
      'Water falls from a sloping chute onto one side of the wheel. The curved blades turn the shaft and let water drain.',
    detail:
      'Look down from above to see where the jet strikes and which way the blades curve. Vary blade count and curvature to compare the intervals at which blades pass through the jet.',
  },
  controls: [range('叶片数', 8, 18, 1, 12, ' 片'), range('叶片弯角', 10, 43, 1, 31, '°')],

  build(g, [n, v]) {
    const h = -1.914
    bench(g, h, 6.732, 4.921)
    pool(g, 0, h + 0.566, 0, 6.446, 4.557, 0.469)
    const p = group(g, 0, -0.451, 0)
    p.rotation.x = -PI / 2
    rodY(g, bright, 0, 0.255, 0, 0.113, 4.313)
    ring(p, orange, 0, 0, 0, 0.454, 0.127, 0.799)
    vanes(p, 0.418, 2.128, n, -v * deg, 0, 0.518, steel, 0.081)
    ring(p, brass, 0, 0, 0.292, 0.54, 0.127, 0.089)
    const chute = trough(g, 2.595, 1.626, 1.107, 2.087, 0.686)
    chute.rotation.z = 0.639
    box(g, paint, 3.099, 0.135, 1.107, 0.248, 4.085, 0.681)
    const jet = flow(
      g,
      [
        [3.355, 2.348, 1.107],
        [1.77, 1.179, 1.107],
        [1.169, -0.284, 1.107],
        [0.518, -1.376, 1.351],
      ],
      { count: 19, r: 0.065, fill: 0.121 }
    )
    return {
      move(t) {
        p.rotation.z = -t
        jet(4 * t)
      },
      labels: [tag('立轴', g, 0, 1.748, 0.131, -1), tag('引水槽', chute, 0, 0.174, 0.433)],
    }
  },
})
