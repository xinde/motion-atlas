import {
  model,
  range,
  bench,
  rodY,
  paint,
  group,
  orange,
  steel,
  rodX,
  dark,
  box,
  iron,
  deg,
  sin,
  cos,
  smooth,
  phase,
  PI,
  tag,
} from '../lib/solid.js'
import { blue, rig } from '../lib/assemblies/exhibit.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 148,
  modern: true,
  cat: '空间运动',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['推进与操舵', '通光调节'],
    scene: ['建筑与家具', '风能与水能'],
  },
  title: '双轴太阳能跟踪架',
  type: '摆动 → 摆动',
  desc: '方位轴和俯仰轴配合改变板面法向，比较遮挡与入射方向。',
  detail:
    '底部回转支承调方位，横轴再调俯仰。橙线显示入射方向，青线是面板法线。两线逐渐重合时，比较太阳能板在地面上的投影变化。',
  english: {
    title: 'Dual-axis solar tracker',
    summary: 'A yaw bearing and an elevation hinge align a panel with the sun.',
    detail:
      'Orange indicates the solar direction and cyan is the panel normal. As the two axes align, inspect the changing projected area and shadow on the base.',
  },
  keywords: '目标方位 目标仰角',
  angle: 109,
  controls: [range('目标方位角', -73, 73, 1, 49, '°'), range('目标仰角', 22, 81, 1, 54, '°')],
  build(g, [azimuth, elevation]) {
    bench(g, -2.463, 7.737, 6.912)
    rodY(g, paint, 0, -2.128, 0, 0.893, 0.623)
    const turn = group(g)
    rodY(turn, orange, 0, -1.637, 0, 0.834, 0.302)
    rodY(turn, steel, 0, -0.782, 0, 0.162, 1.43)
    rodX(turn, dark, 0, 0.137, 0, 0.168, 3.174)
    const panel = group(turn, 0, 0.137, 0)
    box(panel, iron, 0, 0.317, 0, 4.624, 0.191, 2.826)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        box(panel, blue, (i - 2.5) * 0.746, 0.443, (j - 1.5) * 0.683, 0.699, 0.064, 0.642, 0.013)
    const normal = ray(panel, cyan, 0.029)
    normal.join([0, 0.458, 0], [0, 2.71, 0])
    const sun = ray(g, laser, 0.023),
      a = azimuth * deg,
      b = elevation * deg
    sun.join([0, 0.137, 0], [3.057 * sin(a) * cos(b), 0.137 + 3.057 * sin(b), 3.057 * cos(a) * cos(b)])
    return rig(
      (t, u) => {
        turn.rotation.y = a * smooth(phase(u, 0, 0.741))
        panel.rotation.x = (PI / 2 - b) * smooth(phase(u, 0.217, 0.97))
      },
      tag('方位轴', turn, 0.132, -0.772, 0.29, -1),
      tag('俯仰轴', turn, 1.433, 0.127, 0.219),
      tag('光伏板', panel, 1.662, 0.435, 0.683)
    )
  },
})
