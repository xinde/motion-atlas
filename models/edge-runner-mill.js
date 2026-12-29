import {
  PI,
  model,
  range,
  round,
  group,
  bench,
  ring,
  pulley,
  rodX,
  rodY,
  tag,
  orange,
  iron,
  steel,
  bright,
  dark,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [375],
  cat: '加工',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['研磨与抛光', '动力传递'],
    scene: ['农业机械', '工业传动'],
  },
  title: '双轮辗磨机',
  type: '绕轴公转 → 辊轮自转',
  desc: '一根横轴带着两个重轮绕中心轴公转。两轮压在磨盘上，沿环形路线滚动。',
  detail:
    '接触处不打滑时，每转过一圈公转，辊轮滚过的距离等于轨迹周长。增大轨道半径，或减小辊轮半径，辊轮都要转过更多圈。',
  english: {
    title: 'Edge runner mill',
    summary:
      'A cross shaft carries two heavy wheels around a central axis. Both roll along a circular track on the mill bed.',
    detail:
      'With no slip, each wheel rolls the circumference of the track during one orbit. A larger track radius or a smaller wheel radius increases the number of wheel revolutions per orbit.',
  },
  controls: [range('轨道半径', 1.138, 1.948, 0.005, 1.568), range('辊轮半径', 0.531, 0.963, 0.003, 0.798)],

  build(g, [R, r]) {
    const h = -1.58
    bench(g, h, 5.921, 5.78)
    const surface = h + 0.342
    rodY(g, dark, 0, h + 0.171, 0, 2.697, 0.342)
    ring(g, steel, 0, surface + 0.19, 0, 2.703, 2.541, 0.376).rotation.x = PI / 2
    const frame = group(g, 0, surface + r + 0.009)
    rodX(frame, bright, 0, 0, 0, 0.104, 2 * R + 0.976)
    rodY(frame, iron, 0, 0.269, 0, 0.241, 2 * r + 0.486)
    const rolls = [-1, 1].map(i => {
      const root = lateral(frame)
      const o = pulley(root, 0, 0, i * R, r, i === 1 ? iron : orange, 0.617, 4)
      ring(o, dark, 0, 0, 0, r + 0.005, r - 0.076, 0.653, 0.022)
      return o
    })
    return {
      move(t) {
        frame.rotation.y = t
        rolls.forEach((o, j) => (o.rotation.z = ((j ? -1 : 1) * t * R) / r))
      },
      labels: [tag('辗轮', rolls[1], 0, 0, 0.347), tag('立轴', frame, 0, r + 0.31, 0, -1)],
      metric: '每公转一圈自转 ' + round(R / r) + ' 圈',
    }
  },
})
