import {
  model,
  range,
  bench,
  box,
  paint,
  ring,
  brass,
  PI,
  teal,
  orange,
  group,
  disc,
  iron,
  cos,
  clamp,
  sin,
  TAU,
  max,
  tag,
} from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 190,
  modern: true,
  cat: '气动',
  facets: {
    motion: ['柔性变形', '空间复合运动'],
    purpose: ['折叠与展开', '进给'],
    scene: ['机器人'],
    also: ['弹性结构'],
  },
  title: '卷管式充气伸展臂',
  type: '柔性变形',
  desc: '管壁从内部向端部翻出，外表面留在原处，末端不断延伸。',
  detail:
    '内层管壁向前输送，在顶端折回形成静止的外壁。橙色环带随材料运动，翻到外侧后原地停留。按不可伸长管壁的长度守恒，内层走过的距离是端部前进距离的两倍。',
  english: {
    title: 'Everting tube',
    summary: 'An inverting tip grows a tube without sliding its deployed wall.',
    detail:
      'Orange bands follow the material from the inner feed around the nose. Once outside they stay at fixed positions. An inextensible wall requires the inner feed to travel twice as far as the tip.',
  },
  keywords: '管径 放料速度',
  angle: 125,
  controls: [range('管径', 1.02, 1.74, 0.02, 1.4), range('放料速度', 0.6, 1.35, 0.05, 1)],
  build(g, [diameter, feed]) {
    bench(g, -1.786, 10.381, 4.119)
    const R = diameter / 2,
      r = 0.302 * R,
      b = (R - r) / 2,
      origin = -2.274
    box(g, paint, -3.604, -0.21, 0, 2.632, 3.073, 2.661, 0.148)
    ring(g, brass, -2.061, 0, 0, R + 0.164, R + 0.033, 0.419).rotation.y = PI / 2
    const tube = gridSurface(g, teal, 80, 32)
    const bands = Array.from({ length: 8 }, () => visual(gridSurface(g, orange, 2, 26)))
    const reel = group(g, -3.558, -0.013, 1.482)
    disc(reel, iron, 0, 0, 0, 1.062, 0.251)
    box(reel, orange, 0.346, 0, 0.144, 1.155, 0.118, 0.077)
    const tip = group(g)
    return rig(
      t => {
        const h = 2.636 * (1 - cos(t * feed)),
          L = 1.368 + h
        const length = 2 * L + PI * b
        reel.rotation.z = (-2 * h) / 1.062
        tip.position.x = origin + L + b
        function point(d, v, dr = 0) {
          const a = clamp((d - L) / b, 0, PI)
          const x = d < L ? d : d > L + PI * b ? length - d : L + b * sin(a)
          const radius = r + b * (1 - cos(a)) + dr
          const phi = 0.631 + v * (TAU - 1.26)
          return [x + origin, radius * cos(phi), radius * sin(phi)]
        }
        tube.reshape((u, v, i) => {
          const d =
            i < 28 ? (L * i) / 28 : i <= 52 ? L + (PI * b * (i - 28)) / 24 : L + PI * b + (L * (i - 52)) / 28
          return point(d, v)
        })
        bands.forEach((o, i) => {
          const d = length - 0.427 - i * 1.281
          o.visible = d > 0.046
          o.reshape((u, v) => point(max(0, d + 0.083 * (u - 0.5)), v, 0.012))
        })
      },
      tag('外翻端', tip, 0, 0.306, 0),
      tag('内送管壁', tube, -1.034, r, 0, -1),
      tag('储料卷筒', reel, 0, 0, 0.173, -1, 1)
    )
  },
})
