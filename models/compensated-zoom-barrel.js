import {
  model,
  range,
  bench,
  group,
  box,
  iron,
  PI,
  ring,
  dark,
  orange,
  rodX,
  sin,
  glass,
  deg,
  mix,
  cos,
  sector,
  TAU,
  tube,
  steel,
  teal,
  brass,
  tag,
} from '../lib/solid.js'
import { optic } from '../lib/assemblies/optics.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 32,
  modern: true,
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 直线', '空间复合运动'],
    purpose: ['导向与支承', '通光调节'],
    scene: ['摄影与影像'],
    also: ['光学'],
  },
  title: '变焦镜头联动镜组',
  type: '旋转 → 直线',
  desc: '一只变焦环驱动两组镜片走不同轴向曲线，保持像面位置。',
  detail:
    '透明筒身有两条轮廓不同的导向轨。变倍镜组单调前移，补偿镜组先退后进。两条曲线共用一个角度输入，用于说明像面补偿思路，未做光学成像计算。',
  english: {
    title: 'Compensated zoom barrel',
    summary: 'Two tracks on one zoom ring give the lens groups different axial paths.',
    detail:
      'The variator moves monotonically. The compensator reverses partway through. Both follow one cam angle. The paths illustrate image-plane compensation without ray tracing a specific lens.',
  },
  keywords: '变焦角 两条凸轮曲线',
  angle: 91,
  controls: [
    range('变焦环转角', 74, 175, 1, 133, '°'),
    range('变倍行程', 0.83, 1.53, 0.05, 1.23),
    range('补偿曲率', 0.36, 0.87, 0.03, 0.63),
  ],
  build(g, [rangeAngle, power, bow]) {
    bench(g, -1.652, 7.518, 3.432)
    const barrel = group(g)
    const ends = [-3.042, 3.042]
    for (const x of ends) {
      box(g, iron, x, -1.311, 0, 0.443, 0.681, 1.276)
      const rim = optic(g, x, 0, 0, 1.176, 0.438)
      rim.rotation.y = PI / 2
      ring(barrel, x < 0 ? dark : orange, x * 0.87, 0, 0, 1.317, 1.154, 0.293).rotation.y = PI / 2
    }
    rodX(g, iron, 0, -1.138, 0, 0.009, 5.598)
    const profiles = [s => -2.171 + power * (0.7 * s + 0.3 * s * s), s => 1.744 - 0.332 * s - bow * sin(s * PI)]
    for (let k = 0; k < 3; k++) {
      const skin = gridSurface(barrel, glass, 64, 1)
      skin.reshape((v, w) => {
        const theta = rangeAngle * deg * v
        const x = mix(k ? profiles[k - 1](v) + 0.172 : -2.521, k < 2 ? profiles[k](v) - 0.172 : 2.521, w)
        return [x, 1.218 * sin(theta), 1.218 * cos(theta)]
      })
    }
    sector(
      barrel,
      glass,
      0,
      0,
      0,
      1.228,
      1.211,
      rangeAngle * deg + 0.097,
      TAU - 0.097,
      5.048,
      0.003
    ).rotation.y = -PI / 2
    for (const q of [0, 1]) {
      const a = q * rangeAngle * deg,
        b = q ? 0.15 : -0.15
      tube(
        barrel,
        steel,
        Array.from({ length: 12 }, (_, i) => [0, 1.218 * sin(a + (b * i) / 11), 1.218 * cos(a + (b * i) / 11)]),
        0.029
      )
    }
    const mounts = profiles.map((f, k) => {
      const a = optic(g, 0, 0, 0, 1.122, 0.289, k ? teal : orange)
      a.rotation.y = PI / 2
      rodX(a, brass, -1.213, 0, 0, 0.043, 0.204)
      const pts = Array.from({ length: 52 }, (_, i) => {
        const u = i / 51,
          theta = u * rangeAngle * deg
        return [f(u), 1.236 * sin(theta), 1.236 * cos(theta)]
      })
      for (const s of [-1, 1])
        tube(
          barrel,
          k ? teal : brass,
          pts.map(([x, y, z]) => [x + s * 0.186, y, z]),
          0.025
        )
      return a
    })
    return rig(
      (t, u) => {
        barrel.rotation.x = u * rangeAngle * deg
        mounts.forEach((o, i) => (o.position.x = profiles[i](u)))
      },
      tag('变倍镜组', mounts[0], -0.962, 0, 0, -1),
      tag('补偿镜组', mounts[1], -0.975, 0, 0),
      tag('变焦环', barrel, 2.636, 1.125, 0)
    )
  },
})
