import {
  PI,
  sin,
  sqrt,
  face,
  place,
  arm,
  slotted,
  pin,
  polygon,
  rodX,
  ring,
  box,
  group,
  model,
  tag,
  range,
  round,
  bore,
  steel,
  iron,
  brass,
  bright,
  dark,
  orange,
} from '../lib/solid.js'
import { board, trace, ink, tickMarks } from '../lib/drawing.js'

const triangle = model(
  322,
  '绘图',
  '三角滑尺',
  '斜边滑动 → 平行移位',
  '两块三角板的斜边相贴。一块固定，另一块沿斜边滑动，外侧直角边便保持平行。',
  '拖动相位，让活动三角板的底边依次经过青色参考线。调节斜边角度后，同样的横向推移会对应不同的垂直间距。',
  [range('斜边角', 21, 42, 1, 28, '°'), range('横移幅度', 0.314, 1.074, 0.005, 0.864)],
  (g, [a, d]) => {
    const w = 2.415,
      h = w * Math.tan((a * PI) / 180)
    board(g, 7.986, 6.368)
    polygon(
      g,
      iron,
      [
        [-w, -h + 0.044],
        [w, h + 0.044],
        [-w, h + 0.044],
      ],
      0.136,
      0.199,
      [[-1.473, h * 0.482, 0.303]]
    )
    const p = group(g)
    polygon(
      p,
      orange,
      [
        [-w, -h],
        [w, -h],
        [w, h],
      ],
      0.136,
      0.199,
      [[1.473, -h * 0.482, 0.303]]
    )
    tickMarks(p, -2.019, -h + 0.129, 0.247, 43, 0.094)
    for (const j of [-1, 0, 1]) trace(g, u => [(u - 0.5) * 7.437, -h + (j * d * h) / w], 0.019, ink, 0.012, 3)
    return {
      move(t) {
        const x = d * sin(t)
        place(p, [x, (x * h) / w])
      },
      labels: [tag('活动尺', p, 0.73, -h * 0.712, 0.273), tag('固定尺', g, -1.211, h * 0.862, 0.263, -1)],
      metric: '垂直行程 ' + round((2 * h * d) / w),
    }
  }
)
const rolling = model(
  323,
  '绘图',
  '滚轮平行尺',
  '滚轮同步 → 直线平移',
  '两只同直径的小轮固定在同一根轴上。沿图板推动尺身，两端走过同样的距离。',
  '调小滚轮半径，走过同一距离就要转动更多圈。使用滚轮时，尺身无需另一把尺作为固定导向。模型假设轮面不打滑。',
  [range('滚轮半径', 0.193, 0.358, 0.005, 0.273), range('移动幅度', 0.821, 1.739, 0.003, 1.418)],
  (g, [r, d]) => {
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
  }
)
const crossed = model(
  324,
  '绘图',
  '交叉臂平行尺',
  '剪叉开合 → 平行分离',
  '两根交叉连杆一端固定，另一端能沿槽滑动。尺边平行的同时，两端也能保持对齐。',
  '中间铰点把两杆分别平分。上、下两只滑销的横坐标相同，右侧铰点便始终在同一条竖直线上。与普通平行尺比较，移动尺不再产生横向漂移。',
  [range('连杆长度', 3.412, 4.719, 0.001, 4.221), range('最大间距', 1.81, 3.083, 0.001, 2.746)],
  (g, [L, d]) => {
    board(g, 7.617, 5.301)
    const x = 2.261
    const rulers = [-1, 1].map((i, k) => {
      const slide = group(g, 0, -1.489, 0)
      const line = slotted(slide, k ? steel : iron, 5.614, 0.179, 0.309, 0.181, 0.276, 3.926, 0.136, [
        [5.086, 0, bore],
      ])
      line.position.x = x - 5.086
      pin(slide, x, 0, 0.06, 0.911)
      const bolt = pin(slide, 0, 0, 0.051, 0.816)
      const bar = arm(g, k ? orange : brass, L, k ? 0.668 : 0.416, 0.151, 0.12, {
        bush: false,
        flat: true,
        holes: [
          [0, 0, bore],
          [L / 2, 0, bore],
          [L, 0, bore],
        ],
      })
      return { slide, bolt, bar }
    })
    const pivot = pin(g, 0, 0, 0.286, 0.813)
    return {
      move(t) {
        const H = 0.844 + (d - 0.844) * (0.5 + 0.5 * sin(t)),
          W = sqrt(L * L - H * H)
        rulers[1].slide.position.y = -1.489 + H
        rulers.forEach(({ slide, bolt, bar }, i) => {
          bolt.position.x = x - W
          face(bar, [x, slide.position.y], [x - W, rulers[1 - i].slide.position.y])
        })
        place(pivot, [x - W / 2, -1.489 + H / 2])
      },
      labels: [tag('滑销', rulers[1].bolt, 0, 0, 0.881, -1), tag('移动尺', rulers[1].slide, 1.451, 0, 0.284)],
      metric: '最大间距 ' + round(d, 3),
    }
  }
)
export default [triangle, rolling, crossed]
