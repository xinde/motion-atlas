import {
  TAU,
  sin,
  group,
  model,
  pick,
  range,
  round,
  bench,
  box,
  disc,
  tag,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [111, 266],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '行程调节'], scene: ['机床', '仪器仪表'] },
  title: '差动螺旋机构',
  type: '两种螺距 → 微量进给',
  desc: '两段螺纹在一次旋转中产生不同位移。让这两段位移相减，就能得到更细的进给。',
  detail:
    '图 111 把内外螺纹套在一起，图 266 把它们沿同一轴排开。试着把两段螺距调得很接近，再观察橙色输出件与旁边刻线的相对位置。',
  english: {
    title: 'Differential screw',
    summary:
      'Two threads advance different distances in one revolution. Subtracting their travel gives a much finer feed.',
    detail:
      'Fig. 111 nests the two threads in a sleeve, while Fig. 266 spaces them along the same axis. Set the two pitches close together and watch the orange output move relative to the adjacent scale.',
    aliases: { 111: 'Micrometer screw', 266: 'Differential lead screw' },
  },
  controls: [
    range('固定端螺距', 0.32, 0.512, 0.004, 0.4),
    range('螺距差', 0.012, 0.138, 0.002, 0.064),
    pick('布置', ['内外套合', '分段同轴']),
  ],
  aliases: { 111: '套筒微分螺杆', 266: '差动丝杠' },
  presets: { 266: [0.404, 0.082, 1] },
  build(g, [p, d, k]) {
    const q = p - d,
      h = -1.817
    bench(g, h, 8.623, 3.153)
    const axis = lateral(g),
      rot = group(axis),
      slide = group(axis)
    const Z = -1.592
    screw(rot, steel, 0, 0, Z, 0.385, 0.5, p, 2.858, { h: 0.255 })
    nut(axis, iron, 0, 0, Z, 0.385, 0.5, p, 0.843, { outer: 0.726 })
    box(g, dark, Z, -1.195, 0, 0.733, 1.25, 0.666)
    disc(rot, orange, 0, 0, -3.156, 0.746, 0.253)
    disc(rot, iron, 0.56, 0, -3.449, 0.103, 0.368)
    if (k) {
      screw(rot, steel, 0, 0, 1.424, 0.188, 0.284, q, 3.371, { phase: (TAU * (1.424 - 1.326)) / q })
      nut(slide, orange, 0, 0, 1.326, 0.188, 0.284, q, 0.764, { outer: 0.61 })
    } else {
      screw(slide, brass, 0, 0, 0.079, 0.135, 0.219, q, 4.483)
      nut(rot, steel, 0, 0, -0.581, 0.135, 0.219, q, 0.788, {
        phase: (TAU * (-0.58 - 0.079)) / q,
        outer: 0.324,
      })
      disc(slide, orange, 0, 0, 1.326, 0.579, 0.858)
    }
    box(slide, orange, 0, -0.819, 1.326, 0.984, 0.762, 0.761)
    box(g, iron, 1.326, -1.53, 0, 3.322, 0.654, 1.134)
    for (let i = -10; i <= 10; i++)
      box(g, dark, 1.326 + i * 0.138, -1.309, 0.579, 0.012, i % 5 ? 0.113 : 0.191, 0.019, 0)
    return {
      move(t) {
        const f = 1.547 * sin(t)
        rot.rotation.z = TAU * f
        rot.position.z = p * f
        slide.position.z = d * f
      },
      labels: [tag('固定螺母', axis, 0, 0.617, Z, -1), tag('微动滑块', slide, 0, -0.824, 1.326, 1, 1)],
      metric: '每圈微移 ' + round(d, 3),
    }
  },
})
