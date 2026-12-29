import {
  PI,
  floor,
  cos,
  sin,
  acos,
  smooth,
  model,
  pick,
  range,
  group,
  box,
  ring,
  polygon,
  tag,
  rodY,
  strut,
  orange,
  iron,
  dark,
  brass,
  paint,
  steel,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { gantry, lineCord } from '../lib/hoist.js'
import { phase } from '../lib/motion.js'

export default model({
  refs: [278],
  cat: '间歇',
  facets: {
    motion: ['触发 → 启停'],
    purpose: ['锁定与释放', '制动与止逆'],
    scene: ['起重搬运', '建筑与家具'],
    also: ['起重'],
  },
  title: '弹簧止落平台',
  type: '吊绳失张 → 两侧锁止',
  desc: '吊绳张紧时，两只爪缩在平台内。模拟吊绳失去张力，止动爪向两侧伸出，顶住齿条。',
  detail:
    '原图通过板簧和两根肘杆把绳的张力传给两只止动爪。把相位停在触发位置，观察滑销和弹簧的相对变化。此例仅演示先后顺序，未模拟真实制动距离和载荷。',
  english: {
    title: 'Spring safety platform',
    summary:
      'Rope tension holds two catches inside the platform. When the rope goes slack, they extend and engage the racks.',
    detail:
      'In the original, a leaf spring and two toggle links transmit rope tension to the catches. Pause at the trip point to compare the sliding pin and spring. The model shows the sequence only and omits braking distance and load calculations.',
  },
  controls: [pick('工况', ['正常升降', '触发止落'], 1), range('升降幅度', 0.777, 1.497, 0.01, 1.207)],
  angle: 138,
  build(g, [k, H]) {
    const h = -2.949,
      n = 12,
      p = 0.447
    gantry(g, 4.761, 3.108, h, 3.493)
    for (const i of [-1, 1]) {
      const rack = group(g, 2.118 * i, h)
      rack.scale.x = -i
      const points = [
        [0, 0],
        [0.316, 0],
      ]
      for (let j = 0; j < n; j++) points.push([0.525, p * (j + 1)], [0.316, p * (j + 1)])
      points.push([0, n * p])
      polygon(rack, iron, points, 0, 0.644)
    }
    const deck = group(g)
    box(deck, paint, 0, -0.407, 0, 2.772, 0.516, 1.411)
    const arms = [-1, 1].map(i => {
      const a = group(deck)
      box(a, orange, 0, 0, 0, 0.574, 0.202, 0.361)
      const rod = strut(deck, brass, [0, 0, 0], [1, 0, 0], 0.058)
      return { a, rod, i }
    })
    const pinHead = group(deck)
    rodY(pinHead, steel, 0, 0.659, 0, 0.095, 0.952)
    ring(deck, dark, 0, 0.201, 0, 0.214, 0.109, 0.521).rotation.x = PI / 2
    box(pinHead, iron, 0, 0.774, 0.123, 0.646, 0.079, 0.388)
    const wire = lineCord(g, 0.046),
      leaf = cord(deck, orange, 0.058, 55)
    for (const i of [-1, 1]) box(deck, steel, i * 1.089, -0.063, 0.326, 0.159, 0.206, 0.142, 0.017)
    box(g, steel, 0, 3.047, -0.612, 0.282, 0.223, 1.194)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          v = k ? smooth(phase(f, 0.56, 0.735)) : 0,
          y = k ? H * (2 * smooth(phase(f, 0, 0.514)) - 1) : H * sin(t)
        const notch = h + p * floor((H - h - 0.141) / p) + 0.117
        deck.position.y = y + (notch - H) * smooth(phase(f, 0.423, 0.622))
        pinHead.position.y = 0.166 - 0.295 * v
        for (const { a, rod, i } of arms) {
          const x = i * (1.237 + 0.11 * v)
          a.position.x = x
          rod.join([i * 0.272, 0.832 - 0.295 * v, 0.076], [x, 0.166, 0.076])
        }
        wire.join([0, 2.937, 0], [0, deck.position.y + 1.141 + pinHead.position.y, 0])
        leaf.setPath(u => [2.179 * (u - 0.5), 0.1 + (0.559 - 0.295 * v) * sin(PI * u), 0.317])
      },
      labels: [tag('止动爪', arms[0].a, 0, 0, 0.194, -1), tag('吊销', pinHead, 0, 1, 0.083)],
    }
  },
})
