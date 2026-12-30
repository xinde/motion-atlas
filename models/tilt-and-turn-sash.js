import {
  model,
  range,
  bench,
  paint,
  group,
  steel,
  box,
  glass,
  iron,
  disc,
  dark,
  orange,
  brass,
  ball,
  mod,
  TAU,
  PI,
  sin,
  phase,
  smooth,
  deg,
  tag,
} from '../lib/solid.js'
import { frame, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 1,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['切换与联锁', '导向与支承'],
    scene: ['建筑与家具'],
  },
  title: '内开内倒窗',
  type: '摆动 → 摆动',
  desc: '执手联动四周锁点，切换侧边铰轴和下边铰轴。',
  detail:
    '上半程执手选择侧铰，窗扇绕左边转开。合拢并切换执手后，上沿向室内倾斜。两种开法共用左下支点，联锁用边缘滑销示意。',
  english: {
    title: 'Tilt-and-turn sash',
    summary: 'A single handle selects two hinge lines on the same sash.',
    detail:
      'The first half turns the sash about its left edge. After it closes, the handle selects the bottom pivot and the top tilts inward. The corner catches illustrate the interlock.',
  },
  keywords: '门窗 内开 内倒 五金',
  angle: 59,
  controls: [range('平开角', 32, 78, 1, 62, '°'), range('内倒限位', 9, 29, 1, 21, '°')],
  build(g, [turn, tilt]) {
    bench(g, -2.05, 5.18, 2.4)
    frame(g, paint, 0, 0, -0.18, 4.4, 4.1, 0.28, 0.36)
    const sash = group(g, -1.86, -1.69, 0.13)
    frame(sash, steel, 1.86, 1.69, 0, 3.72, 3.38, 0.195, 0.201)
    box(sash, glass, 1.86, 1.69, 0, 3.35, 3, 0.07)
    box(sash, iron, 1.86, 1.69, 0, 0.084, 3, 0.108)
    const handle = group(sash, 3.62, 1.66, 0.241)
    disc(handle, dark, 0, 0, -0.046, 0.115, 0.165)
    box(handle, orange, 0, -0.18, 0.061, 0.139, 0.52, 0.101)
    const side = box(g, brass, -2.066, 1.41, 0.091, 0.166, 0.33, 0.175)
    const lower = box(g, brass, 1.53, -1.891, 0.098, 0.38, 0.192, 0.19)
    box(g, iron, -1.86, -1.843, 0.085, 0.32, 0.134, 0.2)
    ball(g, brass, -1.834, -1.764, 0.101, 0.066)
    return rig(
      t => {
        const k = mod(t, TAU) / PI,
          q = mod(k, 1)
        const lift = sin(PI * phase(q, 0.17, 0.94)) ** 2
        const swap = smooth(phase(q, 0.01, 0.16)) - smooth(phase(q, 0.94, 1))
        handle.rotation.z = swap * (k < 1 ? PI / 2 : PI)
        sash.rotation.y = k < 1 ? -turn * deg * lift : 0
        sash.rotation.x = k < 1 ? 0 : tilt * deg * lift
        side.position.x = -2.066 - (k < 1 ? 0 : 0.16 * swap)
        lower.position.y = -1.891 - (k < 1 ? 0.051 * swap : 0)
      },
      tag('双向窗扇', sash, 1.5, 3.27, 0.12, -1),
      tag('选择执手', handle, 0, -0.373, 0.119)
    )
  },
})
