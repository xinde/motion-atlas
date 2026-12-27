import {
  PI,
  TAU,
  deg,
  sin,
  cos,
  sqrt,
  xy,
  group,
  bench,
  post,
  tag,
  bore,
  arm,
  pulley,
  disc,
  ring,
  rodX,
  rodY,
  box,
  ball,
  bolt,
  strut,
  tube,
  model,
  pick,
  range,
  round,
  orange,
  brass,
  steel,
  iron,
  bright,
  dark,
  glass,
} from '../lib/solid.js'

import { cord } from '../lib/bands.js'

import { gantry } from '../lib/hoist.js'

const cone = model(
  315,
  '钟表',
  '圆锥摆',
  '绕轴运动 → 圆形摆迹',
  '细杆保持倾斜，摆锤在水平面内画圆。转到俯视图，就能看到完整圆周。',
  '线长保持不变时，倾角越大，圆周半径越大。下方转臂限定摆锤的位置，本例只演示摆长、倾角和轨迹之间的几何关系。',
  [range('倾角', 12, 38, 1, 28, '°'), range('摆长', 2.714, 3.884, 0.005, 3.519)],
  (g, [angle, L]) => {
    const h = -2.772,
      y = 2.015,
      r = L * sin(angle * deg),
      Y = y - L * cos(angle * deg)
    gantry(g, 6.37, y + 0.324, h, 6.137, -2.723)
    box(g, iron, 0, y + 0.306, -1.317, 0.376, 0.271, 3.028)
    rodY(g, dark, 0, y + 0.228, 0, 0.108, 0.172)
    const f = group(g)
    strut(f, steel, [0, y, 0], [r, Y, 0], 0.041)
    ball(f, brass, 0, y, 0, 0.137)
    ball(f, orange, r, Y, 0, 0.27)
    rodY(f, steel, 0, (h + Y - 0.31) / 2, 0, 0.11, Y - 0.31 - h)
    rodX(f, dark, r / 2, Y - 0.349, 0, 0.089, r + 0.187)
    rodY(f, brass, r, Y - 0.265, 0, 0.068, 0.186)
    const trace = ring(g, brass, 0, Y - 0.683, 0, r + 0.016, r - 0.016, 0.024, 0.005)
    trace.rotation.x = PI / 2
    trace.userData.visual = true
    return {
      move(t) {
        f.rotation.y = t
      },
      labels: [tag('摆锤', f, r, Y, 0), tag('悬点', f, 0, y, 0, -1)],
      metric: '轨迹半径 ' + round(r, 3),
    }
  }
)

const compensation = model(
  [316, 317],
  '钟表',
  '温度补偿摆',
  '温度变化 → 重心补偿',
  '升温会让摆杆伸长。提高摆锤内部的液面，或让两侧配重上移，可以减小有效摆长的变化。',
  '滑动温度参数，对照摆杆末端和液面或小砝码的位置。图 316 的水银柱用银色表示，图 317 用复合条带弯曲产生补偿。示例放大了微小位移，用于展示方向关系。',
  [
    pick('补偿件', ['液柱', '双金属片']),
    range('温度变化', -20, 40, 1, 15, ' °C'),
    range('摆幅', 7, 32, 1, 15, '°'),
  ],
  (g, [k, temp, a]) => {
    const h = -3.01,
      y = 2.42,
      d = temp * 0.0046,
      L = 3.128 + d
    bench(g, h, 4.936, 3.464)
    post(g, 0, y, h, -1.107, 0.879)
    const p = group(g, 0, y, 0.226)
    ring(p, dark, 0, 0, 0, 0.246, bore, 0.234)
    rodY(p, bright, 0, -L / 2, 0, 0.064, L - 0.314)
    if (k) {
      rodY(p, brass, 0, -L - 0.508, 0, 0.631, 1.458)
      for (const [i, m] of [iron, brass].entries()) {
        const pts = Array.from({ length: 45 }, (_, j) => {
          const x = 1.59 * (j / 22 - 1)
          return [x, -L + 0.392 + d * x * x * 0.781 + 0.07 * i, 0]
        })
        tube(p, m, pts, 0.044)
      }
      for (const i of [-1, 1]) box(p, orange, i * 1.591, -L + 0.436 + d * 1.974, 0, 0.423, 0.479, 0.507)
    } else {
      ring(p, glass, 0, -L + 0.073, 0, 0.621, 0.571, 2.436, 0.014).rotation.x = PI / 2
      rodY(p, dark, 0, -L + 0.981, 0, 0.651, 0.136)
      rodY(p, dark, 0, -L - 1.122, 0, 0.65, 0.14)
      const H = 1.249 + 2 * d
      rodY(p, steel, 0, -L - 1.051 + H / 2, 0, 0.555, H)
      rodY(p, orange, 0, -L - 1.051 + H, 0, 0.57, 0.064)
    }
    return {
      move(t) {
        p.rotation.z = a * deg * sin(t)
      },
      labels: [
        tag('摆杆', p, 0, -0.991, 0, -1),
        tag(k ? '配重' : '液面', p, k ? 1.581 : 0, k ? -L + 0.452 + d * 2 : -L + 0.197 + 2 * d, 0.371),
      ],
    }
  },
  { aliases: { 316: '液柱补偿摆', 317: '复合杆补偿摆' }, presets: { 317: [1, 24, 14] } }
)

