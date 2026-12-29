import {
  PI,
  sin,
  rodX,
  ring,
  box,
  group,
  model,
  tag,
  range,
  steel,
  iron,
  bright,
  dark,
  orange,
} from '../lib/solid.js'
import { board, tickMarks } from '../lib/drawing.js'

export default model({
  refs: [323],
  cat: '绘图',
  facets: { motion: ['旋转 → 直线'], purpose: ['导向与支承', '轨迹绘制'], scene: ['测绘制图'] },
  title: '滚轮平行尺',
  type: '滚轮同步 → 直线平移',
  desc: '两只同直径的小轮固定在同一根轴上。沿图板推动尺身，两端走过同样的距离。',
  detail:
    '调小滚轮半径，走过同一距离就要转动更多圈。使用滚轮时，尺身无需另一把尺作为固定导向。模型假设轮面不打滑。',
  english: {
    title: 'Rolling parallel ruler',
    summary:
      'Two equal rollers share a shaft. As the ruler rolls across the drawing board, both ends travel equally far.',
    detail:
      'Reduce the roller radius and the shaft must turn more times to cover the same distance. The rollers guide the ruler without a second straightedge. The model assumes rolling without slip.',
  },
  controls: [range('滚轮半径', 0.193, 0.358, 0.005, 0.273), range('移动幅度', 0.821, 1.739, 0.003, 1.418)],

  build(g, [r, d]) {
    board(g, 7.237, 5.279)
    const p = group(g),
      shaft = group(p, 0, 0, r + 0.009)
    box(p, steel, 0, -r - 0.366, 0.181, 5.982, 0.576, 0.225)
    tickMarks(p, -2.709, -r - 0.193, 0.299, 54, 0.1)
    rodX(shaft, bright, 0, 0, 0, 0.068, 5.271)
    for (const i of [-1, 1]) {
      rodX(shaft, orange, 2.371 * i, 0, 0, r, 0.277)
      rodX(shaft, dark, 2.371 * i, 0.694 * r, 0, 0.049, 0.287)
      ring(p, dark, i * 1.894, 0, r + 0.009, 0.139, 0.078, 0.229, 0.008).rotation.y = PI / 2
      box(p, iron, i * 1.894, -r / 2 - 0.137, r + 0.008, 0.208, r + 0.081, 0.138)
    }
    return {
      move(t) {
        p.position.y = d * sin(t) + 0.211
        shaft.rotation.x = -p.position.y / r
      },
      labels: [tag('滚轮', p, 2.369, 0, r + 0.201), tag('直尺', p, -1.773, -r - 0.337, 0.323, -1, 1)],
    }
  },
})
