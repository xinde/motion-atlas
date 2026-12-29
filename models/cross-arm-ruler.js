import {
  sin,
  sqrt,
  face,
  place,
  arm,
  slotted,
  pin,
  group,
  model,
  tag,
  range,
  round,
  bore,
  steel,
  iron,
  brass,
  orange,
} from '../lib/solid.js'
import { board } from '../lib/drawing.js'

export default model({
  refs: [324],
  cat: '绘图',
  facets: {
    motion: ['直线 → 直线', '摆动 → 直线'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['测绘制图'],
    also: ['连杆'],
  },
  title: '交叉臂平行尺',
  type: '剪叉开合 → 平行分离',
  desc: '两根交叉连杆一端固定，另一端能沿槽滑动。尺边平行的同时，两端也能保持对齐。',
  detail:
    '中间铰点把两杆分别平分。上、下两只滑销的横坐标相同，右侧铰点便始终在同一条竖直线上。与普通平行尺比较，移动尺不再产生横向漂移。',
  english: {
    title: 'Cross-arm ruler',
    summary:
      'Each crossed link has one pivot and one sliding end. The rulers stay parallel and their ends stay aligned.',
    detail:
      'The center pivot bisects both links. The two sliding pins line up vertically, so the pivots on the right stay directly above one another. Compare the path with an ordinary parallel ruler to see how the crossed links eliminate sideways drift.',
  },
  controls: [range('连杆长度', 3.412, 4.719, 0.001, 4.221), range('最大间距', 1.81, 3.083, 0.001, 2.746)],

  build(g, [L, d]) {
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
  },
})
