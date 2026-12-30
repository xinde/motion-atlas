import {
  model,
  range,
  iron,
  teal,
  box,
  orange,
  bright,
  coil,
  brass,
  steel,
  mod,
  TAU,
  smooth,
  phase,
  floorTurn,
  tag,
} from '../lib/solid.js'
import { panel, drum, span, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 131,
  modern: true,
  cat: '棘轮',
  facets: {
    motion: ['直线 → 旋转', '往复 → 步进'],
    purpose: ['单向传动', '张紧'],
    scene: ['运动器材'],
    also: ['索传动'],
  },
  title: '划船机回收链路',
  type: '直线 → 旋转',
  desc: '拉程驱动飞轮，回程由弹力绳收回链条，飞轮保持转动。',
  detail:
    '手柄外拉时，卷盘带动飞轮。回程时卷盘由弹性段反转，单向离合让飞轮沿原方向滑行。改变回收刚度会改变回程所占的时间。',
  english: {
    title: 'Rowing ergometer',
    summary: 'Pulling the handle drives the flywheel through a one-way clutch.',
    detail:
      'The flexible return reverses the spool as the handle comes back. The flywheel continues coasting forward. Return stiffness changes how much time the recovery takes.',
  },
  keywords: '拉程 回弹刚度',
  angle: 95,
  controls: [range('拉程', 1.34, 2.82, 0.04, 2.38), range('回收刚度', 0.54, 1.74, 0.05, 1.14)],
  build(g, [stroke, rate]) {
    panel(g, 8.257, 4.211)
    const x = -2.132
    const flywheel = drum(g, iron, x, 0, 0.216, 1.521, 0.394)
    const spool = drum(g, teal, x, 0, 0.662, 0.479, 0.311)
    const handle = box(g, orange, 0, 0.579, 0.617, 0.311, 1.407, 0.441)
    box(g, iron, 1.488, 0.623, 0.192, 4.169, 0.197, 0.347)
    const chain = span(g, bright, 0.663, 0.083, 0.159)
    const spring = coil(g, brass, [-2, -0.559, 0.658], [1, -0.559, 0.658], 0.141, 0.011, 11)
    const shoe = box(g, teal, 0, -0.572, 0.644, 0.148, 0.404, 0.323)
    box(g, iron, 3.482, -0.536, 0.353, 0.321, 0.914, 0.647)
    const wind = span(g, steel, 0.617, 0.082, 0.104)
    return rig(
      t => {
        const v = mod(t) / TAU,
          mid = 0.367 + 0.144 * rate
        const pull = smooth(phase(v, 0, mid)),
          coast = smooth(phase(v, mid, 1)),
          d = stroke * (pull - coast)
        handle.position.x = 0.336 + d
        shoe.position.x = 1.708 - 0.776 * d
        spool.rotation.z = -d / 0.541
        flywheel.rotation.z = (-stroke * (1.467 * floorTurn(t) + pull + 0.467 * coast)) / 0.541
        chain.between(x, 0.553, handle.position.x - 0.18, 0.553)
        wind.between(x, -0.557, shoe.position.x - 0.093, -0.557)
        spring.join([shoe.position.x + 0.122, -0.559, 0.658], [3.26, -0.559, 0.658])
      },
      tag('牵引手柄', handle, 0, 0.35, 0.239),
      tag('回收弹性段', spring, 0, 0.431, 0.18, 1, 1),
      tag('惯性飞轮', flywheel, -0.959, 0.374, 0.277, -1)
    )
  },
})
