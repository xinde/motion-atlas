import {
  model,
  range,
  bench,
  sector,
  iron,
  PI,
  steel,
  rodY,
  dark,
  group,
  orange,
  box,
  paint,
  teal,
  brass,
  disc,
  mod,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { washerY, blade, rig } from '../lib/assemblies/exhibit.js'
import { pipe, flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 54,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['直线 → 直线', '流体 → 流体'],
    purpose: ['升降', '锁定与释放'],
    scene: ['骑行与代步'],
    also: ['水力'],
  },
  title: '自行车升降座管',
  type: '直线 → 直线',
  desc: '阀门连通两腔时座管可移动，关阀后保持高度。',
  detail:
    '先打开旁通阀，两腔之间才有油液流动。压下座管后阀门关断并保留座高，重新打开时气室推动座管回升。蓝点表示流向，预压用相对值表示。',
  english: {
    title: 'Dropper seatpost',
    summary: 'A bypass valve lets fluid move between chambers of a seatpost.',
    detail:
      'The valve opens for compression, closes to hold the height, then reopens as gas pressure raises the post. Blue dots indicate flow. Gas preload is relative.',
  },
  keywords: '阀门开度 气室预压',
  angle: 119,
  controls: [range('阀门开度', 0.24, 1, 0.04, 0.76), range('气室预压', 0.26, 0.88, 0.02, 0.58)],
  build(g, [opening, pressure]) {
    bench(g, -2.731, 4.219, 3.394)
    const shell = sector(g, iron, 0, -0.997, 0, 0.826, 0.69, 0, PI, 3.391)
    shell.rotation.x = -PI / 2
    washerY(g, steel, 0, 0.729, 0, 0.853, 0.47, 0.147)
    rodY(g, dark, 0, -2.564, 0, 0.733, 0.306)
    const post = group(g)
    rodY(post, steel, 0, 1.386, 0, 0.444, 2.775)
    rodY(post, orange, 0, 0, 0, 0.662, 0.211)
    box(post, paint, 0, 2.904, 0, 3.027, 0.254, 1.698, 0.119)
    const gas = rodY(g, teal, 0, -2.107, 0, 0.668, 0.169)
    const circuit = [
      [0.747, -2.232, 0.428],
      [1.236, -2.225, 0.421],
      [1.275, -0.914, 0.421],
      [1.255, 0.414, 0.421],
      [0.552, 0.452, 0.421],
    ]
    pipe(g, circuit, 0.126)
    rodY(g, iron, 1.174, -2.539, 0.424, 0.147, 0.343)
    const feed = flow(g, circuit, { count: 7, r: 0.075 })
    const lever = blade(g, brass, 1.279, -0.886, 0.739, 0.603, 0.146, 0.119)
    disc(g, iron, 1.279, -0.886, 0.593, 0.183, 0.146)
    return rig(
      t => {
        const s = mod(t) / TAU
        const on =
          smooth(phase(s, 0, 0.124)) -
          smooth(phase(s, 0.361, 0.461)) +
          smooth(phase(s, 0.566, 0.648)) -
          smooth(phase(s, 0.884, 0.988))
        const move = smooth(phase(s, 0.125, 0.359)) - smooth(phase(s, 0.651, 0.881))
        lever.rotation.z = (opening * on * PI) / 2
        const lift = (post.position.y = -0.187 - (0.66 + opening * 0.695 - pressure * 0.215) * move)
        gas.position.y = -2.21 + pressure * 0.511 + (lift + 0.187) * 0.079
        feed(3.04 * TAU * move, on > 0.357)
      },
      tag('旁通阀', lever, 0.403, 0, 0.113),
      tag('升降管', post, 0, 1.878, 0.465, -1),
      tag('浮动隔离活塞', gas, 0, 0.06, 0.489, -1, 1)
    )
  },
})
