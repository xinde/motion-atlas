import {
  model,
  range,
  group,
  polygon,
  orange,
  box,
  steel,
  pulley,
  brass,
  pin,
  arm,
  teal,
  PI,
  place,
  slotted,
  iron,
  sin,
  abs,
  sqrt,
  cos,
  sign,
  asin,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 27,
  classicTopic: 5,
  cat: '凸轮',
  facets: { motion: ['直线 → 直线'], purpose: ['升降', '换向'], scene: ['教学演示', '机床'] },
  title: '双斜面三角移凸轮',
  type: '直线 → 直线',
  desc: '三角形凸轮横移，滚子交替沿两侧斜面升降。',
  detail:
    '用滚子中心的等距曲线求高度。经过尖顶时，中心沿小圆弧过渡，位移斜率连续。假定竖向从动杆始终向下预压。',
  tryIt: [
    '慢慢越过峰顶，改变滚子半径看转折如何变圆。',
    'Move across the peak and change roller radius to compare the transition.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 3026 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26015023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Triangular translating cam',
    summary: 'A translating triangle lifts a roller on alternate slopes.',
    detail:
      'The roller center follows an offset curve with a small circular transition at the apex. Downward preload is assumed.',
    keywords: 'wedge',
  },
  keywords: '双斜面 A3026 阿尔托博列夫斯基 Artobolevsky',
  angle: 49,
  controls: [range('凸峰高度', 0.76, 1.46, 0.01, 1.16), range('滚子半径', 0.17, 0.31, 0.01, 0.22)],
  build(g, [h, r]) {
    panel(g, 7.53, 4.14)
    const wedge = group(g),
      follower = group(g),
      m = h / 1.8,
      phi = Math.atan(m)
    polygon(
      wedge,
      orange,
      [
        [-1.8, -1.55],
        [1.8, -1.55],
        [1.8, -1.33],
        [0, h - 1.33],
        [-1.8, -1.33],
      ],
      0.269,
      0.33,
      [],
      0
    )
    box(g, steel, 0, -1.671, 0.209, 7.06, 0.22, 0.416)
    const roll = pulley(follower, 0, 0, 0.269, r, brass, 0.24, 0, 0.071, false)
    pin(follower, 0, 0, 0.13, 0.812, 0.061)
    arm(follower, teal, 2.52, 0.529, 0.117, 0.151, {
      bush: false,
      holes: [[0, 0, 0.073]],
      flat: true,
    }).rotation.z = PI / 2
    place(slotted(g, steel, 1.71, 0.737, 0.151, 0.111, 0, 1.71, 0.078, []), [0, -1.1], PI / 2)
    for (const s of [-1, 1]) {
      box(g, iron, 0.426 * s, 0.69, 0.34, 0.107, 0.29, 0.68)
      box(g, iron, 0.26 * s, 0.697, 0.737, 0.357, 0.17, 0.105)
    }

    return measured(
      t => {
        const x = 1.58 * sin(t),
          a = abs(x),
          arc = a < r * sin(phi)
        wedge.position.x = x
        follower.position.y = h - 1.325 + (arc ? sqrt(r * r - x * x) : r / cos(phi) - m * a)
        roll.rotation.z = sign(x) * (arc ? asin(a / r) : phi + (a - r * sin(phi)) / r / cos(phi))
      },
      '滚心高度',
      () => follower.position.y,
      '',
      tag('斜面移凸轮', wedge, 0, -1.31, 0.42, -1),
      tag('随动滚子', roll)
    )
  },
})
