import {
  PI,
  sin,
  atan2,
  place,
  group,
  bench,
  post,
  pin,
  slotted,
  box,
  rodX,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  dark,
} from '../lib/solid.js'
import { Xguide } from '../lib/linkage.js'

export default model({
  refs: [350],
  cat: '连杆',
  facets: { motion: ['直线 → 直线'], purpose: ['导向与支承', '动力传递'], scene: ['机床', '自动化'] },
  title: '双槽摆杆平移',
  type: '导销移动 → 滑座横移',
  desc: '上端销固定，下端销沿直线走。摆杆中间的支点装在滑座上，因此滑座也会平移。',
  detail:
    '两条槽让上下两端的销都能改变到中间支点的距离。上下销距支点导轨的高度决定了位移比。把上销和导轨错层，能从侧面观察两者互不干涉。',
  english: {
    title: 'Double-slotted lever',
    summary:
      'A fixed upper pin and a lower pin moving in a straight line rock a slotted lever and shift its central pivot.',
    detail:
      'The two slots let the pins vary their distance from the middle pivot. The distances above and below the slide guide set the travel ratio. From the side you can see how the upper pin and guide clear each other in separate planes.',
  },
  controls: [range('上销高度', 0.741, 1.459, 0.002, 1.113), range('输入半程', 0.632, 1.652, 0.005, 1.292)],

  build(g, [h, s]) {
    const b = -2.706,
      y = -0.906
    bench(g, b, 6.614, 3.46)
    post(g, 0, h, b, -0.967, 0.611)
    const slide = group(g)
    box(slide, dark, 0, 0, 0.822, 1.295, 0.568, 0.315)
    rodX(slide, steel, 0, 0, 0.829, 0.103, 7.404)
    for (const i of [-1, 1]) Xguide(g, 2.246 * i, 0, b, 0.829)
    pin(slide, 0, 0, 0.098, 0.609, 0.104, -1)
    const drive = group(g, 0, y)
    box(drive, orange, 0, 0, -0.276, 4.749, 0.226, 0.276)
    pin(drive, 0, 0, -0.151, 0.554)
    const lever = group(g)
    place(slotted(lever, steel, 2.249, 0.291, 0.217, 0.171, 0.445, 2.113, 0.128), [0, 0], 0)
    place(slotted(lever, iron, 1.782, 0.291, 0.217, 0.171, 0.377, 1.687, 0.128), [0, 0], PI)
    return {
      move(t) {
        const x = s * sin(t),
          X = (x * h) / (h - y)
        slide.position.x = X
        drive.position.x = x
        place(lever, [X, 0], atan2(h, -X))
      },
      labels: [tag('固定销', g, 0, h, 0.693, -1), tag('滑座', slide, 0, 0, 0.975, 1, 1)],
      metric: '输出行程 ' + round((2 * s * h) / (h - y), 3),
    }
  },
})
