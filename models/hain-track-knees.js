import { model, range, TAU, crossing, dist, teal, pulley, steel } from '../lib/solid.js'
import { routing, band } from '../lib/bands.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { journal } from '../lib/assemblies/gear-board.js'

export default model({
  refs: [],
  classic: 98,
  classicTopic: 11,
  cat: '带传动',
  facets: {
    motion: ['旋转 → 间歇', '曲线轨迹'],
    purpose: ['分度'],
    scene: ['教学演示', '输送设备'],
    also: ['连杆'],
  },
  title: '海因带上双肘停歇',
  type: '旋转 → 间歇',
  desc: '三枚等距带销跨接两组肘杆。直段肘角不变，绕轮时才开合。',
  detail: '停歇是相对带面而言，每个膝点仍随带向前移动。',
  tryIt: ['把中间销拖过切点，看哪一组先开合。', 'Move the center pin past tangency. Which elbow bends first?'],
  reading: [
    {
      label: 'Artobolevsky № 1923 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25015023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Hain belt-mounted elbows',
    summary: 'Three belt pins carry two elbows that flex only around the pulleys.',
    detail: 'Dwell is relative to the belt. Both knees still travel along with it.',
    keywords: '',
  },
  keywords: 'A1923 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('销间弧长', 0.71, 1.1, 0.01, 0.92), range('轮半径', 0.62, 0.84, 0.01, 0.72)],
  build(g, [a, b]) {
    const wheels = [
        [-1.56, 0, b],
        [1.56, 0, b],
      ],
      path = routing(wheels.map(([x, y, r]) => [x, y, r + 0.036]))
    function solve(t) {
      const s = (t * path.L) / TAU,
        B = path.point(s),
        A = path.point(s - a),
        C = path.point(s + a)
      return { A, B, C, F: crossing(A, B, 0.71, 0.71, -1), G: crossing(B, C, 0.71, 0.71, -1) }
    }
    return diagram(
      g,
      solve,
      [
        ['AF', 1],
        ['FB', 2],
        ['BG', 1],
        ['GC', 2],
      ],
      {
        trace: 'F',
        labels: [
          ['F', '前肘', -1],
          ['G', '后肘'],
        ],
        readout: ['首段弦长', p => dist(p.A, p.B)],
        hardware(root) {
          band(root, wheels, 0.134, 0.24, 0.059, null, teal)
          const discs = wheels.map(([x, y, r]) => {
            journal(root, [x, y], 0.227)
            return pulley(root, x, y, 0.12, r, steel, 0.194, 6, 0.073, false)
          })
          return t => {
            for (const wheel of discs) wheel.rotation.z = (t * path.L) / (TAU * (b + 0.036))
          }
        },
      }
    )
  },
})
