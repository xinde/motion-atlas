import {
  model,
  pick,
  range,
  bench,
  disc,
  dark,
  iron,
  steel,
  PI,
  TAU,
  xy,
  bright,
  orange,
  box,
  max,
  cos,
  mix,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 56,
  modern: true,
  cat: '传动轮',
  facets: { motion: ['柔性变形', '空间复合运动'], purpose: ['张紧', '平衡与补偿'], scene: ['骑行与代步'] },
  title: '辐条轮调偏',
  type: '柔性变形',
  desc: '调节单侧辐条有效长度，观察轮圈局部偏移和张力再分配。',
  detail:
    '单根橙色辐条的有效长度改变时，轮圈局部发生轴向偏移，邻近区域也随之变化。模型以连续挠曲曲线代替轮圈受力求解。转到侧面观察固定测头处的跳动。',
  english: {
    title: 'Spoke truing',
    summary: 'Changing one spoke length shifts part of the rim sideways.',
    detail:
      'An orange spoke marks the adjustment. A smooth deflection profile illustrates how adjacent rim sections respond. Turn to the side and compare the rim with the fixed gauge.',
  },
  keywords: '编法 辐条预紧',
  angle: 147,
  controls: [pick('辐条交叉', ['直拉', '一交叉', '二交叉'], 1), range('单侧预紧', -0.37, 0.37, 0.01, 0.26)],
  build(g, [cross, pre]) {
    bench(g, -2.392, 5.523, 3.622)
    pillar(g, 0, -2.392, 0, -1.059, 0.413, 0.57)
    disc(g, dark, 0, 0, -0.074, 0.26, 1.346)
    for (const s of [-1, 1]) disc(g, iron, 0, 0, s * 0.538, 0.577, 0.113)
    const rim = gridSurface(g, steel, 120, 4)
    const wires = Array.from({ length: 20 }, (_, i) => {
      const s = i % 2 ? 1 : -1
      const theta = PI / 2 + (TAU * i) / 20
      const q = theta + cross * (i % 4 < 2 ? 1 : -1) * 0.536
      const p = [...xy(0, 0, 0.531, q), s * 0.428]
      return {
        p,
        theta,
        s,
        lace: i % 4 < 2 ? 1 : -1,
        wire: cord(g, i ? bright : orange, i ? 0.014 : 0.026, 18, 6),
      }
    })
    pillar(g, 2.339, -2.392, 0, 0, 0.21, 0.236)
    box(g, orange, 2.233, 0.071, 0, 0.274, 0.095, 0.097)
    return rig(
      (t, u) => {
        const height = a => -pre * u * max(0, cos(a - PI / 2)) ** 6
        rim.reshape((v, w, i, j) => {
          const a = v * TAU,
            r = j === 1 || j === 2 ? 2.044 : 1.858
          return [...xy(0, 0, r, a), height(a) + (j === 2 || j === 3 ? 0.187 : -0.187)]
        })
        for (const { p, theta, s, wire, lace } of wires) {
          const e = [...xy(0, 0, 1.823, theta), height(theta) + s * 0.111]
          wire.setPath(v => [
            mix(p[0], e[0], v),
            mix(p[1], e[1], v),
            height(theta) * v ** 5 + s * (mix(0.428, 0.111, v) - 0.161 * lace * sin(PI * v)),
          ])
        }
      },
      tag('调节辐条', wires[0].wire, 0, 0.219, 0, -1),
      tag('轮圈测头', g, 2.197, 0.098, 0.112),
      tag('轮缘', rim, -1.93, 0, 0, -1, 1)
    )
  },
})
