import {
  model,
  range,
  bench,
  ball,
  steel,
  brass,
  strut,
  orange,
  teal,
  dark,
  sin,
  deg,
  sqrt,
  TAU,
  cos,
  tag,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 29,
  cat: '索传动',
  facets: {
    motion: ['空间复合运动', '柔性变形'],
    purpose: ['平衡与补偿', '行程调节'],
    scene: ['建筑与家具', '机器人'],
    also: ['空间运动'],
  },
  title: '三杆张拉整体棱柱',
  type: '空间复合运动',
  desc: '三根刚杆彼此不接触，端点却由一张拉索网连成整体。扭动上三角形，整体高度随之改变。',
  detail:
    '上下端点各组成一个三角形，短索把两层对应的节点相连。撑杆跨接到错开的下一节点。保持杆长，由端点水平距离求高度。动画规定扭角和索长，不计算预应力平衡。',
  tryIt: [
    '转到俯视图，看三根橙杆投影交叉的位置。转回侧面，核对它们始终没有直接相碰。',
    'Inspect the apparent crossings from above. Orbit to the side and verify that the three orange struts never touch.',
  ],
  reading: [
    {
      label: 'Carnegie Mellon · Mechanics of Tensegrity Prisms',
      url: 'https://publications.ri.cmu.edu/mechanics-of-tensegrity-prisms',
    },
  ],
  english: {
    title: 'Tensegrity prism',
    summary: 'Three independent struts are held in a single prism by a network of cables.',
    detail:
      'Each end forms a triangle. A strut spans to the next vertex on the other layer, while a tendon connects corresponding nodes. Height follows from fixed rod length. The motion prescribes cable lengths without a prestress solution.',
    keywords: 'tensegrity|prestress|cable prism',
  },
  keywords: '张力结构 张拉整体 悬浮杆 预张力',
  angle: 73,
  controls: [
    range('节点圆半径', 1.16, 1.58, 0.02, 1.4),
    range('撑杆总长', 3.68, 4.56, 0.02, 4.02),
    range('附加扭角', 4, 15, 1, 11, '°'),
  ],
  build(g, [radius, length, twist]) {
    bench(g, -2.463, 5.286, 5.125)
    const y = -2.248
    const nodes = [0, 1].map((_, j) =>
      Array.from({ length: 3 }, () => ball(g, j ? steel : brass, 0, 0, 0, 0.193))
    )
    const tie = (m, r) => strut(g, m, [0, 0, 0], [0, 1, 0], r)
    const members = nodes[0].map(() => ({
      post: tie(orange, 0.063),
      tendon: tie(teal, 0.026),
      low: tie(dark, 0.027),
      high: tie(dark, 0.027),
    }))
    function connect(o, p, q) {
      const axis = q.clone().sub(p).normalize()
      o.join(
        p.clone().addScaledVector(axis, 0.221).toArray(),
        q.clone().addScaledVector(axis, -0.221).toArray()
      )
    }
    return measured(
      t => {
        const a = (30 + twist * sin(t)) * deg
        const h = sqrt(length * length - 4 * radius * radius * sin((a + TAU / 3) / 2) ** 2)
        nodes.forEach((ring, j) =>
          ring.forEach(({ position: p }, i) => {
            const theta = (i * TAU) / 3 + j * a
            p.set(radius * cos(theta), y + j * h, radius * sin(theta))
          })
        )
        members.forEach(({ post, tendon, low, high }, i) => {
          const k = (i + 1) % 3,
            p = nodes[0][i].position,
            q = nodes[1][i].position
          connect(post, p, nodes[1][k].position)
          connect(tendon, p, q)
          connect(low, p, nodes[0][k].position)
          connect(high, q, nodes[1][k].position)
        })
      },
      '节点层高',
      () => nodes[1][0].position.y - y,
      '',
      tag('受压杆', members[0].post, 0, 0, 0.089),
      tag('层间拉索', members[1].tendon, 0, 0.105, 0, -1),
      tag('顶部节点', nodes[1][2], 0, 0.134, 0)
    )
  },
})
