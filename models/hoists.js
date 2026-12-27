import {
  sin,
  abs,
  group,
  model,
  range,
  pick,
  round,
  box,
  rodY,
  pin,
  tag,
  steel,
  iron,
  brass,
  orange,
  paint,
  dark,
} from '../lib/solid.js'
import { load, gantry, hanger, sheave, hand, lineCord, bowCord } from '../lib/hoist.js'

const tackle = model(
  [12, 13, 14, 18, 15],
  '滑轮',
  '起重滑轮组',
  '拉动绳端 → 重物升降',
  '一只定滑轮只改变施力方向。增加承重绳段后，提起同样的重量更省力，但要拉更长的绳子。',
  '比较同一牵引行程下的升高量。理想情况下，承重绳段数就是力的放大倍数。选择七股的怀特滑轮时，上下滑轮按绳速配置不同直径，最上方增加一个转向轮，便于向下拉绳。绳股沿轴向依次排开，略去小角度偏斜的影响。',
  [
    pick('绕绳结构', ['单定轮', '一动一定', '三股', '四股', '六股', '怀特七股']),
    range('拉动行程', 0.38, 1.42, 0.01, 1.23),
  ],
  (g, [k, stroke]) => {
    const n = [1, 2, 3, 4, 6, 7][k],
      h = 2.934,
      y = 1.824,
      Y = -0.738
    gantry(g, 4.375, h, -3.119, 4.487, -1.817)
    const top = group(g, 0, y, 0),
      bottom = group(g, 0, Y, 0),
      wire = hand(g)
    const width = (0.315 * (n - 1)) / 2 + 0.365
    box(top, paint, 0, (h - y) / 2, -1.815, 0.369, h - y, 0.364)
    pin(top, 0, 0, -1.816, width)
    if (n > 1) pin(bottom, 0, 0, -width, width)
    const radii = Array.from({ length: n }, (_, i) =>
      k === 5 ? 0.15 + (n - i) * 0.082 : n > 3 ? 0.568 : 0.661
    )
    const rx = () => 0
    const z = i => 0.63 * (i - (n - 1) / 2)
    const zf = z(0),
      ze = z(n - 1),
      r = radii[0]
    const reels = radii.map((R, i) => {
      const p = i % 2 ? bottom : top
      const roll = sheave(p, rx(i), 0, z(i) * 0.5, R, i % 2 ? iron : orange, 0.268)
      bowCord(p, rx(i), 0, z(i) * 0.5, R, i % 2 === 0)
      return roll
    })
    const lines = radii.map(() => lineCord(g))
    const front = lineCord(g),
      xL = rx(0) - r,
      xR = rx(n - 1) + (n % 2 ? 1 : -1) * radii.at(-1)
    const mass = load(bottom, n === 1 ? xR : 0, n === 1 ? 0 : -1.079, 0, 1.206)
    if (n > 1) {
      for (const s of [-1, 1]) rodY(bottom, dark, 0, -0.563, s * (width - 0.02), 0.075, 1.146)
      box(bottom, iron, 0, -1.112, 0, 0.235, 0.135, 2 * width + 0.078)
      const a = n % 2 ? bottom : top,
        zz = ze * 0.5 + 0.305
      box(a, brass, xR * 0.5, 0, zz, abs(xR) + 0.15, 0.17, 0.147)
    }
    return {
      move(t) {
        const pull = (sin(t) * stroke) / 2
        bottom.position.y = Y + pull / n
        wire.position.set(xL, 0.745 - pull, zf * 0.5)
        front.join([xL, 0.747 - pull, zf * 0.5], [xL, y, zf * 0.5])
        for (let i = 0; i < n; i++) {
          const a = i % 2 ? bottom : top,
            b = i % 2 ? top : bottom,
            s = i % 2 ? -1 : 1
          const u = i < n - 1 ? rx(i + 1) + s * radii[i + 1] : xR
          lines[i].join(
            [rx(i) + s * radii[i], a.position.y, z(i) * 0.5],
            [
              u,
              b.position.y + (i < n - 1 ? 0 : n === 1 ? 0.001 : i % 2 ? -0.085 : 0.085),
              i < n - 1 ? z(i + 1) * 0.5 : n === 1 ? 0 : ze * 0.5 + 0.305,
            ]
          )
          reels[i].rotation.z = (pull * (n - i)) / (n * radii[i])
        }
      },
      labels: [
        tag('牵引端', wire, 0, -0.123, 0.1, -1),
        tag(n === 1 ? '重物' : '动滑轮', n === 1 ? mass : bottom, 0, 0, n === 1 ? 0.222 : width + 0.07),
      ],
      metric: '理想倍率 ' + n + ' ∶ 1 · 提升 ' + round(stroke / n, 3),
    }
  },
  {
    presets: { 13: [1, 1.23], 14: [4, 1.23], 18: [2, 1.23], 15: [5, 1.23] },
    aliases: { 12: '定滑轮', 13: '动滑轮', 14: '多轮滑车组', 18: '三股滑轮组', 15: '怀特滑轮组' },
    keywords: '重物 起重 省力 白氏滑轮',
  }
)

