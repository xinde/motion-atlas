import {
  PI,
  cos,
  sin,
  xy,
  place,
  clamp,
  group,
  model,
  pick,
  range,
  bench,
  post,
  pin,
  arm,
  box,
  rodY,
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

export default model({
  refs: [181, 182, 183, 184],
  cat: '配气',
  facets: {
    motion: ['直线 → 直线', '直线 → 摆动'],
    purpose: ['配气与控流', '换向'],
    scene: ['发动机', '泵与压缩机'],
    also: ['连杆'],
  },
  title: '对角联动阀组',
  type: '活塞往复 → 阀组切换',
  desc: '当活塞接近行程端点，拨杆切换位置，让一对对角阀开启，同时关闭另一对。',
  detail:
    '橙色示意进汽阀，蓝绿色示意排汽阀。181 和 182 是同一机构的两个状态，183 和 184 则换成象限形拨片。模型用简化的挂钩和四根阀杆展示开闭次序，不模拟蒸汽流动。',
  english: {
    title: 'Diagonal valve linkage',
    summary:
      'At each end of the piston stroke a lever opens one diagonal pair of valves as it closes the opposite pair.',
    detail:
      'Orange indicates steam admission and teal indicates exhaust. Figs. 181 and 182 show two states of one mechanism. Figs. 183 and 184 substitute quadrant-shaped actuators. Simplified hooks and four valve stems show the sequence without simulating steam flow.',
    aliases: {
      181: 'Diagonal valves · upstroke',
      182: 'Diagonal valves · downstroke',
      183: 'Quadrant valves · upstroke',
      184: 'Quadrant valves · downstroke',
    },
  },
  controls: [
    pick('换向件', ['斜钩', '象限片']),
    range('提前切换角', 0, 26, 1, 7, '°'),
    pick('初始位置', ['上端', '下端']),
  ],
  aliases: { 181: '对角阀组上行', 182: '对角阀组下行', 183: '象限阀组上行', 184: '象限阀组下行' },
  presets: { 182: [0, 7, 1], 183: [1, 7, 0], 184: [1, 7, 1] },
  build(g, [k, v, reverse]) {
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
})
