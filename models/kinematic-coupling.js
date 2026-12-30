import {
  model,
  range,
  bench,
  rodY,
  dark,
  steel,
  group,
  teal,
  TAU,
  cos,
  sin,
  ball,
  bright,
  orange,
  brass,
  rodX,
  iron,
  smooth,
  deg,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 107,
  modern: true,
  cat: '支承',
  facets: {
    motion: ['空间复合运动', '触发 → 启停'],
    purpose: ['导向与支承', '连接与紧固'],
    scene: ['机床', '仪器仪表'],
  },
  title: '球槽三点重复定位',
  type: '空间复合运动',
  desc: '球分别落入锥窝、V 槽和平面，逐步消除自由度。',
  detail:
    '底座上依次是锥窝、V 形槽和平面。三个球先后入座，依次限制三个、两个和一个独立方向。上平台沿导向柱靠近，末段逐步消除初始倾斜。',
  english: {
    title: 'Kinematic coupling',
    summary: 'A cone, a V groove and a flat locate a removable plate.',
    detail:
      'Three spherical contacts seat in sequence. The cone constrains three directions, the V groove two and the plane one. The approach guide levels the upper plate toward the end of travel.',
  },
  keywords: '接近方向 支点间距',
  angle: 137,
  controls: [range('接近方向', -25, 25, 1, 12, '°'), range('支点半径', 1.21, 1.89, 0.02, 1.61)],
  build(g, [approach, span]) {
    bench(g, -1.777, 6.697, 5.791)
    rodY(g, dark, 0, -1.479, 0, 2.595, 0.578)
    rodY(g, steel, 0, 0.137, 0, 0.183, 2.638)
    const deck = group(g)
    washerY(deck, teal, 0, 0.594, 0, span + 0.471, 0.219, 0.191)
    const slots = []
    for (let i = 0; i < 3; i++) {
      const a = (TAU * i) / 3 + 0.337,
        x = span * cos(a),
        z = span * sin(a)
      const seat = group(g, x, -1.162, z)
      const post = group(deck, x, 0, z)
      ball(post, bright, 0, 0, 0, 0.287)
      rodY(post, orange, 0, 0.37, 0, 0.114, 0.223)
      if (i === 0) {
        washerY(seat, brass, 0, 0.159, 0, 0.491, 0.245, 0.283)
      } else if (i === 1) {
        seat.rotation.y = -a
        for (const s of [-1, 1]) rodX(seat, steel, 0, 0.157, s * 0.296, 0.152, 0.977)
      } else rodY(seat, iron, 0, 0.085, 0, 0.433, 0.143)
      slots.push([seat, post])
    }
    return rig(
      (t, u) => {
        const v = smooth(u)
        deck.position.y = 0.664 - 1.346 * v
        deck.rotation.z = approach * deg * 0.452 * (1 - v)
        deck.position.x = 0.594 * sin(deck.rotation.z)
      },
      tag('锥窝', slots[0][0], 0, 0.329, 0.307),
      tag('V 形槽', slots[1][0], 0.291, 0.309, 0.306, -1),
      tag('平面座', slots[2][0], 0, 0.163, 0.091, -1, 1)
    )
  },
})
