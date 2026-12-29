import {
  PI,
  cos,
  group,
  post,
  bench,
  bore,
  box,
  ring,
  rodX,
  disc,
  range,
  tag,
  model,
  orange,
  brass,
  dark,
  steel,
  bright,
  iron,
} from '../lib/solid.js'
import { beats, escapeWheel } from '../lib/clockwork.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [300, 301],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '双轮擒纵机构',
  type: '双轮相错 → 交替锁止',
  desc: '两枚擒纵轮安装在同一根轴上，轮齿错开半个齿距。下方的摆瓦交替放开前轮和后轮。',
  detail:
    '图 300 和 301 分别是正视图和侧视图。转到侧面，观察摆瓦在两个轮面之间偏转。两轮保持同速，锁止工作由它们交替承担。',
  english: {
    title: 'Twin escape wheels',
    summary:
      'Two escape wheels on one shaft are half a tooth pitch out of step. A pallet releases each wheel in turn.',
    detail:
      'Figures 300 and 301 show front and side views. From the side, watch the pallet tilt from one wheel plane to the other. Both wheels turn at the same speed and alternate in holding the shaft still.',
    aliases: { 300: 'Twin wheels · front', 301: 'Twin wheels · side' },
  },
  controls: [range('轮齿数', 10, 18, 2, 14, ' 齿'), range('轮面间距', 0.982, 1.882, 0.01, 1.492)],
  views: { 300: '正面', 301: '右侧' },
  aliases: { 300: '双轮擒纵正面', 301: '双轮擒纵侧面' },
  build(g, [n, d]) {
    const h = -2.546,
      R = 1.368,
      y = 0.574,
      Y = y - R - 0.724
    bench(g, h, 5.384, 4.043)
    post(g, 0, y, h, -1.63, 1.416)
    const pair = [-1, 1].map(i => escapeWheel(g, 0, y, (i * d) / 2, n, R, i > 0 ? steel : iron))
    ring(g, brass, 0, y, 0, 0.251, bore, d - 0.471)
    const beam = group(g, 0, Y, 0)
    rodX(beam, bright, 0, 0, 0, 0.099, 4.523)
    disc(beam, dark, 0, 0, 0, 0.118, d + 0.225)
    for (const i of [-1, 1]) {
      bearing(g, i * 1.867, Y, h)
      box(beam, orange, 0, 0.249, i * d * 0.505, 0.132, 0.572, 0.198)
      rodX(beam, brass, 0, 0.534, i * d * 0.505, 0.088, 0.194)
    }
    return {
      move(t) {
        const u = beats(t, n)
        beam.rotation.x = 0.367 * cos(t)
        pair[0].rotation.z = -PI / 2 + PI / n + u
        pair[1].rotation.z = -PI / 2 + u
      },
      labels: [tag('前轮', pair[1], 0.956, 0.684, 0.159), tag('摆瓦', beam, 0, 0.517, d / 2, -1, 1)],
    }
  },
})
