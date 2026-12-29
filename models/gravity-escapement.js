import {
  PI,
  place,
  cos,
  atan2,
  hypot,
  max,
  deg,
  group,
  post,
  bench,
  arm,
  box,
  disc,
  range,
  pick,
  round,
  tag,
  model,
  orange,
  brass,
  steel,
  iron,
} from '../lib/solid.js'
import { beats, suspension, escapeWheel } from '../lib/clockwork.js'
import { connecting } from '../lib/linkage.js'
import { triplet } from '../lib/assemblies/pendulum-rotors.js'

export default model({
  refs: [309, 310, 311, 312],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '旋转 → 摆动'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '重力擒纵机构',
  type: '轮轴蓄能 → 摆臂交替释放',
  desc: '转轮轮流抬升两侧的加重臂。重力让它们落下，给摆杆补充能量。',
  detail:
    '把视角转到侧面，比较单星轮、双星轮和内外两级的布局。双星轮形式把锁止面分在两层。各预设采用相同节拍，按原理展示抬升、停歇和释放，未求解能量交换。',
  english: {
    title: 'Gravity escapement',
    summary: 'The wheel lifts weighted arms in turn. As gravity drops each arm, it gives the pendulum a push.',
    detail:
      'Use a side view to compare one star wheel, two star wheels and the inner and outer stages. The twin stars place the locking faces in two planes. All presets use the same beat to show lift, dwell and release. The model omits energy calculations.',
    aliases: {
      309: 'Mudge’s gravity escapement',
      310: 'Three-arm gravity drive',
      311: 'Double three-arm gravity',
      312: 'Bloxam’s escapement',
    },
  },
  controls: [pick('轮组', ['穆奇式', '三臂式', '双三臂式', '布洛克瑟姆式']), range('摆幅', 4, 10, 1, 7, '°')],
  aliases: { 309: '穆奇重力擒纵', 310: '三臂重力擒纵', 311: '双三臂重力擒纵', 312: '布洛克瑟姆擒纵' },
  presets: { 310: [1, 7], 311: [2, 7], 312: [3, 7] },
  build(g, [k, d]) {
    const H = 2.482,
      R = 1.391,
      h = -3.163
    bench(g, h, 5.22, 3.865)
    post(g, 0, 0, h, -1.291, 0.997)
    post(g, 0, H, h, -1.719, 1.633)
    const pendulum = suspension(g, 0, H, 1.393, 5.012)
    const N = k === 0 ? 18 : k === 3 ? 8 : 3
    const wheel = N === 3 ? triplet(g, 0, 0, -0.263, R) : escapeWheel(g, 0, 0, -0.263, N, R, iron)
    let aux
    if (k === 2) aux = triplet(g, 0, 0, 0.422, R, brass)
    if (k === 3) aux = escapeWheel(g, 0, 0, 0.218, 12, 0.873, brass)
    const levers = [-1, 1].map(i => {
      const q = group(g, 0, H, 0.828)
      const x = i * 1.826,
        Y = -H + 0.304
      const L = hypot(x, Y)
      const bar = connecting(q, orange, L, 0.164 * i)
      bar.rotation.z = atan2(Y, x)
      disc(bar, brass, L * 0.67, 0, 0.087, 0.237, 0.154)
      const foot = arm(q, steel, 1.661, 0.164 * i, 0.158, 0.131, { bush: false })
      place(foot, [x, Y], atan2(-1.163, -i * 1.184))
      disc(q, iron, x, Y, 0.253 * i, 0.198, 0.161)
      box(q, steel, i * 1.389, Y, 0.163 * i, 0.759, 0.113, 0.129)
      return q
    })
    return {
      move(t) {
        const a = beats(t, N)
        wheel.rotation.z = a
        if (aux) aux.rotation.z = a + PI / N
        pendulum.rotation.z = d * deg * cos(t)
        levers[0].rotation.z = -0.128 * max(0, cos(t))
        levers[1].rotation.z = 0.128 * max(0, -cos(t))
      },
      labels: [tag('加重臂', levers[0], -1.134, -1.452, 0, -1), tag('钟摆', pendulum, 0, -4.93, 0.167, 1, 1)],
      metric: '每拍转过 ' + round(180 / N, 2) + '°',
    }
  },
})