// A travelling sheave is suspended from the end of a second rope.
const spanish = model(
  [16, 17],
  '滑轮',
  '西班牙滑车',
  '两根牵引绳 → 复合起重',
  '一根绳移动中间的滑轮，另一根绳从这个滑轮绕过。两只动滑轮的升降方向相反。',
  '图 16 的第一根绳绕过下轮，重物上升一份，中间轮下降两份。图 17 用第一根绳直接连接两个轮轴，重物上升一份，中间轮下降一份。另一路绳长约束使两种绕法分别得到五倍和四倍的理想倍率。',
  [pick('悬挂方式', ['绳绕下轮', '绳系下轴']), range('牵引行程', 0.41, 1.51, 0.01, 1.27)],
  (g, [mode, pull]) => {
    const r = mode ? 0.456 : 0.362,
      a = -0.784,
      c = a + 2 * r,
      b = a + r * (mode ? 1 : 1.5),
      rc = mode ? r : r * 2,
      y = 1.834,
      h = 2.811
    gantry(g, 4.29, h, -3.153)
    const A = group(g, a, -1.055, 0),
      C = group(g, c, 0.29, 0)
    const top = sheave(g, b, y, -0.436, mode ? r : r / 2, orange, 0.244),
      low = sheave(A, 0, 0, mode ? 0.436 : -0.436, r, iron),
      mid = sheave(C, 0, 0, 0.436, rc, brass)
    const w = hand(g)
    pin(g, b, y, -1.328, -0.251)
    box(g, dark, b, (h + y) / 2, -1.242, 0.229, h - y, 0.239)
    hanger(g, a - r, h, mode ? 0.436 : -0.436)
    for (const block of [A, C]) pin(block, 0, 0, -0.71, 0.723)
    rodY(A, steel, 0, -0.428, 0.668, 0.065, 0.897)
    load(A, 0, -0.822, 0.668, 1.12)
    bowCord(g, b, y, -0.436, mode ? r : r / 2)
    bowCord(A, 0, 0, mode ? 0.436 : -0.436, r, false)
    bowCord(C, 0, 0, 0.436, rc)
    const ropes = Array.from({ length: 5 }, () => lineCord(g))
    const gain = mode ? 4 : 5
    return {
      move(t) {
        const s = (sin(t) * pull) / (2 * gain),
          yA = -1.055 + s,
          yC = 0.29 - (mode ? 1 : 2) * s,
          dy = -0.617 - gain * s
        A.position.y = yA
        C.position.y = yC
        w.position.set(c + rc, dy, 0.436)
        ropes[0].join([a - r, h - 0.193, mode ? 0.436 : -0.436], [a - r, yA, mode ? 0.436 : -0.436])
        ropes[1].join([c, y, -0.436], [c, yC + 0.104, -0.436])
        ropes[2].join([a + (mode ? 0 : r), y, -0.436], [a + (mode ? 0 : r), yA + (mode ? 0.104 : 0), -0.436])
        ropes[3].join([a + (mode ? r : 0), yA + (mode ? 0 : 0.104), 0.436], [c - rc, yC, 0.436])
        ropes[4].join([c + rc, yC, 0.436], [c + rc, dy + 0.002, 0.436])
        top.rotation.z = mode ? -s / r : (-4 * s) / r
        low.rotation.z = s / r
        mid.rotation.z = (-3 * s) / rc
      },
      labels: [tag('中间轮', C, 0, 0, 0.796), tag('负载轮', A, 0, 0, 0.804, -1)],
      metric: '理想倍率 ' + gain + ' ∶ 1',
    }
  },
  { presets: { 17: [1, 1.27] }, aliases: { 16: '五倍西班牙滑车', 17: '四倍西班牙滑车' } }
)

