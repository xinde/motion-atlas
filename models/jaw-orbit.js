import { model, range, xy, crossing } from '../lib/solid.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 50,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '旋转 → 摆动'], purpose: ['压缩'], scene: ['教学演示', '金属加工'] },
  title: '复摆颚板双向运动',
  type: '曲线轨迹',
  desc: '偏心轴让动颚在靠近固定面时还带有擦动。',
  detail: '三角板代表动颚，右侧肘板限制下端运动。调后座相当于移动楔块后的支承位置。',
  tryIt: ['看下缘在向左靠近时向哪边滑。', 'Watch the direction of sliding as the jaw closes.'],
  reading: [
    {
      label: 'Artobolevsky № 896 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17645023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Compound jaw motion',
    summary: 'An eccentric gives the jaw both closing motion and sliding motion.',
    detail:
      'The triangular jaw is supported by a toggle on the right. The rear seat represents a locked wedge adjustment.',
    keywords: '',
  },
  keywords: 'A896 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('偏心量', 0.33, 0.5, 0.01, 0.41), range('后座高度', 0.16, 0.7, 0.01, 0.38)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0.18, 2.9],
        D = [2.38, b],
        B = xy(...A, a, t),
        C = crossing(B, D, 2.57, 1.83, -1),
        P = localPoint(B, C, 0.76, -0.22)
      return { A, D, B, C, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCP', 2],
        ['DC', 1],
      ],
      {
        fixed: 'AD',
        trace: 'BP',
        labels: [
          ['B', '偏心轴颈', -1],
          ['P', '动颚下缘'],
        ],
        readout: ['动颚横坐标', p => p.P[0]],
      }
    )
  },
})
