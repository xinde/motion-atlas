import {
  T,
  PI,
  sin,
  cos,
  model,
  range,
  group,
  bench,
  box,
  ring,
  ball,
  mesh,
  rodY,
  strut,
  tag,
  orange,
  iron,
  steel,
  bright,
  brass,
  paint,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [393],
  cat: '加工',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['研磨与抛光', '运动合成'],
    scene: ['仪器仪表', '机床'],
  },
  title: '偏心镜片抛光杯',
  type: '偏心回转 → 球面研磨',
  desc: '倾斜的抛光杯贴在球面上，既绕主轴公转，也能绕自身轴线自转。',
  detail:
    '用杯口上的橙色圆点作标记，比较它每次回到相同方位时的位置。改变倾角会改变研磨轨迹的范围。这里按给定速比表示摩擦带来的自转。',
  english: {
    title: 'Lens polishing cup',
    summary:
      'A tilted polishing cup follows a spherical surface. It orbits the main shaft and also spins on its own axis.',
    detail:
      'Track the orange dot on the rim each time the cup returns to the same point in its orbit. Vary the tilt to change the area swept by the cup. A specified speed ratio represents the spin induced by friction.',
  },
  controls: [range('杯轴倾角', 12, 46, 1, 29, '°'), range('自转比例', 0.28, 1.36, 0.01, 0.63, '×')],

  build(g, [a, v]) {
    const h = -1.854,
      R = 1.288
    bench(g, h, 5.637, 5.082)
    rodY(g, dark, 0, -1.387, 0, 1.362, 0.924)
    ball(g, bright, 0, 0, 0, R)
    const frame = group(g),
      cup = group(frame)
    cup.rotation.z = (-a * PI) / 180
    const head = group(cup)
    const pts = []
    for (const s of [1, -1])
      for (let i = 0; i <= 26; i++) {
        const u = 0.063 + (0.486 * (s > 0 ? i : 26 - i)) / 26
        const r = R + (s > 0 ? 0.017 : 0.141)
        pts.push(new T.Vector2(r * sin(u), r * cos(u)))
      }
    pts.push(pts[0])
    mesh(head, new T.LatheGeometry(pts, 74), iron)
    rodY(cup, brass, 0, 1.524, 0, 0.174, 0.188)
    ball(head, orange, 0.58, 1.295, 0, 0.099)
    rodY(cup, steel, 0, 1.757, 0, 0.098, 0.529)
    const P = [2.037 * sin((a * PI) / 180), 2.037 * cos((a * PI) / 180), 0]
    ball(frame, brass, ...P, 0.157)
    strut(frame, dark, P, [0, 2.406, 0], 0.102)
    rodY(frame, iron, 0, 2.856, 0, 0.133, 1.082)
    box(g, paint, 0, 0.609, -1.922, 0.36, 4.989, 0.31)
    box(g, paint, 0, 3.011, -1.026, 0.266, 0.271, 1.737)
    ring(g, brass, 0, 3.011, 0, 0.244, 0.152, 0.342).rotation.x = PI / 2
    return {
      move(t) {
        frame.rotation.y = t
        head.rotation.y = -t * v
      },
      labels: [tag('抛光杯', head, 0.523, 1.241, 0.07), tag('球面', g, -0.848, 0.132, 0.946, -1, 1)],
    }
  },
})
