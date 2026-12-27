import {
  strut,
  PI,
  sin,
  cos,
  tan,
  atan2,
  hypot,
  sqrt,
  min,
  clamp,
  mix,
  smooth,
  xy,
  dist,
  face,
  round,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  rodY,
  ring,
  pin,
  pulley,
  bore,
  disc,
  polygon,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { cord } from '../lib/bands.js'
import { bandY } from '../lib/pumps.js'

function support(g, h, top) {
  box(g, paint, 0, (h + top) / 2, -1.432, 0.247, top - h, 0.239)
  box(g, iron, 0, top, -0.667, 0.251, 0.187, 1.69)
  const wire = strut(g, dark, [0, top, 0], [0, 0, 0], 0.065)
  return y => wire.join([0, top - 0.096, 0], [0, y, 0])
}
function cycle(t) {
  const u = (1 - cos(t)) * 0.5
  return [smooth(clamp(u / 0.356, 0, 1)), smooth(clamp((u - 0.356) / 0.644, 0, 1))]
}
const lewis = model(
  493,
  '起重',
  '楔式吊石器',
  '竖直提拉 → 横向胀紧',
  '中楔下宽上窄。它向上移动时，两块侧楔被推向槽壁。楔块抵住槽壁后，吊具和石块一起上升。',
  '从剖面观察，中楔和侧楔接触面的斜率相同。这里根据楔角和上提行程计算侧移，省略了实际夹持所需的摩擦、材料强度和承载条件。',
  [range('楔面斜角', 6, 13, 1, 10, '°'), range('提拉行程', 0.218, 0.5, 0.003, 0.41)],
  (g, [v, d]) => {
    const h = -2.263,
      k = tan(v * deg),
      r = 0.813
    bench(g, h, 5.781, 3.791)
    const hang = support(g, h, 3.956)
    const stone = group(g)
    polygon(
      stone,
      iron,
      [
        [-2.145, h + 0.016],
        [2.145, h + 0.016],
        [2.145, 0],
        [r, 0],
        [r, -1.973],
        [-r, -1.973],
        [-r, 0],
        [-2.145, 0],
      ],
      0,
      1.785,
      [],
      0.014
    )
    box(stone, paint, 0, -0.976, -0.976, 2 * r, 1.967, 0.198)
    const wedge = group(g)
    const width = y => 0.168 + k * (0.396 - y)
    polygon(
      wedge,
      orange,
      [
        [-width(0.396), 0.396],
        [width(0.396), 0.396],
        [width(-1.356), -1.356],
        [-width(-1.356), -1.356],
      ],
      0,
      1.298,
      [],
      0.009
    )
    box(wedge, orange, 0, 0.521, 0, 0.316, 0.365, 0.517)
    ring(wedge, brass, 0, 1.102, 0, 0.551, 0.349, 0.272)
    ring(wedge, steel, 0, 1.761, 0, 0.436, 0.319, 0.126).rotation.y = PI / 2
    rodY(wedge, dark, 0, 2.483, 0, 0.072, 0.569)
    const jaws = [-1, 1].map(i =>
      polygon(
        g,
        steel,
        [
          [r - 0.025, -1.269],
          [r - 0.025, -0.053],
          [width(-0.053) + 0.028, -0.053],
          [width(-1.269) + 0.028, -1.269],
        ].map(([x, y]) => [x * i, y]),
        0,
        1.492,
        [],
        0.007
      )
    )
    return {
      move(t) {
        const [tight, lift] = cycle(t),
          a = (1 - tight) * d,
          Y = lift * 0.888
        stone.position.y = Y
        wedge.position.y = Y - a
        hang(wedge.position.y + 2.772)
        jaws.forEach((o, j) => o.position.set((1 - 2 * j) * k * a, Y, 0))
      },
      labels: [tag('中楔', wedge, 0, -0.696, 0.667, -1), tag('侧楔', jaws[1], 0.676, -0.253, 0.763)],
      metric: '每边胀开 ' + round(k * d, 3),
    }
  },
  { angle: 54 }
)

const tongs = model(
  494,
  '起重',
  '剪式吊石钳',
  '提起吊环 → 两钳闭合',
  '提环拉直两根短连杆，迫使上臂靠拢。两侧弧形钳臂同时收拢，内侧的钳口抵住石块。',
  '两只钳臂共用中心转轴，前后错层。先张开再缓慢收拢，观察钳口靠近石块时上方两根连杆的夹角。提起与放下为给定的动作顺序，不计算实际夹持力。',
  [range('工件半宽', 0.785, 1.352, 0.003, 1.079), range('单边张角', 9, 23, 1, 17, '°')],
  (g, [W, v]) => {
    const h = -2.256,
      L = 1.759
    bench(g, h, 6.123, 3.611)
    const hang = support(g, h, 4.328)
    const block = box(g, iron, 0, (h - 0.381) / 2, 0, 2 * W, -0.381 - h, 1.729, 0.089)
    const frame = group(g)
    pin(frame, 0, 0, -0.654, 0.677)
    const bail = group(frame)
    ring(bail, steel, 0, 0.311, 0, 0.296, 0.184, 0.311)
    pin(bail, 0, 0, -0.79, 0.794)
    ring(bail, dark, 0, 0, 0, 0.169, bore, 0.394)
    const parts = [-1, 1].map(i => {
      const z = i * 0.277,
        b = group(frame, 0, 0, z)
      ring(b, orange, 0, 0, 0, 0.216, bore, 0.233)
      const A = [-i * 0.805, 0.673]
      const top = connecting(b, orange, dist([0, 0], A), 0)
      face(top, [0, 0], A)
      const d = W + 0.139
      tube(
        b,
        orange,
        [
          [i * 0.16, 0, 0],
          [i * W * 0.723, -0.045, 0],
          [i * (W + 0.221), -0.351, 0],
          [i * (W + 0.317), -0.916, 0],
          [i * (W + 0.194), -1.244, 0],
        ],
        0.138,
        true
      )
      disc(b, brass, i * d, -1.274, 0, 0.132, 0.471)
      pin(b, ...A, -0.054, 0.534, 0.104)
      if (i < 0) {
        const p = b.children.at(-1)
        p.rotation.y = PI
      }
      const link = connecting(frame, steel, L, i * 0.651)
      return { i, b, link, A }
    })
    return {
      move(t) {
        const [tight, lift] = cycle(t),
          a = (1 - tight) * v * deg
        frame.position.y = lift * 0.823
        block.position.y = (h - 0.381) / 2 + frame.position.y
        for (const { i, b, link, A } of parts) {
          const P = xy(0, 0, hypot(...A), atan2(A[1], A[0]) + i * a)
          const B = [0, P[1] + sqrt(L * L - P[0] * P[0])]
          b.rotation.z = i * a
          bail.position.y = B[1]
          face(link, P, B)
        }
        hang(frame.position.y + bail.position.y + 0.619)
      },
      labels: [tag('吊环', bail, 0, 0.487, 0.151, -1), tag('钳口', parts[1].b, W + 0.138, -1.274, 0.254, 1, 1)],
    }
  },
  { angle: 67 }
)

const spinning = model(
  496,
  '加工',
  '牵伸加捻机构',
  '差速牵伸 → 加捻卷绕',
  '前排辊比后排辊转得快，纤维束在两排之间被拉细，再由旋转的锭翼加捻，卷到下方筒管上。',
  '两排辊直径相等，表面速度之比由转速比决定。橙色锭翼绕着筒管转动，纤维经过导眼后卷到筒管。这里的纤维路径示意走向，不求解张力或卷径增长。',
  [range('牵伸倍数', 1.1, 3.1, 0.1, 1.8, '×'), range('锭翼相对转速', 1.5, 5, 0.25, 3, '×')],
  (g, [k, q]) => {
    const h = -2.823,
      Y = 1.598,
      R = 0.459,
      x0 = -2.254,
      x1 = 0.874,
      X = x1 + R + 0.071
    bench(g, h, 7.024, 4.049)
    const rollers = []
    for (const [j, x] of [x0, x1].entries())
      for (const i of [-1, 1]) {
        const y = Y + i * (R + 0.071)
        post(g, x, y, h, j === 0 ? -1.446 : -1.69, 0.658)
        const roller = pulley(g, x, y, 0, R, i > 0 ? iron : steel, 1.08, 3)
        rollers.push([roller, i * (j ? k : 1)])
      }
    const feed = [
      [-3.097, Y, 0],
      [x0, Y, 0],
      [x1 - 0.339, Y, 0],
    ]
    for (let i = 0; i <= 12; i++) feed.push([...xy(x1, Y - R - 0.071, R + 0.071, (PI / 2) * (1 - i / 12)), 0])
    feed.push([X, 0.471, 0], [X, 0.196, 0])
    tube(g, brass, feed, 0.047, true)
    rodY(g, dark, X, h + 0.187, 0, 0.619, 0.374)
    rodY(g, steel, X, -1.357, 0, 0.085, 2.309)
    const bobbin = group(g, X, -1.328)
    bandY(bobbin, brass, 0, 0, 0, 0.372, 0.102, 1.614)
    for (const s of [-1, 1]) bandY(bobbin, iron, 0, s * 0.828, 0, 0.503, 0.104, 0.102)
    const flyer = group(g, X)
    bandY(flyer, orange, 0, -2.305, 0, 0.327, 0.106, 0.169)
    for (const i of [-1, 1]) {
      tube(
        flyer,
        orange,
        [
          [i * 0.262, -2.313, 0],
          [i * 0.743, -2.309, 0],
          [i * 0.806, -2.153, 0],
          [i * 0.813, -0.117, 0],
          [i * 0.693, 0.058, 0],
          [i * 0.091, 0.125, 0],
        ],
        0.075,
        true
      )
    }
    bandY(flyer, dark, 0, 0.141, 0, 0.173, 0.059, 0.119)
    const yarn = cord(flyer, brass, 0.026, 90)
    return {
      move(t) {
        rollers.forEach(([o, a]) => (o.rotation.z = a * t))
        flyer.rotation.y = q * t
        bobbin.rotation.y = (q - 0.658) * t
        const y = -1.317 + 0.536 * sin(2 * t)
        const pts = [
          [0, 0.079, 0],
          [0, -0.092, 0.071],
          [0.261, -0.171, 0.151],
          [0.661, -0.229, 0.151],
          [0.665, y, 0.09],
          [0.397, y, 0.073],
        ]
        yarn.setPath(u => {
          const j = min(4, Math.floor(5 * u))
          return pts[j].map((v, i) => mix(v, pts[j + 1][i], u * 5 - j))
        })
      },
      labels: [tag('后辊', rollers[1][0], 0, 0, 0.61, -1), tag('锭翼', flyer, 0.816, -1.673, 0)],
      metric: '前后辊速比 ' + round(k) + ' ∶ 1',
    }
  }
)
export default [lewis, tongs, spinning]
