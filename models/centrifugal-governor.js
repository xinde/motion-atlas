import {
  PI,
  cos,
  sin,
  pulley,
  acos,
  min,
  face,
  group,
  ring,
  pin,
  arm,
  box,
  rodX,
  rodY,
  ball,
  orange,
  steel,
  iron,
  bright,
  dark,
  brass,
  range,
  pick,
  model,
  tag,
  round,
} from '../lib/solid.js'
import { gearbox, bevel } from '../lib/bevel.js'
import { band } from '../lib/bands.js'
import { rate, spindle, collar } from '../lib/assemblies/governor-spindle.js'

export default model({
  refs: [161, 162, 163],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['调速与稳速'],
    scene: ['发动机', '工业传动'],
    also: ['连杆'],
  },
  title: '离心飞球调速器',
  type: '转速变化 → 套筒升降',
  desc: '把转速调高，飞球张开，连杆提起滑套。降低转速，滑套便回落。',
  detail:
    '拖动相对转速，改变飞球的平衡位置。基本型按理想圆锥摆的高度关系示意，忽略摩擦和负载。水轮机的两种形式分别用锥轮和移带选择执行方向，模型保留换向级，省略远处的闸门。',
  english: {
    title: 'Centrifugal governor',
    summary:
      'Increase the speed and the balls swing outward, lifting the sleeve through links. Slow down and the sleeve drops.',
    detail:
      'Change the speed to move the balls to a new equilibrium. The basic model uses the height of an ideal conical pendulum and ignores friction and load. The water wheel governors use bevel gears or a belt shift to reverse the adjustment. The model shows the reversing stage and omits the distant sluice gate.',
    aliases: { 161: 'Watt’s governor', 162: 'Water wheel gear governor', 163: 'Belt-shifting governor' },
    keywords: 'steam engine|flyball governor|centrifugal force',
  },
  controls: [
    rate,
    range('飞球臂长', 1.746, 2.452, 0.002, 2.24),
    pick('输出形式', ['调节滑套', '换向锥轮', '移带调速']),
  ],
  aliases: { 161: '瓦特飞球调速器', 162: '水轮锥齿调速器', 163: '水轮移带调速器' },
  presets: { 162: [1.15, 2.24, 1], 163: [0.85, 2.24, 2] },
  keywords: '蒸汽机 离心力',
  build(g, [v, L, k]) {
    const h = k ? -4.325 : -2.763,
      Y = 1.921
    const f = spindle(g, h, Y + 0.51)
    const A = acos(min(0.943, 0.637 / v ** 2)),
      R = L * 0.616,
      y = Y - 2 * R * cos(A),
      U = collar(f, Y, dark),
      S = collar(f, y, iron)
    const balls = [-1, 1].map(i => {
      const u = i * 0.388
      rodX(U, steel, u * 0.743, 0, 0, 0.12, 0.388)
      rodX(S, steel, u * 0.743, 0, 0, 0.12, 0.388)
      const B = [u + i * R * sin(A), Y - R * cos(A)]
      const link = arm(f, steel, L, 0.206, 0.129, 0.116, { holes: [], flat: true })
      face(link, [u, Y], B)
      const q = arm(f, brass, R, -0.064, 0.121, 0.093, { holes: [], flat: true })
      face(q, [u, y], B)
      for (const [x, Y] of [[u, U.position.y], [u, y], B]) pin(f, x, Y, -0.139, 0.301, 0.073)
      return ball(link, orange, L, 0, 0, 0.302)
    })
    let extra = () => {}
    if (k === 1) {
      const housing = group(g, 0, -2.438, 0)
      const out = group(housing)
      out.rotation.y = PI / 2
      const n = 16,
        m = 0.086
      const horizontal = bevel(out, n, n, m, steel)
      const ends = [-1, 1].map(i => {
        const a = group(housing)
        a.rotation.x = (-i * PI) / 2
        return bevel(a, n, n, m, iron)
      })
      rodX(housing, bright, 1.476, 0, 0, 0.091, 2.296)
      box(g, dark, 2.233, -3.455, 0, 0.342, 1.737, 0.378)
      ring(housing, iron, 2.233, 0, 0, 0.242, 0.113, 0.491).rotation.y = PI / 2
      const side = v > 1.06 ? 1 : v < 0.94 ? -1 : 0
      collar(f, -2.438 + side * 0.19, orange, 0.175)
      extra = t => {
        horizontal.rotation.z = t * side
        ends[0].rotation.z = PI / n - t * side
        ends[1].rotation.z = PI / n - t * side
      }
    } else if (k === 2) {
      const axis = gearbox(g, 0, -2.611),
        dir = v > 1.06 ? -1 : v < 0.94 ? 1 : 0
      const rolls = [-1, 0, 1].map(i => pulley(axis, 0, 0, i * 0.54, 0.526, i ? iron : dark, 0.424, 0))
      rodY(g, bright, 2.086, -2.776, 0, 0.11, 3.078)
      const out = pulley(axis, 2.086, 0, 0, 0.433, orange, 1.682, 0)
      band(
        axis,
        [
          [0, 0, 0.526],
          [2.086, 0, 0.433],
        ],
        dir * 0.54,
        0.218
      )
      extra = t => {
        rolls[0].rotation.z = rolls[2].rotation.z = t
        out.rotation.z = dir ? (t * 0.526) / 0.433 : 0
      }
    } else {
      const link = ring(g, brass, 0, y - 0.324, 0, 0.424, 0.16, 0.112, 0.008)
      link.rotation.x = PI / 2
      box(g, iron, -0.979, y - 0.324, 0, 1.162, 0.081, 0.139)
      rodY(g, dark, -1.47, (h + y - 0.324) / 2, 0, 0.102, y - h - 0.324)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 2.42
        extra(f.rotation.y)
      },
      labels: [tag('飞球', balls[0], 0, 0, 0, -1), tag('滑套', S, 0.276, 0, 0.147, 1, 1)],
      metric: '摆臂倾角 ' + round((A * 180) / PI, 1) + '°',
    }
  },
})
