import {
  model,
  range,
  box,
  teal,
  iron,
  paint,
  orange,
  steel,
  dark,
  smooth,
  phase,
  mix,
  tag,
} from '../lib/solid.js'
import { panel, blue, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 31,
  modern: true,
  cat: '光学',
  facets: { motion: ['直线 → 直线'], purpose: ['切换与联锁', '通光调节'], scene: ['摄影与影像'] },
  title: '相机焦平面快门',
  type: '直线 → 直线',
  desc: '前后帘先后扫过感光面，比较整面开启与狭缝扫描。',
  detail:
    '橙色边缘为前帘，蓝绿色边缘为后帘。起步时差小于单帘行程时间时，开口是一条向下移动的狭缝。时差加大时可以看到整片感光面。回程表示重新上弦。',
  english: {
    title: 'Focal-plane shutter',
    summary: 'A timed pair of curtains exposes a sensor through a moving slit.',
    detail:
      'Orange leads and teal follows. When the delay is shorter than the crossing time only a slit opens. Increase it to expose the entire sensor at once. The return stroke resets the curtains.',
  },
  keywords: '帘速 起步时差',
  angle: 53,
  controls: [range('走帘速度', 0.8, 2.4, 0.1, 1.6), range('帘间时差', 0.07, 0.49, 0.01, 0.17)],
  build(g, [speed, delay]) {
    panel(g, 6.024, 4.386)
    box(g, blue, 0, 0, 0.069, 4.411, 2.764, 0.092)
    for (let i = -3; i <= 3; i++) box(g, teal, 0.546 * i, 0, 0.123, 0.016, 2.603, 0.012, 0)
    for (let i = -2; i <= 2; i++) box(g, teal, 0, i * 0.451, 0.123, 4.327, 0.016, 0.012, 0)
    const curtains = [[], []]
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        const leaf = box(
          g,
          i ? (i % 2 ? iron : paint) : j ? teal : orange,
          0,
          0,
          0.164 + j * 0.336 + i * 0.054,
          4.745,
          0.529,
          0.041,
          0.01
        )
        curtains[j].push(leaf)
      }
    for (const x of [-2.531, 2.531]) box(g, steel, x, 0, 0.421, 0.249, 3.976, 0.798)
    for (const s of [-1, 1]) box(g, dark, 0, s * 1.683, 0.887, 4.974, 0.637, 0.116)
    return rig(
      (t, u) => {
        for (const [j, stack] of curtains.entries()) {
          const y = 3.303 * smooth(phase(u, j * delay, j * delay + 0.379 / speed)) - 1.6515
          stack.forEach((l, i) => (l.position.y = mix(-y, j ? 1.681 : -1.681, i / 6)))
        }
      },
      tag('前帘', curtains[0][0], -1.11, 0, 0.035, -1),
      tag('后帘', curtains[1][0], 0.855, 0, 0.035),
      tag('感光面', g, 0.539, 0.276, 0.128)
    )
  },
})
