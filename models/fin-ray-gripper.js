import {
  model,
  range,
  disc,
  steel,
  ring,
  iron,
  teal,
  orange,
  bright,
  box,
  paint,
  brass,
  deg,
  smooth,
  mix,
  cos,
  sin,
  place,
  between,
  abs,
  tag,
} from '../lib/solid.js'
import { panel, stud, span } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 25,
  cat: '弹性结构',
  facets: {
    motion: ['柔性变形', '直线 → 直线'],
    purpose: ['夹紧', '导向与支承'],
    scene: ['机器人', '包装设备'],
    also: ['夹持'],
  },
  title: '鱼鳍效应夹爪',
  type: '柔性变形',
  desc: '受压时，三角形鱼鳍的末端会向接触物一侧弯曲，逐渐包住它。',
  detail:
    '每根手指由两条柔性边梁和一排斜肋组成。内侧轮廓受工件限制，横肋的倾斜把局部变形传到外梁。用几何曲线展示顺应形变，没有求解材料应力或夹持力。',
  tryIt: [
    '慢拖到接近闭合，改动工件半径。观察弯曲最大的区域，以及末端如何越过工件最宽处。',
    'Close slowly and vary the object radius. Look for the region with the greatest bend, then follow the fingertips around the widest part.',
  ],
  reading: [
    {
      label: 'Festo · DHAS adaptive gripper fingers',
      url: 'https://media.festo.com/media/204225_documentation.pdf',
    },
  ],
  english: {
    title: 'Fin-ray gripper',
    summary: 'A fish-fin structure bends toward an object as it is pressed, wrapping around the surface.',
    detail:
      'Each finger has two flexible rails and a row of ribs. The object limits the inner profile as the ribs transmit deformation to the outer rail. Prescribed curves illustrate compliance without a force or stress solution.',
    keywords: 'fin ray|adaptive fingers|Festo',
  },
  keywords: '仿生鱼尾 柔性手指 抓取器',
  angle: 121,
  controls: [
    range('工件半径', 0.82, 1.27, 0.01, 1.07),
    range('横肋数量', 5, 9, 1, 7),
    range('包覆半角', 43, 74, 1, 63, '°'),
  ],
  build(g, [radius, ribs, wrap]) {
    panel(g, 7.263, 4.861)
    disc(g, steel, 0, 0, 0.179, radius, 0.325)
    ring(g, iron, 0, 0, 0.361, radius - 0.071, radius - 0.168, 0.052, 0.006)
    stud(g, 0, 0, 0.341, 0.174)
    const sides = [-1, 1].map(s => {
      const inner = ribbon(g, teal, 0.185, 0.101, 0.329, 55)
      const outer = ribbon(g, orange, 0.184, 0.089, 0.328, 55)
      const webs = Array.from({ length: ribs }, () => span(g, bright, 0.411, 0.062, 0.069))
      const base = box(g, paint, 0, 0, 0.238, 0.866, 0.274, 0.408)
      const edge = span(g, steel, 0.411, 0.068, 0.073)
      const cap = disc(g, brass, 0, 0, 0.52, 0.097, 0.109)
      return { s, inner, outer, webs, base, cap, edge }
    })
    let gap
    return measured(
      (t, u) => {
        for (const { s, inner, outer, webs, base, cap, edge } of sides) {
          function point(v, k = 0) {
            const a = (v * 2 - 1) * wrap * deg
            const d = radius + 0.078
            const blend = smooth(u)
            const x = mix(d + 0.619 - 0.141 * v, d * cos(a), blend)
            const y = d * sin(a)
            return [s * (x + k * (0.847 - 0.384 * v)), y]
          }
          inner.bend(v => point(v))
          outer.bend(v => point(v, 1))
          const [x, y] = point(0)
          base.position.set(x + s * 0.416, y - 0.218, 0.239)
          edge.between(...point(1), ...point(1, 1))
          place(cap, between(point(1), point(1, 1)))
          webs.forEach((o, i) => {
            const q = 0.103 + (0.781 * i) / (ribs - 1)
            o.between(...point(q + 0.018), ...point(q - 0.018, 1))
          })
          gap = 2 * abs(point(1)[0])
        }
      },
      '指尖开口',
      () => gap,
      '',
      tag('内侧柔梁', sides[0].inner, -radius, 0, 0.341, -1),
      tag('斜肋', sides[1].webs[2], 0, 0.026, 0.053),
      tag('柔性指尖', sides[1].cap, 0, 0, 0.077)
    )
  },
})
