import {
  model,
  range,
  deg,
  box,
  paint,
  steel,
  group,
  orange,
  PI,
  disc,
  bright,
  sin,
  xy,
  crossing,
  angle,
  cos,
  tag,
} from '../lib/solid.js'
import { panel, rubber, blade, stud, span, rig } from '../lib/assemblies/exhibit.js'
import { ray, laser, cyan } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 64,
  modern: true,
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '曲线轨迹'], purpose: ['推进与操舵', '导向与支承'], scene: ['汽车'] },
  title: '阿克曼转向梯形',
  type: '摆动 → 摆动',
  desc: '横拉杆使内外侧转向角不同，延长轮轴寻找共同瞬时转心。',
  detail:
    '俯视图里，两只前轮由定长横拉杆连接。用几何闭环求另一侧轮角，橙线和蓝线指示前轮轴向。若它们延长后在后轴线上相交，则对应理想转向几何。',
  english: {
    title: 'Ackermann steering',
    summary: 'A constant-length tie rod produces unequal steering angles.',
    detail:
      'A circle intersection solves the second steering arm. The two colored rays indicate front axle directions. Ideal steering would put the intersection of the extended rays on the rear axle line.',
  },
  keywords: '轴距 轮距 转向臂夹角',
  angle: 69,
  controls: [
    range('轴距', 2.35, 3.77, 0.02, 3.01),
    range('轮距', 2.61, 3.93, 0.03, 3.3),
    range('转向臂内偏角', 9, 24, 1, 17, '°'),
  ],
  build(g, [base, track, toe]) {
    panel(g, 7.325, 5.937)
    const y = base / 2,
      L = 0.846,
      a = toe * deg
    box(g, paint, 0, 0, 0.121, 1.456, base + 0.134, 0.219)
    for (const s of [-1, 1]) {
      box(g, steel, 0, s * y, 0.251, track + 0.326, 0.198, 0.211)
      box(g, rubber, (s * track) / 2, -y, 0.431, 0.519, 1.404, 0.398, 0.118)
    }
    const hubs = [-1, 1].map(s => {
      const o = group(g, (s * track) / 2, y, 0.523)
      box(o, rubber, 0.214 * s, 0, 0, 0.411, 1.391, 0.302, 0.097)
      const lever = blade(o, orange, 0, 0, 0.227, L, 0.226, 0.15, false)
      lever.rotation.z = -PI / 2 - s * a
      disc(lever, bright, L, 0, 0.119, 0.082, 0.062)
      stud(o, 0, 0, 0.28, 0.136)
      return o
    })
    const link = span(g, steel, 0.982, 0.157, 0.107)
    const lines = [ray(g, laser), ray(g, cyan)]
    const left = [-track / 2, y],
      right = [track / 2, y]
    return rig(
      t => {
        const d = 0.445 * sin(t)
        const p = xy(...left, L, -PI / 2 + a + d)
        const q = crossing(right, p, L, track - 2 * L * sin(a), 1)
        const angles = [d, angle(right, q) + PI / 2 + a]
        link.between(...p, ...q)
        hubs.forEach((h, i) => {
          const phi = (h.rotation.z = angles[i])
          const x = h.position.x,
            side = phi > 0 ? -1 : 1
          lines[i].join([x, y, 1.042], [x + side * 3.641 * cos(phi), y + 3.641 * side * sin(phi), 1.042])
        })
      },
      tag('转向节臂', hubs[0], 0.111, -0.482, 0.312, -1),
      tag('横拉杆', link, 0, 0, 0.091),
      tag('后轴', g, 0.795, -y, 0.374, 1, 1)
    )
  },
})
