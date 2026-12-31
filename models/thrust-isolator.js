import {
  model,
  range,
  bench,
  group,
  steel,
  disc,
  orange,
  brass,
  box,
  teal,
  T,
  path,
  plate,
  iron,
  sin,
  TAU,
  tag,
} from '../lib/solid.js'
import { screwAxis, fixedThread } from '../lib/assemblies/thread-drive.js'
import { screw } from '../lib/helix.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 95,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['教学演示', '机床'] },
  title: '止推防转顶杆',
  type: '旋转 → 直线',
  desc: '旋转前进的丝杆用止推接头带动不旋转的方形顶杆。',
  detail: '固定导框限制顶杆转动，接头只传递轴向行程。用方杆示意不同的防转结构。',
  tryIt: ['比较顶杆端部和手轮的方向。', 'Compare the plunger face with the handle.'],
  reading: [
    {
      label: 'Artobolevsky № 2210 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25329023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 2215 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25334023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 2218 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25339023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Thrust-isolated plunger',
    summary: 'A thrust joint drives a non-rotating square plunger.',
    detail:
      'The illustrated square guide stands in for alternative anti-rotation arrangements. Only axial travel crosses the joint.',
    keywords: '',
  },
  keywords: 'A2210 A2215 A2218 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.32, 0.51, 0.01, 0.4), range('往返转数', 0.81, 1.58, 0.01, 1.32)],
  build(g, [a, b]) {
    bench(g, -1.31, 8.81, 2.91)
    const axis = screwAxis(g, 0, 0, 0),
      stage = group(axis)
    fixedThread(axis, -1.47, 0.219, 0.302, a)
    const drive = screw(stage, steel, 0, 0, -1.47, 0.219, 0.302, a, 2.97)
    disc(drive, orange, 0, 0, -1.636, 0.603, 0.287)
    disc(drive, steel, 0.409, 0, -1.921, 0.072, 0.29)
    disc(stage, brass, 0, 0, 0.137, 0.302, 0.232)
    box(stage, teal, 0, 0, 1.728, 0.34, 0.34, 2.939, 0.012)
    const f = new T.Shape()
    f.moveTo(-0.47, -0.47)
    f.lineTo(0.47, -0.47)
    f.lineTo(0.47, 0.47)
    f.lineTo(-0.47, 0.47)
    f.closePath()
    f.holes.push(
      path(
        [
          [-0.186, -0.186],
          [0.186, -0.186],
          [0.186, 0.186],
          [-0.186, 0.186],
        ],
        true
      )
    )
    plate(axis, iron, f, 0, 0, 1.71, 0.651, 0)
    box(axis, iron, 0, -0.888, 1.71, 0.55, 0.836, 0.618)
    return measured(
      t => {
        stage.position.z = a * b * sin(t)
        drive.rotation.z = b * TAU * sin(t)
      },
      '顶杆位移',
      () => stage.position.z,
      '',
      tag('止推接头', stage, 0.232, 0, 0.134, -1),
      tag('方形顶杆', stage, 0, 0, 2.92)
    )
  },
})
