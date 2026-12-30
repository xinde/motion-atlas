import {
  model,
  range,
  bench,
  group,
  box,
  disc,
  iron,
  steel,
  orange,
  dark,
  tan,
  deg,
  strut,
  ball,
  ring,
  brass,
  PI,
  sin,
  atan2,
  cos,
  hypot,
  mix,
  abs,
  tag,
} from '../lib/solid.js'
import { pine, rubber, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 60,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['推进与操舵', '平衡与补偿'],
    scene: ['运动器材', '骑行与代步'],
  },
  title: '倾斜转向滑板桥',
  type: '摆动 → 摆动',
  desc: '板面倾斜压缩衬套，斜置枢轴把倾斜变成前后桥偏转。',
  detail:
    '板面左右倾斜，前后两根斜主销把滚转转成方向相反的转向。黄色衬套随板面倾角压缩。通过理想斜轴投影比较主销角度和衬套刚度的作用。',
  english: {
    title: 'Skateboard truck',
    summary: 'Leaning the deck steers the two axles in opposite directions.',
    detail:
      'The inclined pivots couple roll to steering. The yellow bushings shorten as the deck leans. An ideal projection illustrates the effect of kingpin angle and compliance.',
  },
  keywords: '主销倾角 衬套刚度',
  angle: 81,
  controls: [range('主销倾角', 21, 48, 1, 36, '°'), range('衬套刚度', 0.65, 1.5, 0.05, 1.05)],
  build(g, [king, rub]) {
    bench(g, -1.444, 8.727, 4.719)
    const board = group(g, 0, 0.522, 0)
    box(board, pine, 0, 0, 0, 7.593, 0.197, 2.37, 0.098)
    box(board, rubber, 0, 0.105, 0, 7.506, 0.048, 2.292, 0.022)
    const trucks = [-1, 1].map(s => {
      const x = s * 2.294
      const axle = group(g, x, -0.912, 0)
      disc(axle, iron, 0, 0, 0, 0.128, 3.082)
      box(axle, steel, 0, 0.185, 0, 0.793, 0.399, 1.284)
      for (const k of [-1, 1]) {
        disc(axle, orange, 0, 0, k * 1.347, 0.515, 0.631)
        disc(axle, dark, 0, 0, k * 1.347, 0.221, 0.667)
      }
      const shift = 0.775 * tan(king * deg)
      const mount = box(board, iron, x + s * shift, -0.181, 0, 0.694, 0.178, 0.672)
      const pin = strut(g, dark, [x, 0, 0], [x + s * shift, 0.2, 0], 0.074)
      ball(axle, iron, 0, 0.523, 0, 0.117)
      ball(board, steel, x + s * shift, -0.405, 0, 0.114)
      const seat = ring(g, brass, 0, 0, 0, 0.169, 0.086, 0.171, 0.005)
      seat.geometry.rotateX(-PI / 2)
      return { axle, x, s, shift, pin, seat, mount }
    })
    return rig(
      t => {
        const roll = (board.rotation.x = (0.19 * sin(t)) / rub)
        for (const { axle, x, s, shift, pin, seat } of trucks) {
          const yaw = (axle.rotation.y = s * atan2(sin(roll) * tan(king * deg), 1))
          const a = [x, -0.389, 0],
            b = [x + s * shift, 0.522 - 0.405 * cos(roll), -0.405 * sin(roll)]
          const d = hypot(...b.map((n, i) => n - a[i]))
          const at = r => b.map((n, i) => mix(a[i], n, r))
          pin.join(at(0.124 / d), at(1 - 0.124 / d))
          seat.quaternion.copy(pin.quaternion)
          seat.position.set(...at(0.49))
          seat.scale.y = 1 - 0.933 * abs(sin(yaw))
        }
      },
      tag('板面', board, -0.433, 0.108, 0.172, -1),
      tag('转向桥', trucks[1].axle, 0, 0.047, 1.643),
      tag('斜主销', trucks[0].pin, 0, 0.189, 0.118, -1, 1)
    )
  },
})
