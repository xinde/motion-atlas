import {
  PI,
  TAU,
  pulley,
  sin,
  asin,
  round,
  group,
  model,
  range,
  pick,
  pin,
  bore,
  disc,
  ring,
  box,
  rodX,
  rodY,
  tag,
  bench,
  steel,
  dark,
  iron,
  bright,
  brass,
  orange,
  paint,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { bandFace } from '../lib/assemblies/cam-surfaces.js'

export default model({
  refs: [106, 107, 167, 362],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '进给'], scene: ['自动化', '机床', '纺织与缝纫'] },
  title: '圆柱槽凸轮',
  type: '圆柱旋转 → 轴向往复',
  desc: '销头嵌入鼓轮外圆上的闭合槽。随着鼓轮转动，槽的左右起伏让推杆沿轴移动。',
  detail:
    '改变每圈的起伏次数，比较相同转速下推杆换向的频率。图 167 将往复杆作为输入，反向带动槽鼓，几何约束相同。槽线在中段接近等速，在换向点做圆滑过渡，避免尖锐的折角。',
  english: {
    title: 'Barrel cam',
    summary:
      'A pin rides in a closed groove around the barrel. As the barrel turns, the groove shifts the rod along the shaft.',
    detail:
      'Change the number of waves per turn and compare how often the rod reverses at the same input speed. Fig. 167 drives the barrel from the reciprocating rod using the same geometry. The groove gives nearly uniform travel at midstroke, with rounded transitions at the ends.',
    aliases: {
      106: 'Single-wave barrel cam',
      107: 'Multi-wave barrel cam',
      167: 'Back-driven cam drum',
      362: 'Shifting cam drum',
    },
  },
  controls: [
    range('每圈往复', 1, 5, 1, 2, ' 次'),
    range('往复幅度', 0.219, 0.971, 0.001, 0.71),
    pick('输出件', ['推销', '随动鼓']),
  ],
  aliases: { 106: '单波圆柱凸轮', 107: '多波圆柱凸轮', 167: '反驱槽鼓', 362: '斜槽移鼓' },
  presets: { 106: [1, 0.874, 0], 107: [5, 0.512, 0], 167: [1, 0.941, 0], 362: [1, 0.715, 1] },
  build(g, [n, A, drum]) {
    const h = -1.814,
      r = 1.297,
      L = 1.625
    bench(g, h, 6.356, 3.354)
    if (drum) {
      box(g, iron, 0, 3.269, -0.484, 5.244, 0.222, 0.359)
      for (const i of [-1, 1]) box(g, dark, 2.48 * i, 2.609, -0.484, 0.17, 1.371, 0.206)
    }
    const G = lateral(g),
      wheel = group(G),
      v = a => (A * asin(0.985 * sin(n * (a - PI / 2)))) / asin(0.985)
    for (const x of [-2.639, 2.639]) bearing(g, x, 0, h)
    pin(G, 0, 0, -3.076, 3.076)
    ring(wheel, dark, 0, 0, 0, r - 0.217, bore, L * 2)
    const gap = 0.069 + 0.033 * n * A
    for (const i of [-1, 1]) {
      const section = a => {
        const b = v(a) + gap * i
        const pts = [
          [r - 0.221, b],
          [r, b],
          [r, i * L],
          [r - 0.221, i * L],
        ]
        return i > 0 ? pts.reverse() : pts
      }
      bandFace(wheel, i > 0 ? iron : steel, section, 0, TAU, 420)
      ring(wheel, dark, 0, 0, i * (L + 0.071), 0.486, bore, 0.15)
      disc(wheel, orange, 0.742, 0, i * (L + 0.015), 0.081, 0.041, 24)
      box(g, iron, i * 2.489, 1.071, -0.492, 0.327, 2.494, 0.243)
      ring(g, paint, i * 2.489, 2.112, 0, 0.284, 0.107, 0.312).rotation.y = PI / 2
      box(g, paint, i * 2.489, 2.112, -0.34, 0.312, 0.298, 0.231)
    }
    if (!drum) rodX(g, bright, 0, 2.112, 0, 0.094, 5.413)
    const slide = group(g)
    ring(slide, orange, 0, 2.112, 0, 0.246, 0.102, 0.539, 0.02).rotation.y = PI / 2
    if (drum) {
      rodX(slide, bright, 0, 2.112, 0, 0.083, 7.649)
      const hub = pulley(slide, -0.913, 2.112, 0, 0.576, steel, 0.61, 5, 0.104)
      hub.rotation.y = PI / 2
    }
    rodY(slide, brass, 0, 1.556, 0, 0.053, 0.829)
    rodY(slide, dark, 0, 1.697, 0, 0.092, 0.493)
    return {
      move(t) {
        wheel.rotation.z = t
        slide.position.x = v(PI / 2 - t)
      },
      labels: [tag('随动销', slide, 0, 1.548, 0.073, -1), tag('圆柱凸轮', wheel, 0, 0.367, L + 0.024)],
      metric: '行程 ' + round(A * 2) + ' · 每圈 ' + n + ' 次',
    }
  },
})
