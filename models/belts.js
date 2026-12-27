import {
  PI,
  TAU,
  deg,
  cos,
  sin,
  max,
  model,
  range,
  pick,
  round,
  group,
  bench,
  post,
  pulley,
  arm,
  pin,
  bore,
  ring,
  box,
  disc,
  sector,
  turned,
  tag,
  steel,
  orange,
  iron,
  brass,
  dark,
  belt,
} from '../lib/solid.js'
import { band, cord, routing } from '../lib/bands.js'

const belts = model(
  [1, 2],
  '带传动',
  '带传动机构',
  '旋转运动 → 带轮旋转',
  '带轮靠张紧的皮带传递动力。切换平带与交叉带，观察从动轮转向。',
  '皮带不打滑时，两轮外缘的线速度相同。主动轮转一圈会送出一个圆周长的皮带。交叉绕法让皮带在另一只轮子上反向绕行，两段带在交叉处前后错开。',
  [
    range('主动轮半径', 0.59, 1.55, 0.01, 0.79),
    range('从动轮半径', 0.75, 1.68, 0.01, 1.48),
    pick('绕带方式', ['开口带', '交叉带']),
  ],
  (g, [r, R, cross]) => {
    const d = 4.256,
      x = (R - r - d) / 2,
      X = x + d,
      h = -max(r, R) - 0.398
    bench(g, h, d + r + R + 0.657)
    for (const a of [x, X]) post(g, a, 0, h, -0.786, 0.384)
    const out = pulley(g, x, 0, 0, R, iron, 0.534),
      drive = pulley(g, X, 0, 0, r, orange, 0.534, 5)
    band(
      g,
      [
        [x, 0, R],
        [X, 0, cross ? -r : r],
      ],
      0,
      cross ? 0.219 : 0.364,
      0.073,
      cross ? (i, u) => (i ? 1 : -1) * 0.249 * sin(PI * u) ** 2 : null
    )
    return {
      move(t) {
        out.rotation.z = ((t * r) / R) * (cross ? -1 : 1)
        drive.rotation.z = t
      },
      labels: [tag('主动轮', drive, 0, 0, 0.494), tag('从动轮', out, 0, 0, 0.494, -1)],
      metric: (cross ? '反向' : '同向') + ' · 转速比 ' + round(r / R, 3),
    }
  },
  {
    legacy: 9,
    angle: 45,
    aliases: { 1: '开口带传动', 2: '交叉带传动' },
    presets: { 2: [1.16, 1.16, 1] },
    keywords: '皮带 带轮 同向 反向',
  }
)

const tension = model(
  5,
  '带传动',
  '活动张紧轮',
  '压紧带面 → 接通传动',
  '中间的张紧轮压向皮带，增大两端带轮的包角。把压入量归零，观察从动轮停下。',
  '张紧轮从带背面压入，方向与两端带轮相反。松开时示意带面与主动轮打滑。这里直接比较接合和松开两种工况，忽略带的弹性伸长和滑转过渡。',
  [range('压入量', 0, 0.85, 0.01, 0.54), range('张紧轮半径', 0.34, 0.56, 0.01, 0.42)],
  (g, [lift, r]) => {
    const R = 1.067,
      y = -R - r - 0.069 + lift - (lift ? 0 : 0.091),
      h = -2.772
    bench(g, h, 7.54, 3.216)
    const wheels = [-2.345, 2.345].map((x, i) => {
      post(g, x, 0, h, -0.832, 0.366)
      return pulley(g, x, 0, 0, R, i ? iron : orange, 0.493)
    })
    const x0 = -1.045
    post(g, x0, -1.95, h, -1.236, 0.361, 0.104, 0.195, 0.246)
    const lever = arm(g, steel, Math.hypot(x0, y + 1.95), -0.642, 0.195, 0.164)
    lever.position.set(x0, -1.95, -0.642)
    lever.rotation.z = Math.atan2(y + 1.95, -x0)
    pin(g, 0, y, -0.763, 0.346)
    const tensioner = pulley(g, 0, y, 0, r, brass, 0.486, 0)
    band(g, [[-2.345, 0, R], ...(lift ? [[0, y, -r]] : []), [2.345, 0, R]])
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = lift ? t : 0
        tensioner.rotation.z = lift ? (-t * R) / r : 0
      },
      labels: [tag('张紧轮', tensioner, 0, 0, 0.389, -1, 1), tag('从动轮', wheels[1], 0, 0, 0.45)],
      metric: lift ? '传动已接合' : '松开 · 空转',
    }
  }
)

