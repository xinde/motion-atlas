import {
  T,
  PI,
  sin,
  cos,
  model,
  range,
  bench,
  rodY,
  ring,
  mesh,
  tag,
  orange,
  dark,
  steel,
  iron,
  glass,
  water,
} from '../lib/solid.js'
import { flow, visual, pipe, socket } from '../lib/flow.js'

export default model({
  refs: [445, 446],
  cat: '水泵',
  facets: { motion: ['流体 → 流体'], purpose: ['往复驱动'], scene: ['供水与灌溉', '教学演示'], also: ['水力'] },
  title: '振荡水柱',
  type: '连续落水 → 水位起伏',
  desc: '下管中的圆盘把水冲向四周。水锥逐渐堆高，暂时阻碍上管出水，水位随之上升，水锥散开时又回落。',
  detail:
    '图 445 与 446 是同一装置的两个瞬间。中间的圆盘、管壁与底座都固定，运动的只有水。模型按原书描述演示水锥形成和消散，未求解实际流场。',
  english: {
    title: 'Oscillating water column',
    summary:
      'A disc spreads falling water outward. A rising cone of water briefly blocks the upper outlet, then collapses.',
    detail:
      'Figures 445 and 446 show two phases of the same device. The disc, pipes and base stay fixed. Only the water moves. The model illustrates the formation and collapse of the cone as described in the book, without solving the flow field.',
    aliases: { 445: 'Water column · falling', 446: 'Water column · rising' },
  },
  controls: [range('圆盘半径', 0.479, 0.902, 0.003, 0.737), range('水锥高度', 0.746, 1.409, 0.003, 1.148)],
  aliases: { 445: '振荡水柱 · 下降', 446: '振荡水柱 · 壅高' },
  angles: { 445: 14, 446: 180 },
  angle: 15,
  build(g, [r, H]) {
    const h = -2.484
    bench(g, h, 5.172, 3.218)
    const upper = 1.023
    ring(g, glass, 0, 1.326, 0, 0.452, 0.407, 2.956).rotation.x = -PI / 2
    ring(g, glass, 0, -1.299, 0, 1.237, 1.176, 2.174).rotation.x = -PI / 2
    for (const y of [-2.367, -0.241]) ring(g, iron, 0, y, 0, 1.31, 1.144, 0.166).rotation.x = -PI / 2
    ring(g, steel, 0, -0.183, 0, 1.193, 0.412, 0.09).rotation.x = -PI / 2
    rodY(g, iron, 0, -1.811, 0, 0.126, 1.34)
    rodY(g, orange, 0, -1.185, 0, r, 0.105)
    rodY(g, dark, 0, h + 0.051, 0, 1.25, 0.112)
    pipe(
      g,
      [
        [-2.365, 1.912, 0],
        [-1.168, 1.922, 0],
        [-0.422, 1.922, 0],
      ],
      0.199,
      steel
    )
    socket(g, 0, 2.757, 0, 0.472)
    pipe(
      g,
      [
        [1.164, -2.051, 0],
        [1.839, -2.051, 0],
        [2.302, -2.051, 0],
      ],
      0.214,
      steel
    )
    const cone = visual(mesh(g, new T.CylinderGeometry(0.16, r - 0.014, 1, 42), water))
    const head = visual(rodY(g, water, 0, upper, 0, 0.391, 1))
    const main = flow(
      g,
      [
        [0, -0.069, 0],
        [0, -0.856, 0],
        [0.211, -1.092, 0],
        [r, -1.067, 0],
        [r + 0.212, -1.856, 0],
        [1.121, -2.019, 0],
        [2.246, -2.041, 0],
      ],
      { count: 19, fill: 0.092 }
    )
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t),
          v = 0.067 + H * u
        cone.scale.y = v
        cone.position.y = -1.124 + v / 2
        const a = 2.074 + 0.667 * u * u
        head.scale.y = a
        head.position.y = a / 2 - 0.133
        main(t * 2 + sin(t))
      },
      labels: [tag('水柱', head, 0.296, 0.338, 0.183, -1), tag('分流盘', g, r * 0.821, -1.184, 0.367)],
    }
  },
})
