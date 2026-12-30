import {
  model,
  range,
  bench,
  tan,
  deg,
  group,
  ring,
  teal,
  orange,
  PI,
  box,
  brass,
  glass,
  cos,
  TAU,
  sin,
  rodX,
  dark,
  iron,
  ball,
  tag,
} from '../lib/solid.js'
import { pillar, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'
import { laser, ray, cyan } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 37,
  modern: true,
  cat: '光学',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['运动合成', '推进与操舵'],
    scene: ['摄影与影像', '仪器仪表'],
  },
  title: '双片旋转棱镜扫描器',
  type: '旋转 → 旋转',
  desc: '两片楔形棱镜同轴独立旋转，合成可扫描的出射方向。',
  detail:
    '两只楔镜在光路上独立转动。彩色光线经两次偏折后在右侧靶面形成光点。采用薄棱镜小角度近似，可比较同向、反向或单片固定时的轨迹。',
  english: {
    title: 'Risley prism pair',
    summary: 'Independently rotating wedges steer a spot across the target.',
    detail:
      'The two angular deflections are added with a thin-prism approximation. Compare co-rotation, counter-rotation and a stationary second prism using the highlighted beam.',
  },
  keywords: '两片棱镜转角 楔角',
  angle: 32,
  controls: [
    range('棱镜速比', -2, 2, 0.25, -1.25),
    range('楔角', 4, 15, 1, 11, '°'),
    range('起始夹角', 0, 180, 5, 45, '°'),
  ],
  build(g, [ratio, wedge, offset]) {
    bench(g, -1.925, 8.647, 4.13)
    const a = tan(wedge * deg) * 0.49
    const hubs = [-1.864, -0.218].map((x, i) => {
      pillar(g, x, -1.925, -1.302, 0, 0.521, 0.616)
      const p = group(g, x, 0, 0)
      ring(p, i ? teal : orange, 0, 0, 0, 1.273, 1.094, 0.859).rotation.y = PI / 2
      box(p, brass, 0, 1.211, 0, 0.929, 0.094, 0.191)
      const wedgeBody = gridSurface(p, glass, 4, 48)
      wedgeBody.reshape((s, u, k) => {
        const r = k === 0 || k === 3 || k === 4 ? 0.001 : 1.086
        const y = r * cos(u * TAU)
        return [k < 2 || k === 4 ? -0.296 : 0.041 + tan(wedge * deg) * y, y, r * sin(u * TAU)]
      })
      return p
    })
    pillar(g, -3.314, -1.925, -0.211, 0, 0.317, 0.327)
    rodX(g, dark, -3.282, 0, 0, 0.222, 0.746)
    box(g, ceramic, 3.344, -0.039, 0, 0.137, 3.761, 3.611)
    for (let i = 1; i <= 4; i++)
      ring(g, iron, 3.262, 0, 0, i * 0.37, i * 0.37 - 0.016, 0.012, 0.002).rotation.y = PI / 2
    const spot = visual(ball(g, laser, 3.21, 0, 0, 0.095))
    ray(g).join([-2.891, 0, 0], [-1.864, 0, 0])
    const one = ray(g, cyan),
      two = ray(g)
    return rig(
      t => {
        const b = t * ratio + offset * deg
        hubs[0].rotation.x = t
        hubs[1].rotation.x = b
        const y = a * 1.646 * cos(t),
          z = a * 1.646 * sin(t)
        const Y = y + 3.428 * a * (cos(t) + cos(b)),
          Z = z + 3.428 * a * (sin(t) + sin(b))
        one.join([-1.864, 0, 0], [-0.218, y, z])
        two.join([-0.218, y, z], [3.21, Y, Z])
        spot.position.set(3.21, Y, Z)
      },
      tag('前楔镜', hubs[0], 0, 1.074, 0, -1),
      tag('后楔镜', hubs[1], 0, 1.17, 0),
      tag('扫描光点', spot, 0, 0, 0.088)
    )
  },
})
