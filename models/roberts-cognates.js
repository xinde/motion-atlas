import { model, pick, range, xy, crossing } from '../lib/solid.js'
import { localPoint, sum, difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 2,
  classicTopic: 1,
  cat: '连杆',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'] },
  title: '罗伯茨同轨三机构',
  type: '曲线轨迹',
  desc: '三套铰点布局不同的四杆，描针走过完全相同的曲线。',
  detail: '以连杆和描针构成的三角形作相似变换，得到另两个固定轴组合。相位按同一个描点同步，便于逐帧比较。',
  tryIt: [
    '在曲线拐弯处暂停，换构型，看描针与轨迹的相对位置。',
    'Stop at a bend and switch cognates. Check the stylus against the same curve.',
  ],
  reading: [
    {
      label: 'Union College · Roberts–Chebyshev cognates',
      url: 'https://rbb.union.edu/courses/mer312/content/data/Lectures/MER312%20L18%20Cognate%20Synthesis%20-%20Supplement.pdf#page=1',
    },
  ],
  english: {
    title: 'Roberts cognate linkages',
    summary: 'Three distinct four-bars draw the same curve.',
    detail:
      'Similar copies of the coupler triangle give two alternate pivot pairs. All three are synchronized by the original crank.',
    keywords: 'chebyshev cognates',
  },
  keywords: '切比雪夫 同源机构',
  angle: 44,
  controls: [
    pick('同轨构型', ['原始四杆', '左侧同轨杆', '右侧同轨杆'], 0),
    range('描点偏距', 0.36, 0.65, 0.01, 0.5),
  ],
  build(g, [mode, v]) {
    function solve(t) {
      const O = [0, 0],
        R = [2.7, 0],
        U = xy(0, 0, 0.81, t),
        V = crossing(U, R, 2.34, 2.21)
      const z = p => localPoint(O, p, 0.42, v),
        H = z(R),
        P = sum(U, z(difference(V, U)))
      if (mode === 1) return { A: O, B: difference(P, U), C: z(V), D: H, P }
      if (mode === 2) return { A: H, B: sum(difference(U, z(U)), H), C: difference(sum(R, P), V), D: R, P }
      return { A: O, B: U, C: V, D: R, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCP', mode === 1 ? 1 : 2],
        ['DC', mode === 1 ? 2 : 1],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        width: 5.4,
        height: 5.45,
        center: [1.23, 1.42],
        labels: [
          ['P', '同轨描针'],
          ['A', '左固定轴', -1],
          ['D', '右固定轴'],
        ],
        readout: ['描点高度', p => p.P[1]],
      }
    )
  },
})
