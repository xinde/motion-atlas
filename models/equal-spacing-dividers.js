import {
  sin,
  sqrt,
  face,
  range,
  model,
  round,
  group,
  box,
  pin,
  tag,
  orange,
  iron,
  dark,
  steel,
} from '../lib/solid.js'
import { board, pencil, trace, tickMarks } from '../lib/drawing.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [410],
  cat: '量具',
  facets: {
    motion: ['直线 → 直线'],
    purpose: ['计数与测量', '轨迹绘制'],
    scene: ['测绘制图', '手动工具'],
    also: ['绘图'],
  },
  title: '等分划线规',
  type: '夹宽改变 → 中点定位',
  desc: '两片靠尺贴住工件两边，等长的短杆把划针留在正中。',
  detail:
    '不论两侧间距如何变化，两根连杆与两侧支点组成等腰三角形。顶点到两侧的横向距离恒等，因此划针始终居中。青色线为工件中心线。',
  english: {
    title: 'Equal spacing dividers',
    summary:
      'Two fences touch opposite sides of the workpiece. Equal short links keep the scribing point exactly midway.',
    detail:
      'Whatever the spacing of the fences, the two links form an isosceles triangle with their pivots. The apex stays equally far from both sides, keeping the scriber on the teal centerline.',
  },
  controls: [range('工件宽度', 1.086, 3.647, 0.001, 2.687), range('短杆长度', 2.17, 2.606, 0.004, 2.406)],

  build(g, [w, L]) {
    board(g, 6.779, 5.46)
    box(g, iron, 0, 0, 0.109, w, 4.938, 0.188)
    trace(g, t => [0, -2.345 + 4.69 * t], 0.218)
    const frame = group(g)
    box(frame, steel, 0, 0, 0.407, 5.896, 0.271, 0.172)
    tickMarks(frame, -2.628, 0.125, 0.505, 52, 0.101)
    const h = sqrt(L * L - (w / 2) ** 2)
    for (const i of [-1, 1]) {
      box(frame, dark, i * (w / 2 + 0.092), 0, 0.244, 0.171, 1.051, 0.392)
      pin(frame, (i * w) / 2, 0, 0.416, 1.166)
      const link = connecting(frame, i === 1 ? orange : steel, L, i === 1 ? 0.836 : 0.613, 0.161)
      face(link, [(i * w) / 2, 0], [0, -h])
    }
    const stylus = pencil(frame, 1.112, 0.249)
    stylus.position.y = -h
    return {
      move(t) {
        frame.position.y = h * 0.5 + 0.968 * sin(t)
      },
      labels: [tag('划针', stylus, 0, 0, 1.411, 1, 1), tag('靠尺', frame, -w / 2, 0, 1.253, -1)],
      metric: '半宽 ' + round(w / 2, 3),
    }
  },
})
