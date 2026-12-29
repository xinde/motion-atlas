import {
  PI,
  TAU,
  sin,
  cos,
  asin,
  group,
  bench,
  post,
  pin,
  pulley,
  disc,
  box,
  tube,
  tag,
  range,
  model,
  round,
  steel,
  iron,
  orange,
  brass,
  teal,
} from '../lib/solid.js'
import { bevel, lateral, bevelAngle } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [368],
  cat: '绘图',
  facets: { motion: ['曲线轨迹', '旋转 → 直线'], purpose: ['轨迹绘制', '进给'], scene: ['测绘制图', '机床'] },
  title: '圆柱螺旋划线',
  type: '同步进给 → 等距螺线',
  desc: '同一输入一边转动圆柱，一边通过齿条沿轴向移动划针。将两种运动叠加，便得到螺旋线。',
  detail:
    '齿条前进量和圆柱转数保持固定比例。改变锥齿轮传动比，能改变相邻两道线的间距。将划针位置和已经画出的轨迹放在一起，观察一圈对应的直线距离。',
  english: {
    title: 'Helix tracer',
    summary:
      'One input rotates a cylinder and feeds a stylus along its axis through a rack. The combined motion draws a helix.',
    detail:
      'The rack travel per cylinder revolution stays constant. Change the bevel gear ratio to alter the spacing between successive turns. Compare the stylus with the line already drawn to see how far it advances in one turn.',
  },
  controls: [range('锥轮齿数', 14, 22, 2, 18, ' 齿'), range('齿条齿距', 0.173, 0.272, 0.003, 0.212)],

  build(g, [N, p]) {
    const X = 2.451,
      Y = -0.691,
      r = 1.171,
      m = p / PI,
      R = m * 6,
      h = -2.381
    bench(g, h, 9.263, 4.186)
    const root = group(g, X, Y),
      shaft = lateral(root, -1)
    const a = bevel(root, 28, N, 0.078, iron),
      b = bevel(shaft, N, 28, 0.078, brass)
    post(g, X, Y, h, -1.338, 1.986)
    pin(shaft, 0, 0, 0.531, 6.592)
    bearing(g, -3.669, Y, h)
    const drum = pulley(shaft, 0, 0, 3.628, r, steel, 3.769, 0)
    const pinion = gear(root, 0, 0, 1.617, 12, m, orange, { window: 0, d: 0.254 })
    const frame = group(g)
    const rackBar = rack(frame, 3.628, Y + R, 1.617, 26, m, steel, 0.272, 0.142)
    rackBar.rotation.z = PI
    box(frame, iron, 1.231, Y + R + 0.244, 1.617, 6.972, 0.147, 0.181)
    box(frame, orange, 0, Y + R + 0.386, 1.549, 0.155, 0.809, 0.295)
    disc(frame, brass, 0, Y + 0.681, 1.327, 0.062, 0.633)
    const k = 28 / N / R
    traceCylinder(drum)
    function traceCylinder(body) {
      const pts = []
      for (let i = 0; i <= 392; i++) {
        const x = -1.61 + (i * 3.22) / 392,
          theta = asin(0.681 / r) - k * x - (PI * 29) / N
        pts.push([1.186 * cos(theta), 1.186 * sin(theta), -x])
      }
      tube(body, teal, pts, 0.014).userData.visual = true
    }
    return {
      move(t) {
        const x = 1.61 * sin(t),
          u = -x / R
        pinion.rotation.z = PI / 2 + u
        a.rotation.z = u
        drum.rotation.z = b.rotation.z = bevelAngle(u, 28, N, -1)
        frame.position.x = X - 3.628 + x
      },
      labels: [tag('划针', frame, 0, Y + 0.681, 1.209, -1), tag('锥轮组', a, 0, 0, 1.319)],
      metric: '轴向螺距 ' + round(TAU / k, 3),
    }
  },
})
