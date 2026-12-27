import {
  T,
  V,
  PI,
  TAU,
  deg,
  sin,
  cos,
  round,
  place,
  model,
  pick,
  range,
  bench,
  post,
  pin,
  bore,
  group,
  arm,
  slotted,
  plate,
  sector,
  hole,
  box,
  rodX,
  ring,
  disc,
  bolt,
  tag,
  orange,
  iron,
  dark,
  bright,
  steel,
  brass,
  paint,
  belt,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { lateral } from '../lib/bevel.js'

const cardan = model(
  [50, 51],
  '联轴器',
  '万向节',
  '斜交轴 → 同步传动',
  '两个叉头通过互相垂直的枢轴传递旋转。轴线不共线时，两端平均转速相同，瞬时转速却不同。',
  '十字架上两根耳轴始终正交。增大轴线夹角，再转到端面观察，输出轴每圈有两次加速和两次减速。切换中间件可以比较环架和实心十字轴的连接方式。',
  [range('折角', 0, 38, 1, 24, '°'), pick('中间件', ['环架', '十字轴'])],
  (g, [tilt, k]) => {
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
  {
    aliases: { 50: '环架万向节', 51: '十字轴万向节' },
    presets: { 51: [28, 1] },
    keywords: '卡丹节 联轴器 万向接头',
  }
)

const clutch = model(
  [47, 48, 52],
  '离合',
  '滑移离合器',
  '轴向滑移 → 接合传动',
  '转动输入轴，沿轴移动右盘，让左盘把转矩传给右盘。分离之后，输出轴停下。',
  '比较摩擦片贴合、端面牙嵌合和销钉入孔三种方式。保持分离时，可以转到轴端观察齿和孔的位置。切到接合时，模型先将两端的相位对正，省略同步和冲击过程。',
  [
    pick('接合方式', ['摩擦片', '牙嵌', '插销']),
    pick('状态', ['分离', '接合'], 1),
    range('盘半径', 0.862, 1.389, 0.001, 1.167),
  ],
  (g, [k, engaged, R]) => {
    const h = -1.911,
      D = (k ? 0.449 : 0.138) + (engaged ? 0 : 0.713)
    bench(g, h, 7.481, 3.424)
    const frame = lateral(g)
    for (const x of [-2.821, 2.881]) {
      box(g, dark, x, h / 2 - 0.128, 0, 0.421, -h - 0.256, 0.688)
      ring(frame, iron, 0, 0, x, 0.426, 0.205, 0.527, 0.021)
      bolt(g, x, -0.932, 0.35, 0.119)
    }
    const input = group(frame, 0, 0, -0.541),
      output = group(frame, 0, 0, -0.541 + D)
    disc(input, bright, 0, 0, -1.613, 0.184, 2.807)
    disc(output, bright, 0, 0, 2.027 - D * 0.438, 0.184, 3.581 - D * 0.876)
    for (const [p, i] of [
      [input, -1],
      [output, 1],
    ]) {
      const m = i < 0 ? orange : iron
      const s = new T.Shape()
      s.absarc(0, 0, R, 0, TAU)
      if (k === 2 && i > 0)
        for (let j = 0; j < 3; j++) hole(s, 0.67 * R * cos((j * TAU) / 3), 0.67 * R * sin((j * TAU) / 3), 0.163)
      plate(p, m, s, 0, 0, 0.128 * i, 0.254, 0.02)
      disc(p, m, 0, 0, 0.386 * i, 0.397, 0.299)
      disc(p, i < 0 ? dark : brass, 0.514 * R, 0, 0.261 * i, 0.071, 0.018)
      if (k === 0) ring(p, belt, 0, 0, -i * 0.031, R * 0.955, R * 0.568, 0.068, 0.009)
      if (k === 1)
        for (let j = 0; j < 6; j++) {
          const a = (j * TAU) / 6 + (i > 0 ? PI / 6 : 0)
          sector(p, m, 0, 0, -i * 0.161, R * 0.928, R * 0.575, a - 0.229, a + 0.229, 0.328, 0.012)
        }
      if (k === 2 && i < 0)
        for (let j = 0; j < 3; j++)
          disc(p, steel, 0.67 * R * cos((j * TAU) / 3), 0.67 * R * sin((j * TAU) / 3), 0.39, 0.129, 0.801)
    }
    for (const s of [1, -1]) disc(output, steel, 0, 0, 0.659 + 0.124 * s, 0.526, 0.069)
    disc(output, iron, 0, 0, 0.668, 0.388, 0.423)
    ring(frame, brass, 0, 0, -0.541 + D + 0.659, 0.594, 0.408, 0.13, 0.013)
    const X = -0.541 + D + 0.659
    box(g, brass, X, -1.012, 0, 0.137, 0.981, 0.191)
    box(g, paint, 1.07, -1.703, 0, 2.521, 0.416, 0.512)
    const handle = arm(g, steel, 1.213, 0.389, 0.148, 0.128, { bush: false })
    place(handle, [0.897, -1.682], engaged ? 0.189 : 0.62)
    pin(g, 0.897, -1.682, 0.249, 0.483)
    disc(handle, orange, 1.213, 0, 0, 0.195, 0.29)
    return {
      move(t) {
        input.rotation.z = t
        output.rotation.z = engaged ? t : 0
      },
      labels: [tag('输入盘', input, 0.819 * R, 0, -0.266, -1), tag('滑动套', output, 0, 0, 0.724)],
      metric: engaged ? '已接合 · 同步转动' : '已分离 · 输出静止',
    }
  },
  {
    presets: { 48: [1, 0, 1.167], 52: [2, 0, 1.167] },
    aliases: { 47: '摩擦离合器', 48: '牙嵌离合器', 52: '插销离合器' },
  }
)

const shifter = model(
  56,
  '离合',
  '偏心移轴离合',
  '摆动手柄 → 进退啮合',
  '拨动手柄，轴承座沿着直槽移动，两只齿轮靠近或分开。',
  '偏心机构把手柄的转动变成短行程的径向偏移。选择啮合，观察输入齿轮怎样带动另一根轴反转。原图中的曲槽用等行程的偏心臂示意。',
  [pick('啮合状态', ['分离', '啮合'], 1), range('从动轮齿数', 16, 26, 1, 22, ' 齿')],
  (g, [on, N]) => {
    const n = 24,
      m = 0.116,
      D = ((n + N) * m) / 2,
      x = 1.155,
      X = x - D - (on ? 0 : 0.489),
      h = -2.081
    bench(g, h, 8.491, 3.266, -0.352)
    post(g, x, 0, h, -0.868, 0.346)
    const a = gear(g, x, 0, 0, n, m, orange),
      b = gear(g, X, 0, 0, N, m, iron)
    const guide = slotted(g, dark, 2.845, 0.647, 0.301, 0.18, 0.212, 2.511, 0.14, [])
    guide.position.x = -3.348
    pin(g, X, 0, -0.275, 1.192)
    box(g, iron, -3.348, h / 2, 0.647, 0.38, -h, 0.345)
    const c = x - D - 0.2445
    const lever = arm(g, steel, 2.542, 0.944, 0.153, 0.133, {
      holes: [
        [0, 0, bore],
        [0.89, 0, bore],
      ],
      bush: false,
    })
    const ang = PI / 2 + (on ? -1 : 1) * Math.asin(0.2445 / 0.89)
    place(lever, [c, -0.89 * sin(ang)], ang)
    pin(g, c, -0.89 * sin(ang), 0.706, 1.053)
    box(g, dark, c, -1.391, 0.644, 0.396, 1.38, 0.229)
    disc(lever, orange, 2.551, 0, 0, 0.203, 0.231)
    return {
      move(t) {
        a.rotation.z = t
        b.rotation.z = on ? meshAngle(t, n, N, PI) : PI / N
      },
      labels: [tag('拨杆', lever, 1.973, 0, 0.092, -1), tag('主动轮', a, 0, 0, 0.423)],
      metric: on ? '啮合 · 速比 ' + round(n / N, 3) : '脱离啮合',
    }
  }
)
export default [cardan, clutch, shifter]
