import {
  TAU,
  cos,
  xy,
  group,
  pin,
  bore,
  disc,
  ring,
  tag,
  range,
  model,
  round,
  steel,
  dark,
  orange,
} from '../lib/solid.js'
import { board, trace, ink } from '../lib/drawing.js'
import { lateral } from '../lib/bevel.js'
import { screw } from '../lib/helix.js'

export default model({
  refs: [384],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'] },
  title: '转轮螺线仪',
  type: '绕心转动 → 螺旋轨迹',
  desc: '转动螺杆臂，接触图板的小轮便会滚动，同时沿螺杆移动。离圆心越远，每圈前进越多。',
  detail:
    '假定小轮纯滚动，沿圆周行走的弧长决定它转过的圈数，螺距决定每圈的径向进给。两者合成近似对数螺线。模型用轮缘的最低点代替复写纸的接触点。',
  english: {
    title: 'Spiral drawing wheel',
    summary:
      'As the arm sweeps the board, a wheel rolls and travels along the screw. It advances farther on each wider circuit.',
    detail:
      'With pure rolling, the arc length sets the number of wheel turns. The thread pitch sets the radial feed per turn. Together they trace an approximate logarithmic spiral. The lowest point of the rim represents contact with the copying paper.',
  },
  controls: [range('轮半径', 0.372, 0.679, 0.001, 0.493), range('螺距', 0.122, 0.269, 0.003, 0.173)],

  build(g, [r, p]) {
    board(g, 7.295, 6.753)
    const rotor = group(g),
      ax = lateral(rotor)
    const A = 0.699,
      L = 3.033
    pin(g, 0, 0, 0.013, r + 0.368)
    ring(rotor, dark, 0, 0, r, 0.277, bore, 0.382)
    screw(ax, steel, -r, 0, (L + 0.183) / 2, 0.097, 0.173, p, L - 0.183)
    const wheel = group(ax, -r, 0, 0)
    ring(wheel, orange, 0, 0, 0, r - 0.014, 0.203, 0.167, 0.023)
    disc(wheel, dark, r * 0.764, 0, 0.098, 0.042, 0.024)
    ring(wheel, dark, 0, 0, 0, 0.231, 0.184, 0.232)
    const f = u => A * Math.exp(u * Math.log(2.749 / A)),
      k = ((TAU * r) / p) * Math.log(2.749 / A)
    trace(g, u => xy(0, 0, f(u), k * u), 0.007, ink, 0.009, 434)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        rotor.rotation.z = k * u
        wheel.position.z = f(u)
        wheel.rotation.z = (-TAU * (f(u) - A)) / p
      },
      labels: [tag('描线轮', wheel, 0, 0.222, 0.112), tag('支点', g, 0, 0, r + 0.426, -1)],
      metric: '轨迹绕行 ' + round(k / TAU) + ' 圈',
    }
  },
})
