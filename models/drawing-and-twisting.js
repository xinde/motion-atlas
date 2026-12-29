import {
  PI,
  sin,
  min,
  mix,
  xy,
  round,
  model,
  range,
  group,
  post,
  bench,
  rodY,
  pulley,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { bandY } from '../lib/pumps.js'

export default model({
  refs: [496],
  cat: '加工',
  facets: { motion: ['旋转 → 旋转', '旋转 → 直线'], purpose: ['进给', '变速'], scene: ['纺织与缝纫'] },
  title: '牵伸加捻机构',
  type: '差速牵伸 → 加捻卷绕',
  desc: '前排辊比后排辊转得快，纤维束在两排之间被拉细，再由旋转的锭翼加捻，卷到下方筒管上。',
  detail:
    '两排辊直径相等，表面速度之比由转速比决定。橙色锭翼绕着筒管转动，纤维经过导眼后卷到筒管。这里的纤维路径示意走向，不求解张力或卷径增长。',
  english: {
    title: 'Drawing and twisting',
    summary:
      'Faster front rollers draw the fiber bundle thinner. The rotating flyer twists it and winds it onto the bobbin.',
    detail:
      'Both roller pairs have the same diameter, so their surface speed ratio equals their rotational speed ratio. The orange flyer circles the bobbin and guides the strand through an eye. The path illustrates threading and omits tension and the growing winding diameter.',
  },
  controls: [range('牵伸倍数', 1.1, 3.1, 0.1, 1.8, '×'), range('锭翼相对转速', 1.5, 5, 0.25, 3, '×')],

  build(g, [k, q]) {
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
  },
})
