import {
  T,
  TAU,
  cos,
  sin,
  mod,
  floor,
  phase,
  smooth,
  model,
  pick,
  range,
  bench,
  tag,
  round,
  ring,
  group,
  disc,
  bolt,
  plate,
  hole,
  box,
  sector,
  steel,
  dark,
  black,
  iron,
  orange,
  paint,
  bright,
  brass,
} from '../lib/solid.js'

// Integrate a trapezoidal speed profile. The rotor stops only after both
// pads have seated; the two release motions occur in reverse order.
export function brakePose(t, gap, turns) {
  const u = mod(t / TAU, 1)
  const ramp = (a, b) => smooth(phase(u, a, b))
  const inner = gap * (ramp(0.025, 0.16) - ramp(0.78, 0.905))
  const carriage = gap * (ramp(0.16, 0.26) - ramp(0.66, 0.78))
  const x = phase(u, 0.26, 0.44),
    y = phase(u, 0.75, 0.93)
  const run = Math.min(u, 0.26) + 0.18 * (x - (x * x) / 2) + 0.09 * y * y + Math.max(0, u - 0.93)
  return { inner, carriage, angle: turns * TAU * (floor(t / TAU) + run / 0.51) }
}

export default model({
  refs: [],
  legacy: 17,
  modern: true,
  cat: '摩擦',
  facets: {
    motion: ['直线 → 直线', '触发 → 启停'],
    purpose: ['制动与止逆', '夹紧'],
    scene: ['汽车'],
    also: ['夹持', '活塞'],
  },
  title: '浮动钳盘式制动器',
  type: '单侧推压 → 双面制动',
  desc: '先看里侧活塞推近刹车片，再看橙色钳体沿导销反向滑动，让外片夹住转盘。切到俯视最清楚。',
  detail:
    '浮钳只有一侧装有活塞。内片贴近制动盘后，反作用力使钳体移动，把外片也带向盘面。松开时两边恢复间隙。这里放大了间隙并分阶段演示夹紧、减速和释放，转速按给定曲线变化。',
  english: {
    title: 'Floating disc brake',
    summary:
      'The inner pad moves first. Then the orange caliper slides the other way on its pins. Try the top view.',
    detail:
      'A piston acts on the inner pad. Its reaction slides the caliper along the guides and brings the outer pad to the other face of the disc. Both clearances reopen on release. The gaps are exaggerated and braking speed follows a prescribed curve.',
    keywords: 'floating caliper|car brake|disc brake pads|automotive',
  },
  keywords: '汽车 卡钳 刹车 碟刹 制动盘 滑销 现代生活',
  angle: 72,
  controls: [
    range('单侧间隙', 0.09, 0.27, 0.01, 0.2),
    pick('空转圈数', ['每周期一圈', '每周期两圈', '每周期三圈'], 1),
  ],
  build(g, [gap, mode]) {
    bench(g, -2.63, 6.2, 3.74, 0.21, -0.264)
    box(g, paint, 0, -1.29, -0.881, 0.663, 2.7, 0.51)
    box(g, dark, 0, -2.532, -0.881, 1.42, 0.194, 0.929)
    disc(g, iron, 0, 0, -0.883, 0.58, 0.526)
    disc(g, steel, 0, 0, -0.168, 0.195, 1.61)
    disc(g, black, 0, 0, 0.677, 0.266, 0.08)
    const rotor = group(g)
    const shape = new T.Shape()
    shape.absarc(0, 0, 2.114, 0, TAU)
    hole(shape, 0, 0, 0.866)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) {
        const a = (i * TAU) / 10 + j * 0.055,
          r = 1.236 + j * 0.233
        hole(shape, r * cos(a), r * sin(a), 0.068)
      }
    plate(rotor, steel, shape, 0, 0, 0, 0.22, 0.008)
    ring(rotor, bright, 0, 0, 0, 2.121, 2.108, 0.207, 0.004)
    ring(rotor, iron, 0, 0, 0, 0.908, 0.208, 0.443)
    ring(rotor, paint, 0, 0, 0.31, 0.773, 0.209, 0.226)
    ring(rotor, bright, 0, 0, 0.454, 0.394, 0.21, 0.069)
    for (let i = 0; i < 5; i++) {
      const a = (TAU * i) / 5
      bolt(rotor, 0.586 * cos(a), 0.586 * sin(a), 0.425, 0.109)
    }
    sector(rotor, brass, 0, 0, 0, 2.152, 2.119, -0.05, 0.05, 0.18, 0.004)
    // Sliding bracket. Two sleeves travel on fixed guide pins beyond the disc.
    const shoe = group(g),
      frame = group(g)
    const pad = 0.118 + gap
    for (const s of [-1, 1]) {
      const y = 1.04 * s
      if (s > 0) box(g, iron, 2.37, (-2.63 + y) / 2, -1.514, 0.257, y + 2.63, 0.206)
      box(g, paint, 2.37, y, -1.513, 0.383, 0.398, 0.257)
      disc(g, bright, 2.37, y, -0.209, 0.092, 2.494)
      disc(g, dark, 2.37, y, 1.085, 0.124, 0.093)
      ring(frame, orange, 2.37, y, 0, 0.22, 0.103, 1.324)
      ring(frame, dark, 2.37, y, 0.669, 0.177, 0.103, 0.041)
      const holder = s > 0 ? frame : shoe
      sector(holder, black, 0, 0, s * (pad + 0.061), 2.035, 1.236, -0.364, 0.364, 0.122, 0.009)
      sector(holder, iron, 0, 0, s * (pad + 0.167), 2.068, 1.191, -0.396, 0.396, 0.093, 0.01)
    }
    box(g, dark, 2.37, -2.548, -1.51, 0.678, 0.166, 0.782)
    box(frame, orange, 2.365, 0, 0, 0.343, 1.702, 1.293, 0.08)
    box(frame, orange, 1.931, 0, pad + 0.34, 1.306, 1.375, 0.246, 0.076)
    box(frame, paint, 1.856, 0, pad + 0.471, 0.744, 0.481, 0.041, 0.02)
    for (const y of [-0.446, 0.446]) bolt(frame, 1.761, y, pad + 0.46, 0.107)
    // The ram slides relative to the moving housing by the sum of the gaps.
    disc(shoe, bright, 1.65, 0, -pad - 0.539, 0.305, 0.65)
    ring(frame, orange, 1.65, 0, -pad - 0.652, 0.443, 0.319, 0.766)
    box(frame, orange, 2.165, 0, -pad - 0.495, 0.408, 1.114, 0.486)
    return {
      move(t) {
        const { inner, carriage, angle } = brakePose(t, gap, mode + 1)
        rotor.rotation.z = angle
        frame.position.z = -carriage
        shoe.position.z = inner
      },
      labels: [
        tag('制动盘', rotor, -1.45, 1.01, 0.11, -1),
        tag('浮动钳体', frame, 1.636, 0.068, pad + 0.48),
        tag('内摩擦片', shoe, 1.58, -0.598, -pad - 0.06, 1, 1),
      ],
      metric: '活塞相对行程 ' + round(2 * gap),
    }
  },
})
