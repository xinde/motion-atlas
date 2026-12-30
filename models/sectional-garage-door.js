import {
  model,
  range,
  PI,
  bench,
  min,
  sin,
  cos,
  max,
  tube,
  iron,
  box,
  paint,
  dark,
  group,
  rodX,
  bright,
  brass,
  orange,
  steel,
  hypot,
  atan2,
  tag,
} from '../lib/solid.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 3,
  modern: true,
  cat: '滚动导向',
  facets: { motion: ['曲线轨迹', '空间复合运动'], purpose: ['折叠与展开', '升降'], scene: ['建筑与家具'] },
  title: '车库分节提升门',
  type: '曲线轨迹',
  desc: '铰接板逐节绕过顶轨弯道，从竖直转为悬挂。',
  detail:
    '每一节门板两端的滚轮沿同一弯轨走。对下一只滚轮求固定弦长，经过弯道时相邻板之间的角度会改变，板长保持不变。',
  english: {
    title: 'Sectional garage door',
    summary: 'Hinged panels swing overhead as their rollers round the bend.',
    detail:
      'Starting at the bottom roller, the next point is found by enforcing a fixed chord on the curved guide. Panel pitch stays constant even through the transition.',
  },
  keywords: '分段门 车库 顶轨 翻板',
  angle: 101,
  controls: [range('板节长度', 0.43, 0.57, 0.01, 0.53), range('弯轨半径', 0.68, 1.2, 0.02, 0.94)],
  build(g, [pitch, radius]) {
    const low = -2.48,
      high = 2.04,
      front = 1.97,
      switchAt = high - low - radius,
      corner = (radius * PI) / 2
    bench(g, low - 0.153, 5.722, 6.2, 0, -0.543)
    function point(s) {
      if (s <= switchAt) return [low + s, front]
      const a = min(PI / 2, (s - switchAt) / radius)
      return [high - radius + radius * sin(a), front - radius + radius * cos(a) - max(0, s - switchAt - corner)]
    }
    for (const x of [-2.173, 2.173]) {
      tube(
        g,
        iron,
        Array.from({ length: 80 }, (_, i) => [x, ...point((10.03 * i) / 79 - 0.155)]),
        0.087
      )
      box(g, paint, x, -0.228, -3.51, 0.162, 4.786, 0.19)
      box(g, dark, x, high, -3.117, 0.166, 0.241, 1.012)
    }
    const slats = [],
      pins = []
    for (let i = 0; i <= 8; i++) {
      const p = group(g)
      rodX(p, bright, 0, 0, 0, 0.042, 4.123)
      for (const x of [-2.02, 2.02]) rodX(p, brass, x, 0, 0, 0.094, 0.107)
      pins.push(p)
      if (i === 8) break
      const s = group(g)
      box(s, i === 0 ? orange : steel, 0, 0, 0, 3.896, pitch - 0.135, 0.132, 0.024)
      for (const x of [-1.66, 1.66]) box(s, dark, x, 0, 0.066, 0.123, pitch - 0.105, 0.046, 0.01)
      slats.push(s)
    }
    return rig(
      (t, u) => {
        let s = 4.342 * u
        for (let i = 0; i < pins.length; i++) {
          const [y, z] = point(s)
          pins[i].position.set(0, y, z)
          if (i === 8) break
          let a = s + pitch,
            b = a + 0.18
          for (let j = 0; j < 21; j++) {
            const k = (a + b) / 2,
              [Y, Z] = point(k)
            if (hypot(Y - y, Z - z) < pitch) a = k
            else b = k
          }
          s = (a + b) / 2
          const [Y, Z] = point(s)
          slats[i].position.set(0, (y + Y) / 2, (z + Z) / 2)
          slats[i].rotation.x = atan2(Z - z, Y - y)
        }
      },
      tag('分节门板', slats[2], 0.82, 0, 0.068),
      tag('门板铰轴', pins[5], -1.983, 0, 0, -1)
    )
  },
})
