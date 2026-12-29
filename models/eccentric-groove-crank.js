import {
  T,
  TAU,
  hole,
  plate,
  sin,
  cos,
  sqrt,
  round,
  xy,
  face,
  place,
  model,
  range,
  bench,
  post,
  pin,
  slotted,
  ring,
  box,
  tag,
  orange,
  steel,
  dark,
  paint,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { pad } from '../lib/assemblies/sliding-pad.js'

export default model({
  refs: [178],
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['变速', '往复驱动'], scene: ['机床', '自动化'], also: ['凸轮'] },
  title: '偏心环槽曲柄',
  type: '等速回转 → 变速往复',
  desc: '长槽曲柄扫过一个固定圆环。销轴同时受两条槽约束，因而到驱动轴的距离不断变化。',
  detail:
    '固定环槽的圆心在驱动轴上方。拨销是曲柄射线与槽圆的交点，靠近下方时，实际曲柄半径变短，水平滑块随之改变速度。',
  english: {
    title: 'Eccentric groove crank',
    summary:
      'A slotted crank sweeps across a fixed circular groove. Together the slots vary the effective crank radius.',
    detail:
      'The center of the fixed groove lies above the drive shaft. The pin sits where the crank’s radial line intersects the circle. Near the bottom the effective crank radius shortens, changing the speed of the horizontal slider.',
  },
  controls: [range('偏心量', 0.279, 0.767, 0.001, 0.584), range('圆槽半径', 1.284, 1.593, 0.003, 1.401)],

  build(g, [e, R]) {
    const x = -2.096,
      y = -e,
      h = -3.708,
      L = 4.236
    bench(g, h, 9.257, 4.222)
    post(g, x, y, h, -1.081, 0.756)
    box(g, paint, x, -0.937, -0.664, 0.315, 2.27, 0.179)
    ring(g, iron, x, 0, 0, R + 0.387, R + 0.124, 0.343)

    // Place the spindle opening at the actual eccentric shaft.

    const s = new T.Shape()
    s.absarc(0, 0, R - 0.141, 0, TAU)
    hole(s, 0, y, 0.132)
    plate(g, dark, s, x, 0, 0, 0.34, 0.014)
    const back = new T.Shape()
    back.absarc(0, 0, R + 0.283, 0, TAU)
    hole(back, 0, y, 0.131)
    plate(g, steel, back, x, 0, -0.274, 0.192, 0.009)
    const main = slotted(g, orange, R + e + 0.137, 0.44, 0.214, 0.173, R - e - 0.078, R + e + 0.055, 0.124)
    const bolt = pin(g, 0, 0, -0.164, 1.097)
    const link = connecting(g, steel, L, 0.918)
    const slider = pad(g, h, x + L, 4.163, 1.433)
    return {
      move(t) {
        const r = e * sin(t) + sqrt(R * R - (e * cos(t)) ** 2),
          p = xy(x, y, r, t),
          q = [p[0] + sqrt(L * L - p[1] ** 2), 0]
        place(main, [x, y], t)
        place(bolt, p)
        face(link, p, q)
        place(slider, q)
      },
      labels: [tag('固定圆槽', g, x - R, 0, 0.183, -1), tag('滑销', bolt, 0, 0, 1.159)],
      metric: '半径变化量 ' + round(2 * e),
    }
  },
})
