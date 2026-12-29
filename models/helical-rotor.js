import {
  PI,
  TAU,
  xy,
  round,
  model,
  range,
  pick,
  bench,
  box,
  ring,
  pin,
  bore,
  tag,
  orange,
  steel,
  iron,
} from '../lib/solid.js'
import { flow, vapor } from '../lib/flow.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [484],
  cat: '风轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能'] },
  title: '螺旋翼转鼓',
  type: '轴向来流 → 旋转',
  desc: '在圆筒外绕上一圈连续的螺旋翼，沿轴向流动的空气或水便能给转鼓施加切向力。',
  detail:
    '从侧面看，螺旋翼向前推进的快慢由螺距决定。切换旋向，同一方向的来流会推动转鼓朝相反方向旋转。流点仅表示来流方向。',
  english: {
    title: 'Helical rotor',
    summary:
      'A helical blade wraps around the drum. Air or water flowing along the axis exerts a turning force on the blade.',
    detail:
      'From the side, see how the pitch sets the axial advance of each turn of the helix. Reverse its handedness and the same flow drives the drum the other way. Dots indicate only the incoming flow direction.',
  },
  controls: [
    range('螺旋圈数', 1, 3, 0.25, 1.25, ' 圈'),
    range('翼尖半径', 0.897, 1.704, 0.003, 1.437),
    pick('旋向', ['右旋', '左旋']),
  ],

  build(g, [n, R, k]) {
    const h = -2.146,
      s = k ? -1 : 1
    bench(g, h, 6.811, 3.677)
    const A = lateral(g)
    pin(A, 0, 0, -3.028, 3.028)
    for (const i of [-1, 1]) {
      ring(A, steel, 0, 0, i * 2.633, 0.316, 0.122, 0.413)
      box(g, iron, i * 2.633, (h - 0.185) / 2, 0, 0.403, -h - 0.185, 0.511)
    }
    const p = screw(A, orange, 0, 0, 0, 0.517, R, 4.358 / n, 4.468, {
      h: bore,
      hand: s,
      width: 0.017,
      top: 0.008,
    })
    const streams = Array.from({ length: 4 }, (_, i) =>
      flow(A, u => [...xy(0, 0, R + 0.151, (TAU * i) / 4 + PI / 4), -2.766 + 5.532 * u], { m: vapor, count: 9 })
    )
    return {
      move(t) {
        p.rotation.z = -s * t
        streams.forEach(f => f(t))
      },
      labels: [tag('转鼓', p, 0.17, 0.419, -2.224, -1), tag('螺旋翼', p, R - 0.116, 0, 0)],
      metric: '螺距 ' + round(4.358 / n),
    }
  },
})
