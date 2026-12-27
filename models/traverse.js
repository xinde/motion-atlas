import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  xy,
  mod,
  clamp,
  smooth,
  round,
  floor,
  abs,
  range,
  model,
  bench,
  post,
  group,
  pin,
  pulley,
  disc,
  rodX,
  ring,
  box,
  tag,
  bore,
  place,
  face,
  orange,
  iron,
  dark,
  steel,
  bright,
  brass,
  paint,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { screw, nut } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { connecting, Xguide } from '../lib/linkage.js'

// Fixed length output link with the far end constrained by a straight guide.
function traverse(g, C, h, L, maxStroke, z) {
  const rod = connecting(g, steel, L, z, 0.179)
  const slide = group(g)
  pin(slide, 0, 0, z - 0.095, z + 0.32, 0.103, -1)
  box(slide, orange, 0.136, 0, z + 0.435, 0.779, 0.473, 0.327)
  const W = 2 * maxStroke + 1.115,
    X = C[0] + L
  box(g, iron, X, C[1] - 0.36, z + 0.44, W, 0.224, 0.387)
  for (const s of [-1, 1]) {
    const H = C[1] - 0.461 - h
    box(g, dark, X + s * (W / 2 - 0.175), h + H / 2, z + 0.439, 0.298, H, 0.391)
  }
  return {
    rod,
    slide,
    set(p) {
      const q = [p[0] + sqrt(L ** 2 - (p[1] - C[1]) ** 2), C[1]]
      face(rod, p, q)
      place(slide, q)
    },
  }
}
const variable = model(
  142,
  '轮系',
  '行星变程排线机构',
  '公转与自转 → 变行程往复',
  '固定的太阳轮迫使行星轮在公转时自转。轮上的偏心销时而靠近主轴，时而远离主轴。',
  '观察滑块连续几次换向的位置。行星轮上偏心销的转动与公转速度不同，合成半径发生周期变化，适合让纱线在卷筒上逐渐改变往复范围。',
  [range('偏心半径', 0.336, 0.68, 0.004, 0.496), range('行星轮齿数', 24, 36, 2, 30, ' 齿')],
  (g, [r, N]) => {
    const n = 12,
      m = 2.74 / (n + N),
      D = 1.37,
      C = [-2.069, 0.161],
      h = -2.617
    bench(g, h, 9.831, 3.958)
    post(g, ...C, h, -1.386, 0.301)
    const disk = pulley(g, ...C, -0.641, 2.156, iron, 0.247, 6)
    gear(g, ...C, 0, n, m, dark)
    const gear2 = gear(disk, D, 0, 0.641, N, m, orange, { window: 0 })
    pin(disk, D, 0, -0.125, 0.944)
    pin(gear2, r, 0, 0.19, 0.779)
    const out = traverse(g, C, h, 4.161, D + r, 0.643)
    return {
      move(t) {
        disk.rotation.z = t
        gear2.rotation.z = meshAngle(-t, n, N)
        const point = xy(...xy(...C, D, t), r, t + gear2.rotation.z)
        out.set(point)
      },
      labels: [tag('行星轮', gear2, 0, 0, 0.39, -1), tag('排线滑块', out.slide, 0.116, 0, 1.283)],
      metric: '合成半径 ' + round(D - r, 3) + ' ~ ' + round(D + r, 3),
    }
  }
)
const screwFeed = model(
  173,
  '螺旋',
  '逐圈调幅排线器',
  '间歇调径 → 变行程往复',
  '圆盘带着一根横向丝杠旋转，每圈碰到一次挡销，螺母就沿丝杠走一小步。',
  '注意盘上小轮经过外侧挡销的瞬间。调节丝杠的转角改变偏心销半径，继而改变导杆下一次往复的行程。模型到达限位后自动反向调节。',
  [range('螺距', 0.256, 0.448, 0.004, 0.368), range('拨轮齿数', 4, 8, 1, 5, ' 齿')],
  (g, [p, n]) => {
    const C = [-1.776, 0],
      h = -2.117
    bench(g, h, 8.485, 3.828)
    post(g, ...C, h, -1.252, -0.223)
    const drive = pulley(g, ...C, -0.675, 1.647, iron, 0.397)
    const axis = lateral(drive)
    const spindle = screw(axis, steel, -0.735, 0, 0.757, 0.112, 0.191, p, 1.531)
    const pad = nut(axis, orange, -0.735, 0, 0.757, 0.112, 0.191, p, 0.354, { sides: 8, outer: 0.321 })
    disc(spindle, steel, 0, 0, -0.937, 0.146, 0.472)
    const gearEnd = group(spindle, 0, 0, 0.876)
    disc(gearEnd, dark, 0, 0, 0, 0.244, 0.223)
    for (let j = 0; j < n; j++)
      disc(gearEnd, brass, 0.283 * cos((j * TAU) / n), 0.283 * sin((j * TAU) / n), 0.098, 0.055, 0.19)
    for (const x of [-0.328, 1.351]) {
      box(drive, paint, x, 0, 0.321, 0.178, 0.31, 0.333)
      ring(drive, dark, x, 0, 0.735, 0.242, 0.198, 0.192, 0.006).rotation.y = PI / 2
    }
    post(g, C[0] + 2.089, 0, h, -0.831, 0.346)
    const yoke = group(g, 0, 0, 0.715)
    for (const i of [-1, 1]) box(yoke, steel, 0.147 * i, 0, 0, 0.084, 2.864, 0.19)
    for (const y of [-1.443, 1.443]) box(yoke, dark, 0, y, 0, 0.373, 0.124, 0.196)
    rodX(yoke, bright, 2.807, 0, 0, 0.102, 5.242)
    Xguide(g, 1.724, 0, h, 0.715)
    const central = disc(pad, brass, -0.472, 0, 0, 0.093, 0.476)
    central.rotation.y = PI / 2
    const maxSteps = Math.max(2, floor((0.394 * n) / p))
    return {
      move(t) {
        const i = floor(t / TAU) + smooth(clamp((mod(t) - TAU + 0.342) / 0.342, 0, 1))
        const f = maxSteps - abs(mod(i, 2 * maxSteps) - maxSteps)
        const a = (TAU / n) * (f - maxSteps * 0.5)
        drive.rotation.z = t
        spindle.rotation.z = a
        pad.position.z = 0.757 - (p * a) / TAU
        yoke.position.x = C[0] + pad.position.z * cos(t)
      },
      labels: [tag('拨轮', gearEnd, 0.142, 0, 0.157, -1), tag('排线杆', yoke, 2.037, 0, 0.126)],
      metric: '每次调径 ' + round(p / n, 3),
    }
  }
)

