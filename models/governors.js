import {
  PI,
  TAU,
  cos,
  sin,
  pulley,
  sqrt,
  hypot,
  acos,
  atan2,
  min,
  xy,
  face,
  group,
  bench,
  ring,
  pin,
  arm,
  box,
  rodX,
  rodY,
  ball,
  strut,
  tube,
  orange,
  steel,
  iron,
  bright,
  dark,
  brass,
  bore,
  range,
  pick,
  model,
  tag,
  round,
} from '../lib/solid.js'
import { gearbox, bevel } from '../lib/bevel.js'
import { band } from '../lib/bands.js'
import { sweep } from '../lib/helix.js'
import { connecting } from '../lib/linkage.js'

function spindle(g, h = -2.687, top = 2.768) {
  bench(g, h, 5.996, 4.213)
  const frame = group(g)
  rodY(frame, bright, 0, (top + h) / 2, 0, 0.104, top - h)
  ring(g, dark, 0, h + 0.328, 0, 0.426, 0.119, 0.647, 0.024).rotation.x = PI / 2
  rodY(frame, iron, 0, top, 0, 0.274, 0.194)
  return frame
}
function collar(frame, y, m = iron, r = 0.326) {
  const p = group(frame, 0, y)
  ring(p, m, 0, 0, 0, r, 0.118, 0.453, 0.019).rotation.x = PI / 2
  for (const u of [-1, 1]) ring(p, bright, 0, u * 0.201, 0, r + 0.037, 0.121, 0.067, 0.012).rotation.x = PI / 2
  return p
}
const rate = range('相对转速', 0.69, 1.35, 0.01, 1, '×')
const flyballs = model(
  [161, 162, 163],
  '调速',
  '离心飞球调速器',
  '转速变化 → 套筒升降',
  '把转速调高，飞球张开，连杆提起滑套。降低转速，滑套便回落。',
  '拖动相对转速，改变飞球的平衡位置。基本型按理想圆锥摆的高度关系示意，忽略摩擦和负载。水轮机的两种形式分别用锥轮和移带选择执行方向，模型保留换向级，省略远处的闸门。',
  [rate, range('飞球臂长', 1.746, 2.452, 0.002, 2.24), pick('输出形式', ['调节滑套', '换向锥轮', '移带调速'])],
  (g, [v, L, k]) => {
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
  {
    aliases: { 161: '瓦特飞球调速器', 162: '水轮锥齿调速器', 163: '水轮移带调速器' },
    presets: { 162: [1.15, 2.24, 1], 163: [0.85, 2.24, 2] },
    keywords: '蒸汽机 离心力',
  }
)

const crossed = model(
  170,
  '调速',
  '交叉臂调速器',
  '飞球张开 → 阀杆抬升',
  '两根摆臂交叉伸到枢轴上方，经短连杆牵动调节阀杆。',
  '比较普通调速器和交叉臂的连接。飞球远离轴线时，反向伸出的短臂也会张开，两根短连杆把这种变化传给上方的阀杆。转速参数表示不同的稳定工况。',
  [rate, range('短臂长度', 0.544, 0.823, 0.003, 0.73)],
  (g, [v, L]) => {
    const f = spindle(g, -2.593, 0.382),
      a = 0.402 + 1.057 * (v - 0.69),
      h = 0.656
    rodY(f, iron, 0, 0.535, 0, 0.261, 0.416)
    const y = h + L * cos(a) + sqrt(1.21 - (L * sin(a)) ** 2)
    const rod = group(f, 0, y)
    rodY(rod, bright, 0, 0.537, 0, 0.091, 1.054)
    rodY(rod, orange, 0, 1.051, 0, 0.198, 0.098)
    for (const i of [-1, 1]) {
      const e = xy(0, h, L, PI / 2 + i * a)
      const bar = arm(f, steel, 2.601 + L, 0.421 * i, 0.152, 0.133, {
        holes: [
          [L, 0, bore],
          [0, 0, bore],
        ],
        bush: false,
        flat: true,
      })
      face(bar, e, [0, h])
      const short = connecting(f, brass, 1.1, 0.219 * i)
      face(short, e, [0, y])
      pin(f, ...e, i > 0 ? 0.112 : -0.537, i > 0 ? 0.537 : -0.112)
      ball(bar, orange, L + 2.601, 0, 0, 0.336)
    }
    pin(f, 0, h, -0.547, 0.547)
    pin(f, 0, y, -0.341, 0.341)
    return {
      move(t) {
        f.rotation.y = t * v * 2.36
      },
      labels: [tag('交叉枢轴', f, 0, h, 0.556, -1), tag('阀杆', rod, 0, 0.821, 0.116)],
    }
  }
)

const parabolic = model(
  274,
  '调速',
  '曲线导轨调速器',
  '离心运动 → 沿曲线升降',
  '飞球和小滚轮连在一起，沿弧形轨道向外上方移动。另两根连杆牵动下方滑套。',
  '弯曲导轨约束飞球的位置。模型用抛物线给出升高量与径向位移的关系，再由定长杆计算滑套高度。调节曲率可以比较同一转速下的升程。',
  [rate, range('曲率系数', 0.34, 0.65, 0.01, 0.5)],
  (g, [v, k]) => {
    const f = spindle(g, -3.591, 2.47),
      x = 0.822 + 1.584 * (v - 0.69),
      y = k * x * x - 0.319
    const Y = y - sqrt(2.444 ** 2 - (x - 0.369) ** 2)
    const slide = collar(f, Y, iron)
    for (const i of [-1, 1]) {
      const pts = Array.from({ length: 82 }, (_, j) => {
        const u = 0.449 + (1.683 * j) / 81,
          a = atan2(2 * k * u, 1)
        return [i * (u + 0.201 * sin(a)), k * u * u - 0.319 - 0.201 * cos(a), 0]
      })
      tube(f, dark, pts, 0.052)
      strut(f, iron, pts.at(-1), [0, 2.318, 0], 0.084)
      pin(f, x * i, y, -0.211, 0.687, 0.079)
      ring(f, bright, x * i, y, 0, 0.145, 0.087, 0.153, 0.011)
      const bar = connecting(f, brass, 2.444, -0.119, 0.146)
      face(bar, [i * 0.369, Y], [i * x, y])
      pin(f, i * 0.369, Y, -0.226, 0.103)
      ball(f, orange, x * i, y, 0.442, 0.293)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 1.941
      },
      labels: [tag('导轨', f, -1.604, k * 2.55 - 0.39, 0, -1), tag('滑套', slide, 0, 0, 0.377)],
    }
  }
)

