import {
  model,
  range,
  sqrt,
  T,
  TAU,
  cos,
  sin,
  PI,
  hole,
  xy,
  bench,
  iron,
  group,
  plate,
  teal,
  disc,
  steel,
  orange,
  mod,
  abs,
  ball,
  place,
  tag,
} from '../lib/solid.js'
import { frame, ceramic } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 4,
  cat: '加工',
  facets: {
    motion: ['旋转 → 旋转', '曲线轨迹'],
    purpose: ['切削与成形', '轨迹绘制'],
    scene: ['机床', '金属加工'],
    also: ['凸轮'],
  },
  title: '等宽三角方孔钻',
  type: '旋转 → 旋转',
  desc: '等宽三角形贴着方框四边旋转，三个顶点扫出带圆角的近似方孔。',
  detail:
    '每段圆弧都以对面的顶点为圆心。转动时根据水平和垂直两个方向的支承宽度反求中心偏移。白线标出一只顶点经过的路径，细橙线标出浮动轴心。省略排屑槽与刀刃。',
  tryIt: [
    '把描迹范围调到最大，切到正面放大一个角。观察顶点为何没有碰到正方形角点。',
    'Maximize the trace and zoom in on a corner from the front. Check where the tip leaves a small uncut radius.',
  ],
  reading: [
    { label: 'US 4074778 · Square hole drill', url: 'https://patents.google.com/patent/US4074778A/en' },
  ],
  english: {
    title: 'Square-hole drill',
    summary: 'A constant-width rotor sweeps out a nearly square hole with rounded corners.',
    detail:
      'Each arc is centered on the opposite vertex. The horizontal and vertical supports locate the floating center. White traces a tip and orange tracks the center. Cutting flutes and edges are omitted.',
    keywords: 'Reuleaux triangle|square drilling',
  },
  keywords: '莱洛三角形 勒洛三角形 瓦茨 方形钻头',
  angle: 119,
  controls: [range('方框内宽', 3.17, 4.25, 0.06, 3.71), range('描迹范围', 0.18, 1, 0.02, 0.82)],
  build(g, [width, fraction]) {
    const W = width - 0.039,
      r = W / sqrt(3),
      tri = new T.Shape()
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3
      tri.absarc(r * cos(a), r * sin(a), W, a + (5 * PI) / 6, a + (7 * PI) / 6)
    }
    tri.closePath()
    for (let j = 0; j < 3; j++) hole(tri, ...xy(0, 0, r * 0.48, (TAU * j) / 3), 0.214)
    hole(tri, 0, 0, 0.266)
    bench(g, -width / 2 - 0.361, width + 1.629, 3.565)
    frame(g, iron, 0, 0, 0, width + 0.682, width + 0.682, 0.341, 0.472)
    const bit = group(g)
    plate(bit, teal, tri, 0, 0, 0, 0.366, 0.004)
    disc(bit, steel, 0, 0, -0.259, 0.247, 1.159)
    disc(bit, orange, r * 0.773, 0, 0.198, 0.116, 0.047)
    function support(a) {
      const v = mod(a + PI / 3, TAU / 3) - PI / 3
      return abs(v) <= PI / 6 ? r * cos(v) : W - r * cos(PI / 3 - abs(v))
    }
    function center(a) {
      const f = q => (support(q + PI) - support(q)) / 2
      return [f(a), f(a - PI / 2)]
    }
    const trace = visual(cord(g, ceramic, 0.022, 138, 6))
    const centerLine = visual(cord(g, orange, 0.013, 113, 6, true)).setPath(v => [...center(TAU * v), 0.348])
    const point = visual(ball(g, orange, 0, 0, 0, 0.065))
    return measured(
      t => {
        const a = t / 3
        const c = center(a)
        place(bit, c, a)
        trace.setPath(v => {
          const angle = a - (1 - v) * fraction * TAU
          return [...xy(...center(angle), r, angle), 0.298]
        })
        point.position.set(...xy(...c, r, a), 0.309)
      },
      '水平偏移',
      () => bit.position.x,
      '',
      tag('刀尖轨迹', point, 0, 0, 0.071),
      tag('浮动轴心', bit, 0, 0, 0.356, -1),
      tag('方形导框', g, 0.472, -width / 2 - 0.166, 0.239, 1, 1),
      tag('中心轨迹', centerLine, 0.184, 0, 0.347)
    )
  },
})
