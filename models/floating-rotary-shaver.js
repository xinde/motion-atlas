import {
  model,
  range,
  bench,
  rodY,
  dark,
  cos,
  TAU,
  sin,
  group,
  paint,
  iron,
  orange,
  box,
  steel,
  sector,
  bright,
  PI,
  strut,
  brass,
  glass,
  atan2,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 151,
  modern: true,
  cat: '支承',
  facets: {
    motion: ['空间复合运动', '旋转 → 旋转'],
    purpose: ['导向与支承', '切削与成形'],
    scene: ['清洁护理', '家用电器'],
  },
  title: '旋转剃须刀浮动刀头',
  type: '空间复合运动',
  desc: '几只刀头随表面独立倾斜，内部旋转刀片贴近外网。',
  detail:
    '三只刀头分别在球面支承上倾斜，贴近各自位置的参考曲面。内部刀盘连续转动，而外网只摆动和升降。局部保留观察口以便看清内外运动差异。',
  english: {
    title: 'Floating rotary shaver',
    summary: 'Each shaving head follows a different local surface slope.',
    detail:
      'The inner blades spin while the screens only tilt and rise. An opening in each foil makes it possible to compare the two motions. The blue surface illustrates the contour.',
  },
  keywords: '曲面起伏 刀头压入量',
  angle: 135,
  controls: [range('曲面起伏', 0.1, 0.33, 0.01, 0.23), range('刀头压入量', 0.11, 0.46, 0.01, 0.28)],
  build(g, [wave, press]) {
    bench(g, -1.872, 6.736, 5.863)
    rodY(g, dark, 0, -1.531, 0, 2.487, 0.631)
    const heads = []
    for (let i = 0; i < 3; i++) {
      const x = 1.435 * cos((i * TAU) / 3 + 0.426),
        z = 1.435 * sin((i * TAU) / 3 + 0.426)
      const head = group(g, x, 0, z)
      washerY(head, paint, 0, 0, 0, 0.998, 0.908, 0.534)
      rodY(head, iron, 0, -0.233, 0, 0.948, 0.118)
      const cutter = group(head)
      rodY(cutter, orange, 0, -0.019, 0, 0.313, 0.274)
      for (let j = 0; j < 3; j++) {
        const a = (j * TAU) / 3
        box(cutter, steel, 0.542 * cos(a), 0.128, 0.542 * sin(a), 0.684, 0.096, 0.168).rotation.y = -a
      }
      for (const r of [0.407, 0.61, 0.813])
        sector(head, bright, 0, 0.261, 0, r + 0.063, r - 0.063, 0.616, 5.693, 0.063, 0.006).rotation.x = PI / 2
      for (const a of [0.621, PI, 5.686])
        box(head, steel, 0.599 * cos(a), 0.269, -0.599 * sin(a), 0.731, 0.061, 0.069).rotation.y = a
      const stem = strut(g, brass, [x, -1.189, z], [x, -0.332, z], 0.146)
      heads.push({ head, cutter, stem, x, z })
    }
    const contour = visual(gridSurface(g, glass, 30, 10))
    return rig(
      t => {
        const f = x => 0.65 + wave * sin(t + 0.832 * x) - press * (1 - cos(t)) * 0.5
        contour.reshape((u, v) => [5.149 * (u - 0.5), f(5.149 * (u - 0.5)), 4.791 * (v - 0.5)])
        heads.forEach(({ head, cutter, stem, x, z }) => {
          head.position.y = f(x) - 0.386
          head.rotation.z = atan2(0.832 * wave * cos(t + 0.832 * x), 1)
          stem.join([x, -1.188, z], [x, head.position.y - 0.347, z])
          cutter.rotation.y = 3 * t
        })
      },
      tag('浮动外网', heads[0].head, 0.144, 0.291, 0.461),
      tag('内刀盘', heads[1].cutter, 0.371, 0.149, 0.132, -1),
      tag('浮动支座', heads[0].stem, 0, 0, 0.176, 1, 1)
    )
  },
})
