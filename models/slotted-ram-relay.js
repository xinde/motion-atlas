import { model, range, xy, angle, sqrt, brass, teal, iron } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 56,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '行程调节'], scene: ['教学演示', '机床'] },
  title: '槽杆变臂刨削滑枕',
  type: '旋转 → 直线',
  desc: '在急回槽杆上设置可调接点，把摆动转成滑枕直线进给。',
  detail: '槽内的驱动销和上端的输出铰点相互独立，接点调好后锁定。',
  tryIt: ['比较两次极限位置之间的相位。', 'Compare phase spans between reversals.'],
  reading: [
    {
      label: 'Artobolevsky № 1459 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17210023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Adjustable slot-to-ram drive',
    summary: 'A sliding crank pin drives an adjustable ram takeoff.',
    detail: 'The drive stud slides freely. The upper pickup radius locks after adjustment.',
    keywords: '',
  },
  keywords: 'A1459 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('输出臂长', 2.89, 3.36, 0.01, 3.14), range('偏心距', 0.45, 0.72, 0.01, 0.59)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        B = [0, 1.72],
        C = xy(...B, b, t),
        D = xy(0, 0, a, angle(A, C)),
        P = [D[0] + sqrt(2.26 ** 2 - (D[1] - 3.4) ** 2), 3.4]
      return { A, B, C, D, P, X: [0.41, 3.4], Y: [3.96, 3.4] }
    }
    return diagram(
      g,
      solve,
      [
        ['BC', 1],
        ['AD', 2, brass, 'C', 'AD'],
        ['DP', 3, teal],
        ['XY', 0, iron, 'P'],
      ],
      {
        fixed: 'AB',
        trace: 'P',
        labels: [
          ['C', '驱动滑销', -1],
          ['P', '滑枕销'],
        ],
        readout: ['横向位置', p => p.P[0]],
      }
    )
  },
})
