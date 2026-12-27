import {
  PI,
  sin,
  cos,
  atan2,
  xy,
  face,
  place,
  group,
  bench,
  post,
  pin,
  pulley,
  slotted,
  arm,
  box,
  rodY,
  rodX,
  ring,
  bore,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  bright,
  dark,
  brass,
} from '../lib/solid.js'
import { Xguide, connecting } from '../lib/linkage.js'
import { board, tickMarks } from '../lib/drawing.js'

const double = model(
  348,
  '连杆',
  '十字槽倍频机构',
  '每圈旋转 → 两次往复',
  '两只滑销分别沿一对垂直槽移动，销间距保持不变。连杆的中点在圆盘转一圈时绕行两圈。',
  '两根互相垂直的槽始终与同一根竖杆相交。竖杆中点的高度按输入转角的两倍变化。前方另设横槽提取竖直分量，展示针杆的上下运动。',
  [range('滑销间距', 0.754, 1.604, 0.005, 1.304), range('圆盘半径', 1.827, 2.331, 0.003, 1.974)],
  (g, [L, R]) => {
    const h = -2.771
    bench(g, h, 6.641, 4.334)
    post(g, 0, 0, h, -1.366, -0.584, 0.104, 0.31, 0.36, 0)
    const rotor = pulley(g, 0, 0, -0.716, R, iron, 0.313, 0)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const c = group(rotor)
        c.rotation.z = (i < 0 ? PI : 0) + (j < 0 ? PI / 2 : 0)
        for (let a = 0; a < 2; a++) {
          place(
            box(
              c,
              steel,
              a ? 0.155 : R * 0.468,
              a ? R * 0.468 : 0.155,
              0.351,
              a ? 0.075 : R * 0.764,
              a ? R * 0.764 : 0.075,
              0.373,
              0.012
            ),
            a ? [0.155, R * 0.468] : [R * 0.468, 0.155]
          )
        }
      }
    const link = connecting(g, orange, L, 0.243, 0.172, {
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [L / 2, 0, 0.106],
      ],
      flat: true,
    })
    for (const d of [0, L]) pin(link, d, 0, -0.683, 0.104)
    pin(link, L / 2, 0, -0.13, 0.798, 0.087)
    const cross = group(g)
    place(slotted(cross, steel, 2.021, 0.792, 0.22, 0.176, 0.1, 1.921, 0.101, []), [-1.0105, 0])
    rodY(cross, bright, 0, 1.268, 0.789, 0.103, 2.168)
    ring(g, iron, 0, 1.338, 0.793, 0.232, 0.119, 0.329).rotation.x = PI / 2
    box(g, dark, 1.549, (h + 1.371) / 2, 0.793, 0.227, 1.371 - h, 0.306)
    box(g, steel, 0.892, 1.339, 0.793, 1.417, 0.184, 0.282)
    return {
      move(t) {
        const x = L * sin(t) * cos(t),
          y = (-L * cos(2 * t)) / 2
        rotor.rotation.z = t
        place(link, [x, y - L / 2], PI / 2)
        cross.position.y = y
      },
      labels: [tag('双销连杆', link, 0.364, 0, 0.093, -1), tag('升降杆', cross, 0, 1.685, 0.811)],
      metric: '每圈 2 个周期 · 行程 ' + round(L, 3),
    }
  },
  { keywords: '缝纫机 提频 平面十字槽' }
)

const ruler = model(
  349,
  '绘图',
  '折臂平行尺',
  '中杆平移 → 平行开合',
  '上下两条尺分别连到中间杆。推动中杆，两侧折臂一起开合，尺边保持平行。',
  '每侧的上、下连杆等长。两条尺的横向偏移大小相同，方向相反，因而尺的两端也能对齐。试着改变短杆长度，观察最大开度。',
  [range('短杆长度', 1.058, 1.628, 0.005, 1.318), range('折臂角度', 27, 62, 1, 49, '°')],
  (g, [L, a]) => {
    board(g, 7.891, 4.971)
    const y = -1.568
    const rulers = [0, 1].map(() => {
      const p = group(g, 0, y, 0.14)
      box(p, iron, 0.373, 0, 0, 5.754, 0.461, 0.211)
      tickMarks(p, -2.224, 0.188, 0.113, 54, 0.092)
      for (const s of [-1, 1]) pin(p, 1.465 * s, 0, 0.088, 0.729)
      return p
    })
    const rocker = connecting(g, brass, 2.93, 0.821)
    for (const x of [0, 2.93]) pin(rocker, x, 0, -0.561, 0.116)
    const l = Array.from({ length: 4 }, (_, j) =>
      connecting(g, j < 2 ? orange : steel, L, 0.359 + 0.24 * (j >> 1))
    )
    return {
      move(t) {
        const u = ((a * PI) / 180) * (0.853 + 0.147 * sin(t)),
          dx = L * cos(u),
          dy = L * sin(u)
        rulers[1].position.y = y + 2 * dy
        place(rocker, [-1.465 + dx, y + dy])
        for (const [i, o] of l.entries()) {
          const x = (i % 2 ? 1 : -1) * 1.465
          face(o, [x, i < 2 ? y : y + 2 * dy], [x + dx, y + dy])
        }
      },
      labels: [tag('中间杆', rocker, 1.44, 0, 0.116), tag('活动尺', rulers[1], -0.917, 0, 0.122, -1)],
    }
  }
)

const traverse = model(
  350,
  '连杆',
  '双槽摆杆平移',
  '导销移动 → 滑座横移',
  '上端销固定，下端销沿直线走。摆杆中间的支点装在滑座上，因此滑座也会平移。',
  '两条槽让上下两端的销都能改变到中间支点的距离。上下销距支点导轨的高度决定了位移比。把上销和导轨错层，能从侧面观察两者互不干涉。',
  [range('上销高度', 0.741, 1.459, 0.002, 1.113), range('输入半程', 0.632, 1.652, 0.005, 1.292)],
  (g, [h, s]) => {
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
  }
)
const seesaw = model(
  363,
  '连杆',
  '跷跷板',
  '一端升高 → 另一端降低',
  '最简单的双臂杠杆。改变支点的位置，两侧移动的距离就不一样。',
  '梁上各点绕同一条轴摆动。离支点越远，扫过的弧长越大。这里按规定的摆角运动，忽略乘坐者质量和重力平衡。',
  [range('支点位置', 32, 68, 1, 50, '%'), range('最大摆角', 6, 26, 1, 18, '°')],
  (g, [v, a]) => {
    const L = 6.331,
      x = (L * v) / 100,
      H = -2.328
    bench(g, H, 7.895)
    post(g, 0, 0, H, -0.558, 0.587, 0.14, 0.487, 0.494)
    const frame = arm(g, steel, L, 0.178, 0.24, 0.371, { holes: [[x, 0, 0.159]], flat: true, bush: false })
    for (const i of [0, 1]) {
      const X = i * L + (i ? -0.427 : 0.427)
      box(frame, orange, X, 0.277, 0, 1.102, 0.201, 0.897)
      box(frame, dark, i * L, 0.582, 0, 0.15, 0.672, 0.849)
    }
    return {
      move(t) {
        const u = ((a * PI) / 180) * sin(t)
        place(frame, xy(0, 0, -x, u), u)
      },
      labels: [tag('支点', g, 0, 0, 0.657, -1, 1), tag('杠杆', frame, L - 0.926, 0.115, 0.197)],
      metric: '力臂比 ' + round(v / (100 - v), 3),
    }
  }
)
export default [double, ruler, traverse, seesaw]
