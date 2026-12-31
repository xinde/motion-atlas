import {
  model,
  range,
  group,
  T,
  slotPath,
  plate,
  orange,
  box,
  steel,
  slotted,
  teal,
  place,
  PI,
  disc,
  iron,
  pin,
  cos,
  sin,
  max,
  min,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 28,
  classicTopic: 5,
  cat: '凸轮',
  facets: { motion: ['直线 → 直线'], purpose: ['往复驱动', '分度'], scene: ['教学演示', '自动化'] },
  title: '双廓线空程移凸轮',
  type: '直线 → 直线',
  desc: '往返时改由槽的另一侧推销，换向后从动件会先停一段。',
  detail: '用平行斜边简化双廓线。假设导轨静摩擦能保持滑销的位置，槽壁消除间隙后继续推移。',
  tryIt: [
    '把间隙调大，观察滑销在换向后等多久才被另一侧推走。',
    'Increase clearance and watch the delay before the opposite flank catches the pin.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 3051 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26040023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Twin-profile lost-motion cam',
    summary: 'A translating groove switches driving flanks after every reversal.',
    detail:
      'Parallel slopes simplify the twin profiles. Static friction is assumed to hold the follower while the groove takes up clearance.',
    keywords: 'backlash',
  },
  keywords: '空行程 A3051 阿尔托博列夫斯基 Artobolevsky',
  angle: 41,
  controls: [range('空程间隙', 0.12, 0.43, 0.01, 0.29), range('斜槽斜率', 0.46, 0.72, 0.01, 0.57)],
  build(g, [gap, slope]) {
    panel(g, 6.98, 4.27)
    const cam = group(g),
      rod = group(g),
      a = 1.23,
      b = 0.123 + gap / 2,
      alpha = Math.atan(slope)
    const plateShape = new T.Shape()
    plateShape.moveTo(-1.93, -1.68)
    plateShape.lineTo(1.93, -1.68)
    plateShape.lineTo(1.93, 1.68)
    plateShape.lineTo(-1.93, 1.68)
    plateShape.closePath()
    plateShape.holes.push(
      slotPath(
        [
          [-1.39, -1.39 * slope],
          [1.39, 1.39 * slope],
        ],
        b
      )
    )
    plate(cam, orange, plateShape, 0, 0, 0.216, 0.208, 0)
    box(g, steel, 0, -1.794, 0.198, 6.3, 0.201, 0.396)
    const rail = slotted(g, teal, 3.43, 0.464, 0.196, 0.147, 0, 3.43, 0.128, [])
    place(rail, [0, -1.51], PI / 2)
    disc(g, iron, 0.156, 1.92, 0.19, 0.025, 0.38)
    pin(rod, 0, 0, 0.074, 0.57, 0.112)
    const d = (b - 0.116) / cos(alpha)
    return measured(
      t => {
        const x = a * cos(t),
          limit = a * slope - d
        cam.position.x = x
        rod.position.y = sin(t) >= 0 ? max(-limit, -slope * x - d) : min(limit, -slope * x + d)
      },
      '滑销高度',
      () => rod.position.y,
      '',
      tag('双廓线滑板', cam, -1.32, 0.97, 0.346, -1),
      tag('空程销', rod, 0, 0, 0.64)
    )
  },
})
