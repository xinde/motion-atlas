import {
  sin,
  cos,
  max,
  model,
  range,
  group,
  box,
  rodY,
  rodX,
  tag,
  orange,
  dark,
  bright,
  iron,
  glass,
} from '../lib/solid.js'
import { barrel, checkValve, bandY } from '../lib/pumps.js'
import { flow, pipe, socket } from '../lib/flow.js'
import { foundation } from '../lib/assemblies/pump-inlet.js'

export default model({
  refs: [452],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体'],
    purpose: ['泵送'],
    scene: ['供水与灌溉', '泵与压缩机'],
    also: ['活塞'],
  },
  title: '双作用活塞泵',
  type: '双向行程 → 交替排水',
  desc: '活塞把缸体分成上下两腔。一侧吸入的同时，另一侧排出。活塞换向，四个止回阀一起交换开闭状态。',
  detail:
    '看左右两列阀片。左边两只都允许水进入气缸，右边两只都让水流向出口。活塞杆占据上腔的一部分面积，两个半程排量略有差别。',
  english: {
    title: 'Double-acting pump',
    summary:
      'The piston fills one chamber as it empties the other. All four check valves switch states when it reverses.',
    detail:
      'The two valves on the left admit water to the cylinder. The two on the right let water out. The rod takes up part of the upper chamber’s cross section, so the two strokes displace slightly different volumes.',
  },
  controls: [range('活塞行程', 1.103, 1.949, 0.003, 1.673), range('缸体半径', 0.457, 0.763, 0.003, 0.625)],

  build(g, [L, r]) {
    const h = -2.834,
      D = L / 2 + 0.702
    foundation(g, h, 5.731)
    barrel(g, 0, 0, 0, r, 2 * D)
    bandY(g, iron, 0, D + 0.061, 0, r + 0.132, 0.117, 0.131)
    rodY(g, iron, 0, -D - 0.063, 0, r + 0.132, 0.123)
    box(g, dark, 0, (-D + h) / 2, 0, 0.721, -D - h, 0.747)
    const p = group(g)
    rodY(p, orange, 0, 0, 0, r - 0.017, 0.313)
    rodY(p, bright, 0, 1.544, 0, 0.091, 3.079)
    rodX(p, dark, 0, 3.019, 0, 0.101, 0.659)
    const valves = []
    for (const s of [-1, 1]) {
      const x = 1.774 * s
      for (const i of [-1, 1]) {
        const y = (D - 0.268) * i
        const path = [
          [s * r, y, 0],
          [s * 1.076, y, 0],
          [s * 1.244, y + s * 0.324, 0],
          [s * 1.36, y + s * 0.512, 0],
          [x, y + s * 0.513, 0],
        ]
        pipe(g, path, 0.153)
        const v = checkValve(g, s * 1.224, y + s * 0.247, 0, 0.119, 0.243, 0.125)
        valves.push({ v, dir: -i * s, flow: flow(g, s > 0 ? path : path.reverse(), { r: 0.041 }) })
      }
      const y0 = s < 0 ? h + 0.093 : -D + 0.777,
        y1 = s > 0 ? D + 0.927 : D - 0.764
      rodY(g, glass, x, (y1 + y0) / 2, 0, 0.166, y1 - y0)
      socket(g, x, s < 0 ? y0 + 0.116 : y1, 0, 0.177)
    }
    return {
      move(t) {
        const v = Math.tanh(5 * cos(t))
        p.position.y = (L / 2) * sin(t)
        for (const a of valves) {
          a.v.lift(max(0, -a.dir * v))
          a.flow(t * 3, a.dir * v < -0.08)
        }
      },
      labels: [tag('进水侧', g, -1.773, 0.167, 0.163, -1), tag('出水侧', g, 1.774, 0.115, 0.163)],
      metric: '一周期两次排水',
    }
  },
})
