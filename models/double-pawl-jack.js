import {
  PI,
  TAU,
  cos,
  acos,
  mod,
  group,
  bench,
  post,
  pulley,
  disc,
  box,
  polygon,
  tag,
  range,
  round,
  model,
  steel,
  brass,
  orange,
  dark,
  iron,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [389],
  cat: '间歇',
  facets: {
    motion: ['往复 → 步进', '摆动 → 直线'],
    purpose: ['升降', '增力', '制动与止逆'],
    scene: ['起重搬运', '汽车', '手动工具'],
    also: ['棘轮', '起重'],
  },
  title: '双爪棘齿千斤顶',
  type: '手柄往复 → 逐级提升',
  desc: '偏心轮带着下爪顶起齿条，固定在框架上的上爪负责在手柄回程时托住齿条。',
  detail:
    '工作爪退回时沿齿背让位，止动爪则保持高度。模型用径向滑爪表示爪尖的接触，升完指定格数后倒序回到初始位置。',
  english: {
    title: 'Double-pawl jack',
    summary:
      'An eccentric drives the lower pawl to lift the rack. An upper pawl on the frame holds it as the handle returns.',
    detail:
      'The drive pawl slides over the backs of the teeth on its return while the holding pawl supports the rack. Radial sliders represent the pawl tips. After the selected number of steps the model reverses the sequence to reset.',
  },
  controls: [range('每级高度', 0.238, 0.334, 0.003, 0.298), range('提升格数', 2, 6, 1, 4, ' 格')],

  build(g, [p, n]) {
    const h = -3.612
    bench(g, h, 5.864, 3.149)
    const pts = [
      [-0.386, -7 * p],
      [0.046, -7 * p],
    ]
    for (let j = -7; j < 7; j++) pts.push([0.271, j * p], [0.046, (j + 0.991) * p])
    pts.push([-0.386, 7 * p])
    const bar = group(g)
    polygon(bar, iron, pts, 0, 0.468, [], 0.003)
    box(bar, dark, -0.016, 7 * p + 0.121, 0, 1.042, 0.251, 0.996)
    box(g, paint, -0.557, -1.382, 0, 0.318, 4.455, 0.659)
    post(g, 1.142, 0, h, -1.234, -0.202)
    const crank = pulley(g, 1.142, 0, -0.553, 0.553, orange, 0.387, 4)
    const grips = [0, 1].map(i => box(g, i ? brass : steel, 0.619, 0, 0.062, 1.059, 0.082, 0.279))
    box(g, dark, 1.134, 0.922, -0.218, 0.244, 0.701, 0.151)
    box(g, iron, 1.134, 0.855, -0.121, 0.207, 0.759, 0.078)
    disc(crank, orange, -0.356, 0, 0.266, 0.079, 0.261)
    return {
      move(t) {
        const u = (n * acos(cos(t))) / PI,
          q = mod(u, 1),
          a = 0.5 - 0.5 * cos(TAU * q),
          s = Math.min(1, 2 * q),
          f = 0.5 - 0.5 * cos(PI * s)
        crank.rotation.z = u * TAU
        bar.position.y = (Math.floor(u) + f - n / 2) * p
        grips.forEach((o, i) => {
          o.position.y = (i ? 3 : a) * p - 0.055 - ((n % 2) * p) / 2
          const fraction = mod(o.position.y - bar.position.y - 0.048, p) / p
          o.position.x = 0.599 + 0.226 * (1 - (fraction + 0.094 / p >= 1 ? 0 : fraction))
        })
      },
      labels: [tag('止动爪', grips[1], -0.181, 0, 0.241), tag('齿条', bar, -0.148, 1.115, 0.261, -1)],
      metric: '总提升 ' + round(n * p),
    }
  },
})
