import {
  PI,
  TAU,
  xy,
  atan2,
  cos,
  asin,
  group,
  model,
  range,
  pin,
  bore,
  arm,
  place,
  ring,
  box,
  rodX,
  rodY,
  ball,
  tag,
  bench,
  post,
  steel,
  dark,
  iron,
  bright,
  brass,
  orange,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { bandFace } from '../lib/assemblies/cam-surfaces.js'

export default model({
  refs: [165],
  cat: '凸轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动'], scene: ['自动化', '机床'] },
  title: '波形端面凸轮',
  type: '立轴旋转 → 摇臂升降',
  desc: '一圈起伏的波形端面推动杠杆一端，另一端驱动阀杆做直线运动。',
  detail:
    '摆动杆的支点在两个输出端之间。改变波峰数，比较每一圈的抬升次数。切换侧视图，可以看清滚子与波形面的配合关系。',
  english: {
    title: 'Wave face cam',
    summary:
      'A wave-shaped face lifts one end of a lever. The other end moves a valve stem in a straight line.',
    detail:
      'The pivot lies between the two ends of the rocker. Change the number of crests and count the lifts per revolution. Switch to side view to see how the roller follows the wave profile.',
  },
  controls: [range('波峰数', 2, 5, 1, 3, ' 个'), range('起伏幅度', 0.104, 0.291, 0.001, 0.204)],

  build(g, [k, h]) {
    const x = 1.339,
      Y = 0.471,
      H = -3.256
    bench(g, H, 6.973, 4.822)
    const axis = gearbox(g, x, Y),
      disk = group(axis)
    pin(axis, 0, 0, H - Y, 1.181)
    ring(axis, dark, 0, 0, -2.106, 0.26, bore, 3.23, 0.009)
    bandFace(
      disk,
      orange,
      t => [
        [1.067, h * cos(k * t)],
        [1.067, 0.48],
        [1.614, 0.48],
        [1.614, h * cos(k * t)],
      ],
      0,
      TAU,
      348
    )
    ring(disk, iron, 0, 0, 0.518, 1.614, bore, 0.134)
    const A = [-0.195, 0.036],
      L = 1.531
    post(g, ...A, H, -1.83, 1.933)
    const rocker = arm(g, steel, 2 * L, 1.826, 0.168, 0.109, { holes: [[L, 0, bore]], bush: false, flat: true })
    const shoe = ball(g, brass, x, 0, 1.34, 0.119)
    const dot = rodX(g, iron, 0, 0, 0, 0.067, 1)
    dot.rotation.y = 0
    const follower = group(g, A[0] - L, 0, 1.826)
    box(follower, iron, 0, 0.153, 0, 0.519, 0.195, 0.325)
    rodY(follower, bright, 0, -1.177, 0, 0.093, 2.291)
    ring(g, dark, A[0] - L, -1.411, 1.826, 0.211, 0.105, 0.319, 0.01).rotation.x = PI / 2
    box(g, iron, -2.172, -2.278, 1.826, 0.666, 1.956, 0.399)
    return {
      move(t) {
        let v = -0.128
        for (let j = 0; j < 4; j++) {
          const X = A[0] + L * cos(v)
          const u = atan2(-1.34, X - x) - t
          v = asin((Y + h * cos(k * u) - 0.188 - A[1]) / L)
        }
        const p = xy(...A, -L, v),
          q = xy(...A, L, v)
        place(rocker, p, v)
        shoe.position.set(...q, 1.34)
        dot.position.set(...q, 1.61)
        dot.scale.z = 0.311
        disk.rotation.z = t
        follower.position.y = p[1] - 0.429
      },
      labels: [tag('波形端面', disk, 0, -1.313, 0.371), tag('摇臂', rocker, L / 2, 0, 0.07, -1)],
      metric: '每圈推动 ' + k + ' 次',
    }
  },
})
