import { bearing, trio } from '../lib/transmission.js'
import {
  PI,
  TAU,
  deg,
  cos,
  sin,
  atan2,
  min,
  max,
  mod,
  model,
  range,
  pick,
  round,
  group,
  bench,
  pin,
  pulley,
  ring,
  rodX,
  rodY,
  box,
  disc,
  tag,
  orange,
  iron,
  dark,
  bright,
  paint,
  brass,
  bore,
} from '../lib/solid.js'

import { bevel, gearbox, lateral, bevelAngle } from '../lib/bevel.js'
import { band } from '../lib/bands.js'

const miter = model(
  [25, 43],
  '齿轮',
  '锥齿轮传动',
  '相交轴 → 变向旋转',
  '两只节锥共用一个锥顶。改变轴夹角，齿面也要随着轴线重新倾斜。',
  '齿数相等且轴线垂直时，这对齿轮又叫等径锥齿轮。切到正面看轮齿如何向共同的锥顶收缩。将轴夹角调低，可以比较图 43 中的斜交轴布局。',
  [
    range('输入齿数', 16, 26, 2, 20, ' 齿'),
    range('输出齿数', 16, 26, 2, 20, ' 齿'),
    range('轴夹角', 65, 94, 1, 90, '°'),
  ],
  (g, [n, N, a]) => {
    const b = a * deg,
      m = 2.513 / max(n, N),
      h = -2.113
    const theta = atan2(N * sin(b), n + N * cos(b)),
      c = (((N * m) / 2) * cos(theta)) / sin(theta)
    const span = c + 1.16,
      x0 = -span * 0.361,
      ax = span * sin(b) + x0,
      ay = span * cos(b)
    bench(g, h, 6.29, 3.747)
    const G = gearbox(g, x0, 0),
      A = lateral(G, 1, b)
    const input = bevel(A, N, n, m, orange, b),
      out = bevel(G, n, N, m, iron, b)
    const h1 = input.userData.d,
      h2 = out.userData.d
    pin(G, 0, 0, -2.111, h2 + 0.198)
    pin(A, 0, 0, h1 * 0.65, span + 0.421)
    ring(A, dark, 0, 0, span, 0.311, 0.124, 0.445, 0.017)
    box(g, paint, ax, (h + ay - 0.115) / 2, 0, 0.289, ay - h - 0.115, 0.368)
    rodY(g, iron, x0, h + 0.51, 0, 0.334, 1.026)
    ring(G, brass, 0, 0, -0.792, 0.184, 0.127, 0.561)
    return {
      move(t) {
        out.rotation.z = (t * N) / n
        input.rotation.z = bevelAngle(out.rotation.z, n, N)
      },
      labels: [tag('输入轴', A, 0, 0, span + 0.406, 1, 1), tag('输出轮', out, 0, 0, h2 + 0.22, -1)],
      metric: '转速比 ' + round(N / n, 3),
    }
  },
  {
    aliases: { 25: '直交锥齿轮', 43: '斜交锥齿轮' },
    presets: { 43: [20, 20, 69] },
    keywords: '伞齿轮 等径锥齿轮 垂直轴',
  }
)

const reverse = model(
  7,
  '带传动',
  '移带换向箱',
  '移动皮带 → 正停反转',
  '把皮带拨到左轮、中轮或右轮，观察立轴的转向。中轮空套在轴上，只随带转动。',
  '两侧锥齿轮夹住同一只立轴齿轮。一侧连内轴，另一侧连套筒。皮带移到不同轮上，就能在不停输入轴的情况下切换方向。从侧面看，三个带轮分属不同的轴套。',
  [pick('带轮位置', ['内轴', '空挡', '套筒']), range('皮带轮径比', 0.57, 1.28, 0.01, 0.82)],
  (g, [k, ratio]) => {
    const h = -1.48,
      x = -1.337,
      y = 0.066
    bench(g, h, 7.971, 3.54)
    const { turn, B, w, upright } = trio(g, 18, 0.105, { x, y })
    bearing(g, x - w - 0.527, y, h)
    bearing(g, 3.198, y, h)
    pin(B, 0, 0, -w - 0.977, 4.846)
    ring(B, brass, 0, 0, 1.997, 0.169, bore, 1.426, 0.01)
    const p = group(g, 1.734, y, 0)
    p.rotation.y = PI / 2
    const R = 0.695,
      d = 2.296
    const rolls = [-1, 0, 1].map(i =>
      pulley(p, 0, 0, i * 0.526, R, i ? iron : dark, 0.413, 4, i < 0 ? 0.183 : bore)
    )
    const top = pulley(p, 0, d, 0, R * ratio, orange, 1.617, 0)
    const a = k === 1 ? 0 : k === 0 ? 1 : -1
    band(
      p,
      [
        [0, 0, R],
        [0, d, R * ratio],
      ],
      a * 0.526,
      0.259
    )
    pin(p, 0, d, -0.942, 1.464)
    box(g, dark, 3.197, d / 2 + y, -0.973, 0.279, d + 0.133, 0.22)
    box(g, iron, 3.197, d + y, -0.482, 0.268, 0.245, 1.174)
    box(g, dark, 3.197, y, -0.565, 0.293, 0.341, 0.921)
    rodY(g, iron, x, y + h * 0.5, 0, 0.242, -h - 0.297)
    return {
      move(t) {
        turn(t * ratio * a)
        top.rotation.z = t
        rolls[0].rotation.z = -a * t * ratio
        rolls[1].rotation.z = a ? 0 : t * ratio
        rolls[2].rotation.z = a * t * ratio
      },
      labels: [
        tag('立轴轮', upright, 0, 0, w + 0.231, -1),
        tag('选挡带轮', rolls[k === 1 ? 1 : k === 0 ? 2 : 0], 0, 0, 0.217, 1, 1),
      ],
      metric: ['正向', '空转', '反向'][k],
    }
  }
)

