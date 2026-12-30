import {
  model,
  range,
  box,
  iron,
  brass,
  steel,
  orange,
  disc,
  teal,
  water,
  xy,
  smooth,
  phase,
  mix,
  abs,
  tag,
} from '../lib/solid.js'
import { panel, rubber, blade, span, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { visual, flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 123,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['流体 → 机械运动', '流体 → 流体'],
    purpose: ['配气与控流', '密封'],
    scene: ['供水与灌溉', '日用器具'],
  },
  title: '先导式进水阀',
  type: '流体 → 机械运动',
  desc: '小先导孔控制膜片两侧压差，放大浮子开闭动作。',
  detail:
    '浮子升起使先导孔关闭。控制腔压力恢复后，弹性膜片压向主阀座，切断较大的进水通道。先导孔大小控制示意动作的滞后，蓝色为水流。',
  english: {
    title: 'Pilot-operated inlet valve',
    summary: 'A float closes a pilot vent to seat the main diaphragm.',
    detail:
      'After vent closure the control chamber repressurizes and the diaphragm closes the main inlet. Pilot size changes the illustrative delay between the two events.',
  },
  keywords: '先导孔径 液面高度',
  angle: 116,
  controls: [range('先导孔径', 0.07, 0.21, 0.01, 0.14), range('最高液面', 0.41, 1.12, 0.01, 0.91)],
  build(g, [pilot, level]) {
    panel(g, 7.663, 4.969)
    const x = -1.109
    for (const s of [-1, 1]) {
      box(g, iron, x + s * 1.493, 0.323, 0.188, 0.281, 2.54, 0.319)
      box(g, brass, x + s * 0.607, -0.948, 0.173, 0.31, 1.64, 0.302)
      box(g, steel, x + s * 0.832, 1.433, 0.195, 1.664 - 2 * pilot, 0.231, 0.347)
    }
    const flap = ribbon(g, rubber, 0.221, 0.105, 0.398, 54)
    const disk = box(g, orange, x, 0, 0.232, 1.724, 0.236, 0.427)
    const arm = blade(g, steel, -1.575, 1.471, 0.619, 4.385, 0.153, 0.121)
    disc(g, iron, -1.575, 1.471, 0.287, 0.176, 0.507)
    const float = box(g, teal, 0, 0, 0.226, 1.183, 0.632, 0.408, 0.147)
    const link = span(g, brass, 0.485, 0.124, 0.087)
    const waterLine = visual(box(g, water, 2.127, 0, 0.131, 2.893, 1, 0.217))
    const stream = flow(
      g,
      [
        [x, -2.062, 0.213],
        [x, -0.118, 0.213],
        [x + 0.956, 0.163, 0.2],
        [x + 1.221, -1.871, 0.238],
      ],
      { r: 0.097 }
    )
    const vent = flow(
      g,
      [
        [x, 0.747, 0.212],
        [x, 1.87, 0.211],
        [0.609, 1.884, 0.227],
      ],
      { r: pilot * 0.631 }
    )
    return rig(
      (t, u) => {
        const y = (float.position.y = level * u * 2.181 - 1.516)
        waterLine.scale.y = y + 2.254
        waterLine.position.y = (y - 2.254) / 2
        const a = (arm.rotation.z = -0.241 + 0.153 * level * u)
        const end = xy(-1.575, 1.471, 4.385, a)
        float.position.x = end[0]
        link.between(end[0], y + 0.198, ...end)
        const delay = 0.042 + 0.818 * pilot
        const h = (disk.position.y =
          0.022 + 0.515 * (1 - smooth(phase(level * u, 0.563 + delay, 0.783 + delay))))
        flap.bend(v => [x + 2.669 * (v - 0.5), mix(h + 0.195, 0.285, smooth(phase(abs(v - 0.5), 0.34, 0.5)))])
        vent(t * 2, level * u < 0.613)
        stream(t * 3, h > 0.059)
      },
      tag('先导孔', g, x, 1.473, 0.357, -1),
      tag('主膜片', disk, 0.616, 0.107, 0.249, -1, 1),
      tag('浮子', float, 0, 0.105, 0.24)
    )
  },
})
