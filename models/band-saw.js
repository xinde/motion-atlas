import {
  PI,
  TAU,
  atan2,
  model,
  range,
  round,
  bench,
  post,
  pulley,
  box,
  group,
  tag,
  steel,
  dark,
  iron,
  brass,
  orange,
  paint,
} from '../lib/solid.js'
import { band, routing } from '../lib/bands.js'

export default model({
  refs: [141],
  cat: '带传动',
  facets: { motion: ['旋转 → 直线'], purpose: ['切削与成形'], scene: ['木工', '金属加工'], also: ['加工'] },
  title: '环形带锯',
  type: '连续旋转 → 连续直线运动',
  desc: '两只带轮带动一条闭合钢带，直线段始终朝同一个方向经过工作区。',
  detail:
    '观察锯带上的铜色接头。带轮等大时角速度相同，带速由带轮半径与转速共同决定。工作台在锯带处留有通过间隙。',
  english: {
    title: 'Band saw',
    summary:
      'Two pulleys carry an endless steel band. The straight cutting run passes through the work in one direction.',
    detail:
      'Follow the brass-colored joint in the blade. Equal pulleys turn at the same angular speed. The product of pulley radius and angular speed gives the blade speed. A slot in the table lets the band pass through.',
  },
  controls: [range('带轮半径', 0.584, 1.049, 0.005, 0.794), range('轴间距', 2.342, 3.764, 0.002, 2.998)],

  build(g, [r, D]) {
    const h = -D / 2 - r - 0.495,
      x = 0.332
    bench(g, h, 5.122, 3.474)
    const rolls = [-1, 1].map(i => {
      post(g, x, (i * D) / 2, h, -1.086, 0.441)
      return pulley(g, x, (i * D) / 2, 0, r, i < 0 ? orange : iron, 0.642, 5)
    })
    const way = [
      [x, -D / 2, r],
      [x, D / 2, r],
    ]
    band(g, way, 0, 0.325, 0.059, null, steel)
    const track = routing(way.map(([x, y, R]) => [x, y, R + 0.108]))
    const mark = group(g)
    box(mark, brass, 0, 0, 0, 0.073, 0.135, 0.346, 0.01)
    box(g, paint, -1.745, h / 2, 0, 0.311, -h, 0.464)
    box(g, dark, -1.264, -0.01, -0.614, 2.494, 0.138, 0.817)
    box(g, iron, -1.264, -0.01, 0.6, 2.494, 0.138, 0.778)
    box(g, iron, -1.694, -0.01, 0, 0.816, 0.138, 0.671)
    return {
      move(t) {
        rolls.forEach(o => (o.rotation.z = t))
        const a = track.point(r * t),
          b = track.point(r * t + 0.02)
        mark.position.set(...a, 0)
        mark.rotation.z = atan2(b[1] - a[1], b[0] - a[0]) - PI / 2
      },
      labels: [tag('主动轮', rolls[0], 0, 0, 0.568, 1, 1), tag('锯带', g, x - r, 0.742, 0.158, -1)],
      metric: '每圈送带 ' + round(TAU * (r + 0.035), 2),
    }
  },
})
