import {
  TAU,
  PI,
  atan2,
  cos,
  sin,
  hypot,
  sqrt,
  group,
  box,
  disc,
  arm,
  ring,
  strut,
  ball,
  pin,
  bench,
  tag,
  model,
  range,
  pick,
  steel,
  bright,
  brass,
  dark,
  paint,
  orange,
  teal,
  black,
  iron,
  round,
} from '../lib/solid.js'
const R = 1.56,
  r = 0.562,
  Y = 2.42,
  upper = 1.467,
  lower = 3.614,
  spread = 0.317
const azimuth = i => (i * TAU) / 3 - 0.46
export function toolPath(t, span, mode) {
  const x = span * cos(t)
  const z = mode === 0 ? 0 : span * 0.54 * sin(t)
  const y = mode === 2 ? -1.37 : -1.435 - 0.432 * cos(2 * t)
  return [x, y, z]
}
// In each motor's vertical plane the lower rod has projected length
// sqrt(lower² - z²). Use the outward circle intersection for the elbow.
export function solveBranch(i, [x, y, z]) {
  const a = azimuth(i)
  const dx = x * cos(a) - z * sin(a) + r - R,
    dy = y - Y,
    dz = x * sin(a) + z * cos(a)
  const d = hypot(dx, dy),
    along = (upper * upper - lower * lower + dz * dz + d * d) / (2 * d)
  const across = sqrt(upper * upper - along * along)
  const ex = (along * dx - across * dy) / d,
    ey = (along * dy + across * dx) / d
  return { theta: atan2(ey, ex), elbow: [R + ex, Y + ey, 0], joint: [R + dx, y, dz] }
}

function horizontal(g, m, y, R, h) {
  const o = disc(g, m, 0, y, 0, R, h)
  o.rotation.x = -PI / 2
  return o
}
export default model({
  refs: [],
  legacy: 21,
  modern: true,
  cat: '并联机构',
  facets: {
    motion: ['空间复合运动', '曲线轨迹'],
    purpose: ['运动合成', '导向与支承'],
    scene: ['机器人', '自动化'],
    also: ['连杆'],
  },
  title: 'Delta 分拣机器人',
  type: '三臂摆动 → 空间平移',
  desc: '三台电机都装在顶部，六根细杆一起拉动吸盘。切到侧面，观察它如何在两个工位间保持水平。',
  detail:
    '每条支链有一根主动臂和两根等长的平行杆。杆对限制末端平台的转动，三条支链共同决定位置。演示先给定吸盘轨迹，再按固定杆长反求各电机转角。吸盘只示意工具位置，不模拟真空吸附。',
  english: {
    title: 'Delta pick-and-place robot',
    summary:
      'Three overhead motors guide six rods. Inspect the suction cup from the side as it stays level during a transfer.',
    detail:
      'Each branch has a powered arm and two parallel rods of equal length. Together the branches constrain the platform orientation. The model starts with a tool path and solves each motor angle from the rod lengths. The cup marks the tool position without simulating suction.',
    keywords: 'parallel robot|pick and place|packaging|robot arm|delta robot',
  },
  keywords: '并联机械臂 分拣机 包装机器人 高速拾取 三角洲 吸盘 现代生活',
  angle: 28,
  controls: [
    pick('取放路径', ['直线取放', '环形取放', '水平巡回'], 1),
    range('横向半幅', 0.52, 1.09, 0.01, 0.94),
  ],
  build(g, [mode, span]) {
    bench(g, -2.87, 6.8, 5.89)
    for (const s of [-1, 1]) {
      box(g, iron, s * 2.705, 0.181, -2.534, 0.235, 6.108, 0.239)
      box(g, paint, s * 2.705, -2.758, -2.534, 0.56, 0.224, 0.609)
      box(g, dark, s * 2.705, 3.209, -2.534, 0.374, 0.373, 0.398)
    }
    box(g, paint, 0, 3.265, -2.536, 5.603, 0.208, 0.259)
    for (const s of [-1, 1]) box(g, steel, s * 0.915, 3.257, -1.899, 0.302, 0.19, 1.399)
    horizontal(g, dark, 3.208, 1.975, 0.177)
    horizontal(g, steel, 3.305, 1.593, 0.068)
    // Two target pedestals sit just under the low points of the path.
    for (const side of [-1, 1]) {
      const spot = group(g, span * side, -2.87, 0)
      horizontal(spot, dark, 0.067, 0.458, 0.134)
      horizontal(spot, iron, 0.192, 0.411, 0.132)
      horizontal(spot, side < 0 ? teal : orange, 0.273, 0.427, 0.037)
      horizontal(spot, steel, 0.339, 0.365, 0.089)
      ring(spot, paint, 0, 0.386, 0, 0.31, 0.234, 0.011, 0.002).rotation.x = -PI / 2
    }
    const tool = group(g)
    horizontal(tool, orange, -0.193, 0.657, 0.142)
    horizontal(tool, paint, -0.309, 0.446, 0.101)
    horizontal(tool, bright, -0.413, 0.159, 0.181)
    horizontal(tool, teal, -0.507, 0.211, 0.059)
    horizontal(tool, black, -0.561, 0.297, 0.057)
    const arms = []
    for (let i = 0; i < 3; i++) {
      const anchor = group(g),
        out = group(tool)
      anchor.rotation.y = out.rotation.y = azimuth(i)
      for (const side of [-1, 1]) {
        box(anchor, iron, R, 2.797, side * 0.235, 0.361, 0.657, 0.121)
        disc(anchor, paint, R, Y, side * 0.424, 0.299, 0.312)
        disc(anchor, bright, R, Y, side * 0.59, 0.229, 0.049)
      }
      pin(anchor, R, Y, -0.532, 0.606, 0.104)
      const shoulder = arm(anchor, orange, upper, 0, 0.189, 0.214, { flat: true, bush: false })
      shoulder.position.set(R, Y, 0)
      box(shoulder, brass, upper / 2, 0, 0.108, upper - 0.613, 0.154, 0.028, 0.012)
      disc(shoulder, bright, upper, 0, 0, 0.102, 2 * spread)
      disc(out, dark, r, 0, 0, 0.095, 2 * spread)
      box(out, iron, r, -0.103, 0, 0.144, 0.176, 0.273)
      const rods = []
      for (const side of [-1, 1]) {
        ball(shoulder, steel, upper, 0, side * spread, 0.121)
        ball(out, brass, r, 0, side * spread, 0.121)
        const tube = strut(anchor, i === 2 ? iron : dark, [0, 0, 0], [1, 1, 1], 0.047)
        rods.push({ tube, side })
      }
      arms.push({ shoulder, rods })
    }
    return {
      move(t) {
        const pos = toolPath(t, span, mode)
        tool.position.set(...pos)
        arms.forEach(({ shoulder, rods }, i) => {
          const { theta, elbow, joint } = solveBranch(i, pos)
          shoulder.rotation.z = theta
          for (const { tube, side } of rods) {
            const offset = side * spread
            const at = s => elbow.map((v, j) => v + (joint[j] - v) * s + (j === 2 ? offset : 0))
            tube.join(at(0.125 / lower), at(1 - 0.125 / lower))
          }
        })
      },
      labels: [
        tag('主动臂', arms[0].shoulder, 0.78, 0, 0.14),
        tag('平行杆对', arms[2].rods[1].tube, 0, 0, 0, -1),
        tag('末端吸盘', tool, 0, -0.504, 0.192, 1, 1),
      ],
      metric: '横向行程 ' + round(2 * span),
    }
  },
})
