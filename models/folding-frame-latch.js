import {
  model,
  range,
  box,
  dark,
  steel,
  orange,
  disc,
  brass,
  bright,
  iron,
  group,
  teal,
  smooth,
  phase,
  deg,
  xy,
  tag,
} from '../lib/solid.js'
import { panel, blade, span, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 57,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '触发 → 启停'],
    purpose: ['锁定与释放', '折叠与展开'],
    scene: ['骑行与代步'],
  },
  title: '折叠车双保险铰链',
  type: '摆动 → 摆动',
  desc: '扳柄跨过死点后由独立保险钩限制回摆。',
  detail:
    '车架接缝先由拉钩扣住。扳柄带动偏心销越过拉力中心线，末端扭簧保险钩随后覆盖柄背。释放时可反向观察保险钩和扳柄的先后顺序。',
  english: {
    title: 'Folding frame latch',
    summary: 'An over-center handle closes first and a second catch secures it.',
    detail:
      'A draw hook holds the frame seam. The handle pulls its eccentric pin past the line of tension. A separate safety hook then swings over the handle. Reverse to inspect release order.',
  },
  keywords: '扣合行程 止挡位置',
  angle: 134,
  controls: [range('扣合角', 43, 69, 1, 57, '°'), range('过中心角', 3, 12, 1, 7, '°')],
  build(g, [travel, stop]) {
    panel(g, 7.287, 4.532)
    for (const s of [-1, 1]) {
      box(g, dark, s * 1.645, -0.549, 0.165, 3.167, 0.836, 0.297)
      box(g, steel, s * 0.336, -0.617, 0.194, 0.497, 1.44, 0.332)
    }
    const lever = blade(g, orange, 0.467, 0.128, 0.502, 2.482, 0.313, 0.241)
    const eccentric = disc(lever, brass, -0.526, 0, 0.148, 0.139, 0.482)
    box(lever, orange, -0.236, 0, 0, 0.708, 0.264, 0.222)
    disc(g, bright, 0.467, 0.128, 0.192, 0.214, 0.353)
    disc(g, iron, -1.539, 0.128, 0.362, 0.194, 0.687)
    const draw = span(g, steel, 0.998, 0.169, 0.14)
    disc(g, brass, -1.539, 0.128, 0.812, 0.124, 0.206)
    const guard = group(g, 2.589, -0.712, 0.781)
    box(guard, teal, 0, 0.578, 0, 0.189, 1.216, 0.153)
    box(guard, teal, -0.187, 1.174, 0, 0.536, 0.177, 0.151)
    disc(g, iron, 2.589, -0.712, 0.492, 0.193, 0.376)
    stud(guard, 0, 0, 0.101, 0.128)
    return rig(
      (t, u) => {
        const v = smooth(phase(u, 0, 0.79))
        const a = (lever.rotation.z = deg * (travel * (1 - v) - stop * v))
        const p = xy(0.467, 0.128, -0.526, a)
        draw.between(-1.539, 0.128, ...p)
        guard.rotation.z = -1.134 * (1 - smooth(phase(u, 0.774, 0.978)))
      },
      tag('越心销', eccentric, 0, 0, 0.254, -1),
      tag('保险钩', guard, -0.134, 1.051, 0.094),
      tag('锁紧拉杆', draw, 0, 0, 0.078, -1, 1)
    )
  },
})
