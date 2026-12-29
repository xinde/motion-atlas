import {
  PI,
  deg,
  sin,
  cos,
  sqrt,
  xy,
  face,
  tag,
  range,
  model,
  bench,
  post,
  pin,
  pulley,
  arm,
  group,
  box,
  polygon,
  bolt,
  bore,
  steel,
  dark,
  iron,
  orange,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 直线', '直线 → 旋转'],
    purpose: ['往复驱动', '动力转换'],
    scene: ['发动机', '汽车', '泵与压缩机'],
    also: ['连杆'],
  },
  title: 'V 型双缸机构',
  type: '旋转运动 → 双路往复',
  desc: '共用一个曲柄销的两根连杆，推动两个活塞沿不同轴线往复运动。',
  detail:
    '从侧面看，两根连杆沿轴向错开，既能共用一个曲柄销，又为彼此留下足够空间。调节气缸夹角，比较两个活塞到达上止点的相位差。为展示连接，气缸和活塞采用剖开的导向结构。',
  english: {
    title: 'V-twin engine',
    summary:
      'Two connecting rods share a crankpin and move their pistons back and forth along separate cylinder axes.',
    detail:
      'The side view shows how the rods sit side by side along the crankpin. Change the angle between the cylinders and compare when the pistons reach top dead center. Cutaway guides expose the joints inside the cylinders and pistons.',
    keywords: 'V engine|crankshaft',
  },
  controls: [
    range('气缸夹角', 58, 108, 1, 76, '°'),
    range('曲柄半径', 0.4, 0.69, 0.01, 0.62),
    range('连杆长度', 2.91, 3.36, 0.01, 3.09),
  ],
  legacy: 10,
  angle: 80,
  keywords: 'V型 发动机 曲轴',
  build(g, [alpha, r, L]) {
    const y = -1.344,
      h = -2.626
    bench(g, h, 5.812, 3.683)
    post(g, 0, y, h, -1.344, -0.31)
    const fly = pulley(g, 0, y, -0.614, 0.98, iron, 0.451)
    pin(fly, r, 0, 0.227, 1.39)
    const pairs = [-1, 1].map(i => {
      const theta = PI / 2 + (i * alpha * deg) / 2,
        z = 0.295 - 0.366 * i
      const rail = group(g, 0, y, z)
      rail.rotation.z = theta
      const piston = group(rail),
        c = L + 0.196,
        len = 2 * r + 1.217,
        start = c - len / 2
      // A pair of cheeks around the wrist pin leaves room for the big end.
      for (const s of [-1, 1]) {
        polygon(
          piston,
          steel,
          [
            [-0.276, -0.471],
            [0.441, -0.471],
            [0.441, 0.471],
            [-0.276, 0.471],
          ],
          s * 0.218,
          0.132,
          [[0, 0, bore]],
          0.012
        )
        box(rail, iron, c, s * 0.562, 0, len, 0.135, 0.672, 0.025)
      }
      pin(piston, 0, 0, -0.306, 0.302)
      box(piston, steel, 0.448, 0, 0, 0.211, 0.956, 0.566, 0.02)
      for (const x of [0.421, 0.506]) box(piston, dark, x, 0, 0, 0.036, 0.963, 0.58, 0.005)
      box(rail, dark, c, 0, -0.376, len, 1.262, 0.071)
      box(rail, paint, start + 0.15, 0, -0.82 - z / 2, 0.32, 0.519, 0.867 + z, 0.037)
      arm(rail, iron, start + 0.195, -1.287 - z, 0.186, 0.133, { holes: [[0, 0, bore]], bush: false })
      bolt(rail, start + 0.16, 0, -0.404, 0.1).rotation.y = PI
      return { theta, piston, link: arm(g, i < 0 ? orange : steel, L, z, 0.176, 0.169) }
    })
    return {
      move(t) {
        fly.rotation.z = t
        for (const { theta, piston, link } of pairs) {
          const d = r * cos(t - theta) + sqrt(L ** 2 - (r * sin(t - theta)) ** 2)
          piston.position.x = d
          face(link, xy(0, y, r, t), xy(0, y, d, theta))
        }
      },
      labels: [tag('活塞', pairs[1].piston, 0.2, 0, 0.294, -1), tag('连杆', pairs[0].link, L * 0.51, 0, 0.104)],
      metric: '上止点相位差 ' + alpha + '°',
    }
  },
})
