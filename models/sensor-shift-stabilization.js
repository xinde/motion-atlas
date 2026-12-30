import {
  model,
  range,
  group,
  steel,
  box,
  paint,
  iron,
  teal,
  brass,
  ring,
  orange,
  PI,
  sin,
  cos,
  deg,
  place,
  rotate,
  tag,
} from '../lib/solid.js'
import { panel, frame, copper, blue, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 33,
  modern: true,
  cat: '光学',
  facets: {
    motion: ['空间复合运动'],
    purpose: ['平衡与补偿', '导向与支承'],
    scene: ['摄影与影像'],
    also: ['电磁'],
  },
  title: '相机传感器防抖',
  type: '空间复合运动',
  desc: '平面浮台反向补偿机身的平移和滚转。',
  detail:
    '外框同时平移和滚转，内部浮台反向校正。橙色十字固定在机架参考系，比较它与感光面中心的位置差。增益取满时，浮台在世界坐标中的位姿保持不变。',
  english: {
    title: 'Sensor-shift stabilization',
    summary: 'A floating sensor counteracts translation and roll of the camera body.',
    detail:
      'The orange cross is fixed to the stand. Compare its position to the sensor as the moving frame rolls and shifts. At full gain the sensor maintains its pose in world space.',
  },
  keywords: '扰动方向 补偿增益',
  angle: 45,
  controls: [range('扰动方向', 0, 150, 5, 35, '°'), range('补偿增益', 0, 1, 0.05, 0.85)],
  build(g, [axis, gain]) {
    panel(g, 6.28, 4.893)
    const body = group(g)
    frame(body, steel, 0, 0, 0.154, 4.775, 3.53, 0.265, 0.253)
    box(body, paint, 0, 0, 0.093, 4.359, 3.137, 0.121)
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) box(body, copper, 1.974 * k, 0.84 * s, 0.214, 0.221, 0.892, 0.111)
      box(body, iron, 0, s * 1.413, 0.209, 3.46, 0.13, 0.095)
    }
    const island = group(body, 0, 0, 0.376)
    box(island, teal, 0, 0, 0, 2.741, 1.596, 0.362)
    frame(island, brass, 0, 0, 0.206, 2.682, 1.549, 0.097, 0.062)
    box(island, blue, 0, 0, 0.207, 2.419, 1.314, 0.069)
    ring(island, ceramic, 0, 0, 0.254, 0.172, 0.143, 0.017, 0.002)
    for (let i = 0; i < 2; i++)
      visual(box(g, orange, 0, 0, 0.699, 0.836, 0.023, 0.016, 0.003)).rotation.z = (i * PI) / 2
    return rig(
      t => {
        const a = 0.098 * sin(2 * t + 0.28),
          h = 0.373 * sin(t)
        const x = h * cos(axis * deg),
          y = h * sin(axis * deg)
        place(body, [x, y], a)
        place(island, rotate([-x * gain, -y * gain], -a), -a * gain)
      },
      tag('浮动感光台', island, 1.017, 0.711, 0.249),
      tag('机身框架', body, -2.148, 0.966, 0.284, -1),
      tag('固定十字', g, 0.03, 0, 0.712, 1, 1)
    )
  },
})
