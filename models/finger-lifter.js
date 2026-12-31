import {
  model,
  range,
  group,
  pin,
  ring,
  iron,
  TAU,
  box,
  orange,
  disc,
  brass,
  steel,
  teal,
  max,
  sin,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 80,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['教学演示', '自动化'] },
  title: '三指轮平底挺杆',
  type: '旋转 → 直线',
  desc: '三个圆头轮流顶起同一块平底从动板。',
  detail: '取三个指尖的最高支承点，用向下预压简化回程。交接处两指同时接近底板。',
  tryIt: ['慢转到两指等高，观察接触如何交接。', 'Stop with two tips level and compare contact.'],
  reading: [
    {
      label: 'Artobolevsky № 2985 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25733023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Three-finger lifter',
    summary: 'Three rounded fingers lift a common shoe.',
    detail: 'The highest tip supports the preloaded plate. Two fingers meet the shoe at each handover.',
    keywords: '',
  },
  keywords: 'A2985 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('指臂长度', 0.81, 1.16, 0.01, 1), range('圆头半径', 0.15, 0.31, 0.01, 0.23)],
  build(g, [a, b]) {
    panel(g, 4.96, 4.2)
    const head = crosshead(g, 1.98, 1, 0.91, 0.8),
      star = group(g)
    pin(g, 0, 0, 0, 0.55, 0.079)
    ring(star, iron, 0, 0, 0.285, 0.289, 0.089, 0.285, 0.009)
    for (let i = 0; i < 3; i++) {
      const finger = group(star)
      finger.rotation.z = (i * TAU) / 3
      box(finger, orange, (a + 0.17) / 2, 0, 0.285, a - 0.17, 0.21, 0.18)
      disc(finger, brass, a, 0, 0.285, b, 0.284)
    }
    box(head, steel, 0, 0.074, 0.297, 2.87, 0.133, 0.42)
    box(head, teal, 0, 0.104, 0.665, 0.21, 0.176, 0.326)
    return measured(
      t => {
        star.rotation.z = t
        head.position.y = b + a * max(sin(t), sin(t + TAU / 3), sin(t - TAU / 3))
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('三指轮', star, a, 0, 0.444, -1),
      tag('平底挺杆', head, 1, 0, 0.91)
    )
  },
})
