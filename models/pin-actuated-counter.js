import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  group,
  bench,
  post,
  model,
  range,
  pick,
  tag,
  arm,
  pulley,
  disc,
  box,
  coil,
  iron,
  steel,
  brass,
  dark,
  orange,
  paint,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { floorTurn } from '../lib/motion.js'

export default model({
  refs: [63, 76],
  cat: '间歇',
  facets: {
    motion: ['旋转 → 间歇'],
    purpose: ['计数与测量', '分度'],
    scene: ['仪器仪表', '自动化'],
    also: ['棘轮'],
  },
  title: '拨钉跳齿计数器',
  type: '拨钉经过 → 棘轮步进',
  desc: '右盘上的拨钉依次抬起拨杆。拨钉离开后，回位机构使棘轮向前跳一齿。',
  detail:
    '主动盘可以安装多根拨钉，计数轮每次只推进一个齿距。图 63 用弹簧快速释放，图 76 依靠自重回落。为展示传动次序，把弹性回弹和自由下落换成两种规定的回程曲线。',
  english: {
    title: 'Pin-actuated counter',
    summary:
      'Pins on the right disc lift a lever in turn. Each time a pin clears it, the returning lever counts one tooth.',
    detail:
      'The driving disc can carry several pins. Each advances the counting wheel by one pitch. Fig. 63 uses a spring for a quick return, while Fig. 76 relies on gravity. Two prescribed return curves illustrate the sequence in place of spring recoil and free fall.',
    aliases: { 63: 'Spring index counter', 76: 'Gravity lever counter' },
  },
  controls: [
    range('拨钉数', 1, 4, 1, 3, ' 根'),
    range('棘轮齿数', 14, 23, 1, 18, ' 齿'),
    pick('回位', ['弹簧', '配重']),
  ],
  angle: 49,
  aliases: { 63: '弹簧跳齿计数器', 76: '重力拨杆计数器' },
  presets: { 76: [1, 18, 1] },
  build(g, [k, n, mode]) {
    const x = -1.595,
      X = 1.606,
      h = -2.181,
      R = 1.394,
      s = TAU / n
    bench(g, h, 7.206, 3.086)
    post(g, x, 0, h, -0.779, 0.751)
    post(g, X, 0, h, -0.899, -0.011)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const wheel = pulley(g, X, 0, -0.338, 1.221, orange, 0.402, 4)
    for (let j = 0; j < k; j++) {
      const a = (TAU * j) / k
      disc(wheel, brass, 1.029 * cos(a), 1.029 * sin(a), 0.347, 0.108, 0.321)
    }
    const p = ratchetPawl(g, w, 0, brass)
    const bar = arm(g, steel, 2.406, 0.519, 0.188, 0.154, { bush: false })
    bar.position.x = x
    disc(bar, iron, R + 0.164, 0, -0.13, 0.08, 0.318)
    disc(bar, dark, 2.406, 0, -0.134, 0.173, 0.232)
    const stand = group(g, x, 0, 0.555)
    const back = arm(bar, iron, 0.917, 0.007, 0.164, 0.139, { bush: false })
    back.rotation.z = PI
    if (mode) disc(back, brass, 0.917, 0, 0, 0.266, 0.274)
    else {
      box(stand, paint, -0.887, -1.762, -0.028, 0.278, 0.83, 0.241)
    }
    const spring = mode
      ? null
      : coil(g, brass, [x - 0.915, -1.31, 0.554], [x - 0.915, 0.103, 0.554], 0.104, 0.014, 10)
    return {
      move(t) {
        const u = mod(k * (t - PI)) / TAU,
          whole = floorTurn(k * (t - PI)),
          end = mode ? 0.423 : 0.245
        const rise = u < 0.109 ? 0 : u < end ? 0.5 - 0.5 * cos((PI * (u - 0.109)) / (end - 0.109)) : 1
        const fall = u > 0.793 ? 0.5 - 0.5 * cos((PI * (u - 0.793)) / 0.207) : 0
        const a = s * (rise - fall),
          out = s * (whole + rise)
        wheel.rotation.z = t
        p.set(a, out)
        w.rotation.z = out
        bar.rotation.z = p.rotation.z
        if (spring)
          spring.join(
            [x - 0.887, -1.312, 0.554],
            [x - 0.917 * cos(bar.rotation.z), -0.917 * sin(bar.rotation.z) - 0.211, 0.554]
          )
      },
      labels: [tag('拨钉盘', wheel, 0, 0, 0.36), tag('计数棘轮', w, 0, 0, 0.211, -1)],
      metric: '主动盘每转计 ' + k + ' 次',
    }
  },
})
