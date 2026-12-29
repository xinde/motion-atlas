import {
  PI,
  cos,
  abs,
  xy,
  angle,
  crossing,
  face,
  place,
  round,
  deg,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  rodY,
  ring,
  pin,
  polygon,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
} from '../lib/solid.js'
import { barrel, diaphragm, bandY } from '../lib/pumps.js'
import { gear, meshAngle } from '../lib/gears.js'
import { cord } from '../lib/bands.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [499, 500],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '直线 → 摆动'],
    purpose: ['计数与测量'],
    scene: ['仪器仪表', '管道系统'],
  },
  title: '弹性元件压力表',
  type: '微小挠曲 → 指针偏转',
  desc: '压力让弹性元件变形。连杆把位移传到扇形齿轮，再经小齿轮放大为指针转动。',
  detail:
    '弯管式从弧顶固定，受压后弯管趋向伸直，两端逐渐分开。膜片式改用夹紧边缘的圆膜片，由中心的挠度带动连杆。刻度只表示运动范围，变形已放大显示。',
  english: {
    title: 'Mechanical pressure gauge',
    summary:
      'Pressure bends a flexible element. A link moves a gear sector, and a small pinion magnifies the pointer motion.',
    detail:
      'The curved tube is fixed at the top of its arc. Pressure tends to straighten it, spreading the ends apart. The diaphragm version uses the deflection at the center of a disc clamped around its edge. The scale shows travel only, and deflection is exaggerated.',
    aliases: { 499: 'Bourdon gauge', 500: 'Diaphragm gauge' },
    keywords: 'Bourdon tube|pressure gauge',
  },
  controls: [
    pick('感压元件', ['弯曲弹簧管', '圆形膜片']),
    range('变形幅度', 0.099, 0.219, 0.003, 0.189),
    pick('齿数比', ['3 倍', '2.5 倍']),
  ],
  presets: { 500: [1, 0.204, 0] },
  aliases: { 499: '波登管压力表', 500: '膜片式压力表' },
  keywords: '弹簧管 压力计 波登管',
  build(g, [mem, A, k]) {
    const N = k ? 30 : 36,
      n = 12,
      D = 0.984,
      m = (D * 2) / (N + n),
      C = [0, -D],
      h = mem ? -3.676 : -2.651
    bench(g, h, 5.449, 3.965)
    ring(g, dark, 0, 0, -0.502, 2.382, 0.13, 0.199)
    ring(g, steel, 0, 0, -0.293, 2.424, 2.191, 0.358)
    post(g, 0, 0, h, mem ? -1.743 : -1.244, 1.393, 0.076)
    pin(g, ...C, -0.56, 1.174, 0.092)
    for (let i = 0; i <= 42; i++) {
      const a = PI / 2 + (i - 21) * 0.063
      const tick = group(g)
      tick.rotation.z = a
      box(tick, i % 7 ? bright : brass, 1.593, 0, -0.338, i % 7 ? 0.108 : 0.224, 0.022, 0.076, 0.005)
    }
    const big = gear(g, ...C, 0.923, N, m, iron, {
      cut: i => abs(i - N / 4) < 5.9,
      d: 0.177,
      detail: false,
      window: 0,
    })
    const small = gear(g, 0, 0, 0.923, n, m, brass, { d: 0.177, h: 0.085, window: 0 })
    const pointer = group(g, 0, 0, 1.201)
    ring(pointer, dark, 0, 0, 0, 0.139, 0.084, 0.117)
    polygon(
      pointer,
      orange,
      [
        [0.105, 0.082],
        [1.497, 0],
        [0.105, -0.082],
      ],
      0,
      0.067,
      [],
      0.006
    )
    const r = 0.542,
      L = mem ? 1.651 : 1.167
    const point = x => (mem ? [0, -2.661 + x] : xy(0, -x, 1.851 + x, PI / 2 - (2.859 * 1.851) / (1.851 + x)))
    const crankAngle = x => angle(C, crossing(C, point(x), r, L, 1))
    const start = crankAngle(0),
      diff = crankAngle(A) - start
    const line = mem ? null : cord(g, brass, 0.103, 150)
    let skin, boss
    if (mem) {
      skin = diaphragm(g, 0, -2.821, 0, 1.319, brass, 0.171)
      bandY(g, iron, 0, -2.859, 0, 1.447, 1.322, 0.14)
      barrel(g, 0, h + 0.39, 0, 1.331, 0.798)
      boss = rodY(g, steel, 0, -2.778, 0, 0.164, 0.225)
    } else {
      box(g, steel, 0, 2.101, -0.078, 0.411, 0.286, 0.383)
      rodY(g, iron, 0, 2.331, 0, 0.155, 0.637)
    }
    const links = (mem ? [1] : [1, -1]).map((i, j) => {
      const z = 0.253 + 0.337 * j
      const crank = arm(g, steel, r, z + 0.146, 0.143, 0.118, {
        bush: false,
        holes: [
          [0, 0, 0.102],
          [r, 0, 0.085],
        ],
        flat: true,
      })
      pin(crank, r, 0, -0.231, 0.079, 0.071, 0)
      const link = connecting(g, orange, L, z, 0.149, {
        holes: [
          [0, 0, 0.086],
          [L, 0, 0.085],
        ],
        flat: true,
      })
      const end = pin(g, 0, 0, mem ? 0.174 : 0.114, z + 0.097, 0.072)
      return { i, crank, link, end }
    })
    return {
      move(t) {
        const d = (A * (1 - cos(t))) / 2,
          a = crankAngle(d)
        if (mem) {
          skin.lift(d)
          boss.position.y = -2.778 + d
        } else {
          const R = 1.851 + d
          line.setPath(u => [...xy(0, -d, R, PI / 2 + ((2 * u - 1) * 2.859 * 1.851) / R), 0])
        }
        for (const { i, crank, link, end } of links) {
          const b = i > 0 ? a : PI - a,
            P = point(d)
          P[0] *= i
          place(crank, C, b)
          face(link, P, xy(...C, r, b))
          place(end, P)
        }
        big.rotation.z = a - start
        small.rotation.z = meshAngle(big.rotation.z, N, n, PI / 2)
        pointer.rotation.z = PI / 2 - ((a - start - diff / 2) * N) / n
      },
      labels: [
        tag('指针', pointer, 1.013, 0, 0.064),
        tag(mem ? '膜片' : '弹簧管', g, mem ? -0.939 : -1.975, mem ? -2.871 : -0.244, 0.088, -1),
      ],
      metric: '满程偏转约 ' + round((abs(diff) * N) / n / deg, 1) + '°',
    }
  },
})
