import {
  model,
  range,
  bench,
  box,
  iron,
  dark,
  teal,
  group,
  brass,
  ball,
  bright,
  disc,
  steel,
  orange,
  paint,
  coil,
  mod,
  TAU,
  smooth,
  phase,
  deg,
  max,
  xy,
  PI,
  tag,
} from '../lib/solid.js'
import { stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 53,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['锁定与释放', '夹紧'],
    scene: ['骑行与代步', '运动器材'],
  },
  title: '锁踏弹簧卡爪',
  type: '摆动 → 摆动',
  desc: '鞋底锁片先挂前端再压开后爪，侧向转动脱开。',
  detail:
    '鞋底锁片先绕前钩下压，尾部斜角越过弹簧后爪。抬脚前先转动鞋跟，推动后爪退出。模型把侧转和踩入分成连续的几段，便于观察锁片路径。',
  english: {
    title: 'Clipless pedal latch',
    summary: 'A cleat pivots into the toe hook and snaps past a sprung rear claw.',
    detail:
      'The heel twists sideways to deflect the claw before the cleat lifts away. The staged motion separates entry from release so the engagement path can be inspected.',
  },
  keywords: '扣入行程 解锁角',
  angle: 219,
  controls: [range('踩入角', 15, 32, 1, 24, '°'), range('解锁转角', 12, 29, 1, 22, '°')],
  build(g, [travel, yaw]) {
    bench(g, -1.202, 6.291, 3.991)
    box(g, iron, 0, -0.84, 0, 5.431, 0.664, 2.413, 0.169)
    box(g, dark, -2.112, -0.016, 0, 0.24, 0.942, 1.694)
    box(g, teal, -1.794, 0.401, 0, 0.702, 0.211, 1.531)
    const cleat = group(g, -1.484, 0, 0)
    const shoe = group(cleat)
    box(shoe, brass, 1.899, 0, 0, 2.643, 0.233, 1.292, 0.068)
    box(shoe, brass, 0.236, 0.016, 0, 0.676, 0.17, 0.257, 0.07)
    ball(shoe, bright, 0, 0, 0, 0.162)
    disc(g, steel, -1.484, -0.35, 0, 0.159, 0.517)
    box(shoe, orange, 1.616, 0.269, 0, 2.032, 0.278, 1.694, 0.082)
    const claw = group(g, 2.281, -0.446, 0)
    box(claw, paint, 0, 0.496, 0, 0.263, 0.538, 1.513)
    box(claw, steel, -0.39, 0.776, 0, 0.984, 0.175, 1.536)
    disc(g, iron, 2.281, -0.446, 0, 0.193, 1.888)
    stud(g, 2.281, -0.446, 0.958, 0.109)
    box(g, iron, 2.632, -0.442, 0.969, 0.137, 0.137, 0.271)
    const spring = coil(g, brass, [2.66, -0.458, 0.97], [2.316, 0.025, 0.97], 0.057, 0.011, 6)
    return rig(
      t => {
        const v = mod(t) / TAU
        const down = smooth(phase(v, 0, 0.301)) - smooth(phase(v, 0.669, 0.902))
        const release = smooth(phase(v, 0.483, 0.669)) - smooth(phase(v, 0.783, 1))
        const snap = smooth(phase(v, 0.012, 0.126)) - smooth(phase(v, 0.293, 0.384))
        cleat.rotation.y = -yaw * deg * release
        shoe.rotation.z = travel * deg * (1 - down)
        const a = (claw.rotation.z = -1.079 * max(release, snap))
        spring.join([2.632, -0.332, 0.947], [...xy(2.281, -0.446, 0.529, a + PI / 2), 0.882])
      },
      tag('锁片', shoe, 1.43, 0.137, 0.831, -1),
      tag('后爪', claw, -0.222, 0.729, 0.821),
      tag('前钩', g, -1.646, 0.439, 0.783, -1)
    )
  },
})
