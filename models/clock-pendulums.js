import {
  PI,
  TAU,
  place,
  cos,
  atan2,
  asin,
  hypot,
  max,
  deg,
  group,
  post,
  bench,
  arm,
  bore,
  pulley,
  box,
  ring,
  rodX,
  disc,
  range,
  pick,
  round,
  tag,
  model,
  orange,
  brass,
  dark,
  steel,
  bright,
  iron,
} from '../lib/solid.js'
import { beats, suspension, escapeWheel } from '../lib/clockwork.js'
import { connecting } from '../lib/linkage.js'
import { bearing } from '../lib/transmission.js'

const surround = model(
  290,
  '擒纵',
  '环摆擒纵',
  '环架摆动 → 左右放行',
  '擒纵轮藏在摆动的圆环里，两侧挡销正对奇数个齿的两端，左右轮流放行。',
  '观察环架的中心相对轮轴横移。奇数齿轮一侧正对齿尖时，对侧正好是齿槽。一个摆动周期内，左右各释放半个齿距。',
  [range('齿数', 7, 15, 2, 9, ' 齿'), range('悬点高度', 2.18, 2.979, 0.001, 2.486)],
  (g, [n, H]) => {
    const h = -3.062,
      R = 1.28
    bench(g, h, 4.717, 3.327)
    post(g, 0, 0, h, -1.161, 0.329)
    post(g, 0, H, h, -0.629, 0.921)
    const w = escapeWheel(g, 0, 0, 0, n, R)
    const p = group(g, 0, H, 0.276)
    ring(p, orange, 0, -H, 0, R + 0.689, R + 0.483, 0.213)
    ring(p, dark, 0, 0, 0, 0.223, bore, 0.212)
    box(p, dark, 0, (R + 0.493 - H) * 0.5, 0, 0.113, H - R - 0.78, 0.119)
    for (const i of [-1, 1]) {
      box(p, brass, i * (R + 0.304), -H, 0, 0.502, 0.109, 0.116)
      disc(p, steel, i * (R + 0.078), -H, -0.116, 0.056, 0.311)
    }
    box(p, dark, 0, -H - 2.127, 0, 0.107, 0.752, 0.136)
    disc(p, brass, 0, -H - 2.426, 0, 0.214, 0.267)
    return {
      move(t) {
        p.rotation.z = asin(0.197 / H) * cos(t)
        w.rotation.z = PI - PI / n + beats(t, n)
      },
      labels: [tag('环摆', p, -R - 0.58, -H, 0.136, -1), tag('擒纵轮', w, 0.477, 0.487, 0.157)],
    }
  }
)

const twins = model(
  [300, 301],
  '擒纵',
  '双轮擒纵机构',
  '双轮相错 → 交替锁止',
  '两枚擒纵轮安装在同一根轴上，轮齿错开半个齿距。下方的摆瓦交替放开前轮和后轮。',
  '图 300 和 301 分别是正视图和侧视图。转到侧面，观察摆瓦在两个轮面之间偏转。两轮保持同速，锁止工作由它们交替承担。',
  [range('轮齿数', 10, 18, 2, 14, ' 齿'), range('轮面间距', 0.982, 1.882, 0.01, 1.492)],
  (g, [n, d]) => {
    const h = -2.546,
      R = 1.368,
      y = 0.574,
      Y = y - R - 0.724
    bench(g, h, 5.384, 4.043)
    post(g, 0, y, h, -1.63, 1.416)
    const pair = [-1, 1].map(i => escapeWheel(g, 0, y, (i * d) / 2, n, R, i > 0 ? steel : iron))
    ring(g, brass, 0, y, 0, 0.251, bore, d - 0.471)
    const beam = group(g, 0, Y, 0)
    rodX(beam, bright, 0, 0, 0, 0.099, 4.523)
    disc(beam, dark, 0, 0, 0, 0.118, d + 0.225)
    for (const i of [-1, 1]) {
      bearing(g, i * 1.867, Y, h)
      box(beam, orange, 0, 0.249, i * d * 0.505, 0.132, 0.572, 0.198)
      rodX(beam, brass, 0, 0.534, i * d * 0.505, 0.088, 0.194)
    }
    return {
      move(t) {
        const u = beats(t, n)
        beam.rotation.x = 0.367 * cos(t)
        pair[0].rotation.z = -PI / 2 + PI / n + u
        pair[1].rotation.z = -PI / 2 + u
      },
      labels: [tag('前轮', pair[1], 0.956, 0.684, 0.159), tag('摆瓦', beam, 0, 0.517, d / 2, -1, 1)],
    }
  },
  { views: { 300: '正面', 301: '右侧' }, aliases: { 300: '双轮擒纵正面', 301: '双轮擒纵侧面' } }
)

