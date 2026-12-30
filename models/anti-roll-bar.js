import {
  model,
  range,
  bench,
  rodX,
  teal,
  ring,
  steel,
  PI,
  orange,
  group,
  disc,
  ball,
  iron,
  strut,
  brass,
  bright,
  asin,
  sin,
  cos,
  mix,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'
import { roadWheel } from '../lib/assemblies/road.js'

export default model({
  refs: [],
  project: 63,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['摆动 → 摆动', '柔性变形'],
    purpose: ['平衡与补偿', '减振与缓冲'],
    scene: ['汽车'],
    also: ['弹性结构'],
  },
  title: '横向稳定杆',
  type: '摆动 → 摆动',
  desc: '左右同向跳动和反向跳动时，中间扭杆的扭转量不同。',
  detail:
    '两端推杆带动稳定杆的弯臂，同向等量跳动时中段整体转动，反向跳动时标线发生扭转。条纹显示扭角，杆径依圆轴扭转刚度的四次方关系缩放。',
  english: {
    title: 'Anti-roll bar',
    summary: 'Differential wheel travel winds up an anti-roll bar.',
    detail:
      'Equal wheel travel rotates the whole bar without twisting it. Opposite travel twists the longitudinal stripe. Bar diameter scales with the fourth root of torsional stiffness.',
  },
  keywords: '左右轮行程 扭转刚度',
  angle: 86,
  controls: [
    range('左轮行程', -0.75, 0.75, 0.05, 0.65),
    range('右轮行程', -0.75, 0.75, 0.05, -0.55),
    range('扭转刚度', 0.5, 1.5, 0.05, 1),
  ],
  build(g, [left, right, rate]) {
    bench(g, -2.684, 8.536, 4.881, 0, 0.312)
    const r = 0.141 * rate ** 0.25
    const bar = rodX(g, teal, 0, 0, -0.754, r, 4.912)
    for (const s of [-1, 1]) {
      pillar(g, s * 1.432, -2.684, -r - 0.112, -0.754, 0.425, 0.343)
      ring(g, steel, s * 1.432, 0, -0.754, r + 0.132, r + 0.052, 0.381).rotation.y = PI / 2
    }
    const stripe = cord(g, orange, 0.022, 66, 7)
    const arms = [-1, 1].map(s => {
      const x = s * 2.476
      const o = group(g, x, 0, -0.754)
      disc(o, teal, 0, 0, 0.732, 0.121, 1.122)
      ball(o, steel, 0, 0, 1.449, 0.177)
      const holder = group(g, x, 0, 0.695)
      rodX(holder, iron, s * 0.587, -0.899, 0, 0.128, 0.917)
      const wheel = roadWheel(holder, s * 1.182, -0.899, 0, 0.84, 0.566)
      wheel.rotation.y = (s * PI) / 2
      const tie = strut(g, brass, [0, 0, 0], [0, 1, 0], 0.066)
      ball(holder, bright, 0, -0.899, 0, 0.159)
      return { o, tie, holder, x }
    })
    return rig(
      t => {
        const a = [left, right].map(v => asin((v * sin(t)) / 1.449))
        arms.forEach(({ o, tie, holder, x }, i) => {
          o.rotation.x = a[i]
          const z = -0.754 + 1.449 * cos(a[i]),
            y = -1.449 * sin(a[i])
          holder.position.set(x, y, z)
          tie.join([x, y - 0.184, z], [x, y - 0.721, z])
        })
        stripe.setPath(v => {
          const u = PI * 0.371 - mix(a[0], a[1], v)
          return [4.618 * (v - 0.5), (r + 0.029) * sin(u), -0.754 + (r + 0.029) * cos(u)]
        })
      },
      tag('中段扭杆', bar, 0, 0, 0.139),
      tag('稳定杆臂', arms[0].o, 0, 0, 1.327, -1),
      tag('端连杆', arms[1].tie, 0, 0, 0.128)
    )
  },
})