const travelling = model(
  143,
  '螺旋',
  '蜗轮往复小车',
  '连续转动 → 整架平移',
  '蜗杆带动蜗轮，连杆另一端却固定在机架上。转动的偏心销只好推着整辆小车往复移动。',
  '观察蜗轮、上方的蜗杆和下面的支架。它们作为一个整体沿长轴一起滑动。手动进度条对应蜗轮的一圈，蜗杆要转过与蜗轮齿数相同的圈数。',
  [range('偏心距', 0.347, 0.784, 0.001, 0.62), range('蜗轮齿数', 16, 26, 2, 20, ' 齿')],
  (g, [r, n]) => {
    const R = 1.041,
      b = 0.411,
      m = (2 * R) / n,
      L = 3.375,
      h = -1.976,
      X = 2.471
    bench(g, h, 8.585, 3.38)
    const axis = lateral(g)
    pin(axis, 0, R + b, -4.05, 4.089)
    for (const x of [-3.787, 3.76]) bearing(g, x, R + b, h)
    post(g, X, 0, h, -0.631, 0.88)
    const frame = group(g),
      a = lateral(frame)
    const w = gear(frame, 0, 0, 0, n, m, iron, {
      d: 0.368,
      helix: (0.368 * m) / (2 * R * b),
      width: 0.191,
      add: 0.716,
      window: 0,
    })
    pin(w, r, 0, 0.171, 0.853)
    const worm = screw(a, orange, 0, R + b, 0, b - 1.187 * m, b + 0.712 * m, m * PI, 2.638, {
      h: bore,
      phase: -PI / 2,
      width: 0.208,
      top: 0.073,
    })
    const rod = connecting(g, steel, L, 0.683)
    post(frame, 0, 0, -1.422, -0.786, 0.329)
    box(frame, dark, 0, -1.493, -0.478, 2.165, 0.239, 1.257)
    box(g, steel, 0, -1.799, -0.478, 6.526, 0.347, 1.487)
    return {
      move(t) {
        const y = r * sin(t),
          x = X - sqrt(L * L - y * y)
        frame.position.x = x - r * cos(t)
        w.rotation.z = t
        worm.rotation.z = (t - PI / 2 - PI / n) * n
        face(rod, [x, y], [X, 0])
      },
      labels: [tag('滑动蜗杆', worm, 0, 0.489, 0, -1), tag('固定铰点', g, X, 0, 0.951)],
      metric: '小车行程 ' + round(2 * r, 3),
    }
  }
)

