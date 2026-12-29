import {
  PI,
  TAU,
  sin,
  xy,
  bench,
  post,
  disc,
  box,
  ring,
  tag,
  steel,
  orange,
  dark,
  bright,
  brass,
  iron,
  range,
  model,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [321],
  cat: '钟表',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['动力传递', '计时', '单向传动'],
    scene: ['钟表'],
    also: ['棘轮'],
  },
  title: '哈里森续力轮',
  type: '上链切换 → 发条补力',
  desc: '平时由重锤带动走时大轮。上链时止动爪扣住棘轮，夹在两轮之间的弹簧继续带动走时轮。',
  detail:
    '观察上链期间弹簧两端的角度差。它把短时间释放的弹力交给大轮，从而让传动不中断。以放大的轮间相位差表示弹性储能，略去重锤和后续轮系。',
  english: {
    title: 'Harrison’s maintaining power',
    summary:
      'A weight drives the great wheel. During winding a pawl holds the ratchet while a spring keeps the clock running.',
    detail:
      'Watch the angular separation between the ends of the spring. Stored energy briefly drives the great wheel while the weight is being raised. The model amplifies the relative motion of the wheels and omits the weight and the rest of the train.',
  },
  controls: [range('续力角', 9, 43, 1, 26, '°'), range('齿数', 24, 44, 2, 36, ' 齿')],

  build(g, [a, n]) {
    const h = -2.372
    bench(g, h, 5.214, 3.213)
    post(g, 0, 0, h, -1.359, 0.988)
    const main = gear(g, 0, 0, -0.691, n, 3.923 / n, iron, { window: 0 })
    const drum = ratchet(g, 0, 0, -0.226, 1.472, 22, brass, 0.193)
    const click = ratchetPawl(g, drum, PI / 2, orange)
    const small = ratchet(g, 0, 0, 0.217, 0.681, 12, steel, 0.231)

    // A stationary bridge reaches the pawl between the backs of the two
    // wheels. The main spring stud passes outside the complete pawl sweep.
    ring(g, dark, 0, 0, -0.397, 0.217, 0.117, 0.079)
    box(g, iron, 0, 0.92, -0.397, 0.128, 1.543, 0.077)
    box(click, iron, 1.645, 0.092, -0.121, 0.137, 0.079, 0.108)
    const spring = cord(g, orange, 0.043, 144)
    disc(drum, bright, 1.158, 0, 0.414, 0.08, 0.784)
    box(main, iron, -1.814, 0, 0.218, 0.481, 0.175, 0.046, 0.02)
    disc(main, iron, -1.969, 0, 0.744, 0.057, 1.041)
    return {
      move(t) {
        const u = (t * TAU) / n
        main.rotation.z = u
        const q = u + (sin(t) * a * PI) / 360
        drum.rotation.z = q
        small.rotation.z = q + 1.071 * sin(t)
        click.set(0, q)
        spring.setPath(v => [
          ...xy(0, 0, 1.291 + 0.567 * v + 0.079 * sin(PI * v * 5), q * (1 - v) + (u + PI) * v),
          0.51,
        ])
      },
      labels: [tag('止动爪', click, 1.517, 0, 0.283, -1), tag('走时轮', main, 1.827, 0, 0.41)],
      metric: '续力角 ' + a + '°',
    }
  },
})
