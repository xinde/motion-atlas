import {
  model,
  range,
  group,
  box,
  steel,
  teal,
  disc,
  dark,
  iron,
  orange,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, blue, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 142,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['夹紧', '切换与联锁'], scene: ['公共交通', '建筑与家具'] },
  title: '电梯轿门联动门刀',
  type: '直线 → 直线',
  desc: '门刀夹住层门滚轮后两扇门同步移动，离站前分离。',
  detail:
    '前景轿门的两片门刀先找正，再从内侧撑住层门滚轮。随后两扇门以相同位移横移。反向拖动时先合门，再收拢门刀。视图将两层门板纵向错开。',
  english: {
    title: 'Elevator door coupler',
    summary: 'The car door couples to the landing door through a pair of expanding vanes.',
    detail:
      'The vanes center between the landing rollers before moving apart. Once engaged the doors travel together. On return they close before the coupling retracts.',
  },
  keywords: '夹持行程 门间偏差',
  angle: 102,
  controls: [range('门刀行程', 0.12, 0.43, 0.01, 0.28), range('初始对位差', -0.12, 0.12, 0.01, 0.08)],
  build(g, [stroke, offset]) {
    panel(g, 8.143, 5.499)
    const landing = group(g),
      car = group(g),
      vanes = []
    box(landing, steel, 0, 0.91, 0.121, 3.223, 2.446, 0.209)
    box(landing, blue, 0, 1.222, 0.236, 2.739, 1.238, 0.028)
    box(car, teal, 0, -1.335, 0.467, 3.211, 2.033, 0.188)
    for (const s of [-1, 1]) {
      const x = s * 0.919
      disc(landing, dark, x, 0.013, 0.353, 0.238, 0.236)
      stud(landing, x, 0.013, 0.483, 0.125)
      box(car, iron, s * 1.266, -1.574, 0.581, 0.251, 1.502, 0.07)
      vanes.push({ s, o: box(car, orange, 0, -0.081, 0.655, 0.208, 1.067, 0.133) })
    }
    for (const s of [-1, 1]) box(g, iron, 0, s * 2.436, 0.191, 7.423, 0.156, 0.342)
    return rig(
      (t, u) => {
        const engage = smooth(phase(u, 0.199, 0.398))
        const move = smooth(phase(u, 0.415, 0.964))
        const x = 1.718 - 3.458 * move
        landing.position.x = x
        car.position.x = x + offset * (1 - smooth(phase(u, 0, 0.176)))
        for (const { s, o } of vanes) o.position.x = s * (0.551 - stroke * (1 - engage))
      },
      tag('层门滚轮', landing, -0.931, 0.101, 0.511, -1),
      tag('联动门刀', vanes[1].o, 0, 0.051, 0.089),
      tag('轿门', car, 0, -1.259, 0.606, 1, 1)
    )
  },
})
