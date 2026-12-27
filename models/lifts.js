import {
  PI,
  sin,
  xy,
  angle,
  crossing,
  face,
  place,
  round,
  deg,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  strut,
  rodX,
  ring,
  pin,
  pulley,
  bore,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  glass,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'
import { connecting } from '../lib/linkage.js'
import { bandY } from '../lib/pumps.js'
import { routing, cord } from '../lib/bands.js'

const scoop = model(
  460,
  '水泵',
  '摇臂扬水斗',
  '摇臂摆动 → 舀水倾出',
  '连杆向上提起长斗，使水从靠近支点的出口流出。把连杆换到摇臂上不同销孔，便能改变提起的幅度。',
  '长斗与操纵杆各有固定铰点。两端销孔的距离由连杆锁定，这个四杆闭环决定斗口的姿态。逐帧拖动相位，观察底端降到水面下再升起。',
  [pick('销孔位置', ['内孔', '中孔', '外孔'], 1), range('操纵摆角', 13, 24, 1, 18, '°')],
  (g, [k, v]) => {
    const h = -3.112,
      P = [-2.313, 0.139],
      Q = [1.721, 1.482],
      l = 2.637,
      L = 1.842,
      r = 1.071 + k * 0.457
    bench(g, h, 7.175, 4.043)
    pool(g, -0.021, h + 1.144, 0, 4.002, 2.396, 1.047)
    post(g, ...P, h, -1.453, 0.819)
    post(g, ...Q, h, -1.32, 0.488)
    const beam = arm(g, iron, 2.421, 0.246, 0.228, 0.214, {
      holes: [[0, 0, bore], ...[0, 1, 2].map(i => [1.071 + i * 0.457, 0, bore])],
      flat: true,
    })
    pin(beam, r, 0, 0.071, 1.033)
    const bucket = group(g, ...P)
    ring(bucket, dark, 0, 0, 0, 0.183, bore, 1.377)
    box(bucket, steel, 1.614, -0.264, 0, 3.276, 0.124, 1.292)
    for (const i of [-1, 1]) box(bucket, i < 0 ? iron : orange, 1.719, -0.031, i * 0.586, 3.087, 0.551, 0.119)
    box(bucket, dark, 3.196, -0.039, 0, 0.107, 0.484, 1.192)
    pin(bucket, l, 0, 0.578, 1.267)
    const link = connecting(g, brass, L, 1.02)
    return {
      move(t) {
        const a = PI + 0.037 + v * deg * sin(t),
          A = xy(...Q, r, a)
        const B = crossing(P, A, l, L, -1)
        place(beam, Q, a)
        face(bucket, P, B)
        face(link, A, B)
      },
      labels: [tag('调节孔', beam, r, 0, 1.152), tag('长斗', bucket, 1.329, -0.102, 0.688, -1)],
    }
  },
  { angle: 73 }
)

const gutter = model(
  461,
  '水泵',
  '摆管逐级提水',
  '往复倾斜 → 逐级抬升',
  '折返管架左右摆动，一次向左、一次向右。水被分段送到更高一级，转角处的小阀阻止它原路返回。',
  '每根斜向上升的水路在管架偏转时会短暂朝下，使水能从一端流到另一端。蓝色流点示意逐级接力，实际流量还会受到摆速和阀片滞后的影响。',
  [range('水槽级数', 4, 8, 1, 6, ' 级'), range('单侧摆角', 17, 26, 1, 21, '°')],
  (g, [n, v]) => {
    const d = 0.544,
      W = 1.126,
      Y = (n * d) / 2,
      h = -Y - 1.157
    bench(g, h, 7.168, 3.521)
    pool(g, 0, h + 0.842, 0, 6.742, 2.446, 0.748)
    post(g, 0, Y, h, -1.379, 0.362)
    const p = group(g, 0, Y)
    ring(p, dark, 0, 0, -0.094, 0.216, bore, 0.669)
    for (const i of [-1, 1]) {
      box(p, iron, i * W, (-n * d) / 2, -0.37, 0.146, n * d + 0.285, 0.175)
      for (const j of [0, n]) box(p, steel, (i * (W + 0.169)) / 2, -d * j, -0.345, W - 0.161, 0.149, 0.159)
    }
    const passages = []
    for (let i = 0; i <= n; i++) {
      const x = i % 2 ? W : -W,
        y = -d * i
      box(p, i === n ? orange : dark, x, y, 0, 0.33, 0.317, 0.542)
      disc(p, brass, x, y, 0.314, 0.083, 0.118)
      if (i === n) {
        tube(
          p,
          orange,
          [
            [x, y, 0],
            [x + 0.255, y - 0.281, 0],
            [x + 0.446, y - 0.538, 0],
          ],
          0.106
        )
        break
      }
      const path = [
        [-x, y - d, 0],
        [x, y, 0],
      ]
      strut(p, steel, ...path, 0.094)
      passages.push({
        i,
        x,
        jet: flow(p, u => [x * (2 * u - 1), y - d + d * u, 0.126], { count: 6, r: 0.047 }),
      })
    }
    rodX(p, brass, -W - 0.349, 0, 0, 0.118, 0.856)
    const jet = flow(p, u => [-W - 0.78 - 0.348 * u, -u * u, 0], { count: 8 })
    return {
      move(t) {
        p.rotation.z = v * deg * sin(t)
        for (const { x, jet } of passages) jet(2 * t, x * sin(t) < -0.58)
        jet(2 * t, sin(t) > 0.719)
      },
      labels: [tag('折返管', p, W, -1.095, 0.286), tag('出水口', p, -W - 0.628, 0, 0.127, -1)],
    }
  }
)

const chain = model(
  462,
  '水泵',
  '链式盘泵',
  '环链循环 → 连续提水',
  '链上的圆盘从右侧进入提升管。每两块圆盘之间留着一段水柱，到管口后水流向旁边，圆盘继续绕过上轮。',
  '两根导向轮轴平行，圆盘沿两段直线和两段半圆循环。透明提升管的内径比盘片直径略大。改变盘数时，盘片沿整条闭合路线重新等距分布。',
  [range('盘片数量', 10, 20, 1, 15, ' 片'), range('轮心距', 2.639, 4.469, 0.003, 3.566)],
  (g, [n, H]) => {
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
  { keywords: '链泵 龙骨水车' }
)
export default [scoop, gutter, chain]
