import { model, range, xy, PI, crossing, sqrt, orange, iron } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { spurPair } from '../lib/assemblies/gear-board.js'

export default model({
  refs: [],
  classic: 72,
  classicTopic: 8,
  cat: '齿轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['运动合成'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '异径齿轮双行程活塞',
  type: '旋转 → 直线',
  desc: '小轮转两圈，大轮转一圈，合成铰点再推活塞。',
  detail: '中心销沿复合曲线运动，末级短杆只把其中一部分传给活塞。',
  tryIt: ['数一圈内的升降，比较两次行程。', 'Compare the lifts during one revolution.'],
  reading: [
    {
      label: 'Artobolevsky № 2533 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19141023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Unequal-stroke geared piston',
    summary: 'A fast pinion adds a second throw to the piston stroke.',
    detail:
      'The small gear turns twice per driver turn. A final rod projects the joint path onto the cylinder.',
    keywords: '',
  },
  keywords: 'A2533 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('大轮曲柄', 0.38, 0.66, 0.01, 0.52), range('小轮曲柄', 0.32, 0.49, 0.01, 0.43)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-1.2, 0],
        D = [1.2, 0],
        B = xy(...A, a, t),
        C = xy(...D, b, PI - 2 * t),
        M = crossing(B, C, 2.46, 2.46),
        P = [0, M[1] + sqrt(1.95 ** 2 - M[0] ** 2)]
      return { A, B, C, D, M, P, X: [0, 2.43], Y: [0, 5.09] }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1],
        ['DC', 1, orange],
        ['BM', 2],
        ['MC', 3],
        ['MP', 4],
        ['XY', 0, iron, 'P'],
      ],
      {
        fixed: 'AD',
        trace: 'MP',
        labels: [
          ['M', '合成铰点', -1],
          ['P', '活塞销'],
        ],
        readout: ['活塞高度', p => p.P[1]],
        hardware(root) {
          return spurPair(root, [-1.2, 0], [1.2, 0], 2)
        },
        width: 6.48,
        height: 7.72,
        center: [-0.48, 1.65],
      }
    )
  },
})