const cascade = model(
  [19, 20, 21, 22],
  '滑轮',
  '串级滑轮组',
  '多级绕绳 → 行程缩短',
  '每一级绳端都连着另一级轮轴。改变绳头固定的位置，观察各级位移怎样累积。',
  '把绳头系在重物上时，各级的相对位移逐级加倍，理想倍率为二的级数次方再减一。把绳头系在顶梁上时，每一级动滑轮把行程减半，最右侧的定滑轮只改变施力方向。',
  [
    range('滑轮级数', 2, 3, 1, 3, ' 级'),
    pick('绳头位置', ['重物端', '顶梁端']),
    pick('轮径', ['等径', '递减']),
    range('牵引行程', 0.35, 1.24, 0.01, 1.03),
  ],
  (g, [n, inverse, taper, d]) => {
    const h = 3.032,
      r = 0.421,
      y = 2.241
    gantry(g, 4.923, h, -3.275)
    const stack = [],
      Z = i => 0.147 * (i % 2 ? -1 : 1),
      R = i => r - (taper ? 0.057 * i : 0)
    let x = 0.656
    const w = hand(g),
      mass = load(g, 0, -2.06, 0, inverse ? 0.954 : 1.537, 0.677)
    const scale = 2 ** n - (inverse ? 0 : 1)
    for (let i = 0; i < n; i++) {
      const a = R(i),
        u = inverse ? -0.845 + x - 0.62 : x
      const p = group(g, u, 0, Z(i)),
        wheel = sheave(p, 0, 0, 0, a, i ? iron : orange)
      pin(p, 0, 0, -0.364, 0.364)
      bowCord(p, 0, 0, 0, a, !inverse)
      if (inverse) hanger(g, u - a, h, Z(i))
      else if (i === 0) {
        box(g, dark, u, (h + y) / 2, -1.22, 0.247, h - y, 0.289)
        box(g, dark, u, y, -0.728, 0.202, 0.196, 1)
      }
      stack.push({ p, wheel, u, a, left: lineCord(g), right: lineCord(g) })
      x += inverse ? a : -a
    }
    if (inverse) {
      x = stack[n - 1].u + stack[n - 1].a + r
      box(g, dark, x, (h + y) / 2, -1.22, 0.247, h - y, 0.289)
      pin(g, x, y, -1.22, 0.412)
      const wheel = sheave(g, x, y, Z(n - 1), r, orange)
      bowCord(g, x, y, Z(n - 1), r)
      stack.push({ p: group(g, x, y, 0), wheel, u: x, a: r, right: lineCord(g) })
      rodY(mass, iron, 0, 0.365, -0.136, 0.05, 0.75)
      mass.position.x = stack[0].u
    } else mass.position.x = (stack[0].u + r + stack[n - 1].u + stack[n - 1].a) / 2
    return {
      move(t) {
        const s = (sin(t) * d) / (scale * 2),
          Y = -2.02 + s
        mass.position.y = Y
        w.position.set(inverse ? x + r : stack[n - 1].u - stack[n - 1].a, -0.913 - scale * s, Z(n - 1))
        for (let i = 0; i < n; i++) {
          const { p, wheel, a } = stack[i]
          p.position.y = inverse
            ? Y + 0.737 + i * (2.081 / (n - 1)) + (2 ** i - 1) * s
            : y - i * 1.19 - (2 ** i - 1) * s
          wheel.rotation.z = ((inverse ? -1 : 1) * s * 2 ** i) / a
        }
        for (let i = 0; i < n; i++) {
          const { p, u, a, left, right } = stack[i],
            b = p.position.y
          const other = i + 1 < n ? stack[i + 1].p.position.y : inverse ? y : w.position.y
          left.join(
            [u - a, b, Z(i)],
            [u - a, inverse ? h - 0.193 : i + 1 < n ? other + 0.104 : other + 0.002, Z(i)]
          )
          right.join([u + a, b, Z(i)], [u + a, inverse ? (i + 1 < n ? other - 0.104 : other) : Y, Z(i)])
        }
        if (inverse) {
          stack[n].right.join([x + r, y, Z(n - 1)], [x + r, w.position.y + 0.002, Z(n - 1)])
          stack[n].wheel.rotation.z = (-scale * s) / r
        }
      },
      labels: [
        tag('拉绳端', w, 0, -0.1, 0.116, inverse ? 1 : -1),
        tag('重物', mass, 0, -0.37, 0.26, inverse ? -1 : 1, 1),
      ],
      metric: '理想倍率 ' + scale + ' ∶ 1 · 提升 ' + round(d / scale, 3),
    }
  },
  {
    presets: { 19: [3, 0, 1, 1.03], 20: [3, 0, 0, 1.03], 21: [2, 0, 0, 1.03], 22: [3, 1, 0, 1.03] },
    aliases: { 19: '递减轮径滑轮组', 20: '等径串级滑轮组', 21: '两级复合滑轮', 22: '倍增滑轮组' },
  }
)
export default [tackle, spanish, cascade]
