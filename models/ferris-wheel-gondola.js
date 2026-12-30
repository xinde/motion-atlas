import {
  model,
  range,
  bench,
  strut,
  iron,
  disc,
  dark,
  group,
  ring,
  steel,
  teal,
  PI,
  box,
  bright,
  cos,
  sin,
  brass,
  xy,
  hypot,
  atan2,
  orange,
  glass,
  place,
  tag,
} from '../lib/solid.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 169,
  modern: true,
  cat: '起重',
  facets: { motion: ['旋转 → 旋转', '摆动 → 摆动'], purpose: ['升降', '平衡与补偿'], scene: ['公共交通'] },
  title: '摩天轮吊舱调平',
  type: '旋转 → 旋转',
  desc: '轮架整周回转时吊舱依靠下置重心保持直立，比较启停摆动。',
  detail:
    '悬吊点随轮架公转，吊舱绕自身销轴自由摆动，重心始终在悬点下方。按悬点加速度和恢复力的比例近似小角度摆动。增加变速幅度，比较最高点与最低点的姿态。',
  english: {
    title: 'Ferris wheel gondola',
    summary: 'A low center of mass keeps the gondolas upright as the wheel turns.',
    detail:
      'Each cabin pivots independently of the main wheel. A small-angle approximation uses pivot acceleration and restoring tendency to show sway when the speed changes.',
  },
  keywords: '重心高度 角加速度',
  angle: 44,
  controls: [range('重心下置量', 0.36, 0.69, 0.01, 0.55), range('变速幅度', 0.12, 0.74, 0.01, 0.45)],
  build(g, [length, accel]) {
    bench(g, -4.174, 7.343, 3.955)
    for (const s of [-1, 1]) strut(g, iron, [2.164 * s, -4.142, -0.928], [0, 0, -0.928], 0.17)
    disc(g, dark, 0, 0, -0.569, 0.293, 0.893)
    const wheel = group(g)
    ring(wheel, steel, 0, 0, 0, 2.853, 2.644, 0.214)
    disc(wheel, teal, 0, 0, 0, 0.51, 0.223)
    const gondolas = []
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      box(
        wheel,
        i % 2 ? bright : iron,
        1.578 * cos(a),
        1.578 * sin(a),
        0,
        2.326,
        0.099,
        0.159,
        0.018
      ).rotation.z = a
      disc(wheel, brass, ...xy(0, 0, 2.74, a), 0.326, 0.084, 0.428)
      const cabin = group(g, 0, 0, 0.807)
      for (const x of [-0.343, 0.343])
        box(cabin, iron, x / 2, -length / 2, 0, 0.048, hypot(x, length), 0.521, 0.019).rotation.z = atan2(
          x,
          length
        )
      disc(cabin, steel, 0, 0, 0, 0.099, 0.479)
      box(cabin, i === 0 ? orange : teal, 0, -length, 0, 1.043, 0.414, 0.667, 0.126)
      box(cabin, glass, 0, -length + 0.293, 0, 0.778, 0.324, 0.439, 0.082)
      gondolas.push([cabin, a])
    }
    return rig(
      t => {
        const a = (wheel.rotation.z = t + accel * sin(t))
        const speed = 1 + accel * cos(t)
        for (const [o, phi] of gondolas) {
          const q = phi + a
          const sway = 0.116 * length * (speed * speed * cos(q) - accel * sin(t) * sin(q))
          place(o, xy(0, 0, 2.74, q), sway)
        }
      },
      tag('摆动吊舱', gondolas[0][0], 0, -length, 0.373),
      tag('悬挂销', gondolas[7][0], 0, 0, 0.207, -1),
      tag('摩天轮架', wheel, -1.813, 0.037, 0.124, -1)
    )
  },
})
