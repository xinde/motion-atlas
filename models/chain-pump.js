import {
  PI,
  angle,
  round,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  pulley,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  glass,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'
import { bandY } from '../lib/pumps.js'
import { routing, cord } from '../lib/bands.js'

export default model({
  refs: [462],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体', '旋转 → 直线'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '农业机械'],
    also: ['带传动'],
  },
  title: '链式盘泵',
  type: '环链循环 → 连续提水',
  desc: '链上的圆盘从右侧进入提升管。每两块圆盘之间留着一段水柱，到管口后水流向旁边，圆盘继续绕过上轮。',
  detail:
    '两根导向轮轴平行，圆盘沿两段直线和两段半圆循环。透明提升管的内径比盘片直径略大。改变盘数时，盘片沿整条闭合路线重新等距分布。',
  english: {
    title: 'Chain pump',
    summary:
      'Discs on a chain lift water up the right-hand pipe. Water spills out as the discs pass over the top wheel.',
    detail:
      'The two wheel axes are parallel. The discs follow two straight runs and two semicircles. The transparent pipe is slightly wider than each disc. Changing the number of discs spaces them evenly around the entire loop.',
    keywords: 'chain of buckets|irrigation',
  },
  controls: [range('盘片数量', 10, 20, 1, 15, ' 片'), range('轮心距', 2.639, 4.469, 0.003, 3.566)],
  keywords: '链泵 龙骨水车',
  build(g, [n, H]) {
    const R = 0.748,
      Y = H / 2,
      h = -Y - 1.483
    bench(g, h, 5.512, 3.764)
    pool(g, 0, -Y + 0.577, 0, 5.166, 2.638, 1.966)
    const wheels = [-Y, Y].map(y => {
      post(g, 0, y, h, -1.124, 0.639)
      const p = group(g, 0, y)
      for (const i of [-1, 1]) pulley(p, 0, 0, i * 0.496, R + 0.09, iron, 0.194, 6)
      ring(p, dark, 0, 0, 0, R - 0.245, bore, 0.814)
      return p
    })
    const route = routing([
      [0, Y, R],
      [0, -Y, R],
    ])
    const chain = cord(g, dark, 0.046, 188, 8, true)
    chain.setPath(u => [...route.point(u * route.L), 0])
    const discs = Array.from({ length: n }, (_, i) => {
      const a = ring(g, i % 3 ? orange : brass, 0, 0, 0, 0.234, 0.052, 0.082, 0.012)
      a.rotation.order = 'ZYX'
      a.rotation.y = PI / 2
      return a
    })
    const glassTube = bandY(g, glass, R, 0, 0, 0.283, 0.251, H - 0.633)
    for (const i of [-1, 1]) bandY(g, steel, R, i * (Y - 0.366), 0, 0.336, 0.25, 0.138)
    box(g, iron, R + 0.883, Y - 0.675, 0, 1.194, 0.12, 0.646)
    for (const i of [-1, 1]) box(g, steel, R + 0.901, Y - 0.56, i * 0.297, 1.212, 0.281, 0.074)
    const stream = flow(
      g,
      [
        [R, -Y, 0],
        [R, Y - 0.561, 0],
        [R + 0.121, Y - 0.331, 0],
        [R + 1.173, Y - 0.483, 0],
        [R + 1.671, Y - 0.891, 0],
      ],
      { count: 22, fill: 0.141 }
    )
    return {
      move(t) {
        for (const wheel of wheels) wheel.rotation.z = t
        discs.forEach((o, i) => {
          const f = (route.L * i) / n + R * t,
            A = route.point(f)
          o.position.set(...A, 0)
          o.rotation.z = angle(route.point(f - 0.004), route.point(f + 0.004))
        })
        stream(t)
      },
      labels: [tag('提升管', glassTube, 0, 0, 0.224), tag('盘片', discs[1], 0, 0.173, 0, -1)],
      metric: '盘片节距 ' + round(route.L / n),
    }
  },
})
