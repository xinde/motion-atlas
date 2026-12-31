import { model, pick, range, xy, crossing, rotate, angle, deg } from '../lib/solid.js'
import { difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 1,
  classicTopic: 1,
  cat: '连杆',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 摆动', '摆动 → 摆动'],
    purpose: ['动力传递', '导向与支承'],
    scene: ['教学演示'],
  },
  title: '四杆换架实验',
  type: '旋转 → 旋转',
  desc: '同一条四杆链，依次把不同的杆固定在底板上。',
  detail:
    '短杆和最长杆的长度之和小于其余两杆之和。相位始终取自原来的短杆，换架后左右两杆相对底板的转角会改变。',
  tryIt: [
    '暂停后依次换架。看橙杆和蓝杆的轴端，哪几根能转满一圈？',
    'Pause and switch the fixed link. Which orange and blue arms can complete a turn?',
  ],
  reading: [
    {
      label: 'Carnegie Mellon · Planar linkages',
      url: 'https://www.cs.cmu.edu/~rapidproto/mechanisms/chpt5.html',
    },
  ],
  english: {
    title: 'Four-bar inversions',
    summary: 'Ground different sides of the same four-bar chain.',
    detail:
      'The shortest and longest links together are shorter than the other pair. Phase follows the original short link, even when the reference frame changes.',
    keywords: 'grashof inversion drag link double rocker',
  },
  keywords: '格拉晓夫 双摇杆 双曲柄 曲柄摇杆',
  angle: 57,
  controls: [
    pick('固定构件', ['相邻杆·曲柄摇杆', '最短杆·双曲柄', '对边·双摇杆', '另一邻杆·摇杆曲柄'], 0),
    range('短杆长度', 0.63, 0.98, 0.01, 0.8),
  ],
  build(g, [base, r]) {
    function solve(t) {
      const a = [0, 0],
        d = [2.72, 0],
        b = xy(0, 0, r, t),
        c = crossing(b, d, 2.43, 2.03)
      const pts = [a, b, c, d],
        first = pts[base],
        last = pts[(base + 3) % 4]
      const [A, B, C, D] = Array.from({ length: 4 }, (_, i) =>
        rotate(difference(pts[(base + i) % 4], first), -angle(first, last))
      )
      return { A, B, C, D }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', base === 1 ? 2 : 0],
        ['BC', base === 1 || base === 3 ? 1 : 2],
        ['DC', base === 1 ? 0 : base === 3 ? 2 : 1],
      ],
      {
        fixed: base === 1 ? 'D' : 'AD',
        front: base === 1 ? 'A' : '',
        trace: 'BC',
        labels: [
          ['A', '左固定轴', -1],
          ['D', '右固定轴'],
          ['B', '左杆端', -1, 1],
        ],
        readout: ['左杆角', p => angle(p.A, p.B) / deg],
        unit: '°',
      }
    )
  },
})
