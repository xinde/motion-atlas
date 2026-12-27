import {
  T,
  PI,
  TAU,
  sin,
  cos,
  asin,
  max,
  xy,
  round,
  tag,
  model,
  pick,
  range,
  group,
  bench,
  post,
  pulley,
  pin,
  bore,
  disc,
  ring,
  turned,
  hole,
  plate,
  polygon,
  arm,
  box,
  rodY,
  iron,
  dark,
  steel,
  brass,
  paint,
  orange,
  belt,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { gearbox, lateral } from '../lib/bevel.js'

const crown = model(
  [26, 219],
  '齿轮',
  '冠齿轮传动',
  '端面啮合 → 直角旋转',
  '轮齿竖立在圆盘端面，与横向的小齿轮啮合。改变轴心偏移量，观察输出转速的变化。',
  '同心时小齿轮每转过一个齿，对应端面轮前进一个齿。图 219 让旋转轴偏离圆心，接触半径便周期变化。这里把小齿轮做成加宽的直齿，用较薄的端齿留出偏摆空间。',
  [
    range('冠轮齿数', 26, 40, 2, 34, ' 齿'),
    range('小轮齿数', 12, 18, 1, 14, ' 齿'),
    range('轴心偏移', 0, 0.19, 0.01, 0),
  ],
  (g, [N, n, e]) => {
    const R = 1.81,
      m = (2 * R) / N,
      r = (n * m) / 2,
      x = -0.371,
      h = -2.411
    bench(g, h, 6.732, 3.74)
    const main = gearbox(g, x, -0.346),
      wheel = group(main)
    const shape = new T.Shape()
    shape.absarc(e, 0, R + 0.147, 0, TAU)
    hole(shape, 0, 0, bore + 0.011)
    for (let i = 0; i < 6; i++) hole(shape, e + 0.968 * cos((TAU * i) / 6), 0.968 * sin((TAU * i) / 6), 0.369)
    plate(wheel, iron, shape, 0, 0, -1.44 * m - 0.119, 0.228, 0.011)
    ring(wheel, dark, e, 0, -1.44 * m - 0.01, R + 0.13, R - 0.132, 0.027, 0.006)
    for (let i = 0; i < N; i++) {
      const a = (i * TAU) / N
      const tooth = box(
        wheel,
        steel,
        e + R * cos(a),
        R * sin(a),
        -0.423 * m,
        0.178,
        PI * m * 0.215,
        1.924 * m,
        0.009
      )
      tooth.rotation.z = a
    }
    ring(wheel, iron, 0, 0, -0.127, 0.321, bore, 0.514)
    pin(main, 0, 0, h + 0.346, 0.217)
    rodY(g, paint, x, h + 0.585, 0, 0.303, 1.166)
    const axis = lateral(main)
    const pinion = gear(axis, -r, 0, R, n, m, orange, { d: 0.434 + 2 * e, window: 0, add: 0.772, width: 0.214 })
    pin(axis, -r, 0, R - 0.456 - e, R + 1.086)
    const t = x + R + 0.739,
      H = r - 0.346
    box(g, paint, t, (H + h) / 2 - 0.103, 0, 0.366, H - h - 0.206, 0.532)
    ring(g, dark, t, H, 0, 0.321, bore, 0.479).rotation.y = PI / 2
    return {
      move(u) {
        wheel.rotation.z = u
        pinion.rotation.z = PI / n + ((u + asin((e * sin(u)) / R)) * N) / n
      },
      labels: [tag('冠齿轮', wheel, -1.356, 0.932, 0.039, -1), tag('小齿轮', pinion, 0, 0, 0.401)],
      metric: e ? '接触半径周期变化' : '输出转速比 ' + round(N / n, 3),
    }
  },
  {
    presets: { 219: [34, 14, 0.17] },
    aliases: { 26: '冠齿轮传动', 219: '偏心冠齿轮' },
    keywords: '端齿轮 变速 垂直轴',
  }
)

const roller = model(
  27,
  '齿轮',
  '滚子径槽传动',
  '旋转运动 → 同向减速',
  '三个等间距滚子轮流穿过圆盘中心，在六条径向槽中滑行，推动大盘转动。',
  '每个滚子都在通过从动盘轴心的圆上运动。圆周角是相应圆心角的一半，因此带槽盘每次只转过输入角的一半。切到侧面，观察滚子怎样越过藏在背面的主轴。',
  [range('滚子数', 3, 5, 1, 3, ' 个'), range('轴心距', 0.81, 1.15, 0.01, 1.02)],
  (g, [n, d]) => {
    const R = d * 2 + 0.172,
      h = -R - 0.249,
      x = -0.356
    bench(g, h, 2 * R + 1.226, 3.512)
    post(g, x, 0, h, -1.07, -0.221)
    post(g, x + d, 0, h, 1.09, 1.396)
    const disk = group(g, x, 0, 0)
    ring(disk, iron, 0, 0, -0.343, R, bore, 0.219, 0.017)
    const w = 0.131,
      a = PI / n,
      inner = w / sin(a / 2),
      u = asin(w / R)
    for (let i = 0; i < 2 * n; i++) {
      const phi = i * a
      const pts = [xy(0, 0, inner, phi + a / 2)]
      for (let j = 0; j <= 24; j++) pts.push(xy(0, 0, R, phi + u + ((a - 2 * u) * j) / 24))
      polygon(disk, i ? steel : brass, pts, -0.074, 0.334, [], 0.005)
    }
    const star = group(g, x + d, 0, 0.574)
    pin(g, x + d, 0, 0.387, 0.891, 0.104, 0)
    for (let i = 0; i < n; i++) {
      const u = (i * TAU) / n
      const lever = arm(star, orange, d, 0, 0.18, 0.167, { flat: true, bush: false })
      lever.rotation.z = u
      pin(lever, d, 0, -0.692, 0.105, 0.085)
      ring(lever, brass, d, 0, -0.376, 0.117, 0.094, 0.591, 0.003)
    }
    return {
      move(t) {
        star.rotation.z = t
        disk.rotation.z = t / 2
      },
      labels: [tag('滚子', star, d, 0, 0.147), tag('槽盘', disk, -1.36, -0.652, 0.1, -1)],
      metric: '输入 2 圈 · 输出 1 圈',
    }
  },
  { angle: 64 }
)

const brush = model(
  28,
  '摩擦',
  '端面摩擦变速',
  '径向移动 → 改变转速',
  '把小轮从圆盘外缘推向圆心，滚过的距离就会缩短，越过圆心后转向也会改变。',
  '盘面不同位置的线速度与到转轴的距离成正比。小轮移到圆心，接触点速度为零。本例用理想点接触估计传动比，未模拟滑动摩擦。',
  [range('接触位置', -1.66, 1.66, 0.01, 1.28), range('滚轮半径', 0.442, 0.802, 0.01, 0.612)],
  (g, [x, r]) => {
    const h = -1.929,
      y = -0.406
    bench(g, h, 6.189, 4.308)
    const plateRoot = gearbox(g, 0, y)
    const discWheel = pulley(plateRoot, 0, 0, -0.277, 1.924, iron, 0.354, 6)
    disc(discWheel, belt, 0, 0, 0.226, 1.945, 0.097)
    disc(discWheel, orange, 1.95, 0, 0.21, 0.069, 0.124)
    pin(plateRoot, 0, 0, h - y, -0.108, 0.104, 0)
    rodY(g, paint, 0, h + 0.508, 0, 0.317, 1.016)
    const shaft = lateral(plateRoot)
    const roll = pulley(shaft, -r, 0, x, r, orange, 0.339, 5)
    pin(shaft, -r, 0, -2.807, 2.807)
    for (const i of [-1, 1]) {
      const X = i * 2.469
      box(g, dark, X, h + (r + y - h) / 2 - 0.108, 0, 0.433, r + y - h - 0.216, 0.657)
      ring(g, iron, X, y + r, 0, 0.341, bore, 0.484, 0.018).rotation.y = PI / 2
    }
    return {
      move(t) {
        discWheel.rotation.z = t
        roll.rotation.z = (t * x) / r
      },
      labels: [tag('摩擦盘', discWheel, 0, -1.634, 0.285, -1, 1), tag('移位滚轮', roll, 0, 0, 0.203)],
      metric: '带符号速比 ' + round(x / r, 3),
    }
  },
  { keywords: '无级变速 刷轮' }
)

const friction = model(
  [32, 45],
  '摩擦',
  '摩擦轮传动',
  '滚动接触 → 反向旋转',
  '两只轮子的外圆靠摩擦传递运动。切换沟槽轮，从上方观察相互嵌合的轮缘。',
  '两轮线速度相等时，大轮转得慢。图 45 在轮缘做出互补的 V 形沟槽，增加接触面。模型按中间半径示意传动比，不模拟沟槽内各处的微量滑移。',
  [
    range('输入轮半径', 0.712, 1.622, 0.01, 1.192),
    range('输出轮半径', 1.033, 1.783, 0.01, 1.593),
    pick('轮缘', ['平面', 'V 形槽']),
  ],
  (g, [r, R, k]) => {
    const h = -max(r, R) - 0.382
    bench(g, h, 2 * (r + R) + 0.724, 3.341)
    const wheels = [-R - 0.004, r + 0.004].map((x, i) => {
      const a = i ? R : r,
        w = k ? 1.173 : 0.708
      post(g, x, 0, h, -1.131, w / 2 + 0.104)
      const wheel = pulley(g, x, 0, 0, a - 0.139, i ? iron : orange, w, i ? 6 : 4)
      const shape = Array.from({ length: 13 }, (_, j) => [
        w * (j / 12 - 0.5),
        a + (k ? 0.093 : 0) * ((i + j) % 2 ? 1 : -1),
      ])
      turned(wheel, i ? dark : belt, 0, 0, 0, shape, a - 0.141, 96)
      return wheel
    })
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = (-t * r) / R
      },
      labels: [tag('主动轮', wheels[0], 0, 0, 0.711, -1), tag('从动轮', wheels[1], 0, 0, 0.711)],
      metric: '转速比 ' + round(r / R, 3),
    }
  },
  { presets: { 45: [1.192, 1.593, 1] }, aliases: { 32: '圆柱摩擦轮', 45: '沟槽摩擦轮' } }
)
export default [crown, roller, brush, friction]
