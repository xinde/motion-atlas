import {
  model,
  range,
  bench,
  box,
  dark,
  group,
  rodY,
  iron,
  bright,
  steel,
  orange,
  brass,
  smooth,
  phase,
  cos,
  sin,
  deg,
  atan2,
  tag,
} from '../lib/solid.js'
import { washerY, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { ribbon, gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 45,
  modern: true,
  cat: '凸轮',
  facets: { motion: ['摆动 → 摆动', '空间复合运动'], purpose: ['导向与支承', '升降'], scene: ['音响与电子'] },
  title: '硬盘磁头装卸斜坡',
  type: '摆动 → 摆动',
  desc: '扇形摆臂把柔性悬臂的末端抬离盘面并停在斜坡上。',
  detail:
    '磁头先沿盘面上方的圆弧移到外缘，卸载舌随后爬上弧形斜坡。固定端保持在摆臂平面内，柔性梁自由端逐渐抬高，将滑块带离盘面。',
  english: {
    title: 'Head unload ramp',
    summary: 'An actuator moves the head to a parking ramp beyond the platter.',
    detail:
      'The lift tab first travels along an arc above the disc. When the tab climbs the curved ramp, the fixed end stays on the arm and the suspension raises the head.',
  },
  keywords: '摆角 斜坡高度',
  angle: 123,
  controls: [range('摆臂角度', 41, 56, 1, 48, '°'), range('卸载高度', 0.19, 0.49, 0.01, 0.34)],
  build(g, [sweep, lift]) {
    bench(g, -0.754, 7.29, 5.478)
    box(g, dark, 0, -0.556, 0, 6.823, 0.397, 5.124, 0.149)
    const disk = group(g, -0.876, 0, 0)
    rodY(g, iron, -0.876, -0.271, 0, 0.651, 0.163)
    rodY(disk, bright, 0, -0.084, 0, 1.697, 0.156)
    for (const r of [0.776, 1.155, 1.493]) washerY(disk, steel, 0, 0.007, 0, r, r - 0.016, 0.011)
    rodY(disk, iron, 0, 0.021, 0, 0.449, 0.082)
    rodY(disk, orange, 0, 0.077, 0.308, 0.054, 0.048)
    const baseX = 2.017,
      R = 2.216
    rodY(g, steel, baseX, -0.035, 0, 0.371, 0.633)
    const arm = group(g, baseX, 0, 0)
    box(arm, iron, -0.462, 0.385, 0, 1.491, 0.171, 0.426)
    rodY(arm, orange, 0, 0.503, 0, 0.341, 0.083)
    const leaf = ribbon(arm, brass, 0, 0.044, 0.18, 32)
    const tab = box(arm, orange, -R, 0, 0, 0.18, 0.107, 0.154)
    const slider = box(arm, dark, -R + 0.266, 0, 0, 0.138, 0.093, 0.134)
    const track = gridSurface(g, ceramic, 48, 4)
    const level = a => 0.099 + lift * smooth(phase(a, 0.712, 0.856))
    track.reshape((v, w, i, j) => {
      const a = 0.687 + 0.549 * v,
        r = R + (j === 0 || j >= 3 ? -0.153 : 0.153)
      return [baseX - r * cos(a), j === 1 || j === 0 || j === 4 ? -0.336 : level(a), r * sin(a)]
    })
    return rig(
      (t, u) => {
        disk.rotation.y = 3.43 * t
        const a = (arm.rotation.y = 0.187 + sweep * deg * u)
        const h = (tab.position.y = level(a + 0.048) + 0.093)
        const top = v => 0.361 + (h - 0.241) * smooth(v)
        leaf.bend(v => [-1.225 - 0.989 * v, top(v)])
        slider.position.y = top(0.733) - 0.101
        slider.rotation.z = -atan2(6 * 0.733 * 0.267 * (h - 0.241), 0.989)
      },
      tag('卸载舌', tab, 0, 0.026, 0),
      tag('磁头悬臂', slider, 0, 0.02, 0, -1),
      tag('停放斜坡', track, 0.986, 0.467, 1.775)
    )
  },
})
