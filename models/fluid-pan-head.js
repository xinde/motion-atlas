import {
  model,
  range,
  bench,
  rodY,
  dark,
  group,
  iron,
  rodX,
  orange,
  glass,
  water,
  steel,
  brass,
  teal,
  box,
  paint,
  bright,
  atan2,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { rubber, washerY, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { optic } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 40,
  modern: true,
  cat: '流体传动',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['减振与缓冲', '导向与支承'],
    scene: ['摄影与影像'],
  },
  title: '手动云台液阻阻尼',
  type: '摆动 → 摆动',
  desc: '交错叶片在黏性介质中相对转动，比较不同阻尼下的跟随。',
  detail:
    '下部拨杆代表手动输入，上部相机随阻尼盘转动。油膜在交错叶片间传递转矩。用一阶黏性跟随模型表示稳态正弦响应，可比较相位滞后和摆幅。',
  english: {
    title: 'Fluid pan head',
    summary: 'Interleaved vanes transfer pan motion through a viscous film.',
    detail:
      'The lower lever is the driving side. The camera follows through the oil film. A first-order steady sinusoidal response illustrates phase lag and amplitude for different inertia and drag settings.',
  },
  keywords: '转动惯量 阻尼系数',
  angle: 89,
  controls: [range('转动惯量', 0.4, 2.1, 0.1, 1.2), range('阻尼系数', 0.3, 2.5, 0.1, 1.6)],
  build(g, [inertia, drag]) {
    bench(g, -1.917, 6.316, 5.483)
    rodY(g, dark, 0, -1.523, 0, 0.692, 0.755)
    const drive = group(g),
      camera = group(g)
    rodY(drive, iron, 0, -1.037, 0, 1.63, 0.164)
    rodX(drive, orange, 1.959, -1.049, 0, 0.091, 1.816)
    rodX(drive, rubber, 2.657, -1.052, 0, 0.151, 0.867)
    washerY(drive, glass, 0, -0.252, 0, 1.607, 1.507, 1.481)
    visual(rodY(g, water, 0, -0.291, 0, 1.445, 1.277))
    rodY(camera, steel, 0, -0.139, 0, 0.259, 1.569)
    for (let i = 0; i < 6; i++) {
      const moving = i % 2 === 1
      const disk = moving ? camera : drive
      const y = -0.838 + i * 0.223
      washerY(disk, moving ? brass : teal, 0, y, 0, moving ? 1.339 : 1.498, moving ? 0.243 : 0.41, 0.087)
      box(disk, moving ? paint : bright, 0.944, y + 0.058, 0, 0.577, 0.021, 0.166, 0.007)
    }
    rodY(camera, dark, 0, 0.612, 0, 1.497, 0.173)
    box(camera, iron, 0, 0.795, 0, 1.993, 0.189, 1.391)
    box(camera, paint, 0, 1.488, -0.127, 2.345, 1.184, 0.934, 0.134)
    optic(camera, 0, 1.46, 0.873, 0.533, 1.075)
    return rig(
      t => {
        const lag = atan2(inertia, drag)
        drive.rotation.y = 1.157 * sin(t)
        camera.rotation.y = 1.157 * cos(lag) * sin(t - lag)
      },
      tag('手柄', drive, 2.787, -1.046, 0, 1, 1),
      tag('从动盘', camera, -1.027, 0.058, 0.492, -1),
      tag('相机平台', camera, 1.013, 0.829, 0.521)
    )
  },
})