const regulator = model(
  318,
  '钟表',
  '游丝快慢针',
  '限位位置 → 振荡快慢',
  '游丝内端跟着摆轴转，外端由快慢针限制。移动限位点，能改变参与振动的有效长度。',
  '调节快慢针，观察游丝收紧和松开的周期。示例用平面螺旋线描述游丝，振动频率按相对长度的平方根倒数比较，不对应具体机芯的校准值。',
  [range('有效圈数', 3, 7, 0.25, 5, ' 圈'), range('摆动角度', 34, 159, 1, 114, '°')],
  (g, [n, a]) => {
    const h = -2.482
    bench(g, h, 5.611, 3.239)
    post(g, 0, 0, h, -1.16, 0.921)
    const b = pulley(g, 0, 0, -0.415, 1.941, iron, 0.211, 4)
    ring(b, brass, 0, 0, 0.378, 0.246, bore, 0.64)
    const spring = cord(g, brass, 0.024, 407)
    const outer = TAU * (n - 5) * 0.144 - 0.889
    const lever = group(g)
    lever.rotation.z = outer
    ring(lever, dark, 0, 0, 0.643, 0.338, bore, 0.106)
    box(lever, steel, 1.131, 0, 0.664, 2.183, 0.166, 0.117)
    for (const s of [-1, 1]) disc(lever, orange, 1.483 + s * 0.074, 0, 0.457, 0.037, 0.418)
    ring(g, dark, 0, 0, 0.021, 2.197, 2.082, 0.136)
    for (let i = 0; i <= 24; i++) {
      const u = (i - 12) * 0.144 - 0.889
      disc(g, i === 12 ? orange : brass, ...xy(0, 0, 2.131, u), 0.113, 0.032, 0.054)
    }
    box(g, dark, 0, -2.29, 0.024, 0.226, 0.379, 0.251)
    return {
      move(t) {
        const f = a * deg * sin(t * sqrt(5 / n))
        b.rotation.z = f
        spring.setPath(u => [...xy(0, 0, 0.271 + u * 1.212, outer + (u - 1) * (TAU * n - f)), 0.314])
      },
      labels: [tag('游丝', g, -0.792, 0.748, 0.319, -1), tag('快慢针', lever, 1.887, 0, 0.732)],
      metric: '相对频率 ' + round(sqrt(5 / n), 3) + '×',
    }
  }
)

const balance = model(
  319,
  '钟表',
  '双金属补偿摆轮',
  '温度变化 → 惯量调节',
  '两段弧形弹片各带一只配重。温度升高时，配重向轴心靠近。',
  '重物到转轴的距离对转动惯量有明显影响。这里将双金属片的弯曲放大，比较配重位置，忽略游丝和机芯其他部分的温度变化。',
  [range('温差', -20, 40, 1, 16, ' °C'), range('配重臂长', 1.29, 1.89, 0.01, 1.62)],
  (g, [T, L]) => {
    const r = L - 0.0067 * T,
      h = -2.68
    bench(g, h, 5.465, 3.418)
    post(g, 0, 0, h, -0.975, 0.419)
    const b = group(g)
    const beam = arm(b, iron, 2 * L, 0, 0.184, 0.171, { holes: [[L, 0, bore]], flat: true })
    beam.position.x = -L
    for (let i = 0; i < 2; i++) {
      const leaf = group(b)
      leaf.rotation.z = i * PI
      for (const [j, m] of [steel, brass].entries())
        tube(
          leaf,
          m,
          Array.from({ length: 73 }, (_, k) => {
            const u = k / 72
            return [...xy(0, 0, L + (r - L) * u * u + 0.077 * j, PI * u * 0.824), 0]
          }),
          0.044
        )
      const end = box(leaf, orange, ...xy(0, 0, r + 0.038, PI * 0.824), 0, 0.426, 0.469, 0.384)
      end.rotation.z = PI * 0.824
      bolt(leaf, L, 0, 0.129, 0.092)
    }
    return {
      move(t) {
        b.rotation.z = 1.072 * sin((t * L) / r)
      },
      labels: [tag('配重', b, ...xy(0, 0, r, PI * 0.824), 0.212, -1), tag('复合片', b, 0, -L, 0.063, 1, 1)],
      metric: '配重半径 ' + round(r, 3),
    }
  }
)
export default [cone, compensation, regulator, balance]
