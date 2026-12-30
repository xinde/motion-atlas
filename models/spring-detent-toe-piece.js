import {
  model,
  range,
  group,
  box,
  paint,
  bright,
  disc,
  teal,
  iron,
  steel,
  orange,
  coil,
  brass,
  deg,
  sin,
  xy,
  PI,
  dist,
  tag,
} from '../lib/solid.js'
import { panel, stud, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 136,
  modern: true,
  cat: '夹持',
  facets: { motion: ['摆动 → 摆动', '柔性变形'], purpose: ['锁定与释放', '减振与缓冲'], scene: ['运动器材'] },
  title: '雪板固定器脱扣头',
  type: '摆动 → 摆动',
  desc: '转动鞋头模型比较两侧夹翼的弹性让位和复位。',
  detail:
    '从上方看，鞋头侧转把一只滚轮向外推。相应夹翼绕固定销偏转并压缩侧弹簧。回正后两翼复位。本图只说明几何让位，不表示实际固定器的释放载荷。',
  english: {
    title: 'Spring detent toe piece',
    summary: 'Turning a boot toe pushes one sprung wing aside.',
    detail:
      'Viewed from above, the roller follows the toe and deflects a wing against its return spring. This geometric illustration does not model an actual release load.',
  },
  keywords: '旋转角 滚轮位置',
  angle: 76,
  controls: [range('鞋头侧转', 9, 33, 1, 25, '°'), range('滚轮位置', 0.12, 0.39, 0.01, 0.28)],
  build(g, [yaw, offset]) {
    panel(g, 7.281, 5.451)
    const boot = group(g, -1.791, 0, 0.277)
    box(boot, paint, -0.009, 0, 0, 1.828, 1.511, 0.455, 0.21)
    box(boot, bright, 0.924, 0, 0, 1.914, 0.663, 0.457, 0.17)
    disc(boot, teal, 1.806, 0, 0, 0.517, 0.461)
    stud(boot, 0, 0, 0.276, 0.183)
    const wings = [-1, 1].map(s => {
      const x = 1.573,
        y = s * 0.793,
        L = x - offset
      const lever = blade(g, iron, x, y, 0.697, L, 0.234, 0.192, false)
      disc(g, steel, x, y, 0.319, 0.187, 0.562)
      const roller = disc(lever, orange, L, 0, -0.343, 0.213, 0.483)
      const spring = coil(g, brass, [0, 0, 0.244], [0, 1, 0.244], 0.123, 0.018, 6)
      box(g, iron, 0.555, s * 2.395, 0.226, 1.949, 0.237, 0.406)
      return { s, x, y, L, lever, roller, spring }
    })
    return rig(
      t => {
        const a = (boot.rotation.z = yaw * deg * sin(t))
        const C = xy(-1.791, 0, 1.806, a)
        for (const { s, x, y, L, lever, spring } of wings) {
          let lo = 0,
            hi = 1.262
          const at = b => xy(x, y, L, PI - s * b)
          for (let i = 0; i < 19; i++) {
            const b = (lo + hi) / 2
            if (dist(at(b), C) < 0.755) lo = b
            else hi = b
          }
          lever.rotation.z = PI - s * hi
          const [X, Y] = at(hi)
          spring.join([X, Y + s * 0.261, 0.258], [X, s * 2.221, 0.258])
        }
      },
      tag('鞋头', boot, 1.734, 0, 0.24, -1),
      tag('让位滚轮', wings[1].roller, 0, 0, 0.255),
      tag('弹性夹翼', wings[0].lever, 0.527, 0, 0.107, 1, 1)
    )
  },
})
