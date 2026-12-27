import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  abs,
  hypot,
  atan2,
  xy,
  min,
  post,
  bench,
  group,
  pulley,
  ring,
  disc,
  box,
  rodX,
  tag,
  pin,
  bore,
  model,
  range,
  pick,
  round,
  dark,
  paint,
  orange,
  brass,
  iron,
  steel,
} from '../lib/solid.js'
import { escapeWheel, beats, suspension } from '../lib/clockwork.js'
import { gearbox } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { connecting } from '../lib/linkage.js'

const crown = model(
  [234, 298, 299, 302],
  '擒纵',
  '冠轮擒纵机构',
  '摆轴往复 → 逐齿释放',
  '两片止动片装在横轴两侧，交替进入冠轮的齿隙。横轴每完整摆动一次，冠轮前进一齿。',
  '奇数齿的冠轮在直径两端刚好错开半齿。原书的古式擒纵有不同的摆轴和配重形式，这里集中展示冠齿与两片止动片的交替关系。附加轮系和传动比已简化。',
  [range('冠齿数', 7, 13, 2, 9, ' 齿'), pick('摆轴形式', ['长摆轴', '摆轮', '短叉', '双配重'])],
  (g, [n, k]) => {
    const R = 1.574,
      h = -1.852,
      y = 0.987
    bench(g, h, 7.571, 4.114)
    const axis = gearbox(g)
    pin(axis, 0, 0, h, 0.154)
    ring(axis, paint, 0, 0, -1.179, 0.349, 0.123, 1.27)
    const wheel = pulley(axis, 0, 0, -0.224, R + 0.154, iron, 0.264, 5)
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      const block = group(wheel)
      block.rotation.z = a
      box(block, brass, R, 0, 0.301, 0.283, 0.102, 0.418, 0.012)
    }
    const cross = group(g, 0, y, 0)
    rodX(cross, steel, 0, 0, 0, 0.104, 6.119)
    for (const i of [-1, 1]) {
      bearing(g, i * 2.431, y, h)
      const limb = group(cross, i * R)
      limb.rotation.x = i * 0.793
      box(limb, orange, 0, -0.423, 0, 0.151, 0.647, 0.074, 0.016)
      rodX(limb, iron, 0, 0, 0, 0.18, 0.297)
    }
    if (k === 1) ring(cross, steel, 2.887, 0, 0, 0.813, 0.129, 0.199).rotation.y = PI / 2
    if (k === 1 || k === 3) {
      box(cross, iron, 2.886, 0, 0, 0.166, 2.248, 0.129)
      for (const i of [-1, 1]) rodX(cross, brass, 2.886, i * 1.067, 0, 0.23, 0.234)
    } else {
      box(cross, k === 2 ? brass : steel, 2.968, 0, 0, 0.109, k === 2 ? 0.936 : 2.365, 0.153)
      rodX(cross, orange, 2.968, k === 2 ? -0.483 : -1.187, 0, 0.187, 0.165)
    }
    return {
      move(t) {
        cross.rotation.x = 0.793 * cos(t)
        wheel.rotation.z = beats(t, n, 0, 0.073)
      },
      labels: [tag('摆轴', cross, 2.1, 0, 0.111), tag('冠轮', wheel, -1.367, 0, 0.393, -1, 1)],
      metric: '每拍前进 ' + round(180 / n, 2) + '°',
    }
  },
  {
    aliases: { 234: '冠轮擒纵', 298: '古式摆轮擒纵', 299: '古式双片擒纵', 302: '双配重冠轮擒纵' },
    presets: { 298: [11, 1], 299: [7, 2], 302: [9, 3] },
    keywords: '钟表 擒纵叉',
  }
)

