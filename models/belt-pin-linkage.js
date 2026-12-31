import { model, pick, range, TAU, crossing, sqrt, brass, steel, teal, pin, pulley } from '../lib/solid.js'
import { routing, band } from '../lib/bands.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 5,
  classicTopic: 1,
  cat: '带传动',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 摆动'],
    purpose: ['往复驱动', '导向与支承'],
    scene: ['教学演示', '输送设备'],
    also: ['连杆'],
  },
  title: '多轮带销连杆',
  type: '旋转 → 直线',
  desc: '在带上装一根销，连杆交替经历平移和转动。',
  detail: '沿下边直线段，连杆随带平移。绕轮时，带销临时成为曲柄销。把末端滑块换成摇杆，输出变为往复摆动。',
  tryIt: [
    '拖到带销刚离开下边的位置，比较切换前后输出端的路线。',
    'Scrub just past the bottom run and compare the paths of the slide and rocker.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1893 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=24983023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 1894 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=24984023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 1895 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=24986023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Belt-pin linkage',
    summary: 'A belt-mounted pin alternates between straight runs and circular arcs.',
    detail:
      'The rod translates along the bottom run. Around a pulley the pin behaves as a crank. A rocker can replace the horizontal slide.',
    keywords: 'flexible slider crank',
  },
  keywords: '柔性连杆 三角带 四轮 A1893 A1894 A1895 阿尔托博列夫斯基 Artobolevsky',
  angle: 68,
  controls: [
    pick('带路与输出', ['方形·滑块', '三角·滑块', '三角·摇杆'], 0),
    range('带轮半径', 0.25, 0.36, 0.01, 0.31),
  ],
  build(g, [mode, r]) {
    const wheels = [
      [-0.81, -0.81, r],
      [0.81, -0.81, r],
      ...(mode
        ? [[0, 0.81, r]]
        : [
            [0.81, 0.81, r],
            [-0.81, 0.81, r],
          ]),
    ]
    const beltPath = routing(wheels.map(([x, y]) => [x, y, r + 0.036]))
    function solve(t) {
      const B = beltPath.point((beltPath.L * t) / TAU),
        A = [3.27, -0.49],
        F = mode === 2 ? crossing(B, A, 3.16, 2.15, -1) : [B[0] + sqrt(3.16 ** 2 - (B[1] + 1.64) ** 2), -1.64]
      return { B, F, ...(mode === 2 ? { A } : { X: [0.22, -1.64], Y: [4.48, -1.64] }) }
    }
    return diagram(g, solve, [['BF', 1], mode === 2 ? ['AF', 0, brass] : ['XY', 0, steel, 'F']], {
      fixed: mode === 2 ? 'A' : '',
      trace: 'F',
      labels: [
        ['B', '带销', -1],
        ['F', '输出销'],
      ],
      readout: ['输出横坐标', p => p.F[0]],
      hardware(root) {
        band(root, wheels, 0.134, 0.24, 0.059, null, teal)
        const wheels3d = wheels.map(([x, y]) => {
          pin(root, x, y, 0, 0.218, 0.061, 0)
          return pulley(root, x, y, 0.12, r, steel, 0.196, 5, 0.073, false)
        })
        return t => {
          for (const wheel of wheels3d) wheel.rotation.z = (t * beltPath.L) / TAU / (r + 0.036)
        }
      },
    })
  },
})
