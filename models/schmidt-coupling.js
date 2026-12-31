import {
  model,
  range,
  bench,
  sqrt,
  group,
  T,
  TAU,
  hole,
  xy,
  PI,
  plate,
  teal,
  orange,
  iron,
  disc,
  brass,
  dark,
  ring,
  bright,
  cos,
  sin,
  pin,
  arm,
  place,
  atan2,
  tag,
} from '../lib/solid.js'
import { pillar } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 11,
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['动力传递', '平衡与补偿'],
    scene: ['工业传动', '机床'],
    also: ['连杆'],
  },
  title: '施密特偏轴联轴器',
  type: '旋转 → 旋转',
  desc: '两根平行轴相距很远，靠两组三连杆和一只浮动盘仍能同向等速。',
  detail:
    '浮动盘中心在以两根轴为圆心、以连杆长度为半径的两个圆的交点上。每组的三根杆始终平行。改变轴距时，中间盘会移到新位置，两端的对应销仍保持同相。',
  tryIt: [
    '转到侧前方，把轴距从最小缓慢拉到最大，观察中盘下降。再播放，对比两端金色标记的角度。',
    'Watch from an oblique angle as you increase the offset. Then play and compare the two gold phase marks.',
  ],
  reading: [{ label: 'R. Schmidt · GB 1057655', url: 'https://patents.google.com/patent/GB1057655A/en' }],
  english: {
    title: 'Schmidt coupling',
    summary: 'Two triplets of parallel links keep offset shafts turning in phase.',
    detail:
      'The intersection of equal-radius circles about the two shaft centers determines the floating disc position. All three links in each layer stay parallel, so changing shaft spacing shifts the middle disc without changing the phase ratio.',
    keywords: 'parallel offset|Schmidt',
  },
  keywords: '施密特 平行偏心 同步传动 浮动盘',
  angle: 64,
  viewDirection: [8, 6, 11],
  controls: [range('平行轴间距', 0.91, 3.02, 0.01, 2.24), range('浮动连杆长度', 1.63, 1.91, 0.01, 1.74)],
  build(g, [offset, length]) {
    bench(g, -2.242, 7.341, 4.931)
    const y = -0.51,
      r = 1.362,
      h = sqrt(length ** 2 - offset ** 2 / 4)
    const ends = [
      [-offset / 2, y],
      [0, y + h],
      [offset / 2, y],
    ]
    const discs = ends.map(([x, y], k) => {
      const z = (k - 1) * 0.678,
        o = group(g, x, y, z)
      const shape = new T.Shape()
      shape.absarc(0, 0, 1.549, 0, TAU)
      for (let i = 0; i < 3; i++) {
        hole(shape, ...xy(0, 0, r, (i * TAU) / 3), 0.108)
        hole(shape, ...xy(0, 0, 0.892, PI / 3 + (i * TAU) / 3), 0.446)
      }
      hole(shape, 0, 0, 0.293)
      plate(o, [teal, orange, iron][k], shape, 0, 0, 0, 0.246, 0.012)
      disc(o, brass, 0.803, 0, 0.14, 0.134, 0.031)
      if (k !== 1) {
        const s = k - 1
        pillar(g, x, -2.242, y - 0.292, s * 1.787, 0.699, 0.88)
        disc(g, dark, x, y, s * 1.282, 0.256, 1.463)
        ring(g, bright, x, y, s * 1.761, 0.456, 0.281, 0.371)
      }
      return o
    })
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = r * cos((i * TAU) / 3),
          v = r * sin((i * TAU) / 3)
        pin(discs[1 + side], x, v, side > 0 ? -0.522 : -0.173, side > 0 ? 0.173 : 0.522, 0.081, side)
      }
    }
    const rods = []
    for (let i = 0; i < 3; i++) {
      pin(discs[1], ...xy(0, 0, r, (i * TAU) / 3), -0.493, 0.493, 0.081, 0)
      for (const s of [-1, 1]) {
        const o = arm(g, s > 0 ? brass : bright, length, s * 0.341, 0.154, 0.182, {
          holes: [
            [0, 0, 0.103],
            [length, 0, 0.103],
          ],
          bush: false,
        })
        rods.push({ o, s, i })
      }
    }
    return measured(
      t => {
        discs.forEach(o => (o.rotation.z = t))
        for (const { o, s, i } of rods) {
          const p = xy(0, y + h, r, t + (i * TAU) / 3)
          place(o, p, atan2(-h, (s * offset) / 2))
        }
      },
      '浮盘抬高量',
      () => h,
      '',
      tag('浮动中盘', discs[1], 0, 1.213, 0.144),
      tag('等长传力杆', rods[3].o, 0.843, 0, 0.128, -1),
      tag('从动轴', g, offset / 2, y, 2.031, 1, 1)
    )
  },
})
