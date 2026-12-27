import {
  PI,
  TAU,
  hypot,
  cos,
  sin,
  asin,
  smooth,
  clamp,
  mod,
  xy,
  place,
  round,
  min,
  max,
  abs,
  group,
  model,
  pick,
  range,
  bench,
  post,
  tag,
  pin,
  bore,
  arm,
  box,
  disc,
  rodY,
  rodX,
  pulley,
  brass,
  steel,
  iron,
  orange,
  dark,
  bright,
  paint,
  polygon,
  strut,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { cord } from '../lib/bands.js'
import { gearbox } from '../lib/bevel.js'

function sawrack(g, x, y, w, count, p, z, d, m = iron, reverse = false) {
  const points = [
    [0, 0],
    [w, 0],
  ]
  for (let j = 0; j < count; j++) points.push([w + 0.172, p * j], [w, p * j + p * 0.969])
  points.push([0, count * p])
  const out = group(g, x, y, z)
  if (reverse) out.scale.x = -1
  polygon(out, m, points, 0, d, [], 0.006)
  return out
}

const hooks = model(
  [80, 271],
  '棘轮',
  '双钩提拉齿条',
  '摆杆往复 → 逐齿上升',
  '横杆两端各带一根交叉的拉钩。左右交替抬升，每次摆动将中间的齿条提升一格。',
  '抬起的一侧拉住齿肩，另一侧沿齿背下滑，准备接下一齿。注意两根钩杆在交叉处的前后间距。图 271 横向布置，调到横置即可对照。到达展示行程上限后，沿原路径退回起点。',
  [
    range('齿距', 0.23, 0.39, 0.01, 0.31),
    range('往复次数', 1, 3, 1, 2, ' 次'),
    pick('输出方向', ['竖直', '水平']),
  ],
  (root, [p, k, side]) => {
    const h = -3.842,
      y = 1.319,
      L = 1.249,
      N = 12
    bench(root, side ? -2.561 : h, side ? 7.891 : 5.341, 3.411)
    const g = group(root)
    if (side) {
      g.rotation.z = -PI / 2
      box(root, paint, -1.32, -1.31, -1.081, 0.343, 2.614, 0.36)
    }
    post(g, 0, y, side ? -3.177 : h, -1.109, 0.981)
    const lever = arm(g, orange, 2 * L, 0.78, 0.165, 0.143, {
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [2 * L, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    for (const x of [0, 2 * L]) pin(lever, x, 0, -0.374, 0.461)
    const rack = group(g)
    const hooks = [-1, 1].map(i => {
      sawrack(rack, i * 0.136, (-p * N) / 2, 0.233, N, p, 0, 0.437, iron, i < 0)
      const hook = group(g)
      disc(hook, brass, 0, 0, i < 0 ? 0.056 : 0.318, 0.057, i < 0 ? 0.451 : 0.969)
      const link = strut(g, steel, [0, 0, 0], [1, 0, 0], 0.061)
      return { hook, link, i }
    })
    box(g, dark, 0, -1.513, -0.811, 1.612, 0.342, 0.212)
    box(rack, steel, 0, (-p * N) / 2, 0, 0.558, 0.129, 0.374)
    for (const i of [-1, 1]) box(g, dark, i * 0.662, -1.513, -0.316, 0.103, 0.342, 1.141)
    return {
      move(t) {
        const pos = k * (1 - cos(t)),
          j = Math.floor(pos),
          f = pos - j,
          u = 0.5 - 0.5 * cos(PI * f),
          sign = j % 2 ? 1 : -1
        const theta = asin(((u - 0.5) * sign * p) / L)
        place(lever, xy(0, y, -L, theta), theta)
        const Y = p * (j + u - k) - p * 0.5
        rack.position.y = Y
        for (const { hook, link, i } of hooks) {
          const s = i === sign ? u : 1 - u
          const ty = (s - 0.5) * p - 0.068
          const offset = mod(ty - Y, p)
          // Blend the flank with a finite lift just before the next shoulder.
          const reach =
            0.468 + 0.172 * max(1 - offset / (p * 0.969), smooth(clamp(1 - (p - offset) / 0.14, 0, 1)))
          const tx = -i * reach
          hook.position.set(tx, ty, 0.32)
          const z = i < 0 ? 0.531 : 1.055
          const X = i * L * cos(theta),
            B = y + i * p * (u - 0.5) * sign,
            M = hypot(X - tx, B - ty)
          link.join(
            [X + ((tx - X) * 0.105) / M, B + ((ty - B) * 0.105) / M, z],
            [tx + ((X - tx) * 0.059) / M, ty + ((B - ty) * 0.059) / M, z]
          )
        }
      },
      labels: [tag('摇杆', lever, L + 0.573, 0, 0.087, 1), tag('拉钩', hooks[1].hook, 0, 0, 0.173, -1, 1)],
      metric: '提升 ' + 2 * k + ' 格 · ' + round(2 * k * p),
    }
  },
  { aliases: { 80: '双钩提拉齿条', 271: '横置双爪齿条' }, presets: { 271: [0.31, 2, 1] } }
)

const regulator = model(
  84,
  '棘轮',
  '双排换向进给',
  '改变框高 → 左右进给',
  '转动的拨头位于上下两排棘齿之间。调节齿框高度，可以让拨头接触上排、下排或完全脱开。',
  '调速器可以用这一结构微调阀门。切换中性位置，虽然拨头继续转动，齿框却不再移动。本例把多次单向进给和退回复位合并在一个展示周期内。',
  [
    pick('接触一侧', ['下排', '空挡', '上排']),
    range('步距', 0.29, 0.48, 0.01, 0.38),
    range('每程格数', 2, 5, 1, 4, ' 格'),
  ],
  (g, [k, p, n]) => {
    const h = -2.568,
      r = 0.936,
      H = 1.514,
      dir = 1 - k,
      W = 3.203
    bench(g, h, 7.977, 3.089)
    post(g, 0, 0, h, -0.831, 0.377)
    const carrier = group(g)
    const wheel = arm(g, orange, r, 0.289, 0.157, 0.151, { holes: [[0, 0, bore]], bush: false })
    const roll = disc(wheel, brass, r, 0, -0.208, 0.062, 0.515)
    for (const s of [-1, 1]) {
      const arm = sawrack(carrier, -s * 6 * p, s * H, 0.163, 12, p, 0, 0.336)
      arm.rotation.z = (-s * PI) / 2
      box(carrier, steel, 0, s * (H + 0.068), 0, 2 * W, 0.213, 0.358)
      box(carrier, iron, s * W, 0, 0, 0.203, H * 2 + 0.343, 0.361)
      rodX(carrier, bright, s * (W + 0.49), 0, 0, 0.083, 1.065)
    }
    const shift = H - 0.35 - r
    for (const s of [-1, 1]) {
      const py = -H + dir * shift - 0.298
      box(g, dark, 1.73 * s, (h + py) * 0.5, 0, 0.393, abs(py - h) + 0.065, 0.485)
      disc(g, iron, 1.73 * s, py, 0, 0.118, 0.508)
    }
    return {
      move(t) {
        const u = (n * (1 - cos(t))) / 2,
          a = mod(u, 1) * TAU - PI
        const b = asin(p / (2 * r)),
          b0 = clampStep(a, b)
        const travel = sin(b0) * r + p * 0.5
        carrier.position.x = dir * ((Math.floor(u) - n * 0.5) * p + travel + 0.048)
        carrier.position.y = dir * shift
        wheel.rotation.z = a - PI / 2
        roll.position.x = r - 0.061 - 0.103 * min(1, max(0, (abs(a) - b) * 7))
      },
      labels: [tag('拨头', wheel, r, 0, 0.219, 1), tag('齿框', carrier, -1.636, H, 0.18, -1)],
      metric: dir ? '单程进给 ' + round(p * n) : '中位停歇',
    }
  }
)
function clampStep(u, b) {
  return min(b, max(-b, u))
}

const pedals = model(
  82,
  '棘轮',
  '交替踏板棘轮',
  '双踏板 → 单向旋转',
  '两块踏板通过绳轮相连，踩下一侧，另一侧就回升。两根拉杆交替驱动棘轮。',
  '从侧面观察前后两组杆件。回升的一侧空返，另一侧推动齿轮。棘轮的输出方向在踏板交换时保持不变。',
  [range('棘齿数', 16, 24, 2, 20, ' 齿'), range('每脚进给', 1, 2, 1, 1, ' 齿')],
  (g, [n, k]) => {
    const h = -3.192,
      x = -1.254,
      y = 0.921,
      R = 1.248,
      s = (k * TAU) / n
    bench(g, h, 7.188, 4.38)
    post(g, x, y, h, -1.688, 1.56)
    const w = ratchet(g, x, y, 0, R, n, iron),
      r = 0.872
    const z = group(g, 1.983, 0.422, 0)
    z.rotation.y = PI / 2
    pin(z, 0, 0, -0.527, 0.56)
    const sheave = pulley(z, 0, 0, 0, r, brass, 0.318)
    box(g, dark, 2.489, (h + 0.422) * 0.5, 0, 0.251, -h + 0.422, 0.328)
    const wire = cord(g, brass, 0.035, 96)
    const ends = [-1, 1].map(i => {
      const ax = group(g, x, y, 0)
      const pawl = ratchetPawl(g, w, i * (TAU / n) * Math.round(n / 6), orange)
      const link = arm(ax, steel, R + 0.181, i * 0.464, 0.163, 0.119, { holes: [[0, 0, bore]], bush: false })
      pin(link, R + 0.172, 0, i > 0 ? -0.219 : -0.083, i > 0 ? 0.079 : 0.226, 0.059, 0)
      const crank = arm(ax, orange, 1.446, i * 0.938, 0.166, 0.124, { bush: false })
      const pad = group(g)
      arm(pad, iron, 4.396, 0, 0.177, 0.39, { holes: [[0, 0, bore]], bush: false, flat: true })
      box(pad, dark, 4.155, 0.198, 0, 0.731, 0.066, 0.421)
      box(g, dark, -2.19, -2.696, i * 0.938, 0.233, 0.992, 0.229)
      pin(g, -2.19, -1.855, i * 0.938 - 0.231, i * 0.938 + 0.228, 0.098)
      const line = strut(g, bright, [0, 0, 0], [1, 0, 0], 0.051)
      const pt = group(g)
      pin(pt, 0, 0, -0.107, 0.194, 0.091, 0)
      disc(pt, iron, 0, 0, 0.171, 0.121, 0.131)
      return { i, pawl, link, crank, pad, line, pt }
    })
    return {
      move(t) {
        const u = (1 - cos(t)) * s * 0.5,
          tot = s * (Math.floor(t / TAU) * 2 + (mod(t) < PI ? u / s : 2 - u / s))
        w.rotation.z = tot
        const a = u - s / 2,
          V = 1.446 * sin(a)
        for (const { i, pawl, link, crank, pad, line, pt } of ends) {
          pawl.set(i * u, tot)
          link.rotation.z = pawl.rotation.z
          crank.rotation.z = i * a
          const q = xy(x, y, 1.446, i * a),
            Z = i * 0.938
          pad.position.set(-2.19, -1.855, Z)
          pad.rotation.z = asin((i * V) / 2.374)
          pt.position.set(...q, Z)
          line.join(
            [q[0], q[1] - 0.132, Z + 0.171],
            [q[0], -1.855 + (q[0] + 2.19) * Math.tan(pad.rotation.z) + 0.203, Z]
          )
        }
        sheave.rotation.z = -V / r
        wire.wrap(
          [
            [-0.938, -2.019 + 4.173 * Math.tan(ends[1].pad.rotation.z), 0],
            [0, 0, -r],
            [0.938, -2.019 + 4.173 * Math.tan(ends[0].pad.rotation.z), 0],
          ],
          0
        )
        wire.position.set(1.983, 0.422, 0)
        wire.rotation.y = PI / 2
      },
      labels: [tag('棘轮', w, 0, 0, 0.287, -1), tag('踏板', ends[1].pad, 4.12, 0.119, 0.187, 1, 1)],
      metric: '每周期进给 ' + 2 * k + ' 齿',
    }
  }
)

const crown = model(
  [83, 237],
  '棘轮',
  '端面棘齿传动',
  '往复摆动 → 端面分度',
  '爪尖落在水平轮的上端面。工作行程推过一个齿，回程时沿着斜面爬回。',
  '从侧面可以看到棘齿在端面上形成一圈斜坡。图 83 用两个反向棘齿弧交替驱动，图 237 只有一根摆臂。模型把每段齿弧的接触端简化为一个抬升爪。',
  [range('端齿数', 12, 24, 2, 18, ' 齿'), pick('驱动', ['双爪', '单爪'])],
  (g, [n, k]) => {
    bench(g, -1.892, 5.714, 4.442)
    const root = gearbox(g),
      wheel = pulley(root, 0, 0, -0.398, 1.838, iron, 0.26, 6)
    const pitch = TAU / n
    for (let i = 0; i < n; i++) {
      const block = group(wheel)
      block.rotation.z = i * pitch
      block.position.set(1.591 * cos(i * pitch), 1.591 * sin(i * pitch), 0.127)
      const top = group(block)
      top.rotation.y = PI / 2
      const L = 2 * 1.37 * Math.tan(pitch / 2)
      polygon(
        top,
        steel,
        [
          [0, -L / 2],
          [-0.241, -L / 2],
          [-0.064, L / 2],
          [0, L / 2],
        ],
        0,
        0.429,
        [],
        0
      )
    }
    pin(root, 0, 0, -1.89, 1.163)
    rodY(g, paint, 0, -1.257, 0, 0.37, 1.22)
    const levers = Array.from({ length: 2 - k }, (_, i) => {
      const hand = arm(root, orange, 1.598, 0.652 + i * 0.286, 0.186, 0.155, { bush: false })
      const stick = disc(hand, brass, 1.598, 0, -0.356, 0.078, 0.699)
      return { hand, stick }
    })
    return {
      move(t) {
        const u = (1 - cos(t)) * 0.5,
          tot = (Math.floor(t / TAU) * (2 - k) + (mod(t) < PI ? u : k ? 1 : 2 - u)) * pitch
        wheel.rotation.z = tot
        levers.forEach(({ hand, stick }, i) => {
          const a = i ? PI - u * pitch : u * pitch
          hand.rotation.z = a
          const contact = mod(a - tot + pitch * 0.5, pitch) / pitch
          const z = 0.652 + i * 0.286,
            target = contact > 0.725 ? -0.008 : -0.008 - 0.128 * max(0, contact - 0.204)
          stick.position.z = (target - z) / 2
          stick.scale.z = (z - target) / 0.699
        })
      },
      labels: [tag('端齿', wheel, 1.562, 0, 0.285), tag('摆臂', levers[0].hand, 1.014, 0, 0.124, -1)],
      metric: '每周期前进 ' + (2 - k) + ' 齿',
    }
  },
  { aliases: { 83: '双齿弧端面棘轮', 237: '单摆臂端面棘轮' }, presets: { 237: [16, 1] } }
)
export default [hooks, regulator, pedals, crown]
