import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  rodY,
  dark,
  disc,
  teal,
  orange,
  steel,
  brass,
  deg,
  smooth,
  phase,
  max,
  min,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { pine, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 144,
  modern: true,
  cat: '输送',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['分离与分拣', '推进与操舵'],
    scene: ['输送设备', '包装设备'],
  },
  title: '摆轮分流输送台',
  type: '旋转 → 旋转',
  desc: '阵列小轮同步偏转，改变包裹离开主线的方向。',
  detail:
    '输送轮先沿直线送入包裹，随后各转座绕竖轴同步换向。轮面速度在主线和侧向的分量决定包裹离开方向。调晚分流时刻可比较横向行程。',
  english: {
    title: 'Pivot-wheel sorter',
    summary: 'An array of pivoting wheels redirects a package.',
    detail:
      'Each roller turns about a vertical spindle. After steering, the forward and sideways components of surface velocity determine the package path. A later change leaves less room for diversion.',
  },
  keywords: '轮偏角 分流时刻',
  angle: 119,
  controls: [range('摆轮偏角', -29, 29, 1, 22, '°'), range('分流时刻', 0.21, 0.63, 0.01, 0.39)],
  build(g, [yaw, delay]) {
    bench(g, -1.076, 8.924, 6.958)
    box(g, iron, 0, -0.741, 0, 8.438, 0.622, 6.596)
    const wheels = []
    for (let i = -3; i <= 3; i++)
      for (let k = -2; k <= 2; k++) {
        const hub = group(g, i * 1.169, 0, k * 1.322)
        rodY(hub, dark, 0, -0.372, 0, 0.328, 0.105)
        const center = group(hub, 0, 0.087, 0)
        const roll = group(center, 0, -0.087, 0)
        disc(roll, (i + k) % 3 ? teal : orange, 0, 0.087, 0, 0.384, 0.509, 30)
        disc(roll, steel, 0, 0.086, 0, 0.105, 0.619, 20)
        wheels.push({ hub, center })
      }
    const pack = group(g)
    box(pack, pine, 0, 0.928, 0, 1.647, 0.869, 1.727)
    box(pack, brass, 0.184, 1.385, 0, 0.23, 0.041, 1.738)
    return rig(
      (t, u) => {
        const alpha = yaw * deg * smooth(phase(u, delay - 0.056, delay + 0.056))
        const D = 6.142,
          travel = D * max(0, u - delay)
        for (const { hub, center } of wheels) {
          hub.rotation.y = -alpha
          center.rotation.z = (-u * D) / 0.384
        }
        pack.position.set(D * (min(u, delay) - 0.5) + travel * cos(yaw * deg), 0, travel * sin(yaw * deg))
      },
      tag('摆轮座', wheels[14].hub, 0, 0, 0.322, -1),
      tag('分流包裹', pack, 0, 1.364, 0.645)
    )
  },
})
