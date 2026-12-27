import {
  PI,
  TAU,
  hypot,
  slotted,
  atan2,
  deg,
  cos,
  sin,
  abs,
  asin,
  smooth,
  clamp,
  max,
  sqrt,
  mod,
  xy,
  group,
  arm,
  bench,
  post,
  box,
  pin,
  bore,
  ring,
  disc,
  pulley,
  sector,
  tag,
  range,
  pick,
  model,
  round,
  steel,
  dark,
  brass,
  iron,
  orange,
  bright,
  paint,
  teal,
} from '../lib/solid.js'
import { escapeWheel, beats, suspension } from '../lib/clockwork.js'
import { connecting } from '../lib/linkage.js'
import { cord } from '../lib/bands.js'
function impulse(t, f = 0.082) {
  const u = mod(t) / TAU
  return Math.floor(t / TAU) + smooth(clamp((u - 0.25 + f * 0.5) / f, 0, 1))
}
function balance(g, x, y, z, r) {
  const b = pulley(g, x, y, z, r, brass, 0.136, 5)
  ring(b, steel, 0, 0, 0, r + 0.043, r - 0.067, 0.228, 0.011)
  disc(b, orange, r * 0.698, 0, 0.107, 0.049, 0.057)
  return b
}

const detent = model(
  [291, 313, 308],
  '擒纵',
  '单向脱离式擒纵',
  '摆动一周 → 释放一齿',
  '摆轮上的拨钉从一侧经过时抬起止动件，从另一侧返回时让簧片弯过。只有一个方向放行。',
  '拨动相位，比较摆轮两次经过中位时的不同作用。图 291 和 313 采用长短不同的弹性止动杆，图 308 用摆杆和活动卡爪，只有释放瞬间与擒纵轮发生作用。这里用规定的弹性位移表示解锁。',
  [pick('解锁件', ['长簧片', '短簧片', '钟摆']), range('轮齿数', 12, 24, 2, 18, ' 齿')],
  (g, [k, n]) => {
    const h = -2.698,
      x = -0.906,
      y = -0.476,
      R = 1.651,
      P = [0.636, 2.35]
    bench(g, h, 6.347, 3.412)
    post(g, x, y, h, -0.859, 0.315)
    post(g, ...P, h, -1.207, 1.104)
    const w = escapeWheel(g, x, y, 0, n, R)
    const b = k === 2 ? suspension(g, ...P, 0.797, 3.481) : balance(g, ...P, 0.811, 1.033)
    disc(b, steel, -0.702, -0.561, -0.147, 0.087, 0.297)
    if (k === 2) box(b, brass, -0.376, -0.561, 0, 0.753, 0.138, 0.16)
    const lock = group(g, x, 0, 0)
    const d = k === 1 ? 2.207 : 3.091
    const strip = cord(g, orange, 0.071, 52)
    const spring = cord(g, brass, 0.029, 42)
    box(g, paint, d + x + 0.186, h / 2 + 0.766, 0.226, 0.312, -h + 1.529, 0.327)
    disc(g, dark, d + x + 0.123, 1.405, 0.546, 0.139, 0.318)
    box(lock, brass, 0, 0.161, 0.089, 0.079, 0.324, 0.462)
    return {
      move(t) {
        const u = mod(t),
          f = max(0, 1 - abs(u - PI / 2) / 0.739),
          s = smooth(f)
        b.rotation.z = (k === 2 ? 0.318 : 0.912) * cos(t)
        w.rotation.z = PI / 2 - PI / n + (TAU / n) * impulse(t, 0.048)
        const H = y + R - 0.158 + 0.621 * s
        lock.position.y = H
        strip.setPath(v => [x + v * (d - 0.058), H + 0.349 + (1.062 - H) * smooth(v), 0.41])
        spring.setPath(v => [
          x + 0.391 + v * (d - 0.43),
          H + 0.168 + (1.237 - H) * smooth(v) - 0.139 * max(0, -sin(t)) * sin(PI * v),
          0.258,
        ])
      },
      labels: [tag('止动件', lock, 0, 0.21, 0.199, -1), tag(k === 2 ? '摆锤' : '摆轮', b, 0, 0, 0.189)],
      metric: '每周期释放 ' + round(360 / n, 1) + '°',
    }
  },
  {
    presets: { 313: [1, 20], 308: [2, 16] },
    aliases: { 291: '阿诺德自由擒纵', 313: '天文台表擒纵', 308: '脱离式钟摆擒纵' },
    keywords: '航海钟 精密钟表',
  }
)

