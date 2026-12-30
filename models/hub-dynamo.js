import {
  model,
  range,
  group,
  ring,
  iron,
  TAU,
  sector,
  teal,
  orange,
  PI,
  box,
  steel,
  cos,
  sin,
  disc,
  dark,
  ball,
  tag,
} from '../lib/solid.js'
import { panel, copper, stud, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { cyan, laser } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 170,
  modern: true,
  cat: '电磁',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力转换', '计数与测量'], scene: ['骑行与代步'] },
  title: '自行车发电花鼓',
  type: '旋转 → 旋转',
  desc: '多极磁圈随车轮掠过固定爪极，关联轮角和磁通变化。',
  detail:
    '交替磁极环绕固定爪极旋转，使线圈磁通周期性变化。右边曲线按理想正弦磁通描绘最近一段时间。增加磁极数量或轮速，观察相同时间内的周期数变化。',
  english: {
    title: 'Hub dynamo',
    summary: 'A rotating magnet ring passes a stationary claw-pole core.',
    detail:
      'The graph traces an idealized sinusoidal flux through the stationary winding. Increasing pole count or wheel speed increases the number of cycles in the time window.',
  },
  keywords: '磁极数 转速',
  angle: 128,
  controls: [range('磁极数', 8, 20, 2, 12), range('轮毂转速', 0.42, 1.68, 0.03, 1.02)],
  build(g, [poles, speed]) {
    panel(g, 8.615, 4.762)
    const x = -2.011
    const wheel = group(g, x, 0, 0.19)
    ring(wheel, iron, 0, 0, 0, 1.956, 1.743, 0.324)
    for (let i = 0; i < poles; i++) {
      const a = (i * TAU) / poles
      sector(wheel, i % 2 ? teal : orange, 0, 0, 0, 1.769, 1.448, a + 0.024, a + TAU / poles - 0.024, 0.286)
      const b = a + PI / poles
      box(g, steel, x + 1.069 * cos(b), 1.069 * sin(b), 0.242, 0.669, 0.21, 0.396).rotation.z = b
    }
    ring(g, copper, x, 0, 0.223, 0.868, 0.411, 0.411)
    disc(g, dark, x, 0, 0.217, 0.437, 0.402)
    stud(g, x, 0, 0.421, 0.191)
    box(g, iron, 2.149, 0, 0.037, 3.481, 0.047, 0.038)
    box(g, iron, 3.836, 0, 0.033, 0.052, 2.711, 0.042)
    const graph = visual(cord(g, cyan, 0.026, 154, 7))
    const dot = visual(ball(g, laser, 0, 0, 0.243, 0.081))
    return rig(
      t => {
        wheel.rotation.z = speed * t
        const flux = q => 1.178 * cos((speed * poles * q) / 2)
        graph.setPath(u => [0.442 + 3.394 * u, flux(t - (1 - u) * 2.743), 0.194])
        dot.position.set(3.836, flux(t), 0.224)
      },
      tag('磁极环', wheel, -1.716, 0, 0.19, -1),
      tag('固定线圈', g, x, 0.567, 0.462),
      tag('磁通示意', dot, 0, 0, 0.086)
    )
  },
})
