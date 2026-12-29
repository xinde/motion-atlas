import {
  T,
  V,
  PI,
  deg,
  sin,
  cos,
  round,
  model,
  pick,
  range,
  bench,
  pin,
  bore,
  group,
  arm,
  box,
  rodX,
  ring,
  disc,
  tag,
  orange,
  iron,
  dark,
  bright,
  steel,
  brass,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [50, 51],
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['动力传递', '换向'],
    scene: ['汽车', '工业传动', '农业机械'],
    also: ['空间运动'],
  },
  title: '万向节',
  type: '斜交轴 → 同步传动',
  desc: '两个叉头通过互相垂直的枢轴传递旋转。轴线不共线时，两端平均转速相同，瞬时转速却不同。',
  detail:
    '十字架上两根耳轴始终正交。增大轴线夹角，再转到端面观察，输出轴每圈有两次加速和两次减速。切换中间件可以比较环架和实心十字轴的连接方式。',
  english: {
    title: 'Universal joint',
    summary:
      'Two yokes transmit rotation through perpendicular pivots. At an angle, the shafts match speed only on average.',
    detail:
      'The two trunnion axes stay at right angles. Increase the shaft angle and look end-on. On each revolution, the output speeds up twice and slows down twice. Switch the center piece to compare a ring joint with a solid cross.',
    aliases: { 50: 'Ring universal joint', 51: 'Cross universal joint' },
    keywords: 'Cardan joint|Hooke’s joint|shaft coupling|U-joint',
  },
  controls: [range('折角', 0, 38, 1, 24, '°'), pick('中间件', ['环架', '十字轴'])],
  aliases: { 50: '环架万向节', 51: '十字轴万向节' },
  presets: { 51: [28, 1] },
  keywords: '卡丹节 联轴器 万向接头',
  build(g, [tilt, k]) {
    const a = tilt * deg,
      h = -2.056
    bench(g, h, 7.496, 3.742)
    const A = V(-1, 0, 0),
      B = V(cos(a), sin(a), 0)
    const ends = [A, B].map((dir, i) => {
      const f = group(g)
      const m = i ? iron : orange
      rodX(f, bright, 2.423, 0, 0, 0.204, 2.216)
      rodX(f, m, 1.369, 0, 0, 0.401, 0.406)
      rodX(f, m, 3.359, 0, 0, 0.305, 0.177)
      rodX(f, brass, 3.359, 0.269, 0, 0.041, 0.192)
      box(f, m, 1.239, 0, 0, 0.326, 1.807, 0.436, 0.128)
      for (const s of [-1, 1]) {
        const cheek = arm(f, m, 1.231, 0, 0.241, 0.216, { holes: [[0, 0, bore]], flat: true })
        cheek.rotation.x = -PI / 2
        cheek.position.y = 0.868 * s
      }
      const p = group(g, dir.x * 2.648, dir.y * 2.648, 0)
      p.quaternion.setFromUnitVectors(V(0, 0, 1), dir)
      ring(p, dark, 0, 0, 0, 0.41, 0.218, 0.59, 0.023)
      ring(p, brass, 0, 0, 0, 0.258, 0.217, 0.646, 0.009)
      const H = p.position.y - h - 0.36
      box(g, paint, p.position.x, h + H / 2, 0, 0.208, H, 0.445)
      return f
    })
    const center = group(g),
      armLength = k ? 0.107 : 0.536
    if (k) box(center, steel, 0, 0, 0, 0.422, 0.422, 0.399, 0.079)
    else ring(center, steel, 0, 0, 0, 0.564, 0.292, 0.289, 0.029)
    for (let i = 0; i < 4; i++) {
      const pivot = group(center)
      pivot.rotation.y = (i * PI) / 2
      pivot.rotation.order = 'ZXY'
      pivot.rotation.y = PI / 2
      pivot.rotation.z = (PI * i) / 2
      pin(pivot, 0, 0, armLength, 1.012)
      disc(pivot, steel, 0, 0, (0.713 + armLength) / 2, 0.173, 0.713 - armLength)
    }
    const a1 = V(),
      a2 = V(),
      orth = V(),
      matrix = new T.Matrix4()
    return {
      move(t) {
        a1.set(0, cos(t), sin(t))
        a2.crossVectors(B, a1).normalize()
        for (const [i, vector, axis] of [
          [0, A, a1],
          [1, B, a2],
        ])
          ends[i].quaternion.setFromRotationMatrix(
            matrix.makeBasis(vector, axis, orth.crossVectors(vector, axis))
          )
        center.quaternion.setFromRotationMatrix(matrix.makeBasis(a1, a2, orth.crossVectors(a1, a2)))
      },
      labels: [tag('输入叉', ends[0], 0.64, 0.865, 0, -1), tag('输出叉', ends[1], 0.798, -0.865, 0)],
      metric: '瞬时速比 ' + round(cos(a), 3) + ' ~ ' + round(1 / cos(a), 3),
    }
  },
})
