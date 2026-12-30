import {
  model,
  range,
  bench,
  box,
  dark,
  steel,
  group,
  paint,
  iron,
  bright,
  rodY,
  orange,
  strut,
  brass,
  teal,
  smooth,
  phase,
  max,
  TAU,
  mix,
  tag,
} from '../lib/solid.js'
import { washerY, blue, pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 44,
  modern: true,
  cat: '输送',
  facets: { motion: ['直线 → 直线', '直线 → 旋转'], purpose: ['升降', '锁定与释放'], scene: ['音响与电子'] },
  title: '光驱托盘升降锁盘',
  type: '直线 → 直线',
  desc: '托盘行程末端切换传动，机芯升起并吸住光盘。',
  detail:
    '托盘先沿平轨收回，随后齿条空程让位给斜面升降座。主轴托起盘片，压帽合拢后才开始旋转。退盘时顺序相反。模型露出托盘中央开口。',
  english: {
    title: 'Disc loader',
    summary: 'The tray reaches its stop before a lift deck engages the disc.',
    detail:
      'A short lost-motion interval separates tray travel from spindle lift. The hub raises the disc and closes the clamp before rotation. The tray opening exposes the central spindle.',
  },
  keywords: '齿条空程 抬升量',
  angle: 135,
  controls: [range('齿条空行程', 0.12, 0.31, 0.01, 0.21), range('机芯升程', 0.37, 0.76, 0.01, 0.59)],
  build(g, [lost, rise]) {
    bench(g, -1.363, 8.743, 4.46)
    for (const s of [-1, 1]) {
      box(g, dark, 0, -0.874, s * 1.703, 8.13, 0.956, 0.352)
      box(g, steel, 0, -0.343, s * 1.703, 8.12, 0.127, 0.362)
    }
    const tray = group(g)
    washerY(tray, paint, 0, -0.179, 0, 1.856, 1.176, 0.185)
    for (const s of [-1, 1]) box(tray, paint, 0, -0.169, s * 1.829, 3.991, 0.187, 0.182)
    box(tray, iron, -2.016, -0.051, 0, 0.159, 0.387, 3.911)
    const discCarrier = group(g)
    washerY(discCarrier, bright, 0, -0.019, 0, 1.51, 0.299, 0.096)
    washerY(discCarrier, blue, 0, 0.042, 0, 1.447, 1.363, 0.021)
    rodY(discCarrier, orange, 0, 0.049, 0.927, 0.102, 0.033)
    const x = 1.639
    const deck = group(g, x, 0, 0)
    rodY(deck, dark, 0, -0.143, 0, 0.644, 0.261)
    const jack = strut(g, iron, [x, -1.269, 0], [x, -0.331, 0], 0.578)
    rodY(deck, brass, 0, 0.038, 0, 0.232, 0.138)
    washerY(g, iron, x, -0.904, 0, 0.808, 0.676, 0.902)
    pillar(g, 3.866, -1.363, 1.411, 0, 0.354, 0.566)
    box(g, iron, 2.677, 1.525, 0, 2.859, 0.224, 0.581)
    const lid = group(g, x, 0, 0)
    rodY(lid, teal, 0, 0, 0, 0.449, 0.173)
    washerY(g, dark, x, 1.213, 0, 0.361, 0.126, 0.424)
    const post = strut(g, steel, [x, 0.873, 0], [x, 1.386, 0], 0.104)
    return rig(
      (t, u) => {
        const a = 0.496 + lost
        const v = smooth(phase(u, a, 0.897))
        const z = (tray.position.x = x - 3.41 * (1 - smooth(phase(u, 0, 0.485))))
        const h = (deck.position.y = -0.897 + (rise + 0.527) * v)
        jack.join([x, -1.328, 0], [x, h - 0.297, 0])
        discCarrier.position.set(z, max(0, h + 0.073), 0)
        discCarrier.rotation.y = TAU * 1.363 * smooth(phase(u, 0.901, 1))
        lid.position.y = mix(0.834, max(0, rise - 0.297) + 0.172, v)
        post.join([x, lid.position.y + 0.101, 0], [x, 1.388, 0])
      },
      tag('托盘', tray, -1.859, 0, 0.51, -1),
      tag('升降主轴', deck, 0, -0.146, 0.665),
      tag('压帽', lid, 0, 0.011, 0.484)
    )
  },
})
