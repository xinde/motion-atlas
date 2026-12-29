import {
  PI,
  TAU,
  sin,
  xy,
  place,
  deg,
  model,
  range,
  group,
  arm,
  post,
  bench,
  rodX,
  ring,
  pin,
  pulley,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { cord, routing } from '../lib/bands.js'
import { wheel } from '../lib/runner.js'

export default model({
  refs: [490],
  cat: '船舶',
  facets: { motion: ['旋转 → 摆动'], purpose: ['推进与操舵', '动力传递'], scene: ['船舶'], also: ['滑轮'] },
  title: '绳索操舵装置',
  type: '舵轮转动 → 舵柄摆动',
  desc: '转动舵轮，卷筒一边收绳，一边放绳。两根绳经过导轮后拉动同一根舵柄，使舵轴转向。',
  detail:
    '观察上下两条绳路。模型按舵柄端点的轨迹求出两条切线与包角，以绳长变化的差值反算舵轮转角。实际装置还需补偿少量松弛。',
  english: {
    title: 'Rope steering gear',
    summary:
      'The steering drum winds in one rope and pays out the other. Both pass over pulleys to swing the same tiller.',
    detail:
      'Follow the upper and lower rope paths. The tiller tip determines the tangent runs and wrap angles. The difference between the changes in rope length gives the steering wheel angle. A physical system also needs to take up slack.',
  },
  controls: [range('转舵角', 15, 36, 1, 31, '°'), range('卷筒半径', 0.347, 0.59, 0.003, 0.461)],

  build(g, [v, R]) {
    const h = -2.595,
      X = -2.077,
      P = [2.432, 0],
      L = 2.241
    bench(g, h, 7.785, 4.468)
    post(g, X, 0, h, -1.493, 1.133)
    post(g, ...P, h, -1.662, 0.944)
    const drum = group(g, X)
    ring(drum, iron, 0, 0, 0, R, bore, 0.871)
    for (const i of [-1, 1]) ring(drum, brass, 0, 0, i * 0.481, R + 0.111, bore, 0.085)
    const helm = wheel(drum, 1.049, 8, 0.853, 0.116, orange, 0.185)
    for (let i = 0; i < 8; i++) {
      const q = group(helm)
      q.rotation.z = (TAU * i) / 8
      rodX(q, dark, 1.163, 0, 0, 0.067, 0.276)
    }
    const lever = arm(g, steel, L, 0.436, 0.19, 0.184, { flat: true })
    pin(lever, L, 0, -0.908, 0.169)
    const lines = [-1, 1].map(i => {
      const x = -1.036,
        y = i * 1.792
      post(g, x, y, h, i > 0 ? -1.236 : -0.826, 0.441)
      const guide = pulley(g, x, y, 0, 0.313, iron, 0.566, 0)
      const cordage = cord(g, brass, 0.041, 127)
      return Q => {
        const circles = [
          [X, 0, -i * (R + 0.053)],
          [x, y, -i * 0.365],
          [...Q, -i * 0.166],
        ]
        const route = routing(circles, false)
        cordage.setPath(u => [...route.point(route.L * u), i * 0.146])
        guide.rotation.z = (-i * route.L) / 0.365
        return route.L
      }
    })
    const home = xy(...P, -L, 0)
    const neutral = lines[0](home) - lines[1](home)
    return {
      move(t) {
        const a = v * deg * sin(t),
          Q = xy(...P, -L, a)
        place(lever, P, PI + a)
        drum.rotation.z = (lines[0](Q) - lines[1](Q) - neutral) / (2 * R)
      },
      labels: [tag('舵轮', drum, -0.826, 0.576, 0.897, -1), tag('舵柄', lever, L * 0.418, 0, 0.151)],
    }
  },
})
