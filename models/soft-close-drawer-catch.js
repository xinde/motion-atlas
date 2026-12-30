import {
  model,
  range,
  box,
  iron,
  black,
  group,
  orange,
  disc,
  brass,
  dark,
  coil,
  bright,
  rodX,
  steel,
  teal,
  min,
  tag,
} from '../lib/solid.js'
import { panel, pine, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 5,
  modern: true,
  cat: '滚动导向',
  facets: { motion: ['直线 → 直线'], purpose: ['锁定与释放', '减振与缓冲'], scene: ['建筑与家具'] },
  title: '抽屉缓冲自吸器',
  type: '直线 → 直线',
  desc: '滑座捕获拨销，弹簧把抽屉拉回，阻尼器限制末段速度。',
  detail:
    '滑座停在导轨末端等待拨销。闭合后段拨销带动滑座，弹簧缩短，活塞杆缩回。用位移曲线近似缓冲器的减速，不求解油压。',
  english: {
    title: 'Soft-close drawer catch',
    summary: 'A parked catch picks up the drawer pin during the last part of travel.',
    detail:
      'After capture the shuttle, piston rod and drawer travel together. The spring shortens and the damper eases the final approach. A prescribed profile approximates the damping.',
  },
  keywords: '捕获点 阻尼',
  angle: 91,
  controls: [range('捕获行程', 1, 2, 0.1, 1.6), range('缓冲强度', 1, 3, 0.1, 2)],
  build(g, [capture, drag]) {
    panel(g, 7.4, 3.2)
    box(g, iron, 0, 0, 0.088, 6.935, 0.547, 0.146)
    box(g, black, 0, 0, 0.17, 6.622, 0.146, 0.042)
    const catchBlock = group(g, -1, 0, 0.307)
    box(catchBlock, orange, 0, 0, 0, 0.811, 0.486, 0.205)
    box(catchBlock, orange, 0, 0.402, 0, 0.568, 0.352, 0.205)
    box(catchBlock, orange, 0, -0.376, 0, 0.215, 0.353, 0.175)
    const leaf = group(g)
    box(leaf, pine, 0.42, 0.747, 0.335, 2.903, 0.32, 0.645)
    disc(leaf, brass, 0, 0.38, 0.471, 0.148, 0.112)
    box(leaf, dark, 0, 0.524, 0.508, 0.17, 0.283, 0.121)
    const spring = coil(g, bright, [-3, -0.49, 0.306], [-1, -0.49, 0.306], 0.137, 0.016, 10)
    box(g, dark, -3, -0.486, 0.153, 0.326, 0.518, 0.3)
    const ram = rodX(g, steel, -1, -0.899, 0.283, 0.075, 1)
    box(g, teal, -2.48, -0.899, 0.179, 1.822, 0.349, 0.346)
    box(catchBlock, orange, 0, -0.673, 0, 0.23, 0.604, 0.233)
    return rig(
      (t, u) => {
        const k = capture / 3.63
        const travel = u < k ? capture * (u / k) ** drag : 3.63 * u
        const x = -1.1 + min(capture, travel)
        leaf.position.x = -1.1 + travel
        catchBlock.position.x = x
        spring.join([-2.82, -0.49, 0.306], [x - 0.177, -0.49, 0.306])
        ram.scale.z = x + 1.421
        ram.position.x = (x - 0.127 - 1.548) / 2
      },
      tag('捕获滑座', catchBlock, 0, 0.08, 0.126),
      tag('缓冲活塞杆', ram, 0, 0.061, 0, 1, 1)
    )
  },
})
