import {
  PI,
  cos,
  xy,
  crossing,
  face,
  group,
  arm,
  bench,
  post,
  pin,
  bore,
  disc,
  box,
  pulley,
  coil,
  orange,
  steel,
  brass,
  iron,
  dark,
  bright,
  tag,
  model,
  pick,
  range,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [158, 401, 416],
  cat: '连杆',
  facets: {
    motion: ['摆动 → 旋转', '旋转 → 摆动'],
    purpose: ['动力转换', '动力传递'],
    scene: ['纺织与缝纫', '机床', '手动工具'],
  },
  title: '踏板曲柄机构',
  type: '踏板摆动 ⇄ 飞轮回转',
  desc: '踏板绕右端摆动，连杆把它与上方轮盘的偏心销连起来。慢放观察连杆接近死点的位置。',
  detail:
    '普通形式使用固定的曲柄销。图 401 加一只带弹簧的短滑座，使销在接近死点时相对轮盘横移。图 416 的弹簧从侧面辅助通过死点。本例按规定的短行程示意弹簧的让位作用。',
  english: {
    title: 'Treadle crank',
    summary:
      'A rod joins the treadle to a crankpin on the wheel above. Slow the motion to watch the rod approach dead center.',
    detail:
      'The treadle pivots at the right. The basic crankpin is fixed to the wheel. In Fig. 401 a short spring-loaded slide shifts the pin sideways near dead center. In Fig. 416 a side spring helps the linkage through that position. A prescribed short stroke represents the spring’s deflection.',
    aliases: { 158: 'Treadle and crank', 401: 'Spring pin treadle', 416: 'Spring-assisted treadle' },
  },
  controls: [
    range('曲柄半径', 0.485, 0.951, 0.001, 0.762),
    range('连杆长度', 2.406, 2.884, 0.002, 2.642),
    pick('销座', ['固定销', '弹簧滑座', '助力弹簧']),
  ],
  aliases: { 158: '踏板曲柄', 401: '弹簧移销踏板', 416: '助力弹簧踏板' },
  presets: { 401: [0.762, 2.642, 1], 416: [0.762, 2.642, 2] },
  build(g, [r, L, k]) {
    const A = [-0.917, 0.914],
      B = [2.269, -1.293],
      D = 3.293,
      h = -3.972
    bench(g, h, 7.292, 3.74)
    post(g, ...A, h, -1.061, 0.152)
    post(g, ...B, h, -0.77, 1.237)
    const wheel = pulley(g, ...A, -0.335, 1.416, iron, 0.413, k ? 0 : 6)
    const link = connecting(g, steel, L, 0.714, 0.182)
    const pedal = arm(g, orange, D + 0.994, 1.067, 0.201, 0.153, {
      holes: [
        [0, 0, bore],
        [D, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    box(pedal, dark, D + 0.797, 0, 0, 0.679, 0.236, 0.651)
    pin(pedal, D, 0, -0.51, 0.105)
    const head = group(wheel, r, 0, 0.536)
    pin(head, 0, 0, k === 1 ? 0.129 : -0.378, 0.658)
    let spring, assist
    if (k === 2) {
      box(g, dark, -2.999, -0.942, 1.478, 0.246, 6.047, 0.219)
      disc(g, steel, -2.855, 0.734, 1.48, 0.085, 0.233)
      assist = coil(g, brass, [-2.999, 0.72, 1.49], [-0.831, 0.72, 1.49], 0.113, 0.013, 12)
      disc(head, bright, 0, 0, 0.921, 0.06, 0.578)
    }
    if (k === 1) {
      box(head, orange, 0, 0, 0, 0.273, 0.331, 0.308)
      for (const i of [-1, 1]) {
        box(wheel, steel, r + i * 0.229, 0, 0.536, 0.152, 1.528, 0.322)
        box(wheel, iron, r, i * 0.685, 0.426, 0.564, 0.227, 0.447)
      }
      spring = coil(wheel, brass, [r, -0.542, 0.536], [r, -0.183, 0.536], 0.081, 0.027, 6)
    }
    return {
      move(t) {
        const e = k === 1 ? 0.229 * Math.exp(-14 * cos(t) ** 2) : 0
        wheel.rotation.z = t
        head.position.y = e
        if (k === 1) spring.join([r, -0.541, 0.536], [r, e - 0.189, 0.536])
        const p = xy(...xy(...A, r, t), e, t + PI / 2),
          q = crossing(p, B, L, D, -1)
        face(link, p, q)
        face(pedal, B, q)
        if (assist) assist.join([-2.749, 0.72, 1.481], [p[0] - 0.156, p[1], 1.481])
      },
      labels: [tag('曲柄销', head, 0, 0, 0.739, -1), tag('踏板', pedal, D + 0.371, 0, 0.178, 1, 1)],
      metric: '连杆与踏臂共用端销',
    }
  },
})
