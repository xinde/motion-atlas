import {
  PI,
  TAU,
  sin,
  cos,
  acos,
  abs,
  sqrt,
  mod,
  xy,
  place,
  face,
  group,
  bench,
  post,
  pin,
  pulley,
  disc,
  ring,
  box,
  coil,
  polygon,
  mat,
  tag,
  range,
  pick,
  round,
  model,
  steel,
  brass,
  orange,
  dark,
  iron,
  teal,
  paint,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { band } from '../lib/bands.js'
import { gear } from '../lib/gears.js'

import { gantry } from '../lib/hoist.js'

const wood = mat(0xc18c5b, 0.176, 0.526)
function blade(g, l, h, z, m = iron) {
  const pts = [
    [0, h],
    [0, 0],
  ]
  const n = Math.floor(l / 0.119)
  for (let i = 0; i < n; i++) pts.push([((i + 0.73) * l) / n, -0.092], [((i + 1) * l) / n, 0])
  pts.push([l, h])
  return polygon(g, m, pts, z, 0.081, [], 0.005)
}
const pendulum = model(
  378,
  '加工',
  '摆动式横锯',
  '摆杆运动 → 锯片往复',
  '两根吊杆让锯框近似水平地来回移动，靠摆动反复锯过下方工件。',
  '吊杆摆到最低点时，锯片离工件最近。这里用等长吊杆演示摇摆锯框的轨迹，锯片与圆木之间保留观察间隙，省略原图的配重、绳组和材料移除。',
  [range('摆幅', 8, 26, 1, 18, '°'), range('吊杆长度', 2.044, 3.628, 0.003, 2.941)],
  (g, [a, L]) => {
    const Y = 1.274,
      h = Y - L - 1.929
    gantry(g, 7.134, Y + 0.364, h, 3.759, -1.328)
    const carriage = group(g)
    const links = [-1, 1].map(i => {
      const x = i * 1.688
      box(g, iron, x, Y + 0.099, -1.091, 0.316, 0.557, 0.629)
      pin(g, x, Y, -1.038, 0.686)
      const link = connecting(g, orange, L, 0.312)
      pin(carriage, x, 0, -0.352, 0.496)
      box(carriage, dark, x, -0.261, 0, 0.193, 0.731, 0.143)
      return { x, link }
    })
    box(carriage, steel, 0, 0, -0.145, 3.62, 0.166, 0.165)
    blade(carriage, 3.547, 0.192, 0).position.set(-1.766, -0.621, 0)
    disc(g, wood, 0, h + 0.571, 0, 0.566, 2.331)
    for (const r of [0.18, 0.36]) ring(g, brass, 0, h + 0.571, 1.171, r, r - 0.023, 0.014, 0.005)
    return {
      move(t) {
        const v = -PI / 2 + ((a * PI) / 180) * sin(t)
        links.forEach(({ x, link }) => place(link, [x, Y], v))
        place(carriage, xy(0, Y, L, v))
      },
      labels: [tag('摆杆', links[0].link, 1.455, 0, 0.084, -1), tag('锯片', carriage, 0.853, -0.516, 0.047)],
      metric: '横向行程 ' + round(2 * L * sin((a * PI) / 180)),
    }
  }
)

const saw = model(
  392,
  '加工',
  '弹簧张紧曲线锯',
  '曲柄旋转 → 锯片上下往复',
  '曲柄通过连杆拉动竖直锯片，顶部弹簧在整个行程中保持张力。',
  '把曲柄转到下止点，弹簧伸得最长。工作台中部专门留了一条通槽，让锯片在上下行程中自由通过。',
  [range('曲柄半径', 0.304, 0.623, 0.001, 0.503), range('连杆长度', 1.741, 2.245, 0.003, 1.948)],
  (g, [r, L]) => {
    const y = -2.12,
      h = -3.388,
      H = y + L + 3.832
    bench(g, h, 4.836, 3.347)
    const crank = crankDisk(g, [0, y], r, h, -0.411, 0.984)
    const rod = connecting(g, steel, L, 0.397)
    const moving = group(g)
    pin(moving, 0, 0, 0.271, 0.836)
    for (const s of [0, 2.432]) box(moving, iron, 0, s, 0.702, 0.512, 0.212, 0.215)
    const tooth = blade(moving, 2.409, 0.142, 0.713)
    tooth.rotation.z = PI / 2
    tooth.position.x = 0.054
    for (const i of [-1, 1]) {
      box(g, dark, i * 1.263, 0.95, 0.314, 2.068, 0.166, 1.817)
      box(g, iron, i * 1.771, -1.219, 0.137, 0.249, 4.333, 0.647)
    }
    box(g, paint, -1.644, (H + h) / 2, -0.571, 0.268, H - h, 0.427)
    box(g, iron, -0.776, H, 0.003, 2.064, 0.236, 1.642)
    const spring = coil(g, brass, [0, H - 1, 0.711], [0, H - 0.134, 0.711], 0.113, 0.018, 12)
    return {
      move(t) {
        const P = xy(0, y, r, t),
          Y = P[1] + sqrt(L * L - P[0] ** 2)
        crank.rotation.z = t
        face(rod, P, [0, Y])
        moving.position.y = Y
        spring.join([0, Y + 2.584, 0.711], [0, H - 0.181, 0.711])
      },
      labels: [tag('张紧簧', g, 0, H - 0.481, 0.75, -1), tag('锯片', moving, 0, 1.504, 0.788)],
      metric: '锯程 ' + round(2 * r),
    }
  }
)

const finish = model(
  383,
  '加工',
  '织物整理辊',
  '放卷 → 整理与收卷',
  '布从一卷送到另一卷，中间的工作辊与布面接触。改变中间辊的表面和转速，比较相对运动。',
  '每根辊轴的方向取决于布料从哪一侧经过。这里采用连续布带，假设两只卷辊线速度相同。中间辊可有不同表面速度，实际速比由工艺决定。',
  [pick('整理表面', ['光面', '刷条']), range('工作辊速比', 0.56, 1.9, 0.01, 1.25, '×')],
  (g, [k, q]) => {
    const L = 1.846,
      r = 0.724,
      R = 0.867,
      h = -2.981
    bench(g, h, 4.737, 4.543)
    const rows = [
      [0, -L, r],
      [0.086, 0, -R],
      [0, L, r],
    ]
    const parts = rows.map(([x, y, r], i) => {
      post(g, x, y, h, -1.773 - i * 0.115, 1.376)
      const p = pulley(g, x, y, 0, abs(r) - (k && i === 1 ? 0.101 : 0), i === 1 ? orange : steel, 2.197, 0)
      if (i === 1 && k)
        for (let j = 0; j < 28; j++) {
          const a = (j * TAU) / 28
          place(box(p, iron, 0, 0, 0, 0.115, 0.055, 2.133, 0.013), xy(0, 0, R - 0.064, a), a)
        }
      return p
    })
    for (const s of [-1, 1]) box(g, paint, s * 1.907, -0.456, -1.344, 0.23, 5.053, 0.22)
    band(g, rows, 0, 1.848, 0.032, null, teal, false)
    return {
      move(t) {
        parts.forEach((o, i) => (o.rotation.z = i === 1 ? (-q * t * r) / R : t))
      },
      labels: [tag('整理辊', parts[1], 0, 0, 1.164), tag('布卷', parts[2], 0, 0, 1.171, -1)],
    }
  }
)

const feed = model(
  388,
  '加工',
  '刨床夹辊送料',
  '双辊反转 → 板材平移',
  '下辊支承工件，上方的齿形辊带动板材前进。上下辊反向旋转，接触面的速度方向相同。',
  '调整板厚时上辊抬升，板材仍贴在下辊面上。一个周期演示前进与退回，模型按理想接触半径示意，不模拟压痕和材料切削。',
  [range('板厚', 0.226, 0.817, 0.003, 0.4), range('进给半程', 0.515, 1.628, 0.003, 1.286)],
  (g, [w, d]) => {
    const R = 1.024,
      r = 0.762,
      y = -1.134,
      h = -2.529,
      Y = y + R + w + r + 0.019
    bench(g, h, 7.386, 4.39)
    for (const [a, z] of [
      [y, -1.619],
      [Y, -1.927],
    ])
      post(g, 0, a, h, z, 1.723)
    const lower = pulley(g, 0, y, 0, R, iron, 2.479, 6)
    const n = 23,
      m = (2 * r) / (n + 1.78)
    const upper = gear(g, 0, Y, 0, n, m, orange, { d: 2.329, window: 6 })
    const piece = box(g, wood, 0, y + R + w / 2 + 0.007, 0, 5.842, w, 1.906)
    for (const s of [-1, 1]) box(g, dark, s * 2.631, (y + h) * 0.5 + 0.207, 0, 0.387, y - h + 0.441, 0.723)
    return {
      move(t) {
        const x = d * sin(t)
        lower.rotation.z = -x / R
        upper.rotation.z = x / r
        piece.position.x = x
      },
      labels: [tag('送料齿辊', upper, 0, 0, 1.347), tag('板材', piece, -1.823, 0, 0.973, -1, 1)],
      metric: '总行程 ' + round(d * 2),
    }
  }
)

const jack = model(
  389,
  '间歇',
  '双爪棘齿千斤顶',
  '手柄往复 → 逐级提升',
  '偏心轮带着下爪顶起齿条，固定在框架上的上爪负责在手柄回程时托住齿条。',
  '工作爪退回时沿齿背让位，止动爪则保持高度。模型用径向滑爪表示爪尖的接触，升完指定格数后倒序回到初始位置。',
  [range('每级高度', 0.238, 0.334, 0.003, 0.298), range('提升格数', 2, 6, 1, 4, ' 格')],
  (g, [p, n]) => {
    const h = -3.612
    bench(g, h, 5.864, 3.149)
    const pts = [
      [-0.386, -7 * p],
      [0.046, -7 * p],
    ]
    for (let j = -7; j < 7; j++) pts.push([0.271, j * p], [0.046, (j + 0.991) * p])
    pts.push([-0.386, 7 * p])
    const bar = group(g)
    polygon(bar, iron, pts, 0, 0.468, [], 0.003)
    box(bar, dark, -0.016, 7 * p + 0.121, 0, 1.042, 0.251, 0.996)
    box(g, paint, -0.557, -1.382, 0, 0.318, 4.455, 0.659)
    post(g, 1.142, 0, h, -1.234, -0.202)
    const crank = pulley(g, 1.142, 0, -0.553, 0.553, orange, 0.387, 4)
    const grips = [0, 1].map(i => box(g, i ? brass : steel, 0.619, 0, 0.062, 1.059, 0.082, 0.279))
    box(g, dark, 1.134, 0.922, -0.218, 0.244, 0.701, 0.151)
    box(g, iron, 1.134, 0.855, -0.121, 0.207, 0.759, 0.078)
    disc(crank, orange, -0.356, 0, 0.266, 0.079, 0.261)
    return {
      move(t) {
        const u = (n * acos(cos(t))) / PI,
          q = mod(u, 1),
          a = 0.5 - 0.5 * cos(TAU * q),
          s = Math.min(1, 2 * q),
          f = 0.5 - 0.5 * cos(PI * s)
        crank.rotation.z = u * TAU
        bar.position.y = (Math.floor(u) + f - n / 2) * p
        grips.forEach((o, i) => {
          o.position.y = (i ? 3 : a) * p - 0.055 - ((n % 2) * p) / 2
          const fraction = mod(o.position.y - bar.position.y - 0.048, p) / p
          o.position.x = 0.599 + 0.226 * (1 - (fraction + 0.094 / p >= 1 ? 0 : fraction))
        })
      },
      labels: [tag('止动爪', grips[1], -0.181, 0, 0.241), tag('齿条', bar, -0.148, 1.115, 0.261, -1)],
      metric: '总提升 ' + round(n * p),
    }
  }
)
export default [pendulum, saw, finish, feed, jack]
