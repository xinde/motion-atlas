import {
  cos,
  deg,
  group,
  post,
  bench,
  bore,
  pulley,
  box,
  ring,
  disc,
  range,
  pick,
  tag,
  model,
  orange,
  brass,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { beats } from '../lib/clockwork.js'
import { triplet } from '../lib/assemblies/pendulum-rotors.js'

export default model({
  refs: [305, 306, 307],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '开窗摆板擒纵',
  type: '钟摆摆动 → 分次转动',
  desc: '轮臂或偏心销在摆板的开口中转动。摆板每次通过中间位置，转轮便向前走一步。',
  detail:
    '单销形式每拍转过半圈。三臂轮把一周分成六拍，由窗口两边分别限位。这里把原图中不规则的开口和止动齿简化为一对可观察的接触端。',
  english: {
    title: 'Window escapement',
    summary:
      'A wheel arm or off-center pin turns inside a window. Each time the swinging plate crosses center, the wheel steps.',
    detail:
      'The single pin makes half a turn per beat. The three-arm wheel takes six beats per turn as opposite edges of the window stop it in succession. Two contact tips represent the irregular opening and locking teeth in the original.',
    aliases: { 305: 'Single-pin window', 306: 'Three-arm wheel', 307: 'Long locking tooth' },
  },
  controls: [pick('释放轮', ['偏心单销', '三臂星轮', '长臂止动轮']), range('摆角', 4, 9, 1, 7, '°')],
  aliases: { 305: '单销摆板擒纵', 306: '三臂轮摆板擒纵', 307: '长止动齿擒纵' },
  presets: { 306: [1, 7], 307: [2, 8] },
  build(g, [k, a]) {
    const h = -2.964,
      H = 2.231,
      R = k === 2 ? 1.359 : 1.018
    bench(g, h, 5.198, 3.264)
    post(g, 0, 0, h, -0.956, 0.375)
    post(g, 0, H, h, -1.359, 1.165)
    const out = k ? triplet(g, 0, 0, 0, R) : pulley(g, 0, 0, 0, R, steel, 0.262, 4)
    if (!k) disc(out, brass, 0.78, 0, 0.287, 0.102, 0.376)
    const frame = group(g, 0, H, 0.736)
    const X = R + 0.621
    for (const i of [-1, 1]) {
      box(frame, dark, 0, -H + i * 0.829, 0, 2 * X, 0.262, 0.141)
      box(frame, orange, i * X, -H, 0, 0.192, 1.931, 0.146)
      const x = i * (R + 0.171)
      box(frame, brass, x, -H + i * 0.246, 0, 0.81, 0.148, 0.156)
      disc(frame, brass, i * (R - 0.102), -H + i * 0.246, -0.129, 0.066, 0.277)
    }
    box(frame, dark, 0, -0.796, 0, 0.2, 1.293, 0.163)
    ring(frame, iron, 0, 0, 0, 0.221, bore, 0.164)
    box(frame, dark, 0, -H - 1.379, 0, 0.114, 1.214, 0.143)
    disc(frame, orange, 0, -H - 2.227, 0, 0.341, 0.227)
    return {
      move(t) {
        out.rotation.z = beats(t, k ? 3 : 1)
        frame.rotation.z = a * deg * cos(t)
      },
      labels: [tag('摆板', frame, 0.981, -H + 0.823, 0.104), tag('释放轮', out, 0.367, 0.116, 0.377, -1)],
    }
  },
})
