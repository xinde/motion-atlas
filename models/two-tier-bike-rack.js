import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  dark,
  disc,
  brass,
  teal,
  steel,
  orange,
  coil,
  bright,
  smooth,
  phase,
  rotate,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 165,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['直线 → 摆动', '空间复合运动'],
    purpose: ['升降', '折叠与展开'],
    scene: ['骑行与代步', '建筑与家具'],
  },
  title: '自行车架伸缩停车托盘',
  type: '直线 → 摆动',
  desc: '托盘先拉出，再绕活动支点倾斜下放，观察重心路径。',
  detail:
    '停车槽沿上层导轨拉出，滑架到位后托盘绕活动支点向下倾斜。辅助弹簧随着托盘转下被拉长。托盘中段的黄色圆点标出简化的载荷中心。',
  english: {
    title: 'Two-tier bike rack',
    summary: 'An upper parking tray slides out before tipping down.',
    detail:
      'When the moving pivot reaches its end stop, the cradle inclines and stretches the assist spring. The yellow marker follows a representative load center.',
  },
  keywords: '拉出量 辅助弹力',
  angle: 123,
  controls: [range('拉出行程', 1.82, 2.69, 0.03, 2.42), range('助力预紧', 0.17, 0.62, 0.01, 0.4)],
  build(g, [pull, assist]) {
    bench(g, -2.449, 11.153, 3.621)
    for (const x of [-4.599, -1.997]) pillar(g, x, -2.449, 1.404, -0.87, 0.409, 0.719)
    box(g, iron, -2.698, 1.334, -0.868, 4.861, 0.245, 0.823)
    const shoe = group(g, 0, 1.699, -0.849)
    box(shoe, dark, 0, 0, 0, 0.961, 0.436, 0.766)
    disc(shoe, brass, 0, 0.143, 0.467, 0.178, 0.161)
    const tray = group(g, 0, 1.843, 0.261)
    box(tray, teal, 2.24, 0, 0, 4.979, 0.158, 1.061)
    for (const s of [-1, 1]) box(tray, steel, 2.236, 0.122, 0.486 * s, 4.886, 0.214, 0.104)
    for (const k of [0, 4.293]) box(tray, iron, k, 0.235, 0, 0.128, 0.492, 1.057)
    disc(tray, orange, 2.189, 0.269, 0.617, 0.174, 0.103)
    const spring = coil(g, bright, [0, 0, 0], [1, 0, 0], 0.116, 0.017, 9)
    const anchor = -0.762 + assist * 0.327
    box(shoe, iron, -0.536, 0.239, 0, 0.436, 0.364, 0.381)
    disc(shoe, brass, anchor, 0.287, 1.039, 0.154, 1.919)
    disc(tray, brass, 2.189, 0.269, 0.764, 0.113, 0.193)
    return rig(
      (t, u) => {
        const a = -0.983 * smooth(phase(u, 0.494, 0.995))
        const x = (shoe.position.x = tray.position.x = -3.58 + pull * smooth(phase(u, 0.021, 0.479)))
        tray.rotation.z = a
        const p = rotate([2.189, 0.269], a)
        spring.join([x + anchor, 1.986, 1.278], [x + p[0], 1.843 + p[1], 1.277])
      },
      tag('停车托盘', tray, 3.863, 0.165, 0.52),
      tag('移动支点', shoe, 0, 0.163, 0.718, -1),
      tag('载荷中心', tray, 2.183, 0.269, 0.69, 1, 1)
    )
  },
})