const segment = model(
  6,
  '带传动',
  '扇形摇臂带轮',
  '往复摆动 → 双轮摆转',
  '摇动上面的手柄，固定在扇形轮两端的带子一收一放，带动下方两轮往复转动。',
  '带子的两支交叉，摇臂向一个方向转动时，两个小轮一起向另一个方向转动。改变小轮半径，可以看见相同长度的带子带来了不同的摆角。',
  [range('手柄摆幅', 8, 31, 1, 21, '°'), range('小轮半径', 0.47, 0.75, 0.01, 0.58)],
  (g, [a, r]) => {
    const R = 1.186,
      y = 1.47,
      b = -1.169,
      h = -2.269,
      x = 1.97
    bench(g, h, 6.062, 3.018)
    post(g, 0, y, h, -1.035, 0.331)
    const head = group(g, 0, y, 0)
    sector(head, orange, 0, 0, 0, R - 0.009, R - 0.186, -PI, 0, 0.438, 0.009)
    const hand = arm(head, steel, 4.25, 0, 0.166, 0.193, { holes: [[2.125, 0, bore]], bush: false, flat: true })
    hand.position.x = -2.125
    box(head, orange, 0, -0.649, 0, 0.178, 0.931, 0.239)
    const rolls = [-x, x].map(X => {
      post(g, X, b, h, -0.871, 0.333)
      return pulley(g, X, b, 0, r, iron, 0.481, 4)
    })
    const R0 = R + 0.055
    const v = routing([
      [0, y, R0],
      [x, b, -r - 0.055],
      [-x, b, -r - 0.055],
    ])
    const wire = cord(g, belt, 0.043, 184)
    for (const side of [-1, 1])
      disc(head, brass, side * (R - 0.069) * cos(0.206), -(R - 0.069) * sin(0.206), 0, 0.074, 0.472, 24)
    return {
      move(t) {
        const u = a * deg * sin(t)
        head.rotation.z = u
        rolls.forEach(o => (o.rotation.z = (-u * R) / r))
        wire.setPath(f => [
          ...v.point(f * (v.L - (PI + 0.412) * R0) + (v.parts[0].length + (PI + 0.412) * R0) * 0.5 + u * R0),
          0.105 * sin(TAU * f),
        ])
      },
      labels: [tag('扇形轮', head, 0, -1.088, 0.227, -1), tag('带轮', rolls[1], 0, 0, 0.386)],
      metric: '小轮半摆角 ' + round((a * R) / r, 1) + '°',
    }
  }
)

