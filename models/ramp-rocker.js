import {
  model,
  range,
  group,
  tan,
  deg,
  polygon,
  orange,
  box,
  steel,
  teal,
  pin,
  pulley,
  brass,
  sin,
  asin,
  hypot,
  place,
  cos,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 81,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['直线 → 摆动'], purpose: ['升降'], scene: ['教学演示', '机床'] },
  title: '斜移凸轮滚子摆臂',
  type: '直线 → 摆动',
  desc: '水平移动楔形凸轮，滚子沿斜面升降并带动摆臂。',
  detail: '滚子中心沿斜面的平行线运动，与定长摆臂圆弧相交。假定始终预压。',
  tryIt: ['调大斜面角，比较摆臂行程。', 'Steepen the ramp and compare angular travel.'],
  reading: [
    {
      label: 'Artobolevsky № 2987 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25745023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Sliding ramp rocker',
    summary: 'A sliding ramp swings a roller arm.',
    detail: 'The rocker circle cuts the line offset by the roller radius. Contact is preloaded.',
    keywords: '',
  },
  keywords: 'A2987 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('斜面角', 13, 24, 1, 19, '°'), range('滚子半径', 0.16, 0.28, 0.01, 0.21)],
  build(g, [a, b]) {
    panel(g, 6.72, 3.75)
    const ramp = group(g),
      m = tan(a * deg),
      pivot = [-2.21, 0.35]
    polygon(
      ramp,
      orange,
      [
        [-1.83, -1.43],
        [1.83, -1.43],
        [1.83, -0.32 + 1.83 * m],
        [-1.83, -0.32 - 1.83 * m],
      ],
      0.224,
      0.311,
      [],
      0
    )
    box(g, steel, 0, -1.552, 0.187, 6.3, 0.224, 0.374)
    const lever = smallArm(g, 2.21, 0.553, teal)
    pin(g, ...pivot, 0, 0.63, 0.061)
    pin(lever, 2.21, 0, -0.468, 0.078, 0.061)
    const wheel = pulley(lever, 2.21, 0, -0.325, b, brass, 0.182, 0, 0.073, false)
    return measured(
      t => {
        const x = 1.17 * sin(t),
          u = a * deg + asin(((b + 0.008) * hypot(1, m) - 0.67 - m * (x + 2.21)) / (2.21 * hypot(1, m)))
        ramp.position.x = x
        place(lever, pivot, u)
        wheel.rotation.z = ((x + 2.21 - 2.21 * cos(u)) * hypot(1, m)) / b - u
      },
      '摇臂摆角',
      () => lever.rotation.z / deg,
      '°',
      tag('斜面移凸轮', ramp, 0, -0.81, 0.397, -1),
      tag('随动滚子', wheel)
    )
  },
})
