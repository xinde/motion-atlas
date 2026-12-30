import {
  model,
  range,
  bench,
  box,
  iron,
  paint,
  group,
  rodX,
  bright,
  orange,
  steel,
  strut,
  brass,
  deg,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 9,
  modern: true,
  cat: '索传动',
  facets: {
    motion: ['直线 → 直线', '摆动 → 摆动'],
    purpose: ['导向与支承', '通光调节'],
    scene: ['建筑与家具'],
  },
  title: '百叶帘梯带调角',
  type: '直线 → 直线',
  desc: '梯带两侧相对升降，同步改变整排帘片倾角。',
  detail:
    '两根梯绳的支点在帘片前后缘。绕水平轴转动时，两边的高度变化相反，遮光面积随转角变化。竖向间距固定，片宽跟随帘片数调整。',
  english: {
    title: 'Venetian blind ladder',
    summary: 'Two ladder cords lift opposite edges of the slats.',
    detail:
      'The slats tilt about parallel axes. Their two attachment heights shift in opposite directions. Spacing sets the available width, keeping neighboring slats apart.',
  },
  keywords: '帘片数 梯带差动量',
  angle: 54,
  controls: [range('帘片数量', 5, 9, 1, 7), range('倾转限位', 22, 57, 1, 47, '°')],
  build(g, [n, tilt]) {
    bench(g, -2.3, 6, 2.41)
    for (const x of [-2.453, 2.453]) box(g, iron, x, 0, 0, 0.194, 4.582, 0.279)
    box(g, paint, 0, 2.178, 0, 5.039, 0.291, 0.69)
    const pitch = 3.89 / n,
      w = 0.94 * pitch
    const list = Array.from({ length: n }, (_, i) => {
      const o = group(g, 0, (i - (n - 1) / 2) * pitch, 0)
      rodX(o, bright, 0, 0, 0, 0.031, 4.656)
      box(o, i === 1 ? orange : steel, 0, 0, 0, 4.656, 0.066, w, 0.016)
      return o
    })
    const cords = []
    for (const x of [-1.899, 1.899])
      for (const s of [-1, 1]) {
        const cable = strut(g, brass, [0, 0, 0], [0, 1, 0], 0.018)
        const beads = list.map(() => washerY(g, orange, 0, 0, 0, 0.041, 0.024, 0.029))
        cords.push({ x, s, cable, beads })
      }
    return rig(
      t => {
        const a = tilt * deg * sin(t)
        list.forEach(o => (o.rotation.x = a))
        for (const { cable, x, s, beads } of cords) {
          const z = s * (w / 2 + 0.099) * cos(a)
          beads.forEach((o, i) => o.position.set(x, list[i].position.y - s * (w / 2 + 0.099) * sin(a), z))
          cable.join([x, -2.28, z], [x, 2.01, z])
        }
      },
      tag('帘片', list[1], 0.555, 0.043, w / 3),
      tag('梯绳', cords[1].cable, 0, 0.29, 0, -1)
    )
  },
})
