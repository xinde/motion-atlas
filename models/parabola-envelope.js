import { model, range, sin, angle, xy, PI, steel, teal, orange } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 20,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '移尺包络抛物线仪',
  type: '曲线轨迹',
  desc: '横移尺座，利用定焦点和直角尺包络出抛物线。',
  detail: '槽边从尺座指向焦点，切尺与槽边垂直。切点的横向位移恰好是尺座横向位移的两倍。',
  tryIt: [
    '转到最高处，改变焦点高度，对照青线和橙色切尺。',
    'Stop at maximum lift. Vary focus height and compare the orange rule with the cyan curve.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1110 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16782023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Sliding parabola envelope',
    summary: 'A sliding square and fixed focus generate a parabolic envelope.',
    detail:
      'The slot aims at the focus and the tangent rule stays normal to the slot. The point of contact moves horizontally twice as far as the carriage.',
    keywords: 'tangent',
  },
  keywords: '焦点 切线 A1110 阿尔托博列夫斯基 Artobolevsky',
  angle: 49,
  controls: [range('焦点高度', 0.73, 1.13, 0.01, 0.84), range('平移半程', 0.72, 1.13, 0.01, 1.05)],
  build(g, [f, s]) {
    function solve(t) {
      const m = s * sin(t),
        M = [m, 0],
        F = [0, f],
        u = angle(M, F)
      return {
        F,
        M,
        X: xy(...M, 1.86, u),
        U: [-1.42, 0],
        V: [1.42, 0],
        B: xy(...M, 2.21, u + PI / 2),
        C: xy(...M, 2.21, u - PI / 2),
        P: [2 * m, (m * m) / f],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['UV', 0, steel, 'M'],
        ['MX', 1, teal, 'F', 'M'],
        ['BCM', 2, orange],
      ],
      {
        fixed: 'F',
        trace: 'P',
        labels: [
          ['M', '切尺中心', -1],
          ['F', '固定焦点'],
        ],
        readout: ['切点高度', p => p.P[1]],
      }
    )
  },
})