const speed = model(
  151,
  '螺旋',
  '蜗轮双向丝杠',
  '蜗杆减速 → 对称开合',
  '蜗杆驱动中间蜗轮，左右旋向相反的两段丝杠同时带动螺母靠拢或分开。',
  '蜗杆每转一周，蜗轮只转过一个齿距。两端的螺母各自移动同样的距离，总开度改变两倍。进度条表示一次完整的开合。',
  [range('蜗轮齿数', 16, 26, 2, 18, ' 齿'), range('丝杠螺距', 0.208, 0.43, 0.002, 0.322)],
  (g, [n, p]) => {
    const R = 0.984,
      r = 0.368,
      m = (2 * R) / n,
      h = -1.747
    bench(g, h, 8.194, 4.535)
    const ax = lateral(g)
    const wheel = gear(ax, 0, 0, 0, n, m, iron, {
      d: 0.329,
      helix: (0.329 * m) / (2 * R * r),
      width: 0.192,
      add: 0.697,
    })
    const worm = screw(g, orange, 0, R + r, 0, r - 1.17 * m, r + 0.668 * m, m * PI, 2.861, {
      h: bore,
      phase: -PI / 2,
      width: 0.218,
      top: 0.058,
    })
    post(g, 0, R + r, h, -1.917, 1.617)
    pin(ax, 0, 0, -3.841, 3.84)
    const nuts = [-1, 1].map(i => {
      bearing(g, i * 3.48, 0, h)
      screw(wheel, steel, 0, 0, 1.816 * i, 0.162, 0.267, p, 2.751, { h: bore, hand: i })
      const runner = nut(ax, brass, 0, 0, 1.816 * i, 0.162, 0.267, p, 0.481, { hand: i, outer: 0.444 })
      box(runner, iron, 0, -0.873, 0, 0.61, 1.084, 0.408)
      box(g, dark, i * 1.843, -1.587, 0, 2.717, 0.317, 0.853)
      return runner
    })
    return {
      move(t) {
        const v = TAU * 1.991 * sin(t)
        wheel.rotation.z = v
        worm.rotation.z = -(v - PI / 2 - PI / n) * n
        nuts.forEach((p1, i) => (p1.position.z = (2 * i - 1) * (1.816 - (p * v) / TAU)))
      },
      labels: [tag('蜗轮', wheel, 0, 0.812, 0.154), tag('左旋螺母', nuts[0], 0, 0.359, 0, -1)],
      metric: '输入每圈开度变化 ' + round((2 * p) / n, 4),
    }
  }
)
export default [variable, screwFeed, travelling, speed]