const anchor = model(
  [288, 289, 303, 238],
  '擒纵',
  '锚式擒纵机构',
  '钟摆往复 → 逐齿释放',
  '摆杆带动锚形叉左右摆动，两个爪尖交替放行轮齿。慢放时注意轮子在两次步进之间是否回退。',
  '后退式锁止时会轻微回摆，静止式则停在原位置。调到低速，比较轮面标记在停歇段的变化。爪面采用简化圆销表示，未模拟冲击和供能。',
  [
    pick('擒纵形式', ['后退式', '静止式', '三角叉', '短叉']),
    range('轮齿数', 12, 26, 2, 18, ' 齿'),
    range('摆杆长度', 3.866, 5.12, 0.006, 4.4),
  ],
  (g, [k, n, L]) => anchorFrame(g, n, L, k)
)
const pins = model(
  [292, 297, 304],
  '擒纵',
  '销钉轮擒纵',
  '双爪交替 → 分步放行',
  '用一圈凸起的圆销代替轮齿。两只爪交替扣住销钉，使钟轮按摆动的节奏前进。',
  '正面看入锁和出锁，侧面看两个爪是否位于轮子的同一侧。图 292 采用前后错开的销列，297 采用灯笼轮，304 采用可更换的独立圆销。',
  [pick('销列结构', ['前后错层', '灯笼轮', '独立销']), range('分度数', 10, 20, 2, 14, ' 格')],
  (g, [k, n]) => anchorFrame(g, n, 4.55, k + 4),
  {
    aliases: { 292: '双面销擒纵', 297: '灯笼轮擒纵', 304: '销钉擒纵' },
    presets: { 297: [1, 10], 304: [2, 16] },
  }
)
function anchorFrame(g, n, L, k) {
  const R = 1.581,
    step = TAU / n,
    j = Math.round(0.18 * n),
    a = 0.5 * (j + 0.5) * step
  const H = R / cos(a),
    h = min(-2.062, H - L - 0.528),
    stud = k >= 4
  bench(g, h, 5.184, 3.854)
  post(g, 0, 0, h, -1.061, stud ? 0.542 : 0.246)
  post(g, 0, H, h, -1.58, 1.468)
  const wheel = escapeWheel(g, 0, 0, 0, n, R, iron, stud ? 'stud' : 'point')
  if (k === 4)
    for (let i = 0; i < n; i++) disc(wheel, brass, ...xy(0, 0, R - 0.055, i * step), -0.299, 0.061, 0.372, 20)
  if (k === 5) ring(wheel, dark, 0, 0, 0.166, R + 0.017, R - 0.143, 0.087, 0.011)
  const z = stud ? 0.788 : 0.451
  const fork = group(g, 0, H, z)
  ring(fork, dark, 0, 0, 0, 0.231, bore, 0.176)
  const sway = suspension(g, 0, H, 1.29, L)
  const phi = asin(0.191 / (H * sin(a)))
  const ends = []
  for (const s of [-1, 1]) {
    const x = s * (R + 0.049) * sin(a),
      y = (R + 0.049) * cos(a) - H,
      len = hypot(x, y)
    const link = connecting(fork, k === 2 ? brass : orange, len, k === 4 && s === 1 ? -2 * z : 0, 0.166, {
      holes: [[0, 0, bore]],
      flat: true,
    })
    link.rotation.z = atan2(y, x)
    const C = k === 4 && s === 1 ? -z : z,
      tail = k === 4 && s === 1 ? -0.303 : stud ? 0.388 : 0.03
    const tip = disc(fork, steel, x, y, (C + tail) / 2 - z, 0.052, abs(C - tail) + 0.136, 26)
    ends.push(tip)
  }
  if (k === 1 || k === 0) box(fork, orange, 0, -0.297, 0, 0.94, 0.191, 0.161)
  if (k === 3) box(fork, iron, 0, 0.372, 0, 0.169, 0.534, 0.162)
  return {
    move(t) {
      fork.rotation.z = sway.rotation.z = phi * cos(t)
      wheel.rotation.z = PI / 2 + a - step / 2 + beats(t, n, k === 0 ? 0.111 : 0)
    },
    labels: [
      tag('擒纵叉', fork, 0.138, 0.031, 0.156),
      tag(stud ? '销钉轮' : '擒纵轮', wheel, -0.742, -0.661, 0.151, -1, 1),
    ],
    metric: '一个摆动周期前进 1 齿',
  }
}
anchor.aliases = { 288: '后退式擒纵', 289: '静止式擒纵', 303: '三角锚式擒纵', 238: '短叉擒纵' }
anchor.presets = { 289: [1, 18, 4.4], 303: [2, 22, 4.796], 238: [3, 12, 4.058] }

export default [crown, anchor, pins]
