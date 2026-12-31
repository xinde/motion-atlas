import {
  model,
  pick,
  range,
  TAU,
  crossing,
  orange,
  brass,
  steel,
  angle,
  deg,
  teal,
  pin,
  pulley,
} from '../lib/solid.js'
import { routing, band } from '../lib/bands.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 25,
  classicTopic: 5,
  cat: '带传动',
  facets: { motion: ['旋转 → 摆动'], purpose: ['运动合成'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '海因带销双摇杆',
  type: '旋转 → 摆动',
  desc: '带销牵动第一根摇臂，另一根连杆把摆动传回带轮轴心上的输出臂。',
  detail: '输出臂和带轮同轴但各自转动。换用三角摇臂后，第二根连杆的接点离开原铰点，两级摆动的关系随之改变。',
  tryIt: [
    '对准带销经过带轮顶部的时刻，切换中间铰接比较输出。',
    'Stop at the top run and change the relay joint. Compare the final angle.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1900 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=24991023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 1904 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=24995023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Hain belt-driven rockers',
    summary: 'A belt stud rocks a lever that drives another rocker on a pulley axis.',
    detail:
      'The output arm turns independently of the pulley. A bell crank separates the relay pins and changes how the two swings combine.',
    keywords: 'flexible linkage',
  },
  keywords: '带销复合杆 A1900 A1904 阿尔托博列夫斯基 Artobolevsky',
  angle: 128,
  controls: [pick('中间铰接', ['共用销', '三角摇臂'], 1), range('带轮半径', 0.32, 0.48, 0.01, 0.4)],
  build(g, [mode, r]) {
    const A = [-0.84, 0],
      B = [0.84, 0],
      E = [-1.2, -2.5],
      path = routing([A, B].map(p => [...p, r + 0.036]))
    function solve(t) {
      const C = path.point((path.L * t) / TAU),
        D = crossing(E, C, 1.55, 2.87, -1),
        F = mode ? localPoint(E, D, 0.72, -0.4) : D,
        G = crossing(B, F, 2.3, 2.3)
      return { A, B, C, D, E, F, G }
    }
    return diagram(
      g,
      solve,
      [
        ['CD', 1, orange],
        [mode ? 'EDF' : 'ED', 2, brass],
        [mode ? 'FG' : 'DG', 3, steel],
        ['BG', 4, blue],
      ],
      {
        fixed: 'E',
        front: 'B',
        trace: 'DG',
        labels: [
          ['C', '带销', -1],
          ['G', '输出摇杆端'],
        ],
        readout: ['输出摆角', p => angle(p.B, p.G) / deg],
        unit: '°',
        hardware(root) {
          const wheels = [A, B].map(p => [...p, r])
          band(root, wheels, 0.134, 0.24, 0.059, null, teal)
          pin(root, ...B, 0, 0.228, 0.061, 0)
          pin(root, ...A, 0, 0.228, 0.061, 0)
          const discs = wheels.map(([x, y]) => pulley(root, x, y, 0.12, r, steel, 0.196, 5, 0.073, false))
          return t => {
            for (const o of discs) o.rotation.z = (t * path.L) / TAU / (r + 0.036)
          }
        },
      }
    )
  },
})
