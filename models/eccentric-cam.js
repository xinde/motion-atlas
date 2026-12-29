import {
  T,
  PI,
  sin,
  cos,
  sqrt,
  asin,
  tag,
  range,
  model,
  round,
  bench,
  post,
  pin,
  pulley,
  arm,
  disc,
  ring,
  group,
  box,
  hole,
  plate,
  rodY,
  bolt,
  bore,
  steel,
  dark,
  iron,
  orange,
  bright,
  paint,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化', '日用器具'] },
  title: '偏心凸轮机构',
  type: '旋转运动 → 直线升降',
  desc: '圆盘绕偏离圆心的轴旋转。滚子沿盘面起伏，推动顶杆在轴套中升降。',
  detail:
    '凸轮的几何圆心绕固定轴画圆。滚子中心必须同时位于竖直导向线和以凸轮圆心为中心的等距圆上。观察两个极值位置，顶杆升程等于偏心距的两倍。',
  english: {
    title: 'Eccentric cam',
    summary:
      'An off-center disc turns under a roller, raising and lowering the follower inside its guide sleeve.',
    detail:
      'The geometric center of the cam travels in a circle around the fixed shaft. The roller center stays on its vertical guide line at a fixed distance from the cam center. Compare the two extreme positions. The lift equals twice the eccentricity.',
    keywords: 'mechanical toy|automatic feeder|lifting device',
  },
  controls: [range('偏心距', 0.08, 0.52, 0.01, 0.4), range('滚子半径', 0.19, 0.315, 0.005, 0.27)],
  legacy: 5,
  angle: 30,
  use: '机械玩具、自动送料和顶升装置',
  build(g, [e, r]) {
    const h = -0.675
    bench(g, -2.453, 4.77)
    post(g, 0, h, -2.453, -0.741, 0.382)
    const cam = group(g, 0, h, 0),
      shape = new T.Shape()
    shape.absarc(e, 0, 0.992, 0, 2 * PI)
    hole(shape, 0, 0, bore + 0.02)
    plate(cam, orange, shape, 0, 0, 0, 0.503, 0.02)
    ring(cam, brass, e, 0, 0.27, 0.896, 0.838, 0.03, 0.01)
    ring(cam, dark, 0, 0, 0.304, 0.238, bore, 0.109, 0.011)
    const lift = group(g)
    const roll = pulley(lift, 0, 0, 0, r, iron, 0.351, 0, bore, false)
    disc(roll, brass, 0.79 * r, 0, 0.18, 0.032, 0.01)
    pin(lift, 0, 0, -0.419, 0.226)
    for (const s of [-1, 1]) {
      const fork = arm(lift, steel, r + 0.103, s * 0.295, 0.168, 0.136, {
        holes: [[0, 0, bore]],
        bush: false,
        flat: true,
      })
      fork.rotation.z = PI / 2
    }
    box(lift, iron, 0, r + 0.114, 0, 0.31, 0.182, 0.713)
    rodY(lift, bright, 0, r + 1.217, 0, 0.106, 2.08)
    rodY(lift, orange, 0, r + 2.272, 0, 0.217, 0.109)
    box(g, paint, -1.92, -0.197, -0.416, 0.401, 4.519, 0.669)
    box(g, iron, -0.861, 2.016, -0.383, 2.14, 0.354, 0.426)
    ring(g, dark, 0, 2.016, 0, 0.317, 0.173, 0.439, 0.013).rotation.x = PI / 2
    ring(g, brass, 0, 2.016, 0, 0.172, 0.115, 0.504, 0.009).rotation.x = PI / 2
    bolt(g, -1.92, 1.99, -0.081)
    return {
      move(t) {
        cam.rotation.z = t
        lift.position.y = h + e * sin(t) + sqrt((1.018 + r) ** 2 - (e * cos(t)) ** 2)
        roll.rotation.z = -(1.012 / r) * (t + asin((e * cos(t)) / (1.018 + r)))
      },
      labels: [tag('凸轮', cam, e + 0.32, 0, 0.271, -1, 1), tag('滚子', lift, 0, 0, 0.32)],
      metric: '顶杆升程 ' + round(2 * e),
    }
  },
})
