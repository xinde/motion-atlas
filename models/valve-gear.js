import {
  PI,
  TAU,
  cos,
  sin,
  tan,
  sqrt,
  xy,
  max,
  min,
  face,
  place,
  clamp,
  group,
  model,
  pick,
  range,
  round,
  bench,
  post,
  pin,
  pulley,
  arm,
  slotted,
  box,
  rodY,
  rodX,
  disc,
  ring,
  sector,
  tag,
  bore,
  orange,
  steel,
  dark,
  iron,
  brass,
  teal,
  bright,
} from '../lib/solid.js'
import { crankDisk, connecting, Xguide } from '../lib/linkage.js'

const linkMotion = model(
  [185, 171],
  '配气',
  '双偏心换向滑环',
  '两路偏心运动 → 可调阀程',
  '两根偏心杆牵引同一条槽的两端。移动滑环，改变滑块在槽内的位置，输出方向和行程也随之改变。',
  '把换向位置从一端慢慢调到另一端，观察阀杆的相位怎样改变。中间位置两股运动大致抵消，仍能看到有限杆长引起的小幅残余行程。原书中的弯槽在这里用直槽近似，船用预设另加摆动导向。',
  [
    range('换向位置', -100, 100, 1, 76, '%'),
    range('偏心半径', 0.284, 0.554, 0.005, 0.454),
    pick('导向', ['机车滑环', '船用摆杆']),
  ],
  (g, [v, r, k]) => {
    const A = [-2.574, 0],
      L = 3.588,
      H = 1.57,
      Y = v * 0.00633,
      h = -2.71
    bench(g, h, 8.256, 4.61)
    post(g, ...A, h, -1.924, -1.231)
    post(g, ...A, h, 0.637, 0.945)
    pin(g, ...A, -0.166, 0.455, 0.103, 0)
    const rods = [-1, 1].map(i => {
      const z = i * 0.68 - 0.713
      const eccentric = pulley(g, ...A, z, r + 0.329, i > 0 ? orange : iron, 0.223, 0)
      pin(eccentric, r, 0, i < 0 ? 0.107 : -0.422, i < 0 ? 0.422 : -0.107, 0.092, i < 0 ? 1 : -1)
      const rod = connecting(g, steel, L, z - i * 0.321, 0.177)
      pin(rod, L, 0, -0.112, 0.594 - (z - i * 0.321))
      return { i, rod, eccentric }
    })
    const bar = slotted(g, brass, H * 2, 0.449, 0.224, 0.171, 0.343, 2 * H - 0.343, 0.118, [
      [0, 0, bore],
      [2 * H, 0, bore],
    ])
    const valve = group(g)
    pin(valve, 0, 0, 0.312, 1.093, 0.092)
    box(valve, steel, 1.435, 0, 0.927, 3.326, 0.202, 0.207)
    box(valve, orange, 3.05, 0, 0.927, 0.182, 0.513, 0.296)
    Xguide(g, 2.761, 0, h, 0.927)
    let rocker
    if (k) {
      rocker = slotted(g, iron, 2.367, 1.436, 0.212, 0.124, 1.267, 2.253, 0.136)
      post(g, 0.964, -1.483, h, 1.18, 1.713, 0.104, 0.198, 0.21)
      disc(valve, bright, 0, 0, 1.341, 0.116, 0.481)
    }
    function solve(t) {
      const a = xy(...A, r, t + PI / 2),
        b = xy(...A, r, t - PI / 2)
      function X(P, u, i) {
        return P[0] + sqrt(L * L - (Y + i * H * cos(u) - P[1]) ** 2) + i * H * sin(u)
      }
      let l = -1.04,
        r1 = 1.04
      for (let j = 0; j < 24; j++) {
        const u = (l + r1) * 0.5
        if (X(a, u, -1) - X(b, u, 1) > 0) l = u
        else r1 = u
      }
      const u = (l + r1) / 2,
        x = X(a, u, -1)
      const p = [x + H * sin(u), Y - H * cos(u)],
        q = [x - H * sin(u), Y + H * cos(u)]
      return { p, q, a, b, v: x + Y * tan(u) }
    }
    const span = Array.from({ length: 72 }, (_, i) => solve((i * TAU) / 72).v)
    return {
      move(t) {
        const { p, q, a, b, v } = solve(t)
        for (const { i, rod, eccentric } of rods) {
          eccentric.rotation.z = t - (i * PI) / 2
          face(rod, i === -1 ? a : b, i === -1 ? p : q)
        }
        face(bar, p, q)
        valve.position.x = v
        if (k) face(rocker, [0.964, -1.483], [v, 0])
      },
      labels: [tag('偏心盘', rods[1].eccentric, 0, 0, 0.284, -1), tag('滑环', bar, 0.396, 0, 0.141, 1, 1)],
      metric: '阀杆行程 ' + round(max(...span) - min(...span), 3),
    }
  },
  {
    aliases: { 171: '船用双偏心配气', 185: '机车滑环配气' },
    presets: { 171: [-67, 0.414, 1] },
    keywords: '蒸汽机 连杆滑块',
  }
)