const steps = model(
  [8, 9, 10],
  '带传动',
  '变速带轮',
  '移动皮带 → 改变速比',
  '沿轴向挪动皮带，两个接触圆会一大一小地变化。可比较逐档和连续变速。',
  '阶梯轮给出离散的传动比，直锥轮可以连续调节。弧锥轮采用弯曲母线，带位相同，接触半径随之改变。这里按理想接触圆演示，带宽和预紧量已简化。',
  [
    pick('轮廓', ['阶梯', '直锥', '弧锥']),
    range('带位', 0, 100, 1, 33, '%'),
    range('半径差', 0.32, 0.94, 0.01, 0.73),
  ],
  (g, [mode, pos, d]) => {
    const h = -1.928,
      l = 1.31,
      x = 1.922,
      u = mode ? pos / 100 : Math.round(pos * 0.03) / 3
    const radius = f => 0.994 + d * (mode === 2 ? f ** 1.69 - 0.5 : f - 0.5)
    const R = radius(u),
      r = radius(1 - u)
    bench(g, h, 7.63, 4.426)
    const wheels = [-x, x].map((X, i) => {
      post(g, X, 0, h, -1.738, l + 0.13)
      const p = group(g, X, 0, 0),
        s = [],
        rad = v => radius(i ? 1 - v : v)
      if (mode) {
        for (let k = 0; k <= 42; k++) s.push([((k / 42) * 2 - 1) * l, rad(k / 42)])
      } else
        for (let k = 0; k < 4; k++) {
          const a = l * (k * 0.5 - 1),
            R = rad(k / 3)
          s.push([a, R], [a + l * 0.5, R])
        }
      turned(p, i ? iron : orange, 0, 0, 0, s)
      ring(p, dark, 0, 0, l + 0.026, 0.288, bore, 0.052, 0.009)
      disc(p, i ? orange : dark, rad(1) * 0.729, 0, l + 0.014, 0.065, 0.033, 24)
      for (const [k, r] of s)
        if (
          mode &&
          k !== -l &&
          k !== l &&
          Math.abs((k * 42) / (2 * l) - Math.round((k * 42) / (2 * l))) < 0.001
        )
          ring(p, i ? steel : brass, 0, 0, k, r + 0.005, r - 0.005, 0.009, 0.002)
      return p
    })
    const q = mode ? Math.max(0.041, Math.min(0.959, u)) : u * 0.75 + 0.125
    const z = l * (q * 2 - 1)
    const a = mode ? radius(q) : R,
      b = mode ? radius(1 - q) : r
    band(
      g,
      [
        [-x, 0, a + (mode ? 0.036 : 0)],
        [x, 0, b + (mode ? 0.036 : 0)],
      ],
      z,
      mode ? 0.115 : 0.31,
      0.062
    )
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = (t * a) / b
      },
      labels: [tag('主动轮', wheels[0], 0, 0, l + 0.178, -1), tag('从动轮', wheels[1], 0, 0, l + 0.178)],
      metric: (mode ? '无级变速' : '第 ' + (1 + u * 3) + ' 档') + ' · 转速比 ' + round(a / b, 3),
    }
  },
  {
    aliases: { 8: '阶梯带轮', 9: '直锥带轮', 10: '曲母线带轮' },
    presets: { 9: [1, 62, 0.73], 10: [2, 61, 0.83] },
    keywords: '塔轮 锥形皮带轮',
  }
)

const double = model(
  60,
  '带传动',
  '双带快慢换挡',
  '横移皮带 → 两档转速',
  '两条带分别落在空套轮和固定轮上。只有连到固定轮的那一条会驱动输出轴。',
  '从侧面观察右轴，最前和最后两只轮可以空转，中间两只与轴一起旋转。换挡时一条带移入空套轮，另一条带正好接上固定轮，输入轴保持原速。',
  [pick('挡位', ['慢挡', '快挡']), range('小轮半径', 0.48, 0.89, 0.01, 0.68)],
  (g, [fast, r]) => {
    const R = 1.18,
      y = -1.625
    bench(g, y, 6.942, 4.124)
    const A = group(g, -1.91),
      B = group(g, 1.91)
    for (const x of [-1.91, 1.91]) post(g, x, 0, y, -1.582, 1.264)
    pulley(A, 0, 0, 0.592, r, orange, 1.076, 0)
    pulley(A, 0, 0, -0.592, R, orange, 1.076, 5)
    const wheels = [-1, 1].map((i, k) => {
      const b = k ? R : r,
        a = k ? r : R
      pulley(B, 0, 0, i * 0.29, b, iron, 0.494, 4)
      const loose = pulley(g, B.position.x, 0, i * 0.875, b, dark, 0.491, 3)
      band(
        g,
        [
          [-1.91, 0, a],
          [1.91, 0, b],
        ],
        (k ? 1 : -1) * (fast !== k ? 0.29 : 0.875),
        0.274
      )
      return loose
    })
    return {
      move(t) {
        A.rotation.z = t
        B.rotation.z = t * (fast ? R / r : r / R)
        wheels[0].rotation.z = (t * R) / r
        wheels[1].rotation.z = (t * r) / R
      },
      labels: [tag('输入轴', A, 0, 0, 1.339, -1), tag('空套轮', wheels[1], 0, 0, 0.283)],
      metric: '速比 ' + round(fast ? R / r : r / R, 3),
    }
  }
)
export default [belts, tension, segment, steps, double]