const duplex = model(
  293,
  '擒纵',
  '双联擒纵机构',
  '双齿列 → 锁止与冲量',
  '同一只轮上有两组齿。外缘齿控制锁止，端面销在放行时把冲量交给摆轮。',
  '先从正面找长齿和短销，再转到侧面看两组工作平面。为清楚显示两套任务，将摆轴上的锁止缺口与冲量面分别用缺口环和短臂表示。',
  [range('外缘齿数', 10, 18, 2, 14, ' 齿'), range('摆幅', 34, 92, 1, 57, '°')],
  (g, [n, a]) => {
    const h = -2.609,
      y = -0.826,
      R = 1.522,
      H = 1.089
    bench(g, h, 5.223, 3.717)
    post(g, 0, y, h, -0.835, 0.353)
    post(g, 0, H, h, -1.362, 1.46)
    const w = escapeWheel(g, 0, y, 0, n, R, iron)
    for (let i = 0; i < n; i++)
      disc(w, brass, ...xy(0, 0, R - 0.376, (TAU * i) / n + PI / n), 0.305, 0.061, 0.413)
    const b = balance(g, 0, H, 0.896, 1.206)
    sector(b, dark, 0, 0, -0.841, 0.386, 0.137, -PI / 2 + 0.461, PI * 1.5 - 0.461, 0.173)
    ring(b, dark, 0, 0, -0.485, 0.175, bore, 0.709)
    const lever = arm(b, orange, 0.85, -0.258, 0.157, 0.131, { holes: [[0, 0, bore]], bush: false })
    lever.rotation.z = -PI / 2
    return {
      move(t) {
        b.rotation.z = a * deg * cos(t)
        w.rotation.z = PI / 2 - PI / n + (TAU / n) * impulse(t)
      },
      labels: [
        tag('摆轮', b, 0.552, 0.401, 0.139),
        tag('冲量销', w, ...xy(0, 0, R - 0.376, PI / n), 0.519, -1, 1),
      ],
    }
  }
)

const cylinder = model(
  [294, 295],
  '擒纵',
  '圆筒擒纵机构',
  '开口圆筒 → 交替放行',
  '摆轴中段削出半圈开口。轮齿依次经过开口边缘，在圆筒的内外两侧交替停住。',
  '图 294 是摆轴，295 是接触过程的放大图。切换俯视可以观察圆筒缺口和销齿之间的相位。模型以交替抽出的销齿显示放行动作，省略斜面补能过程。',
  [range('销齿数', 8, 14, 2, 10, ' 个'), range('圆筒摆角', 55, 88, 1, 72)],
  (g, [n, a]) => {
    const y = -0.712,
      h = -2.525,
      R = 1.54,
      r = R * sin(PI / (2 * n)) + 0.091
    bench(g, h, 5.426, 3.826)
    post(g, 0, y, h, -1.316, -0.233)
    const w = pulley(g, 0, y, -0.569, R + 0.164, iron, 0.279, 6)
    const pins = []
    for (let i = 0; i < n; i++) pins.push(disc(w, brass, ...xy(0, 0, R, (TAU * i) / n), 0.494, 0.054, 0.653))
    const H = y + R
    post(g, 0, H, h, 1.565, 1.841)
    const b = balance(g, 0, H, 0.911, 0.948)
    ring(b, bright, 0, 0, 0.287, 0.163, bore, 0.308, 0.009)
    disc(b, steel, 0, 0, -0.467, 0.124, 0.789)
    sector(b, orange, 0, 0, -0.727, r + 0.034, r - 0.026, -PI / 2, PI / 2, 0.319, 0.006)
    box(b, orange, r * 0.5, 0, -0.537, r + 0.021, 0.094, 0.075, 0.009)
    return {
      move(t) {
        w.rotation.z = PI / 2 - PI / (2 * n) + beats(t, n)
        b.rotation.z = PI * 0.5 + a * deg * cos(t)
        pins.forEach((p, j) => {
          const u = mod((TAU * j) / n + w.rotation.z - PI / 2 + PI) - PI
          const extension = smooth(clamp((abs(2 * R * sin(u / 2) - 0) - r - 0.101) / 0.063, 0, 1))
          const top = 0.487 + 0.302 * extension
          p.position.z = (top + 0.19) / 2
          p.scale.z = (top - 0.19) / 0.653
        })
      },
      labels: [tag('开口圆筒', b, 0, -r, -0.667), tag('销齿轮', w, -1.113, 0, 0.154, -1)],
    }
  },
  { views: { 295: '俯视' }, angles: { 295: 138 }, aliases: { 294: '圆筒擒纵轴', 295: '圆筒与轮齿' }, angle: 63 }
)

