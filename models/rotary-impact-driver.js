import {
  model,
  range,
  bench,
  rodX,
  iron,
  ring,
  steel,
  PI,
  group,
  teal,
  box,
  orange,
  ball,
  brass,
  coil,
  bright,
  mod,
  TAU,
  floorTurn,
  smooth,
  phase,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 92,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['旋转 → 间歇', '旋转 → 直线'],
    purpose: ['增力', '动力传递'],
    scene: ['手动工具'],
    also: ['凸轮'],
  },
  title: '冲击起子锤砧',
  type: '旋转 → 间歇',
  desc: '负载升高使滚珠沿斜槽抬起锤块，重新咬合时传递角冲量。',
  detail:
    '滚珠沿斜槽爬升时，锤块边转边退，让开砧座耳部。弹簧随后把锤块推回，工作面接近时砧座快速转过一小段。相位曲线表示冲击时序，不推算冲击力。',
  english: {
    title: 'Rotary impact driver',
    summary: 'An axially retracting hammer clears the anvil lugs and advances them intermittently.',
    detail:
      'A ball ramp lifts the turning hammer. A return spring pushes it back so the approaching faces can deliver a short rotary impulse. Stroke timing is illustrative.',
  },
  keywords: '锤块惯量 槽升程',
  angle: 122,
  controls: [range('锤块惯量', 0.65, 1.85, 0.05, 1), range('锤块升程', 0.43, 0.86, 0.01, 0.67)],
  build(g, [mass, lift]) {
    bench(g, -1.936, 7.133, 4.416)
    for (const x of [-2.862, 2.862]) pillar(g, x, -1.936, -0.264, 0, 0.527, 0.662)
    rodX(g, iron, 0, 0, 0, 0.227, 6.484)
    ring(g, steel, -2.353, 0, 0, 0.775, 0.249, 0.173).rotation.y = PI / 2
    const hammer = group(g),
      anvil = group(g)
    ring(hammer, teal, -0.534, 0, 0, 1.156, 0.342, 0.891).rotation.y = PI / 2
    ring(anvil, iron, 0.979, 0, 0, 1.096, 0.261, 0.726).rotation.y = PI / 2
    for (const s of [-1, 1]) {
      box(hammer, orange, 0.166, s * 0.839, 0, 0.546, 0.474, 0.263)
      box(anvil, steel, 0.442, s * 0.839, 0, 0.372, 0.499, 0.262)
    }
    const ballSeat = ball(g, brass, 0, 0, 0.485, 0.187)
    const spring = coil(g, bright, [-2.214, 0, 0], [-1.026, 0, 0], 0.811, 0.023, 5)
    return rig(
      t => {
        const v = mod(t) / TAU,
          index = floorTurn(t)
        const h = smooth(phase(v, 0, 0.223)) - smooth(phase(v, 0.58, 0.81))
        const pulse = smooth(phase(v, 0.83, 0.925 + 0.029 * mass))
        const a = (anvil.rotation.x = 0.479 * (index + pulse))
        hammer.position.x = -h * lift
        hammer.rotation.x = a + PI * (index + smooth(phase(v, 0.233, 0.497 + 0.046 * mass))) - 0.407
        ballSeat.position.set(-1.183 - h * lift, 0.485 * sin(a), 0.485 * cos(a))
        spring.join([-2.217, 0, 0], [-1.026 - h * lift, 0, 0])
      },
      tag('旋转锤块', hammer, -0.577, 0.351, 0.986, -1),
      tag('输出砧座', anvil, 0.664, 0.778, 0.53),
      tag('滚珠', ballSeat, 0, 0.049, 0.193, -1, 1)
    )
  },
})
