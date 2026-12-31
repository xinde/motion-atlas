import {
  model,
  range,
  group,
  T,
  TAU,
  hole,
  plate,
  orange,
  pin,
  box,
  steel,
  iron,
  place,
  slotted,
  teal,
  brass,
  atan2,
  disc,
  sin,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 87,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'], also: ['量具'] },
  title: '斜尺正弦乘法器',
  type: '旋转 → 直线',
  desc: '偏心圆推动水平槽，斜尺把正弦高度乘上可调系数。',
  detail: '斜尺下端固定，读数扣除平均位置。用锁定角度代替蜗杆调节器。',
  tryIt: ['保持相位，比较不同系数下的输出。', 'Freeze phase and change the gain.'],
  reading: [
    {
      label: 'Artobolevsky № 3202 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25578023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Inclined sine multiplier',
    summary: 'An inclined slot scales sinusoidal lift from a circular eccentric.',
    detail: 'The gauge subtracts mean position. A preset angle represents the worm adjustment.',
    keywords: '',
  },
  keywords: 'A3202 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('比例系数', 0.49, 1.27, 0.01, 0.91), range('偏心量', 0.22, 0.39, 0.01, 0.28)],
  build(g, [a, b]) {
    panel(g, 6.61, 5.18)
    const root = group(g, 0, -0.63, 0),
      pivot = [0, 0],
      xyref = [-0.18, 0.37],
      cam = group(root, ...xyref, 0)
    const s = new T.Shape()
    s.absarc(b, 0, 0.985, 0, TAU)
    hole(s, 0, 0, 0.081)
    plate(cam, orange, s, 0, 0, 0.161, 0.185, 0)
    pin(root, ...xyref, 0, 0.288, 0.06)
    const head = crosshead(root, 2.7, 1.38, 0.79, 0.85)
    box(head, steel, -0.18, -0.07, 0.182, 1.2, 0.132, 0.341)
    box(head, iron, -0.18, -0.062, 0.544, 0.203, 0.158, 0.356)
    place(slotted(head, teal, 2.34, 0.947, 0.152, 0.12, 0, 2.34, 0.076, []), [0.284, 0])
    place(
      slotted(root, brass, 3.22, 1.173, 0.167, 0.125, 0.33, 3.22, 0.077, [[0, 0, 0.073]]),
      pivot,
      atan2(1, a)
    )
    const joint = pin(root, 0, 0, 0.882, 1.255, 0.061)
    pin(root, 0, 0, 1.106, 1.255, 0.06)
    box(root, iron, 0, -0.59, 1.17, 0.141, 1.05, 0.128)
    disc(root, iron, 0, -1.13, 0.566, 0.07, 1.129)
    return measured(
      t => {
        cam.rotation.z = t
        head.position.y = 1.497 + b * sin(t)
        place(joint, [a * head.position.y, head.position.y])
      },
      '乘积输出',
      () => joint.position.x - 1.497 * a,
      '',
      tag('偏心圆盘', cam, -0.55, 0, 0.3, -1),
      tag('乘积滑销', joint, 0, 0, 1.16)
    )
  },
})
