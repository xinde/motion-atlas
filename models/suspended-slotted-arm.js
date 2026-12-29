import {
  PI,
  deg,
  sin,
  tan,
  place,
  slotted,
  pin,
  bench,
  post,
  box,
  orange,
  iron,
  model,
  range,
  round,
  tag,
} from '../lib/solid.js'
import { slider } from '../lib/linkage.js'

export default model({
  refs: [101],
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['往复驱动', '导向与支承'], scene: ['机床', '自动化'] },
  title: '悬挂槽杆',
  type: '往复摆动 → 水平移动',
  desc: '槽杆吊在固定轴上。拨销在槽里上下滑动，横杆只能沿着两侧的导套平移。',
  detail: '销到悬点的距离不断改变，恰好补偿了圆弧和直线之间的差异。相同摆角下，把悬点抬高，横向行程就会增大。',
  english: {
    title: 'Suspended slotted arm',
    summary:
      'An arm swings about a fixed pivot while a pin slides in its slot. Two bushings guide the crossbar horizontally.',
    detail:
      'The changing distance between the pin and suspension point accommodates the difference between a circular arc and a straight line. Raise the pivot to increase the horizontal stroke for the same swing angle.',
  },
  controls: [range('摆角', 12, 32, 1, 26, '°'), range('悬点高度', 1.53, 2.34, 0.01, 2.11)],

  build(g, [a, d]) {
    const h = -1.732,
      y = -0.416
    bench(g, h, 7.213, 3.084)
    post(g, 0, y + d, h, -0.885, 0.587)
    const arm = slotted(g, orange, d + 0.613, 0.346, 0.251, 0.198, d - 0.206, d + 0.506, 0.144)
    const bar = slider(g, y, h, 7.911, 0, -0.131, 2.172)
    box(bar, iron, 0, 0, 0, 0.439, 0.399, 0.361)
    pin(bar, 0, 0, 0.161, 0.719, 0.131)
    return {
      move(t) {
        const u = a * deg * sin(t)
        place(arm, [0, y + d], -PI / 2 + u)
        bar.position.x = d * tan(u)
      },
      labels: [tag('长槽杆', arm, 0.853, 0, 0.122, -1), tag('横杆', bar, 0.976, 0, 0.129, 1, 1)],
      metric: '横向行程 ' + round(2 * d * tan(a * deg)),
    }
  },
})
