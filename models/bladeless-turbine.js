import {
  model,
  range,
  pick,
  bench,
  floor,
  group,
  PI,
  disc,
  dark,
  T,
  TAU,
  hole,
  xy,
  plate,
  glass,
  bright,
  iron,
  orange,
  teal,
  ring,
  sector,
  paint,
  box,
  mix,
  cos,
  sin,
  ball,
  mod,
  hypot,
  tag,
} from '../lib/solid.js'
import { pillar } from '../lib/assemblies/exhibit.js'
import { visual, flow } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { cyan, laser } from '../lib/assemblies/optics.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 14,
  cat: '流体传动',
  facets: {
    motion: ['流体 → 机械运动', '旋转 → 旋转'],
    purpose: ['动力转换', '动力传递'],
    scene: ['发动机', '风能与水能'],
  },
  title: '特斯拉无叶涡轮',
  type: '流体 → 机械运动',
  desc: '没有叶片，流体沿盘缘切向进入，通过黏性作用带动一叠光滑圆盘。',
  detail:
    '流体从相邻圆盘的窄缝向内螺旋流动，再经中心附近的出口离开。亮点和曲线用来追踪一条示意流线，盘片转速与流线均为给定运动，不预测功率。',
  tryIt: [
    '选择透视流道，切到右侧看向心螺旋，再回到斜侧看入口对准哪一道盘缝。把盘距拉大，观察套筒如何随之加长。',
    'Select Reveal flow and use Right view to see the inward spiral. Orbit to identify the inlet gap, then increase the spacing and inspect the length of the stack.',
  ],
  reading: [{ label: 'N. Tesla · US 1061206', url: 'https://patents.google.com/patent/US1061206A/en' }],
  english: {
    title: 'Tesla disc turbine',
    summary: 'A tangential jet drives a stack of smooth, bladeless discs by viscous drag.',
    detail:
      'Fluid spirals through narrow gaps and exits near the center. The highlighted path and marker show an illustrative streamline. Rotation and tracer motion are prescribed without a power estimate.',
    keywords: 'Tesla turbine|bladeless turbine',
  },
  keywords: '尼古拉特斯拉 圆盘涡轮 附面层 边界层',
  angle: 108,
  viewDirection: [13, 5, 7],
  controls: [
    range('圆盘片数', 4, 8, 1, 6),
    range('盘间通道宽', 0.22, 0.4, 0.01, 0.31),
    range('示踪绕行圈数', 1.2, 3.6, 0.1, 2.4),
    pick('圆盘显示', ['透视流道', '实体盘片'], 0),
  ],
  build(g, [count, gap, turns, solid]) {
    const pitch = gap + 0.105,
      half = ((count - 1) * pitch) / 2,
      axial = half + 0.832
    bench(g, -2.17, 2 * axial + 1.431, 5.411)
    const channel = (floor(count / 2) - 0.5) * pitch - half
    const frame = group(g)
    frame.rotation.y = PI / 2
    for (const s of [-1, 1]) pillar(g, s * axial, -2.17, -0.308, 0, 0.397, 0.662)
    const rotor = group(frame)
    disc(rotor, dark, 0, 0, 0, 0.277, 2 * axial + 1.012)
    for (let i = 0; i < count; i++) {
      const z = i * pitch - half,
        s = new T.Shape()
      s.absarc(0, 0, 1.621, 0, TAU)
      hole(s, 0, 0, 0.307)
      for (let j = 0; j < 6; j++) hole(s, ...xy(0, 0, 0.573, (j * PI) / 3), 0.172)
      plate(rotor, !solid && z > channel ? glass : i % 2 ? bright : iron, s, 0, 0, z, 0.105, 0.005)
      disc(rotor, i === count - 1 ? orange : teal, 1.276, 0, z + 0.068, 0.084, 0.034)
    }
    for (const i of [-1, 1]) ring(frame, teal, 0, 0, i * (half + 0.141), 1.807, 1.692, 0.116)
    sector(frame, paint, 0, 0, 0, 1.847, 1.746, PI * 0.813, 1.914 * PI, 2 * half + 0.248)
    box(frame, iron, 0, -1.993, 0, 1.097, 0.341, 1.271)
    const z = channel
    const nozzle = box(frame, orange, 1.454, 1.787, 0, 1.349, 0.268, 2 * half + 0.143)
    box(frame, iron, 2.08, 0.747, -half - 0.137, 0.281, 2.248, 0.239)
    box(frame, iron, 2.023, -0.393, -half - 0.125, 0.714, 0.179, 0.241)
    function path(v) {
      const a = PI / 2 + turns * TAU * v,
        r = mix(1.637, 0.568, v)
      return [r * cos(a), r * sin(a), z]
    }
    const trace = visual(cord(frame, cyan, 0.023, 128, 7))
    trace.setPath(path)
    const dot = visual(ball(frame, laser, 0, 0, z, 0.077))
    const mist = flow(frame, path, { count: 11, r: 0.046 })
    return measured(
      t => {
        rotor.rotation.z = 1.614 * t
        mist(t)
        dot.position.set(...path(mod(t / TAU, 1)))
      },
      '示踪点半径',
      () => hypot(dot.position.x, dot.position.y),
      '',
      tag('无叶圆盘', rotor, 0.462, 0.613, half + 0.066),
      tag('切向入口', nozzle, 0.547, 0, 0.291, -1),
      tag('向心流线', dot, 0, 0, 0.089, 1, 1)
    )
  },
})
