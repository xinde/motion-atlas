import {
  model,
  range,
  bench,
  group,
  rodX,
  iron,
  paint,
  steel,
  ball,
  orange,
  TAU,
  box,
  teal,
  rodY,
  brass,
  dark,
  sin,
  deg,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 66,
  modern: true,
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['动力传递', '平衡与补偿'],
    scene: ['汽车'],
    also: ['滚动导向'],
  },
  title: '三销式伸缩接头',
  type: '旋转 → 旋转',
  desc: '三只滚轮沿壳体纵槽滑动，同时容纳角偏转和轴向伸缩。',
  detail:
    '三销架位于倾斜轴端，三只滚轮分别沿外壳直槽往返。轴线夹角引起各销的周期性轴向偏移，整体伸缩又给三只滚轮叠加相同的平移量。',
  english: {
    title: 'Tripod plunge joint',
    summary: 'Three rollers slide along axial tracks as the joint plunges.',
    detail:
      'Tilting the tripod shaft gives each trunnion a different periodic axial offset. Plunge adds the same translation to all three. The housing is opened to expose each straight track.',
  },
  keywords: '摆角 伸缩量',
  angle: 66,
  controls: [range('摆角', 4, 22, 1, 16, '°'), range('伸缩量', 0.21, 0.81, 0.02, 0.61)],
  build(g, [tilt, slide]) {
    bench(g, -1.947, 8.392, 4.117)
    pillar(g, -3.326, -1.947, -0.376, 0, 0.539, 0.901)
    const outer = group(g)
    rodX(outer, iron, -2.933, 0, 0, 0.347, 1.683)
    rodX(outer, paint, -2.043, 0, 0, 1.387, 0.245)
    const fork = group(g)
    rodX(fork, steel, 1.857, 0, 0, 0.144, 3.667)
    ball(fork, orange, 0, 0, 0, 0.398)
    const rollers = []
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3
      const channel = group(outer),
        p = group(fork)
      channel.rotation.x = p.rotation.x = a
      box(channel, teal, -0.299, 1.314, 0, 3.377, 0.116, 0.841)
      for (const s of [-1, 1]) box(channel, iron, -0.329, 1.159, s * 0.336, 3.306, 0.286, 0.134)
      rodY(p, steel, 0, 0.59, 0, 0.122, 0.539)
      const roll = group(p, 0, 1.023, 0)
      rodY(roll, brass, 0, 0, 0, 0.219, 0.283)
      rodY(roll, dark, 0, 0.143, 0.13, 0.043, 0.027)
      rollers.push(roll)
    }
    return rig(
      t => {
        outer.rotation.x = t
        const x = slide * sin(t * 0.5)
        fork.position.x = x
        fork.rotation.set(t, 0, tilt * deg, 'ZYX')
        rollers.forEach(
          (o, i) => (o.rotation.y = (x - 1.023 * sin(tilt * deg) * cos(t + (i * TAU) / 3)) / 0.219)
        )
      },
      tag('三销架', fork, 0, 0.233, 0.236),
      tag('直槽', outer, -1.063, 1.339, 0.242, -1),
      tag('滚子', rollers[0], 0, 0.146, 0)
    )
  },
})