const differential = model(
  [503, 495],
  '轮系',
  '锥齿差速器',
  '两轴转动 → 合成旋转',
  '改变两边半轴的转速差，观察行星锥齿轮何时自转、何时只跟随行星架公转。',
  '两侧转速的平均值就是行星架转速。差速模式下左轴转速为 1，两侧同速同向则行星轮不再自转。选择行星架驱动，把右半轴设为 0，就得到图 495 的固定锥轮装配，左侧绳鼓转速是行星架的两倍。',
  [
    range('右轴相对转速', -1, 2, 0.05, 0.35, '×'),
    range('锥轮齿数', 14, 26, 2, 18, ' 齿'),
    pick('输入方式', ['左半轴驱动', '行星架驱动']),
  ],
  (g, [q, n, mode]) => {
    const h = -2.21
    bench(g, h, 5.816, 4.016)
    const { l, r, fork, w, upright } = trio(g, n, 2.056 / n, { carrier: true })
    for (const x of [-2.134, 2.134]) bearing(g, x, 0, h)
    rodX(g, bright, 0, 0, 0, 0.104, 4.903)
    for (const [i, a] of [
      [-1, l],
      [1, r],
    ]) {
      ring(a, iron, 0, 0, (w + 1.827) / 2, 0.221, 0.122, 1.827 - w)
      disc(a, i < 0 ? orange : brass, 0, 0, 2.512, 0.271, 0.12)
      disc(a, dark, 0.163, 0, 2.578, 0.052, 0.03)
    }
    if (mode) {
      ring(l, dark, 0, 0, 1.548, 0.482, 0.23, 0.421)
      for (const z of [1.315, 1.778]) ring(l, brass, 0, 0, z, 0.619, 0.226, 0.058)
    }
    const speed = mode ? 2 - q : 1
    return {
      move(t) {
        fork.rotation.x = (t * (q + speed)) / 2
        l.rotation.z = bevelAngle(0, n, n, -1) - speed * t
        r.rotation.z = bevelAngle(0, n, n) + q * t
        upright.rotation.z = (t * (speed - q)) / 2
      },
      labels: [tag('行星轮', upright, 0, 0, w + 0.24, -1), tag('右半轴', r, 0, 0, 2.61)],
      metric: mode ? '绳鼓相对转速 ' + round(speed, 3) + '×' : '行星架相对转速 ' + round((1 + q) / 2, 3) + '×',
    }
  },
  {
    aliases: { 495: '固定锥轮倍速器', 503: '锥齿差速器' },
    presets: { 495: [0, 18, 1] },
    keywords: '行星轮 差动 汽车差速器',
  }
)

const intermittent = model(
  74,
  '间歇',
  '缺齿锥轮分配器',
  '连续旋转 → 两路间歇',
  '只在输入锥轮的一段圆周保留轮齿。它们依次经过左右齿轮，让两根输出轴交替转动。',
  '两边各得到一段运动和一段停歇。调节连续齿数，可以比较两次拨动之间停留的时间。本例着重展示啮合顺序，省略止回机构。',
  [range('保留齿数', 2, 9, 1, 6, ' 齿'), range('完整齿数', 20, 30, 2, 24, ' 齿')],
  (g, [k, n]) => {
    const h = -1.58
    bench(g, h, 5.934, 3.236)
    const { l, r, upright, w, A, B } = trio(g, n, 2.27 / n, { cut: i => i < k })
    for (const [i, ax] of [
      [-1, A],
      [1, B],
    ]) {
      bearing(g, i * 2.184, 0, h)
      pin(ax, 0, 0, 0.333, 2.563)
    }
    rodY(g, dark, 0, (h + 0.412) / 2, 0, 0.105, 0.412 - h)
    const advance = a => {
      const u = a + ((k + 0.5) * TAU) / n
      return (Math.floor(u / TAU) * (k + 2) * TAU) / n + min(mod(u), ((k + 2) * TAU) / n)
    }
    return {
      move(t) {
        upright.rotation.z = t
        r.rotation.z = PI + PI / n - advance(t) + ((k + 0.5) * TAU) / n
        l.rotation.z = PI / n - advance(t - PI) + ((k + 0.5) * TAU) / n
      },
      labels: [tag('缺齿轮', upright, 0, 0, w + 0.183), tag('左输出轮', l, 0, 0, w + 0.11, -1)],
      metric: '单侧转过 ' + round(((k + 2) * 360) / n) + '°',
    }
  }
)
export default [miter, reverse, differential, intermittent]