function triplet(g, x, y, z, R, m = steel) {
  const p = group(g, x, y, z)
  ring(p, dark, 0, 0, 0, 0.271, bore, 0.197)
  for (let i = 0; i < 3; i++) {
    const a = group(p)
    a.rotation.z = (TAU * i) / 3
    box(a, m, R / 2 + 0.068, 0, 0, R - 0.215, 0.108, 0.141)
    disc(a, brass, R - 0.071, 0, 0, 0.078, 0.181)
    disc(a, dark, 0.383, 0, 0.183, 0.069, 0.296)
  }
  return p
}
const windowFrame = model(
  [305, 306, 307],
  '擒纵',
  '开窗摆板擒纵',
  '钟摆摆动 → 分次转动',
  '轮臂或偏心销在摆板的开口中转动。摆板每次通过中间位置，转轮便向前走一步。',
  '单销形式每拍转过半圈。三臂轮把一周分成六拍，由窗口两边分别限位。这里把原图中不规则的开口和止动齿简化为一对可观察的接触端。',
  [pick('释放轮', ['偏心单销', '三臂星轮', '长臂止动轮']), range('摆角', 4, 9, 1, 7, '°')],
  (g, [k, a]) => {
    const h = -2.964,
      H = 2.231,
      R = k === 2 ? 1.359 : 1.018
    bench(g, h, 5.198, 3.264)
    post(g, 0, 0, h, -0.956, 0.375)
    post(g, 0, H, h, -1.359, 1.165)
    const out = k ? triplet(g, 0, 0, 0, R) : pulley(g, 0, 0, 0, R, steel, 0.262, 4)
    if (!k) disc(out, brass, 0.78, 0, 0.287, 0.102, 0.376)
    const frame = group(g, 0, H, 0.736)
    const X = R + 0.621
    for (const i of [-1, 1]) {
      box(frame, dark, 0, -H + i * 0.829, 0, 2 * X, 0.262, 0.141)
      box(frame, orange, i * X, -H, 0, 0.192, 1.931, 0.146)
      const x = i * (R + 0.171)
      box(frame, brass, x, -H + i * 0.246, 0, 0.81, 0.148, 0.156)
      disc(frame, brass, i * (R - 0.102), -H + i * 0.246, -0.129, 0.066, 0.277)
    }
    box(frame, dark, 0, -0.796, 0, 0.2, 1.293, 0.163)
    ring(frame, iron, 0, 0, 0, 0.221, bore, 0.164)
    box(frame, dark, 0, -H - 1.379, 0, 0.114, 1.214, 0.143)
    disc(frame, orange, 0, -H - 2.227, 0, 0.341, 0.227)
    return {
      move(t) {
        out.rotation.z = beats(t, k ? 3 : 1)
        frame.rotation.z = a * deg * cos(t)
      },
      labels: [tag('摆板', frame, 0.981, -H + 0.823, 0.104), tag('释放轮', out, 0.367, 0.116, 0.377, -1)],
    }
  },
  {
    aliases: { 305: '单销摆板擒纵', 306: '三臂轮摆板擒纵', 307: '长止动齿擒纵' },
    presets: { 306: [1, 7], 307: [2, 8] },
  }
)

const weighted = model(
  [309, 310, 311, 312],
  '擒纵',
  '重力擒纵机构',
  '轮轴蓄能 → 摆臂交替释放',
  '转轮轮流抬升两侧的加重臂。重力让它们落下，给摆杆补充能量。',
  '把视角转到侧面，比较单星轮、双星轮和内外两级的布局。双星轮形式把锁止面分在两层。各预设采用相同节拍，按原理展示抬升、停歇和释放，未求解能量交换。',
  [pick('轮组', ['穆奇式', '三臂式', '双三臂式', '布洛克瑟姆式']), range('摆幅', 4, 10, 1, 7, '°')],
  (g, [k, d]) => {
    const H = 2.482,
      R = 1.391,
      h = -3.163
    bench(g, h, 5.22, 3.865)
    post(g, 0, 0, h, -1.291, 0.997)
    post(g, 0, H, h, -1.719, 1.633)
    const pendulum = suspension(g, 0, H, 1.393, 5.012)
    const N = k === 0 ? 18 : k === 3 ? 8 : 3
    const wheel = N === 3 ? triplet(g, 0, 0, -0.263, R) : escapeWheel(g, 0, 0, -0.263, N, R, iron)
    let aux
    if (k === 2) aux = triplet(g, 0, 0, 0.422, R, brass)
    if (k === 3) aux = escapeWheel(g, 0, 0, 0.218, 12, 0.873, brass)
    const levers = [-1, 1].map(i => {
      const q = group(g, 0, H, 0.828)
      const x = i * 1.826,
        Y = -H + 0.304
      const L = hypot(x, Y)
      const bar = connecting(q, orange, L, 0.164 * i)
      bar.rotation.z = atan2(Y, x)
      disc(bar, brass, L * 0.67, 0, 0.087, 0.237, 0.154)
      const foot = arm(q, steel, 1.661, 0.164 * i, 0.158, 0.131, { bush: false })
      place(foot, [x, Y], atan2(-1.163, -i * 1.184))
      disc(q, iron, x, Y, 0.253 * i, 0.198, 0.161)
      box(q, steel, i * 1.389, Y, 0.163 * i, 0.759, 0.113, 0.129)
      return q
    })
    return {
      move(t) {
        const a = beats(t, N)
        wheel.rotation.z = a
        if (aux) aux.rotation.z = a + PI / N
        pendulum.rotation.z = d * deg * cos(t)
        levers[0].rotation.z = -0.128 * max(0, cos(t))
        levers[1].rotation.z = 0.128 * max(0, -cos(t))
      },
      labels: [tag('加重臂', levers[0], -1.134, -1.452, 0, -1), tag('钟摆', pendulum, 0, -4.93, 0.167, 1, 1)],
      metric: '每拍转过 ' + round(180 / N, 2) + '°',
    }
  },
  {
    aliases: { 309: '穆奇重力擒纵', 310: '三臂重力擒纵', 311: '双三臂重力擒纵', 312: '布洛克瑟姆擒纵' },
    presets: { 310: [1, 7], 311: [2, 7], 312: [3, 7] },
  }
)
export default [surround, twins, windowFrame, weighted]
