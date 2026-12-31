import {
  model,
  range,
  bench,
  group,
  box,
  teal,
  steel,
  T,
  TAU,
  path,
  plate,
  brass,
  disc,
  orange,
  iron,
  sin,
  tag,
} from '../lib/solid.js'
import { screwAxis, fixedThread } from '../lib/assemblies/thread-drive.js'
import { screw } from '../lib/helix.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 94,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['教学演示', '机床'] },
  title: '方芯滑动螺套',
  type: '旋转 → 直线',
  desc: '方芯轴只旋转，外部螺套随转并沿轴线滑移。',
  detail: '前端方孔传递扭矩，固定螺母限制套筒的轴向位置。',
  tryIt: ['从端面看方孔如何防止相对转动。', 'Watch the socket end-on.'],
  reading: [
    {
      label: 'Artobolevsky № 2206 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25325023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Sliding square-shaft screw sleeve',
    summary: 'A square arbor drives a threaded sleeve that can slide on it.',
    detail: 'A square socket transmits rotation and the fixed nut imposes axial motion.',
    keywords: '',
  },
  keywords: 'A2206 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.32, 0.51, 0.01, 0.4), range('往返转数', 0.84, 1.54, 0.01, 1.26)],
  build(g, [a, b]) {
    bench(g, -1.31, 7.7, 2.87)
    const axis = screwAxis(g, 0, 0, 0),
      shaft = group(axis)
    fixedThread(axis, 0, 0.325, 0.435, a, 0.632)
    box(shaft, teal, 0, 0, 0, 0.26, 0.26, 6.44, 0.005)
    const sleeve = screw(axis, steel, 0, 0, 0, 0.325, 0.435, a, 3.55, { h: 0.235 })
    const faceShape = new T.Shape()
    faceShape.absarc(0, 0, 0.467, 0, TAU)
    faceShape.holes.push(
      path(
        [
          [-0.146, -0.146],
          [0.146, -0.146],
          [0.146, 0.146],
          [-0.146, 0.146],
        ],
        true
      )
    )
    plate(sleeve, brass, faceShape, 0, 0, 0.19 + 1.594, 0.119, 0)
    disc(shaft, orange, 0, 0, -3.282, 0.66, 0.139)
    disc(shaft, iron, 0.453, 0, -3.47, 0.083, 0.239)
    return measured(
      t => {
        const turns = b * sin(t)
        shaft.rotation.z = turns * TAU
        sleeve.rotation.z = turns * TAU
        sleeve.position.z = turns * a
      },
      '套筒行程',
      () => sleeve.position.z,
      '',
      tag('方芯轴', shaft, 0, 0, -2.74, -1),
      tag('方孔套筒', sleeve, 0.31, 0, 1.78)
    )
  },
})
