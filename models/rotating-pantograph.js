import { model, range, xy, sin, rotate, between, deg, cos, steel, brass, angle } from '../lib/solid.js'
import { sum, diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 15,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '旋转相似描图仪',
  type: '曲线轨迹',
  desc: '平行四边形上加两块相似三角板，让描图结果同时旋转与缩放。',
  detail: '给定两条邻边的摆动。两块三角板的复合几何关系，使从支点指向两支笔的向量保持固定夹角和长度比。',
  tryIt: [
    '固定倍率只改偏角，观察两笔和支点构成的三角形。',
    'Keep the scale and vary the offset angle. Compare the triangle between the pens and pivot.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 837 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16807023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rotating pantograph',
    summary: 'Similar triangular plates rotate a copy while scaling it.',
    detail:
      'The adjacent sides follow prescribed swings. The vectors from the pivot to the pens retain a fixed included angle and length ratio.',
    keywords: 'rotated copy',
  },
  keywords: '旋转缩放 A837 阿尔托博列夫斯基 Artobolevsky',
  angle: 93,
  controls: [range('旋转偏角', 18, 39, 1, 28, '°'), range('复制倍率', 1.4, 1.85, 0.01, 1.6)],
  build(g, [theta, k]) {
    function solve(t) {
      const A = [0, 0],
        B = xy(0, 0, 1.55, 0.13 + 0.38 * sin(t)),
        E = rotate(between(A, B, k), theta * deg),
        v = xy(0, 0, 1.86, 1.17 + 0.41 * cos(t)),
        C = sum(B, v),
        D = sum(E, v),
        F = sum(B, rotate(between(A, v, 1 / k), -theta * deg))
      return { A, B, C, D, E, F }
    }
    return diagram(
      g,
      solve,
      [
        ['ABE', 0],
        ['BCF', 2, steel],
        ['CD', 3, blue],
        ['ED', 1, brass],
      ],
      {
        fixed: 'A',
        trace: 'FD',
        labels: [
          ['F', '原描点', 1, 1],
          ['D', '旋转副本', -1],
        ],
        readout: ['向量夹角', p => (angle(p.A, p.D) - angle(p.A, p.F)) / deg],
        unit: '°',
      }
    )
  },
})
