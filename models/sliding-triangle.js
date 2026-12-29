import { PI, sin, place, polygon, group, model, tag, range, round, iron, orange } from '../lib/solid.js'
import { board, trace, ink, tickMarks } from '../lib/drawing.js'

export default model({
  refs: [322],
  cat: '绘图',
  facets: { motion: ['直线 → 直线'], purpose: ['导向与支承', '轨迹绘制'], scene: ['测绘制图'] },
  title: '三角滑尺',
  type: '斜边滑动 → 平行移位',
  desc: '两块三角板的斜边相贴。一块固定，另一块沿斜边滑动，外侧直角边便保持平行。',
  detail:
    '拖动相位，让活动三角板的底边依次经过青色参考线。调节斜边角度后，同样的横向推移会对应不同的垂直间距。',
  english: {
    title: 'Sliding triangle',
    summary:
      'One set square slides along the sloping edge of a fixed one. Its outer edge stays parallel to its starting line.',
    detail:
      'Scrub the phase to bring the moving edge across each teal guide line. Change the angle of the slope and compare the vertical spacing produced by the same horizontal shift.',
  },
  controls: [range('斜边角', 21, 42, 1, 28, '°'), range('横移幅度', 0.314, 1.074, 0.005, 0.864)],

  build(g, [a, d]) {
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
  },
})
