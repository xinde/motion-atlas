import {
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  asin,
  deg,
  hypot,
  xy,
  place,
  face,
  range,
  pick,
  model,
  round,
  group,
  box,
  arm,
  pin,
  bore,
  ring,
  disc,
  polygon,
  slotted,
  sector,
  bench,
  post,
  pulley,
  rodY,
  tag,
  orange,
  iron,
  dark,
  steel,
  bright,
  brass,
  teal,
} from '../lib/solid.js'
import { board, pencil, trace, tickMarks } from '../lib/drawing.js'
import { connecting } from '../lib/linkage.js'

const perspective = model(
  408,
  '绘图',
  '透视会聚尺',
  '双销导向 → 远点会聚',
  '两个支脚分别沿固定销滑动。拖动相位，观察长尺的延长线怎样始终指向同一个远处的点。',
  '顶点与两枚销组成一个定角三角形。顶点沿圆弧移动，两条边的角平分线始终通过同一段弧的中点。青色的辅助线标出不同位置的尺边方向。',
  [range('销距', 1.803, 3.067, 0.004, 2.399), range('圆半径', 3.122, 6.218, 0.004, 4.222)],
  (g, [d, R]) => {
    const x = -2.182,
      h = d / 2,
      X = x + sqrt(R * R - h * h) - R
    board(g, 7.927, 5.965)
    const pins = [
      [x, -h],
      [x, h],
    ]
    const legs = pins.map(([X, Y], i) => {
      pin(g, X, Y, 0, 0.775, 0.086)
      return slotted(g, i ? steel : iron, 2.33, 0.237 + i * 0.27, 0.168, 0.122, 0.34, 2.224, 0.099, [
        [0, 0, bore],
      ])
    })
    const ruler = arm(g, orange, 5.421, 0.794, 0.169, 0.134, { holes: [[0, 0, bore]], flat: true, bush: false })
    const center = pin(g, 0, 0, 0.129, 0.898)
    tickMarks(ruler, 0.292, 0.121, 0.072, 48, 0.099)
    function state(u) {
      const theta = 0.342 * u * asin(h / R)
      return [[X + R * (1 - cos(theta)), R * sin(theta)], -theta / 2]
    }
    for (const a of [-1, -0.5, 0, 0.5, 1]) {
      const [p, q] = state(a)
      trace(g, u => xy(...p, 5.803 * u, q), 0.021, teal, 0.011, 2)
    }
    return {
      move(t) {
        const [p, a] = state(sin(t))
        place(center, p)
        place(ruler, p, a)
        legs.forEach((o, i) => face(o, p, pins[i]))
      },
      labels: [tag('定位销', g, x, h, 0.863, -1), tag('透视尺', ruler, 4.32, 0, 0.077)],
      metric: '会聚距离 ' + round(R * 2),
    }
  },
  { keywords: '远心仪 透视图 消失点' }
)
const dividers = model(
  409,
  '量具',
  '比例规',
  '双臂开合 → 尺寸缩放',
  '调整两腿交点的位置，可以让上下两对针尖以固定比例张开。',
  '两侧三角形相似。移动枢轴让两段臂长之比增大，即使张开角不变，下面两针之间的距离也会变大。把比例调回 1，可以核对两端开度。',
  [range('放大比例', 1, 3.8, 0.1, 2.3, '×'), range('张开半角', 12, 39, 1, 28, '°')],
  (g, [k, a]) => {
    const b = 4.562 / (k + 1),
      B = b * k,
      y = (B - b) / 2
    bench(g, -2.914, 5.737, 2.854)
    post(g, 0, y, -2.914, -0.934, 0.704)
    const arms = [0, 1].map(i => {
      const p = group(g, 0, y, 0.13 + i * 0.321)
      const rule = slotted(p, i ? orange : iron, 3.871, 0, 0.187, 0.128, 0.413, 3.09, 0.126, [])
      rule.position.x = 0.297 - b
      for (const side of [-1, 1]) {
        const end = side < 0 ? -b : B
        polygon(
          p,
          bright,
          [
            [end, 0],
            [end - 0.445 * side, -0.158],
            [end - 0.445 * side, 0.158],
          ],
          0,
          0.141,
          [],
          0.002
        )
      }
      ring(p, brass, 0, 0, 0.091, 0.273, bore, 0.059)
      return p
    })
    return {
      move(t) {
        const u = (0.656 + 0.344 * sin(t)) * a * deg
        arms[0].rotation.z = -PI / 2 - u
        arms[1].rotation.z = -PI / 2 + u
      },
      labels: [tag('比例枢轴', g, 0, y, 0.784, -1), tag('长臂', arms[1], B * 0.73, 0, 0.107, 1, 1)],
      metric: '长短臂比 ' + round(k) + ' ∶ 1',
    }
  }
)

const centerGauge = model(
  410,
  '量具',
  '等分划线规',
  '夹宽改变 → 中点定位',
  '两片靠尺贴住工件两边，等长的短杆把划针留在正中。',
  '不论两侧间距如何变化，两根连杆与两侧支点组成等腰三角形。顶点到两侧的横向距离恒等，因此划针始终居中。青色线为工件中心线。',
  [range('工件宽度', 1.086, 3.647, 0.001, 2.687), range('短杆长度', 2.17, 2.606, 0.004, 2.406)],
  (g, [w, L]) => {
    board(g, 6.779, 5.46)
    box(g, iron, 0, 0, 0.109, w, 4.938, 0.188)
    trace(g, t => [0, -2.345 + 4.69 * t], 0.218)
    const frame = group(g)
    box(frame, steel, 0, 0, 0.407, 5.896, 0.271, 0.172)
    tickMarks(frame, -2.628, 0.125, 0.505, 52, 0.101)
    const h = sqrt(L * L - (w / 2) ** 2)
    for (const i of [-1, 1]) {
      box(frame, dark, i * (w / 2 + 0.092), 0, 0.244, 0.171, 1.051, 0.392)
      pin(frame, (i * w) / 2, 0, 0.416, 1.166)
      const link = connecting(frame, i === 1 ? orange : steel, L, i === 1 ? 0.836 : 0.613, 0.161)
      face(link, [(i * w) / 2, 0], [0, -h])
    }
    const stylus = pencil(frame, 1.112, 0.249)
    stylus.position.y = -h
    return {
      move(t) {
        frame.position.y = h * 0.5 + 0.968 * sin(t)
      },
      labels: [tag('划针', stylus, 0, 0, 1.411, 1, 1), tag('靠尺', frame, -w / 2, 0, 1.253, -1)],
      metric: '半宽 ' + round(w / 2, 3),
    }
  }
)

