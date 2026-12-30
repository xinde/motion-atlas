import {
  model,
  range,
  bench,
  deg,
  group,
  rodX,
  iron,
  dark,
  teal,
  steel,
  sin,
  cos,
  TAU,
  ring,
  PI,
  orange,
  rodY,
  bright,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 75,
  modern: true,
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '动力传递'], scene: ['工业传动', '汽车'] },
  title: '环面牵引式无级变速',
  type: '旋转 → 旋转',
  desc: '倾斜中间滚子改变两侧环面上的接触半径。',
  detail:
    '在两片对称的内凹盘间改变滚子倾角，一侧接触半径增大，另一侧减小。按两触点切向速度相等求转速比。这里忽略油膜滑移，调到零度时可观察等速反转。',
  english: {
    title: 'Toroidal traction drive',
    summary: 'Tilting a roller changes both contact radii on a toroidal drive.',
    detail:
      'The input and output speeds follow the ratio of the two running radii under an ideal rolling constraint. At zero tilt the discs turn equally fast in opposite directions.',
  },
  keywords: '滚子倾角 环面半径',
  angle: 34,
  controls: [range('滚子倾角', -31, 31, 1, 19, '°'), range('环面半径', 1.4, 1.93, 0.01, 1.65)],
  build(g, [tilt, radius]) {
    bench(g, -2.831, 7.816, 5.814)
    const a = tilt * deg,
      r = 0.871
    const disks = [-1, 1].map(s => {
      const h = group(g)
      pillar(g, s * 3.054, -2.831, -0.35, 0, 0.526, 0.802)
      rodX(h, iron, s * 2.274, 0, 0, 0.313, 2.387)
      rodX(h, dark, s * 1.215, 0, 0, radius + 0.643, 0.176)
      const profile = gridSurface(h, s < 0 ? teal : steel, 36, 72)
      profile.reshape((v, w) => {
        const phi = (v - 0.5) * 1.811
        const y = radius + r * sin(phi)
        return [s * r * cos(phi), y * cos(TAU * w), y * sin(TAU * w)]
      })
      for (const k of [-1, 1]) {
        ring(
          h,
          iron,
          s * 0.835,
          0,
          0,
          radius + k * 0.684 + 0.039,
          radius + k * 0.684 - 0.039,
          0.58
        ).rotation.y = PI / 2
      }
      rodX(h, orange, s * 1.344, radius, 0, 0.124, 0.107)
      return h
    })
    const rollers = [-1, 1].map(s => {
      const mount = group(g, 0, s * radius, 0)
      mount.rotation.z = s * a
      const o = group(mount)
      rodY(o, orange, 0, 0, 0, r - 0.027, 0.186)
      rodY(o, iron, 0, 0, 0, 0.244, 0.414)
      rodY(o, bright, 0.657, 0.107, 0, 0.068, 0.049)
      return o
    })
    return rig(
      t => {
        const input = radius - r * sin(a),
          output = radius + r * sin(a)
        disks[0].rotation.x = t
        disks[1].rotation.x = (-t * input) / output
        rollers.forEach((o, i) => (o.rotation.y = ((i ? 1 : -1) * t * input) / (r - 0.027)))
      },
      tag('牵引滚子', rollers[1], 0.377, 0.093, 0.648),
      tag('输入盘', disks[0], -1.286, 0.071, radius, -1),
      tag('输出盘', disks[1], 1.22, 0.142, radius, 1, 1)
    )
  },
})
