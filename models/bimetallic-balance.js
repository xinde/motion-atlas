import {
  PI,
  sin,
  xy,
  group,
  bench,
  post,
  tag,
  bore,
  arm,
  box,
  bolt,
  tube,
  model,
  range,
  round,
  orange,
  brass,
  steel,
  iron,
} from '../lib/solid.js'

export default model({
  refs: [319],
  cat: '钟表',
  facets: { motion: ['状态变化 → 位移', '摆动 → 摆动'], purpose: ['平衡与补偿', '计时'], scene: ['钟表'] },
  title: '双金属补偿摆轮',
  type: '温度变化 → 惯量调节',
  desc: '两段弧形弹片各带一只配重。温度升高时，配重向轴心靠近。',
  detail:
    '重物到转轴的距离对转动惯量有明显影响。这里将双金属片的弯曲放大，比较配重位置，忽略游丝和机芯其他部分的温度变化。',
  english: {
    title: 'Bimetallic balance',
    summary:
      'Two curved bimetallic strips each carry a weight. As the temperature rises, the weights move toward the axis.',
    detail:
      'The distance of each weight from the axis strongly affects the moment of inertia. The model exaggerates the bending so you can compare the weight positions. It ignores thermal changes in the hairspring and the rest of the movement.',
  },
  controls: [range('温差', -20, 40, 1, 16, ' °C'), range('配重臂长', 1.29, 1.89, 0.01, 1.62)],

  build(g, [T, L]) {
    const r = L - 0.0067 * T,
      h = -2.68
    bench(g, h, 5.465, 3.418)
    post(g, 0, 0, h, -0.975, 0.419)
    const b = group(g)
    const beam = arm(b, iron, 2 * L, 0, 0.184, 0.171, { holes: [[L, 0, bore]], flat: true })
    beam.position.x = -L
    for (let i = 0; i < 2; i++) {
      const leaf = group(b)
      leaf.rotation.z = i * PI
      for (const [j, m] of [steel, brass].entries())
        tube(
          leaf,
          m,
          Array.from({ length: 73 }, (_, k) => {
            const u = k / 72
            return [...xy(0, 0, L + (r - L) * u * u + 0.077 * j, PI * u * 0.824), 0]
          }),
          0.044
        )
      const end = box(leaf, orange, ...xy(0, 0, r + 0.038, PI * 0.824), 0, 0.426, 0.469, 0.384)
      end.rotation.z = PI * 0.824
      bolt(leaf, L, 0, 0.129, 0.092)
    }
    return {
      move(t) {
        b.rotation.z = 1.072 * sin((t * L) / r)
      },
      labels: [tag('配重', b, ...xy(0, 0, r, PI * 0.824), 0.212, -1), tag('复合片', b, 0, -L, 0.063, 1, 1)],
      metric: '配重半径 ' + round(r, 3),
    }
  },
})