const catches = model(
  [181, 182, 183, 184],
  '配气',
  '对角联动阀组',
  '活塞往复 → 阀组切换',
  '当活塞接近行程端点，拨杆切换位置，让一对对角阀开启，同时关闭另一对。',
  '橙色示意进汽阀，蓝绿色示意排汽阀。181 和 182 是同一机构的两个状态，183 和 184 则换成象限形拨片。模型用简化的挂钩和四根阀杆展示开闭次序，不模拟蒸汽流动。',
  [
    pick('换向件', ['斜钩', '象限片']),
    range('提前切换角', 0, 26, 1, 7, '°'),
    pick('初始位置', ['上端', '下端']),
  ],
  (g, [k, v, reverse]) => {
    const h = -3.069
    bench(g, h, 7.916, 3.422)
    const slide = group(g, -2.57, 0, 0)
    rodY(slide, bright, 0, 0, 0, 0.089, 3.116)
    box(slide, orange, 0.281, 0, 0, 0.747, 0.213, 0.308)
    for (const i of [-1, 1]) {
      ring(g, iron, -2.57, 1.608 * i, 0, 0.232, 0.104, 0.231).rotation.x = PI / 2
      box(g, dark, -2.57, 0, -0.431, 0.331, 6.126, 0.438)
    }
    const valves = []
    for (const i of [-1, 1]) {
      const y = 1.012 * i
      post(g, 0, y, h, i < 0 ? -0.743 : -1.216, 0.419)
      const handle = arm(g, iron, 3.531, 0, 0.175, 0.149, {
        holes: [[1.718, 0, bore]],
        bush: false,
        flat: true,
      })
      const pad = group(handle, 1.718)
      if (k)
        sector(pad, brass, 0, 0, 0.191, 0.856, 0.348, i > 0 ? PI : 0, i > 0 ? PI * 1.487 : PI * 0.487, 0.157)
      else box(pad, brass, -1.371, -i * 0.336, 0.213, 0.172, 0.748, 0.167).rotation.z = -i * 0.558
      disc(handle, orange, 0.026, 0, 0, 0.187, 0.266)
      for (const j of [0, 1]) {
        const a = j ? -0.829 : 1.797
        const shaft = group(g, a, y, i > 0 ? 0.529 : 1.114)
        const valve = group(shaft)
        rodY(valve, steel, 0, -0.365, 0, 0.069, 0.793)
        rodY(valve, j ? teal : orange, 0, -0.743, 0, 0.224, 0.107)
        disc(valve, brass, 0, 0, 0, 0.105, 0.141)
        ring(shaft, dark, 0, -1.084, 0, 0.383, 0.194, 0.17, 0.009).rotation.x = PI / 2
        box(shaft, dark, j ? -0.39 : 0.429, -1.084, 0.187, 0.26, 0.176, 0.591)
        const link = group(handle, a + 1.718)
        pin(link, 0, 0, 0.113, shaft.position.z - 0.084, 0.061, 0)
        valves.push({ i, j, handle, pad, valve, y, a })
      }
    }
    const beam = arm(g, steel, 1.245, 0.848, 0.172, 0.14, {
      holes: [[0.6225, 0, bore]],
      bush: false,
      flat: true,
    })
    post(g, 0, 0, h, 0.543, 1.069, 0.096, 0.249, 0.218)
    const bank = group(g, 2.522)
    box(bank, iron, 0.209, -0.076, 1.197, 0.223, 0.19, 0.559)
    box(bank, dark, 0.229, -0.538, 1.521, 0.23, 5.061, 0.467)
    for (const i of [-1, 1])
      box(bank, iron, -1.796, 1.012 * i - 1.084, i > 0 ? 1.015 : 1.542, 4.354, 0.15, 0.187)
    return {
      move(t) {
        const u = t + reverse * PI,
          step = clamp(sin(u + (v * PI) / 180) * 7, -1, 1)
        slide.position.y = 1.316 * cos(u)
        place(beam, xy(0, 0, -0.6225, PI / 2 + 0.622 * step), PI / 2 + 0.622 * step)
        for (const { i, handle, valve, y, a } of valves) {
          const q = 0.125 * i * step
          place(handle, xy(0, y, -1.718, q), q)
          valve.position.y = 0.052 + a * sin(q)
        }
      },
      labels: [tag('换向拨杆', slide, 0.716, 0, 0.153, -1), tag('进汽阀', valves[2].valve, 0, -0.772, 0.227)],
    }
  },
  {
    aliases: { 181: '对角阀组上行', 182: '对角阀组下行', 183: '象限阀组上行', 184: '象限阀组下行' },
    presets: { 182: [0, 7, 1], 183: [1, 7, 0], 184: [1, 7, 1] },
  }
)

