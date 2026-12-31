import {
  model,
  range,
  group,
  tan,
  deg,
  polygon,
  teal,
  rodY,
  bright,
  ring,
  iron,
  PI,
  box,
  ball,
  brass,
  rodX,
  steel,
  sin,
  hypot,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 96,
  classicTopic: 10,
  cat: '量具',
  facets: { motion: ['直线 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'] },
  title: '钢球楔面内径比较仪',
  type: '直线 → 直线',
  desc: '测头横移推动钢球，斜面把变化量送给竖直量杆。',
  detail: '取钢球与斜面的法向间距，放大显示测量行程，省略回位弹簧和表盘。',
  tryIt: ['改变楔角，比较同一输入下的测杆行程。', 'Compare indicated travel at two wedge angles.'],
  reading: [
    {
      label: 'Artobolevsky № 2191 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25308023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Ball-and-wedge bore gauge',
    summary: 'A probe pushes a ball against an inclined measuring stem.',
    detail:
      'The ball follows a constant normal offset. Travel is exaggerated and return spring and dial omitted.',
    keywords: '',
  },
  keywords: 'A2191 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('楔角', 11, 21, 1, 17, '°'), range('测头半程', 0.21, 0.43, 0.01, 0.35)],
  build(g, [a, b]) {
    panel(g, 5.67, 4.32)
    g = group(g, 0, 0.742, 0)
    const m = tan(a * deg),
      wedge = group(g),
      ballGuide = group(g),
      r = 0.268
    polygon(
      wedge,
      teal,
      [
        [-0.84, -0.881],
        [0.84, -0.881],
        [0.84, 0.84 * m],
        [-0.84, -0.84 * m],
      ],
      0.315,
      0.51,
      [],
      0
    )
    rodY(wedge, bright, 0, -1.47, 0.315, 0.116, 1.178)
    ring(g, iron, 0, -1.66, 0.315, 0.218, 0.127, 0.32, 0.006).rotation.x = PI / 2
    box(g, iron, 0, -1.66, 0.053, 0.242, 0.316, 0.103)
    ball(ballGuide, brass, 0, 0, 0.315, r)
    rodX(ballGuide, steel, -1.245, 0, 0.315, 0.086, 1.942)
    ring(g, iron, -1.437, 0, 0.315, 0.194, 0.098, 0.487, 0.004).rotation.y = PI / 2
    box(g, iron, -1.437, 0, 0.066, 0.442, 0.239, 0.131)
    box(g, steel, 0, r + 0.072, 0.321, 2.213, 0.127, 0.638)
    return measured(
      t => {
        const x = b * sin(t)
        ballGuide.position.x = x
        wedge.position.y = -m * x - (r + 0.006) * hypot(1, m)
      },
      '测杆偏移',
      () => -m * ballGuide.position.x,
      '',
      tag('测量钢球', ballGuide, 0, 0, 0.61, -1),
      tag('楔面测杆', wedge, 0.55, -0.648, 0.565)
    )
  },
})
