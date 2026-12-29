import {
  TAU,
  cos,
  sin,
  place,
  face,
  round,
  group,
  model,
  range,
  arm,
  pin,
  bore,
  box,
  tag,
  orange,
  iron,
  steel,
  brass,
} from '../lib/solid.js'
import { board, trace, pencil, ink } from '../lib/drawing.js'

export default model({
  refs: [152],
  cat: '绘图',
  facets: { motion: ['直线 → 直线', '曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'], also: ['连杆'] },
  title: '双滑块椭圆规',
  type: '正交滑动 → 椭圆轨迹',
  desc: '一根尺上装两根滑销，一根只能水平滑动，一根只能竖直滑动。尺端的笔尖便画出椭圆。',
  detail:
    '两根滑销的间距固定。笔尖到两根销的距离，正好是所画椭圆的长半轴和短半轴。调节两销间距可直接改变扁率。青色线表示完整一周的笔迹。',
  english: {
    title: 'Elliptic trammel',
    summary:
      'One pin on the bar slides horizontally, the other vertically. Together they guide the pen along an ellipse.',
    detail:
      'The pins stay a fixed distance apart. The distances from the pen to the two pins give the semimajor and semiminor axes of the ellipse. Change the pin spacing to adjust the flattening. The teal line traces a full cycle.',
    keywords: 'ellipsograph|trammel of Archimedes',
  },
  controls: [range('两销间距', 0.479, 1.125, 0.001, 0.826), range('短半轴', 1.018, 1.789, 0.001, 1.453)],
  angle: 38,
  keywords: '椭圆仪 阿基米德规',
  build(g, [L, b]) {
    board(g, 6.731, 5.118)
    const a = b + L,
      R = L + 0.231
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        box(g, iron, (x * (R + 0.146)) / 2, (y * (R + 0.146)) / 2, 0.114, R - 0.146, R - 0.146, 0.228, 0.024)
      }
    const beam = arm(g, steel, a, 0.591, 0.167, 0.14, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [a, 0, 0.087],
      ],
    })
    const studs = [0, 1].map(i => {
      const p = group(g)
      box(p, i ? orange : brass, 0, 0, 0.168, 0.263, 0.263, 0.265, 0.037)
      pin(p, 0, 0, 0.276, 0.702)
      return p
    })
    const tip = pencil(g, 0.595, 0.269)
    trace(g, t => [a * cos(TAU * t), b * sin(TAU * t)], 0.253, ink, 0.018, 168, true)
    return {
      move(t) {
        const u = [0, -L * sin(t)],
          v = [L * cos(t), 0]
        place(studs[0], u)
        place(studs[1], v)
        face(beam, u, v)
        place(tip, [a * cos(t), b * sin(t)])
      },
      labels: [tag('滑销', studs[1], 0, 0, 0.803, -1), tag('笔尖', tip, 0, 0, 0.921)],
      metric: '长轴 ' + round(a * 2) + ' · 短轴 ' + round(2 * b),
    }
  },
})