const springs = model(
  287,
  '调速',
  '弹簧飞球调速器',
  '弹片外弯 → 滑套上移',
  '飞球装在弹片中间。弹片向外弯曲时，两头的直线距离缩短，下端滑套随之抬高。',
  '上端固定，下端可以沿轴滑动。示例把弹片中心线近似为正弦弧，并根据弹片总长反求高度。相对转速控制演示弯曲量，未求解真实弹性载荷。',
  [rate, range('弹片长度', 3.51, 4.92, 0.01, 4.42)],
  (g, [v, L]) => {
    const f = spindle(g, -3.716, 2.566),
      R = L * (0.061 + 0.391 * (v - 0.69)),
      Y = 2.15
    let lo = 0,
      hi = L
    for (let j = 0; j < 28; j++) {
      const h = (lo + hi) / 2
      let s = 0
      for (let i = 0; i < 80; i++) s += hypot(h, PI * R * cos(((i + 0.5) * PI) / 80)) / 80
      if (s > L) hi = h
      else lo = h
    }
    collar(f, Y, dark)
    const slider = collar(f, Y - lo, brass)
    for (let i = 0; i < 3; i++) {
      const p = group(f)
      p.rotation.y = (TAU * i) / 3
      tube(
        p,
        iron,
        Array.from({ length: 60 }, (_, j) => [0.306 + R * sin((PI * j) / 59), Y - (lo * j) / 59, 0]),
        0.062
      )
      ball(p, orange, 0.306 + R, Y - lo / 2, 0, 0.323)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 2.37
      },
      labels: [tag('弹片', f, 0.306 + R * 0.71, Y - lo / 4, 0), tag('滑套', slider, 0, 0, 0.361, -1, 1)],
      metric: '两端距离 ' + round(lo, 3),
    }
  }
)

const wings = model(
  147,
  '调速',
  '翼片阻力调速器',
  '翼片滞后 → 横梁抬高',
  '两片翼板受到空气阻力，横梁相对主轴滞后，滚子沿着端面斜坡爬升。',
  '调节相对转速，观察翼板和主轴的夹角。示例按给定角度差计算滚子高度，未模拟真实气动力。',
  [rate, range('斜坡高度', 0.421, 0.982, 0.003, 0.754)],
  (g, [v, H]) => {
    const f = spindle(g),
      u = (v - 0.69) * 1.727 + 0.118
    const wheel = gearbox(f, 0, -1.156)
    ring(wheel, dark, 0, 0, -0.189, 1.742, bore, 0.378)
    sweep(
      wheel,
      iron,
      t => {
        const a = t * TAU,
          h = 0.146 + H * sin(a) ** 2
        return [
          [0.834, 0],
          [0.834, h],
          [1.589, h],
          [1.589, 0],
        ].map(([r, z]) => [r * cos(a), r * sin(a), z])
      },
      198
    )
    const y = -1.156 + 0.146 + H * sin(u) ** 2 + 0.278
    const vane = collar(f, y + 0.391, brass)
    vane.rotation.y = -u
    for (const i of [-1, 1]) {
      rodX(vane, bright, i * 1.117, 0, 0, 0.103, 1.848)
      box(vane, orange, 2.186 * i, 0, 0, 0.763, 1.612, 0.102)
      box(vane, dark, i * 1.173, -0.178, 0, 0.137, 0.369, 0.187)
      rodX(vane, steel, i * 1.173, -0.392, 0, 0.202, 0.276)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 1.64
      },
      labels: [tag('翼片', vane, 2.17, 0.563, 0), tag('斜坡', wheel, -1.273, 0, 0.153, -1, 1)],
    }
  }
)
export default [flyballs, crossed, parabolic, springs, wings]
