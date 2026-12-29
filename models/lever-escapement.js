import {
  PI,
  TAU,
  hypot,
  slotted,
  atan2,
  cos,
  sin,
  asin,
  sqrt,
  group,
  bench,
  post,
  box,
  pin,
  bore,
  disc,
  sector,
  tag,
  range,
  pick,
  model,
  steel,
  iron,
  orange,
  teal,
} from '../lib/solid.js'
import { escapeWheel, beats } from '../lib/clockwork.js'
import { connecting } from '../lib/linkage.js'
import { balance } from '../lib/assemblies/watch-balance.js'

export default model({
  refs: [296, 314, 396],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '杠杆式手表擒纵',
  type: '摆轮振荡 → 交替放行',
  desc: '摆轮上的圆盘钉进入叉口，让擒纵叉来回摆动，叉上的两只爪轮流锁住齿轮。',
  detail:
    '在普通杠杆擒纵中，冲量经杠杆传给摆轮。天文表式的杠杆负责锁止，冲量由轮齿直接传给摆轮。图 396 的一程由杠杆传力，另一程直接补能，切换后可以观察两种传递路径。模型采用简化工作面与规定相位。',
  english: {
    title: 'Lever escapement',
    summary:
      'The roller pin swings the pallet fork back and forth. Its two pallets take turns locking the escape wheel.',
    detail:
      'In a lever escapement the lever conveys the impulse to the balance. In the chronometer form it controls locking while a tooth delivers the impulse directly. Figure 396 uses one path on each half-swing. The model simplifies the contact faces and sets their timing.',
    aliases: { 296: 'Lever escapement', 314: 'Chronometer lever', 396: 'Reid’s hybrid escapement' },
  },
  controls: [pick('传力路径', ['通过杠杆', '直接冲量', '混合冲量']), range('轮齿数', 12, 22, 2, 16, ' 齿')],
  aliases: { 296: '杠杆擒纵', 314: '杠杆式天文表擒纵', 396: '里德混合擒纵' },
  presets: { 314: [1, 18], 396: [2, 16] },
  build(g, [k, n]) {
    const h = -2.611,
      x = -0.712,
      y = -0.912,
      R = 1.448,
      p = TAU / n,
      a = ((Math.round(n * 0.181) + 0.5) * p) / 2,
      H = R / cos(a),
      P = [x, y + H],
      B = [1.611, y + H + 0.225]
    bench(g, h, 6.729, 3.756)
    post(g, x, y, h, -0.853, 0.256)
    post(g, ...P, h, -1.352, 0.95)
    post(g, ...B, h, -1.031, 1.338)
    const w = escapeWheel(g, x, y, 0, n, R, iron)
    const b = balance(g, ...B, 1.038, 1.18)
    const fork = group(g, ...P, 0.451)
    for (const s of [-1, 1]) {
      const X = s * (R + 0.071) * sin(a),
        Y = (R + 0.071) * cos(a) - H
      const link = connecting(fork, orange, hypot(X, Y), 0, 0.169, { holes: [[0, 0, bore]], flat: true })
      link.rotation.z = atan2(Y, X)
      disc(fork, steel, X, Y, -0.199, 0.053, 0.489)
    }
    slotted(fork, steel, 1.968, 0.219, 0.216, 0.166, 1.261, 1.918, 0.133)
    pin(b, -1, 0, -0.498, 0.151, 0.077)
    if (k) disc(b, orange, -0.456, -0.797, -0.181, 0.068, 0.131)
    if (k === 2) {
      sector(b, teal, 0, 0, 0.18, 0.831, 0.667, -2.44, -1.28, 0.091)
      box(b, teal, 0, -0.961, 0.137, 0.094, 0.424, 0.087)
    }
    return {
      move(t) {
        fork.rotation.z = asin(0.192 / (H * sin(a))) * cos(t)
        const u = fork.rotation.z,
          dx = B[0] - x,
          dy = 0.225
        const L = dx * cos(u) + dy * sin(u) - sqrt(1 - (dy * cos(u) - dx * sin(u)) ** 2)
        b.rotation.z = atan2(dy - L * sin(u), dx - L * cos(u))
        w.rotation.z = PI / 2 + a - PI / n + beats(t, n)
      },
      labels: [tag('擒纵叉', fork, 0, 0, 0.177, -1), tag('摆轮', b, 0.574, 0, 0.134)],
    }
  },
})