const anchor = model(
  [296, 314, 396],
  '擒纵',
  '杠杆式手表擒纵',
  '摆轮振荡 → 交替放行',
  '摆轮上的圆盘钉进入叉口，让擒纵叉来回摆动，叉上的两只爪轮流锁住齿轮。',
  '在普通杠杆擒纵中，冲量经杠杆传给摆轮。天文表式的杠杆负责锁止，冲量由轮齿直接传给摆轮。图 396 的一程由杠杆传力，另一程直接补能，切换后可以观察两种传递路径。模型采用简化工作面与规定相位。',
  [pick('传力路径', ['通过杠杆', '直接冲量', '混合冲量']), range('轮齿数', 12, 22, 2, 16, ' 齿')],
  (g, [k, n]) => {
    const h = -2.611,
      x = -0.712,
      y = -0.912,
      R = 1.448,
      p = TAU / n,
      a = ((Math.round(n * 0.181) + 0.5) * p) / 2,
      H = R / cos(a),
      P = [x, y + H],
      B = [1.611, y + H + 0.225]
    bench(g, h, 6.729, 3.756)
    post(g, x, y, h, -0.853, 0.256)
    post(g, ...P, h, -1.352, 0.95)
    post(g, ...B, h, -1.031, 1.338)
    const w = escapeWheel(g, x, y, 0, n, R, iron)
    const b = balance(g, ...B, 1.038, 1.18)
    const fork = group(g, ...P, 0.451)
    for (const s of [-1, 1]) {
      const X = s * (R + 0.071) * sin(a),
        Y = (R + 0.071) * cos(a) - H
      const link = connecting(fork, orange, hypot(X, Y), 0, 0.169, { holes: [[0, 0, bore]], flat: true })
      link.rotation.z = atan2(Y, X)
      disc(fork, steel, X, Y, -0.199, 0.053, 0.489)
    }
    slotted(fork, steel, 1.968, 0.219, 0.216, 0.166, 1.261, 1.918, 0.133)
    pin(b, -1, 0, -0.498, 0.151, 0.077)
    if (k) disc(b, orange, -0.456, -0.797, -0.181, 0.068, 0.131)
    if (k === 2) {
      sector(b, teal, 0, 0, 0.18, 0.831, 0.667, -2.44, -1.28, 0.091)
      box(b, teal, 0, -0.961, 0.137, 0.094, 0.424, 0.087)
    }
    return {
      move(t) {
        fork.rotation.z = asin(0.192 / (H * sin(a))) * cos(t)
        const u = fork.rotation.z,
          dx = B[0] - x,
          dy = 0.225
        const L = dx * cos(u) + dy * sin(u) - sqrt(1 - (dy * cos(u) - dx * sin(u)) ** 2)
        b.rotation.z = atan2(dy - L * sin(u), dx - L * cos(u))
        w.rotation.z = PI / 2 + a - PI / n + beats(t, n)
      },
      labels: [tag('擒纵叉', fork, 0, 0, 0.177, -1), tag('摆轮', b, 0.574, 0, 0.134)],
    }
  },
  {
    aliases: { 296: '杠杆擒纵', 314: '杠杆式天文表擒纵', 396: '里德混合擒纵' },
    presets: { 314: [1, 18], 396: [2, 16] },
  }
)
export default [detent, duplex, cylinder, anchor]