const parallel = model(
  [325, 367],
  '绘图',
  '平行尺',
  '平行四边形 → 平移划线',
  '两条尺边由两根等长连杆连接。上尺沿弧线移动，却始终保持与下尺平行。',
  '刻度弧以铰点为圆心。两杆的长度和安装间距相同，连接点构成平行四边形。横向位移会随摆角变化，尺边的方向保持不变。',
  [
    range('杆长', 1.333, 2.376, 0.001, 1.936),
    range('摆动幅度', 15, 45, 1, 32, '°'),
    pick('辅助刻度', ['普通', '带刻度弧'], 1),
  ],
  (g, [L, a, arc]) => {
    const h = -1.411
    board(g, 8.019, 4.662)
    const fixed = group(g, 0, h),
      p = group(g)
    for (const v of [fixed, p]) {
      box(v, steel, 0, 0, 0.12, 4.892, 0.61, 0.222)
      tickMarks(v, -2.229, 0.292, 0.239, 49, 0.09)
    }
    const links = [-1, 1].map(i => {
      pin(fixed, 1.61 * i, 0, 0.211, 0.571)
      pin(p, 1.61 * i, 0, 0.211, 0.571)
      return place(connecting(g, i > 0 ? iron : orange, L, 0.391), [1.61 * i, h])
    })
    if (arc) sector(fixed, brass, -1.61, 0, 0.275, 0.868, 0.789, PI * 0.211, PI * 0.789, 0.061)
    return {
      move(t) {
        const phi = PI / 2 + a * deg * sin(t)
        place(p, xy(0, h, L, phi))
        links.forEach(o => (o.rotation.z = phi))
      },
      labels: [tag('活动尺', p, 0.73, 0.173, 0.234), tag('固定尺', fixed, -1.331, 0.082, 0.234, -1, 1)],
    }
  }
)

parallel.aliases = { 325: '四杆平行尺', 367: '刻度弧平行尺' }
parallel.presets = { 325: [1.936, 32, 0], 367: [1.936, 32, 1] }
const level = model(
  411,
  '量具',
  '自记测斜车',
  '滚轮行进 → 坡度记录',
  '车架随地面倾斜，悬锤仍然竖直。看悬锤相对刻度的位置怎样随坡度改变。',
  '原图利用车轮传动带动记录纸，悬锤上的笔记录高低变化。这里用刻度盘和旋转的记录轮表示测量过程，省略卷纸和换纸机构。设置坡角后，车架与轨道保持同一倾角。',
  [range('地面坡度', -24, 24, 1, 13, '°'), range('两轮轴距', 2.686, 4.09, 0.004, 3.682)],
  (g, [a, d]) => {
    const h = -3.462,
      r = d / TAU
    bench(g, h, 8.61, 3.395)
    const track = group(g),
      cart = group(track)
    track.rotation.z = a * deg
    box(track, iron, 0, -r - 0.146, 0, 8.521, 0.276, 1.724)
    for (const i of [-1, 1]) {
      const q = xy(0, 0, 2.614 * i, a * deg),
        Y = q[1] - (r + 0.281) / cos(a * deg)
      box(g, dark, q[0], (h + Y) / 2, 0, 0.237, Y - h, 0.701)
    }
    const wheels = [-1, 1].map(i => {
      const x = (i * d) / 2
      const wheel = pulley(cart, x, 0, 0, r, iron, 0.352, 5)
      const link = connecting(cart, steel, hypot(x, 2.227), -0.411)
      face(link, [x, 0], [0, 2.227])
      pin(cart, x, 0, -0.528, 0.287)
      return wheel
    })
    box(cart, dark, 0, 0, -0.421, d, 0.208, 0.18)
    sector(cart, brass, 0, 2.227, 0.203, 1.425, 1.256, -2.476, -0.668, 0.127)
    const pendulum = connecting(cart, orange, 2.056, 0.493)
    pendulum.position.y = 2.227
    pendulum.rotation.z = -PI / 2 - a * deg
    disc(pendulum, brass, 2.056, 0, 0.061, 0.255, 0.286)
    pin(cart, 0, 2.227, -0.556, 0.662)
    const recorder = pulley(cart, 0, 0.776, -0.116, 0.492, steel, 0.179, 0)
    rodY(cart, iron, 0, 0.45, -0.351, 0.075, 0.886)
    pin(cart, 0, 0.776, -0.414, 0.071)
    return {
      move(t) {
        const x = 1.216 * sin(t)
        cart.position.x = x
        wheels.forEach(w => (w.rotation.z = -x / r))
        recorder.rotation.z = (x * 2) / r
      },
      labels: [tag('悬锤', pendulum, 2.056, 0, 0.171, 1), tag('车轮', wheels[0], 0, 0, 0.188, -1)],
      metric: '轨道坡角 ' + a + '°',
    }
  }
)
export default [perspective, dividers, centerGauge, parallel, level]
