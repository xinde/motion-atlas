import {
  sin,
  cos,
  sqrt,
  round,
  deg,
  group,
  bench,
  box,
  ball,
  ring,
  disc,
  rodY,
  strut,
  steel,
  dark,
  brass,
  iron,
  orange,
  bright,
  paint,
  model,
  range,
  tag,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [132],
  cat: '夹持',
  facets: { motion: ['旋转 → 直线'], purpose: ['增力', '夹紧'], scene: ['金属加工', '机床'], also: ['连杆'] },
  title: '斜杆转盘压机',
  type: '短程回转 → 轴向压紧',
  desc: '两根斜杆夹在圆盘之间。转动上盘，斜杆逐渐立起，把下盘向下推。',
  detail:
    '两杆等长，下盘的导向件阻止它跟转。接近直立时，上盘继续旋转较大角度，下盘也只再移动一点。观察接近终点时的位移变化。',
  english: {
    title: 'Inclined strut press',
    summary:
      'Two sloping struts link the discs. Turning the top disc brings the struts upright and pushes the lower disc down.',
    detail:
      'The struts are equal in length, and guides keep the lower disc from rotating. Near the end of the stroke, watch how a large turn of the upper disc produces only a small additional movement of the lower one.',
  },
  controls: [range('最大偏转', 46, 113, 1, 92, '°'), range('铰点半径', 0.627, 1.162, 0.005, 0.952)],

  build(g, [a, r]) {
    const L = 2.529,
      y = 1.391,
      h = -2.273
    bench(g, h, 5.639, 3.726)
    const upper = gearbox(g, 0, y),
      top = group(upper),
      bottom = gearbox(g)
    disc(top, orange, 0, 0, 0.226, 1.42, 0.322)
    rodY(top, orange, 0, 1.302, 0.251, 0.098, 0.731)
    ball(top, dark, 0, 1.642, 0.251, 0.143)
    disc(bottom, steel, 0, 0, -0.239, 1.45, 0.301)
    disc(bottom, dark, 0, 0, -0.543, 0.818, 0.339)
    for (const i of [-1, 1]) {
      rodY(g, bright, i * 1.942, 0.119, 0, 0.112, 4.782)
      ring(bottom, iron, i * 1.942, 0, -0.276, 0.246, 0.132, 0.517).rotation.x = 0
      box(bottom, dark, i * 1.516, 0, -0.273, 0.612, 0.34, 0.209)
      if (i > 0) disc(top, iron, 0, 0, 0.51, 0.262, 0.246)
      ball(top, i > 0 ? steel : brass, i * r, 0, -0.056, 0.183)
      ball(bottom, iron, i * r, 0, 0.062, 0.183)
    }
    box(g, paint, 0, 2.276, 0, 4.576, 0.495, 0.758)
    box(g, iron, 0, -2.131, 0, 2.792, 0.281, 1.716)
    const links = [1, -1].map(i => strut(g, i === 1 ? iron : brass, [0, 0, 0], [0, 1, 0], 0.077))
    const separation = u => sqrt(L * L - 4 * r * r * sin(u / 2) ** 2)
    return {
      move(t) {
        const u = (a * deg * (1 + cos(t))) / 2 + 0.035
        top.rotation.z = u
        bottom.position.y = y - separation(u) - 0.118
        for (let j = 0; j < 2; j++) {
          const X = j ? -r : r
          const ax = X * cos(u),
            az = -X * sin(u),
            d = 0.185 / L,
            H = separation(u)
          links[j].join(
            [ax + (X - ax) * d, y - 0.056 - d * H, az * (1 - d)],
            [X + (ax - X) * d, bottom.position.y + 0.062 + d * H, az * d]
          )
        }
      },
      labels: [tag('回转盘', top, 0, 1, 0.408, -1), tag('压盘', bottom, 1, 0, -0.118, 1, 1)],
      metric: '压紧行程 ' + round(L - separation(a * deg)),
    }
  },
})