const release = model(
  [179, 186, 187, 188, 189],
  '配气',
  '偏心杆脱扣机构',
  '偏心轮回转 → 阀杆离合',
  '带槽的偏心杆放下后，短槽带动阀销往复。提起挂钩，销离开槽口，阀杆停下。',
  '图 179 先脱开再反向，186 至 189 用不同的弹片或手柄控制脱扣。这里把它们归到一个开口槽模型，比较手动选择、脱开和反向重接三个状态，省略挂钩的锁定细节。',
  [
    pick('状态', ['接合', '抬起', '反向']),
    range('偏心距', 0.291, 0.624, 0.003, 0.45),
    pick('手柄', ['直杆', '折杆', '短杆']),
  ],
  (g, [mode, r, k]) => {
    const h = -2.27,
      A = [-2.216, 0.032],
      L = 3.896
    bench(g, h, 8.358, 3.123)
    const w = crankDisk(g, A, r, h, -0.233, 0.829, r + 0.446)
    const rod = connecting(g, steel, L, 0.342)
    const hook = group(g)
    pin(hook, 0, 0, 0.226, 0.913)
    box(hook, brass, 0, 0, 0.713, 0.745, 0.234, 0.167)
    for (const x of [-0.223, 0.223]) box(hook, orange, x, -0.322, 0.713, 0.16, 0.531, 0.21)
    const valve = group(g)
    box(valve, iron, 0.993, 0, 0.11, 2.631, 0.206, 0.204)
    pin(valve, 0, 0, 0.206, 0.922, 0.125)
    Xguide(g, 2.984, -0.432, h, 0.11)
    const arm1 = arm(hook, k ? dark : iron, k === 2 ? 0.627 : 1.217, 0.877, 0.126, 0.134, {
      holes: [],
      flat: true,
    })
    arm1.rotation.z = k === 1 ? 0.755 : 1.57
    if (k === 1) rodX(hook, orange, 1.09, 0.834, 0.901, 0.087, 0.576)
    return {
      move(t) {
        const u = t + (mode === 2 ? PI : 0)
        w.rotation.z = u
        const P = xy(...A, r, u),
          y = mode === 1 ? 0.873 : 0,
          Q = [P[0] + sqrt(L ** 2 - (P[1] - y) ** 2), y]
        face(rod, P, Q)
        place(hook, Q)
        place(valve, [mode === 1 ? A[0] + L : Q[0], -0.432])
      },
      labels: [tag('偏心轮', w, 0, 0, 0.172, -1), tag('脱扣柄', arm1, 0.514, 0, 0.13)],
      metric: mode === 1 ? '已脱开' : '阀杆行程 ' + round(2 * r),
    }
  },
  {
    aliases: { 179: '单机换向机构', 186: '弹柄脱扣', 187: '直柄脱扣', 188: '弯柄脱扣', 189: '短杆脱扣' },
    presets: { 179: [2, 0.45, 0], 186: [0, 0.51, 1], 187: [1, 0.45, 0], 188: [1, 0.45, 1], 189: [1, 0.45, 2] },
  }
)
export default [linkMotion, catches, release]
