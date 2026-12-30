import {
  model,
  range,
  bench,
  rodY,
  dark,
  group,
  steel,
  teal,
  iron,
  TAU,
  box,
  orange,
  cos,
  sin,
  disc,
  coil,
  ball,
  xy,
  mod,
  PI,
  tag,
} from '../lib/solid.js'
import { washerY, pillar, rig } from '../lib/assemblies/exhibit.js'
import { visual, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 157,
  modern: true,
  cat: '棘轮',
  facets: {
    motion: ['摆动 → 旋转', '机械运动 → 流体'],
    purpose: ['单向传动', '分离与分拣'],
    scene: ['清洁护理'],
  },
  title: '离心脱水拖把',
  type: '摆动 → 旋转',
  desc: '单向踩踏累积转速，液滴离开旋转篮后沿切线飞出。',
  detail:
    '踏板下压给转篮补充转速，回弹时单向传动允许转篮滑行。水滴以脱离时的切向速度继续前进并下落。轨迹按固定重力比例放大显示，便于从上方观察切线方向。',
  english: {
    title: 'Spin-dry basket',
    summary: 'A one-way pedal drive spins a perforated basket.',
    detail:
      'The basket continues to turn on the return stroke. Tracers leave the rim along the local tangent and fall under scaled gravity. Look down the spindle to see the departure direction.',
  },
  keywords: '篮半径 踩踏节奏',
  angle: 109,
  controls: [range('篮半径', 1.04, 1.45, 0.01, 1.29), range('踩踏节奏', 0.51, 1.71, 0.05, 1.11)],
  build(g, [radius, rate]) {
    bench(g, -2.356, 8.931, 5.842)
    const x = -1.089
    rodY(g, dark, x, -1.981, 0, 1.14, 0.704)
    const basket = group(g, x, 0, 0)
    rodY(basket, steel, 0, -1.188, 0, 0.241, 0.796)
    rodY(basket, teal, 0, -0.763, 0, radius, 0.137)
    for (const y of [-0.541, 1.068]) washerY(basket, iron, 0, y, 0, radius + 0.046, radius - 0.099, 0.174)
    for (let i = 0; i < 32; i++) {
      const a = (TAU * i) / 32
      box(
        basket,
        i % 4 ? steel : orange,
        (radius - 0.062) * cos(a),
        0.171,
        (radius - 0.062) * sin(a),
        0.109,
        1.824,
        0.094
      ).rotation.y = -a
    }
    pillar(g, 0.698, -2.356, -1.713, 0.545, 0.418, 0.73)
    disc(g, iron, 0.691, -1.51, 0.241, 0.212, 0.261)
    const pedal = group(g, 0.691, -1.489, 0.582)
    box(pedal, iron, 1.219, 0, 0, 2.736, 0.219, 0.371)
    box(pedal, orange, 2.039, 0.136, 0, 1.178, 0.148, 1.102)
    const spring = coil(g, steel, [1.75, -2.278, 0.567], [1.75, -1.33, 0.57], 0.133, 0.015, 7)
    const drops = Array.from({ length: 32 }, () => visual(ball(g, bubbles, 0, 0, 0, 0.062)))
    const angle = t => 3.168 * t - 1.733 * cos(t)
    return rig(
      t => {
        const a = rate * t,
          p = (pedal.rotation.z = 0.287 * cos(a) + 0.126)
        const q = xy(0.691, -1.489, 1.271, p)
        spring.join([1.914, -2.314, 0.571], [q[0], q[1] - 0.166, 0.573])
        basket.rotation.y = angle(a)
        drops.forEach((o, i) => {
          const v = mod((a / TAU) * 1.931 + i * 0.313, 1),
            phase = a - (v * TAU) / 1.931
          const b = i * 2.4 - angle(phase),
            length = v * radius * rate * (1.07 + 0.44 * sin(phase))
          o.position.set(
            x + radius * cos(b) + length * sin(b),
            0.611 + 0.283 * sin(i) - 2.598 * v * v,
            radius * sin(b) - length * cos(b)
          )
          o.scale.setScalar(sin(PI * v) ** 0.34)
        })
      },
      tag('脱水篮', basket, 0, 1.084, 0.697, -1),
      tag('脚踏板', pedal, 2.251, 0.261, 0.375, 1, 1)
    )
  },
})
