import { model, range, xy, angle, brass, teal } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 70,
  classicTopic: 7,
  cat: '配气',
  facets: {
    motion: ['曲线轨迹', '旋转 → 摆动'],
    purpose: ['配气与控流'],
    scene: ['教学演示', '发动机'],
    also: ['连杆'],
  },
  title: '偏心导杆双阀分配',
  type: '曲线轨迹',
  desc: '偏心轮带动导杆穿过摆套，导杆两端各提供一组阀杆运动。',
  detail: '以曲柄销表示偏心轮中心，两端轨迹对应配气连杆的接点，省略阀体。',
  tryIt: ['比较两端上下位移的相位。', 'Compare the phases of both vertical motions.'],
  reading: [
    {
      label: 'Artobolevsky № 1326 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17062023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Eccentric split valve rod',
    summary: 'An eccentric drives two valve takeoffs through a swinging sleeve.',
    detail:
      'A crankpin represents the eccentric center. The traces show valve attachment paths with the valve bodies omitted.',
    keywords: '',
  },
  keywords: 'A1326 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('偏心量', 0.35, 0.63, 0.01, 0.48), range('导心间距', 1.6, 2.08, 0.01, 1.83)],
  build(g, [a, b]) {
    function solve(t) {
      const B = [0, 0],
        C = [b, 0],
        A = xy(0, 0, a, t),
        u = angle(A, C),
        D = xy(...A, -0.76, u),
        E = xy(...A, 3.16, u)
      return { A, B, C, D, E }
    }
    return diagram(
      g,
      solve,
      [
        ['BA', 0],
        ['DA', 1, brass],
        ['AE', 2, teal, 'C', 'AE'],
      ],
      {
        fixed: 'BC',
        trace: 'DE',
        labels: [
          ['D', '进气接点', -1],
          ['E', '排气接点'],
        ],
        readout: ['描点高度', p => p.D[1]],
      }
    )
  },
})
