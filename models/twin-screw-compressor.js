import {
  model,
  range,
  bench,
  group,
  PI,
  disc,
  dark,
  steel,
  teal,
  deg,
  rotate,
  ring,
  iron,
  orange,
  brass,
  box,
  ball,
  mod,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, rig } from '../lib/assemblies/exhibit.js'
import { profile, meshAngle } from '../lib/gears.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { visual, vapor } from '../lib/flow.js'

export default model({
  refs: [],
  project: 130,
  modern: true,
  cat: '容积机械',
  facets: {
    motion: ['旋转 → 旋转', '机械运动 → 流体'],
    purpose: ['压缩', '动力传递'],
    scene: ['泵与压缩机', '工业传动'],
    also: ['齿轮'],
  },
  title: '双螺杆压缩机',
  type: '旋转 → 旋转',
  desc: '一对螺旋转子反向啮合，封闭空间沿轴向缩短。',
  detail:
    '阴阳转子按齿数比反向旋转，螺旋线将齿间空间推向出口。橙色气团越接近排气口越短。采用便于观察啮合的简化螺旋齿形，气团只表示容积变化趋势。',
  english: {
    title: 'Twin-screw compressor',
    summary: 'Opposite-handed rotors carry trapped pockets toward an outlet.',
    detail:
      'The two shafts counter-rotate in the tooth-count ratio. Orange tracers shorten toward discharge. The helical profiles are simplified for viewing and the gas volume is schematic.',
  },
  keywords: '导程 包角 出口位置',
  angle: 52,
  controls: [
    range('主转子导程', 6.8, 9.6, 0.1, 8),
    range('包角', 152, 207, 1, 186, '°'),
    range('排气位置', 0.69, 0.95, 0.01, 0.84),
  ],
  build(g, [lead, twist, exit]) {
    const length = (lead * twist) / 360,
      N = 10,
      K = 13,
      m = 0.156,
      D = ((N + K) * m) / 2
    bench(g, -1.771, length + 2.817, 4.666)
    const assembly = group(g)
    assembly.rotation.y = PI / 2
    const shafts = [N, K].map((n, i) => {
      const sign = i ? 1 : -1
      const x = (sign * D) / 2
      for (const s of [-1, 1]) pillar(g, s * (length / 2 + 0.618), -1.771, -0.255, -x, 0.411, 0.581)
      const rotor = group(assembly, x, 0, 0)
      disc(rotor, dark, 0, 0, 0, 0.222, length + 1.731)
      const pts = profile(n, m, { width: 0.213, root: 1.102, add: 0.697 })
      const body = gridSurface(rotor, i ? steel : teal, 44, pts.length)
      body.reshape((v, w, a, b) => {
        const q = (v - 0.5) * twist * deg * (i ? -N / K : 1)
        return [...rotate(pts[b % pts.length], q), length * (v - 0.5)]
      })
      for (const s of [-1, 1]) {
        ring(rotor, iron, 0, 0, s * (length / 2 + 0.057), (n * m) / 2 - 1.113 * m, 0.234, 0.094, 0.009)
        disc(rotor, orange, n * m * 0.293, 0, s * (length / 2 + 0.128), 0.059, 0.048)
      }
      return rotor
    })
    const nozzle = washerY(g, brass, (exit - 0.5) * length, 1.538, -0.479, 0.357, 0.237, 0.486)
    box(g, iron, 0, -1.288, -0.801, length + 0.128, 0.183, 1.198)
    box(g, dark, 0, -1.565, -0.801, 0.734, 0.397, 0.698)
    box(g, iron, (exit - 0.5) * length, -0.156, -2.114, 0.247, 3.186, 0.175)
    box(g, steel, (exit - 0.5) * length, 1.363, -1.347, 0.308, 0.189, 1.426)
    const tracer = visual(ball(g, vapor, 0, 0, 0, 0.163))
    return rig(
      t => {
        shafts[0].rotation.z = -t
        shafts[1].rotation.z = meshAngle(-t, N, K)
        const v = mod(t / (twist * deg), 1)
        tracer.position.set(length * (v * exit - 0.5), 0.821, -0.257)
        tracer.scale.x = 2.246 - 1.761 * v
      },
      tag('主转子', shafts[0], 0, 0.746, 0.58, -1),
      tag('从转子', shafts[1], 0, 0.858, -0.32),
      tag('排气口', nozzle, 0, 0, 0.279)
    )
  },
})
