import {
  T,
  PI,
  TAU,
  sin,
  cos,
  asin,
  sqrt,
  max,
  xy,
  face,
  place,
  model,
  range,
  group,
  arm,
  post,
  bench,
  rodY,
  pin,
  bore,
  disc,
  plate,
  hole,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  water,
} from '../lib/solid.js'
import { flow, visual, vapor } from '../lib/flow.js'
import { barrel, bandY, checkValve } from '../lib/pumps.js'
import { connecting } from '../lib/linkage.js'
import { sleeve } from '../lib/cylinder.js'

export default model({
  refs: [473],
  cat: '气动',
  facets: { motion: ['机械运动 → 流体'], purpose: ['泵送'], scene: ['泵与压缩机', '管道系统'] },
  title: '水封倒筒气泵',
  type: '筒体升降 → 吸气排气',
  desc: '内筒倒扣在水里，上升时吸气，下降时把空气从顶部排出。筒口始终在水面以下，水起到活动密封的作用。',
  detail:
    '观察上下两只止回阀。倒筒上行，筒内可用空间增大，进气管口上方的阀打开。下行时底阀关闭，顶部阀打开排气。原图的吊杆用上方摇梁表示。',
  english: {
    title: 'Water-sealed air pump',
    summary:
      'A submerged rim seals an inverted bell as it moves. The bell draws air in as it rises and vents it as it falls.',
    detail:
      'Watch the two check valves. On the upstroke the growing air space draws the inlet valve open above the pipe. On the downstroke the lower valve closes and the upper one opens to vent air. An overhead beam represents the original suspension.',
  },
  controls: [range('升降行程', 0.733, 1.378, 0.003, 1.153), range('内筒半径', 0.742, 1.066, 0.003, 0.946)],

  build(g, [L, r]) {
    const h = -2.515,
      R = r + 0.361
    bench(g, h, 5.949, 4.057)
    barrel(g, 0, -1.253, 0, R, 2.283)
    rodY(g, dark, 0, h + 0.074, 0, R + 0.177, 0.152)
    visual(rodY(g, water, 0, -1.381, 0, R - 0.011, 1.934))
    const b = group(g)
    sleeve(b, 0, -1.116, 0, r, r + 0.094, 2.208, orange, 1.897)
    bandY(b, brass, 0, -2.14, 0, r + 0.124, r, 0.128)
    const outlet = checkValve(b, 0.352, 0.043, 0, 0.114, 0.239)
    const lid = new T.Shape()
    lid.absarc(0, 0, r + 0.127, 0, TAU)
    hole(lid, 0.352, 0, 0.182)
    plate(b, steel, lid, 0, 0, 0, 0.139, 0.016).rotation.x = -PI / 2
    bandY(g, iron, -0.286, -1.221, 0, 0.176, 0.118, 2.343)
    const intake = checkValve(g, -0.286, -0.035, 0, 0.129, 0.232)
    const P = [-1.898, 2.456],
      D = 1.899,
      len = 1.011
    post(g, ...P, h, -0.892, 0.247)
    const rocker = arm(g, iron, D, 0, 0.169, 0.161, { bush: false })
    const tail = arm(g, dark, 0.911, 0, 0.187, 0.165, { holes: [[0, 0, bore]], flat: true })
    disc(tail, brass, 0.91, 0, 0.172, 0.155, 0.377)
    const link = connecting(g, brass, len, 0.319)
    rodY(b, iron, 0, 0.212, 0, 0.075, 0.287)
    pin(b, 0, 0.424, -0.081, 0.492)
    pin(rocker, D, 0, 0.074, 0.49)
    const incoming = flow(
      g,
      [
        [-0.286, -1.719, 0.184],
        [-0.286, -0.075, 0.164],
        [-0.286, 0.156, 0],
      ],
      { m: vapor }
    )
    const exhaust = flow(
      b,
      [
        [0.368, -0.123, 0],
        [0.382, 0.136, 0],
        [0.697, 0.823, 0],
      ],
      { m: vapor }
    )
    return {
      move(t) {
        const a = asin((L * sin(t)) / (2 * D)),
          A = xy(...P, D, a)
        place(rocker, P, a)
        place(tail, P, a + PI)
        const Y = A[1] - sqrt(len * len - A[0] ** 2)
        face(link, A, [0, Y])
        b.position.y = Y - 0.424
        const v = Math.tanh(6 * cos(t))
        intake.lift(max(v, 0))
        outlet.lift(max(-v, 0))
        incoming(t * 3, v > 0.031)
        exhaust(t * 3, v < -0.032)
      },
      labels: [tag('倒筒', b, r * 0.906, -1.02, 0.554), tag('进气阀', intake, 0, 0, 0.157, -1)],
    }
  },
})
