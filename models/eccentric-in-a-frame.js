import {
  T,
  TAU,
  cos,
  sin,
  sqrt,
  group,
  place,
  face,
  bench,
  post,
  arm,
  pin,
  ring,
  plate,
  hole,
  disc,
  box,
  bore,
  round,
  model,
  range,
  pick,
  tag,
  steel,
  orange,
  iron,
  brass,
  paint,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [89, 90],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '配气与控流'], scene: ['发动机', '自动化'] },
  title: '偏心轮与滑框',
  type: '偏心旋转 → 直线往复',
  desc: '偏心轮转动时，圆环抱住轮缘跟随轮心运动。把圆环换成长框，可以消除推杆的摆动。',
  detail:
    '图 89 用连杆吸收偏心轮心的上下运动。图 90 把接触移到框架的两侧，框架只能水平移动，因此得到近似简谐的输出。两种结构的行程都等于偏心距的两倍。',
  english: {
    title: 'Eccentric in a frame',
    summary:
      'A strap follows the center of the rotating eccentric. Replace it with a long frame to keep the pushrod level.',
    detail:
      'In Fig. 89 a connecting rod accommodates the vertical motion of the eccentric center. In Fig. 90 the eccentric bears on the sides of a frame confined to horizontal travel, giving nearly harmonic motion. Both strokes equal twice the eccentricity.',
    aliases: { 89: 'Eccentric and strap', 90: 'Long eccentric frame' },
    keywords: 'eccentric strap|eccentric disc|valve gear',
  },
  controls: [
    pick('从动件', ['环形抱箍', '长滑框']),
    range('偏心距', 0.13, 0.569, 0.001, 0.428),
    range('轮半径', 0.88, 1.19, 0.01, 1.02),
  ],
  presets: { 90: [1, 0.428, 1.02] },
  aliases: { 89: '偏心轮与抱箍', 90: '偏心轮与长滑框' },
  keywords: '偏心盘 偏心套 阀动机构',
  build(g, [k, e, r]) {
    const x = -1.792,
      L = 4.241,
      h = -2.299
    bench(g, h, 8.298, 2.982)
    post(g, x, 0, h, -0.881, 0.355)
    const rotor = group(g, x),
      s = new T.Shape()
    s.absarc(e, 0, r - 0.017, 0, TAU)
    hole(s, 0, 0, bore + 0.017)
    plate(rotor, orange, s, 0, 0, 0, 0.492, 0.017)
    ring(rotor, dark, 0, 0, 0.278, 0.241, bore, 0.06)
    disc(rotor, brass, e + r * 0.633, 0, 0.254, 0.059, 0.022)
    const link = group(g),
      end = group(g)
    if (k) {
      const H = r + e + 0.11
      for (const i of [-1, 1]) {
        box(link, steel, i * (r + 0.113), 0, 0, 0.199, H * 2, 0.376)
        box(link, dark, 0, i * H, 0, 2 * r + 0.461, 0.184, 0.384)
      }
      box(link, steel, (r + L + 0.114) / 2, 0, 0, L - r - 0.114, 0.228, 0.222)
    } else {
      ring(link, steel, 0, 0, 0, r + 0.238, r + 0.018, 0.382, 0.018)
      ring(link, brass, 0, 0, 0.201, r + 0.101, r + 0.016, 0.033, 0.006)
      const stick = arm(link, steel, L - r - 0.243, 0.011, 0.216, 0.32, { holes: [[L - r - 0.243, 0, bore]] })
      stick.position.x = r + 0.243
    }
    pin(end, 0, 0, -0.57, 0.296)
    box(end, iron, 0.538, 0, -0.421, 1.41, 0.368, 0.288)
    box(g, paint, 2.771, (h - 0.317) / 2, -0.421, 1.616, -h - 0.317, 0.623)
    box(g, steel, 2.735, -0.27, -0.465, 2.436, 0.141, 0.474)
    return {
      move(t) {
        const cx = x + e * cos(t),
          cy = k ? 0 : e * sin(t),
          Q = [cx + sqrt(L * L - cy * cy), 0]
        rotor.rotation.z = t
        face(link, [cx, cy], Q)
        place(end, Q)
      },
      labels: [
        tag('偏心轮', rotor, e + 0.467, 0, 0.268, -1),
        tag(k ? '滑框' : '抱箍', link, r + 0.138, 0, 0.223),
      ],
      metric: '往复行程 ' + round(2 * e, 3),
    }
  },
})
