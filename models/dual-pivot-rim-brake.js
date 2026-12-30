import {
  model,
  range,
  box,
  steel,
  bright,
  group,
  iron,
  orange,
  abs,
  PI,
  disc,
  paint,
  brass,
  rotate,
  place,
  max,
  tag,
} from '../lib/solid.js'
import { panel, rubber, span, blade, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 55,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['直线 → 摆动', '摆动 → 摆动'],
    purpose: ['制动与止逆', '增力'],
    scene: ['骑行与代步'],
    also: ['夹持'],
  },
  title: '轮圈双枢轴夹器',
  type: '直线 → 摆动',
  desc: '刹车线同时牵动两个不同中心的夹臂，观察左右片位移。',
  detail:
    '一侧夹臂绕中心轴摆动，另一侧绕偏置轴。两块刹车片都装在可调座上，接近轮圈时仍平行于侧壁。改变副轴位置后，可比较两侧先后接触的顺序。',
  english: {
    title: 'Dual-pivot rim brake',
    summary: 'A cable actuates two brake arms about different centers.',
    detail:
      'One arm rotates about the central pivot and the other about an offset pivot. The self-aligning pads stay parallel to the rim. Move the secondary pivot to compare engagement order.',
  },
  keywords: '支点偏距 拉线量',
  angle: 125,
  controls: [range('副枢轴偏距', 0.42, 0.91, 0.01, 0.68), range('拉线量', 0.13, 0.46, 0.01, 0.37)],
  build(g, [offset, stroke]) {
    panel(g, 5.137, 4.613)
    box(g, steel, 0, -1.043, 0.126, 1.216, 1.843, 0.211)
    box(g, rubber, 0, -1.653, 0.175, 1.244, 0.629, 0.298)
    const cable = span(g, bright, 0.817, 0.074, 0.095)
    const arms = [-1, 1].map((s, i) => {
      const x = i ? offset : 0,
        y = i ? 0.686 : 1.234,
        z = i ? 0.407 : 0.165
      const h = group(g, x, y, z)
      const d = s * 1.361 - x
      blade(h, i ? iron : orange, 0, 0, 0, abs(d) + 0.354, 0.258, 0.16, false).rotation.z = s < 0 ? PI : 0
      box(h, i ? iron : orange, d + s * 0.313, -(y + 0.776) / 2, 0, 0.263, y + 0.891, 0.157)
      const lug = s * 1.674 - x
      box(h, i ? iron : orange, lug, -0.37, 0, 0.221, 0.946, 0.154)
      disc(h, bright, lug, -0.769, (0.733 - z) / 2 + 0.055, 0.109, 0.733 - z - 0.091)
      stud(h, 0, 0, 0.092, 0.143)
      if (i) disc(g, iron, x, y, 0.158, 0.224, 0.299)
      const shoe = group(g)
      box(shoe, paint, 0, 0, 0.23, 0.318, 0.521, 0.411)
      box(shoe, steel, 0, 0, 0.486, 0.15, 0.149, 0.105)
      box(shoe, brass, s * 0.269, 0, 0.599, 0.406, 0.245, 0.151)
      return { h, x, y, d, s, lug, shoe }
    })
    return rig(
      (t, u) => {
        const tips = []
        for (const { h, x, y, d, s, lug, shoe } of arms) {
          const ratio = x ? 1 / (1.42 + offset * 0.42) : 0.55
          const a = (h.rotation.z = -s * stroke * u * ratio)
          const [X, Y] = rotate([d, -y - 0.762], a)
          place(shoe, [s * max(0.788, s * (X + x)), y + Y])
          const [px, py] = rotate([lug, -0.769], a)
          tips.push([x + px, y + py])
        }
        cable.between(...tips[0], ...tips[1])
      },
      tag('偏置夹臂', arms[1].h, 0.271, 0, 0.166),
      tag('轮圈', g, 0, -1.025, 0.253, -1, 1),
      tag('刹车片', arms[0].shoe, 0, 0.037, 0.319, -1)
    )
  },
})
