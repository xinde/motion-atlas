import {
  model,
  range,
  iron,
  teal,
  orange,
  steel,
  brass,
  disc,
  bright,
  sin,
  PI,
  deg,
  xy,
  crossing,
  face,
  place,
  tag,
} from '../lib/solid.js'
import { panel, drum, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 83,
  modern: true,
  cat: '并联机构',
  facets: { motion: ['旋转 → 旋转', '曲线轨迹'], purpose: ['运动合成', '导向与支承'], scene: ['机器人'] },
  title: '平面五杆并联臂',
  type: '旋转 → 旋转',
  desc: '两台基座电机分别驱动左右支链，交点决定工具位置。',
  detail:
    '两台电机分别驱动左右短臂。以短臂末端为圆心，以各自从动杆长度为半径作圆，选取上方交点作为工具位置。两侧支链通过末端销共同闭合。',
  english: {
    title: 'Five-bar robot',
    summary: 'Two driven cranks position a tool through a closed five-bar chain.',
    detail:
      'A circle about each elbow fixes the length of its passive link. The upper intersection determines the tool point. Compare trajectories as the motor phase changes.',
  },
  keywords: '两电机相位 杆长',
  angle: 112,
  controls: [range('电机相差', -136, 136, 4, 60, '°'), range('从动杆长', 1.84, 2.54, 0.02, 2.16)],
  build(g, [phaseLag, length]) {
    panel(g, 6.776, 5.768)
    const A = [-1.327, -1.353],
      B = [1.327, -1.353]
    const drives = [A, B].map((p, i) => {
      const hub = drum(g, iron, ...p, 0.127, 0.513, 0.221)
      const a = blade(g, i ? teal : orange, ...p, 0.432, 1.047, 0.239, 0.194)
      const b = blade(g, i ? steel : brass, 0, 0, i ? 0.923 : 0.676, length, 0.217, 0.17)
      if (i) disc(a, bright, 1.047, 0, 0.264, 0.077, 0.264)
      return { hub, a, b }
    })
    const tool = disc(g, orange, 0, 0, 1.164, 0.194, 0.163)
    return rig(
      t => {
        const a = 1.188 + 0.712 * sin(t),
          b = PI - 1.188 - 0.712 * sin(t + phaseLag * deg)
        const p = xy(...A, 1.047, a),
          q = xy(...B, 1.047, b)
        const end = crossing(p, q, length, length)
        drives.forEach(({ hub, a: driver, b: link }, i) => {
          hub.rotation.z = driver.rotation.z = i ? b : a
          face(link, i ? q : p, end)
        })
        place(tool, end)
      },
      tag('左电机', drives[0].hub, 0, 0, 0.225, -1, 1),
      tag('右电机', drives[1].hub, 0, 0, 0.225, 1, 1),
      tag('工具点', tool, 0, 0, 0.114)
    )
  },
})
