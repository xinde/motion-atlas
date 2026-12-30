import {
  model,
  range,
  group,
  polygon,
  steel,
  box,
  paint,
  orange,
  iron,
  brass,
  dark,
  teal,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 27,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['锁定与释放', '切换与联锁'], scene: ['家用电器'] },
  title: '前开式洗衣机门锁',
  type: '直线 → 直线',
  desc: '锁舌捕获门钩，滑板移动后限制门钩退回路径。',
  detail:
    '门钩向右进入，横截面的凹口先对准挡舌。上方滑板再下降，挡住门钩回撤路线。反向拖动可观察到滑板先抬起，门钩才退出。',
  english: {
    title: 'Washer interlock slide',
    summary: 'A sliding tongue traps the washer door hook.',
    detail:
      'The hook moves right until its notch is underneath the stop. Only then does the plate drop. Reverse the cycle to see the tongue withdraw before the hook can leave.',
  },
  keywords: '钩行程 锁板位移',
  angle: 77,
  controls: [range('门钩行程', 1.25, 2.05, 0.05, 1.75), range('锁板位移', 0.69, 1.12, 0.01, 0.92)],
  build(g, [travel, drop]) {
    panel(g, 6.42, 3.984)
    const hook = group(g)
    polygon(
      hook,
      steel,
      [
        [-0.868, -0.664],
        [1.524, -0.664],
        [1.524, 0.376],
        [1.135, 0.633],
        [0.911, 0.633],
        [0.911, -0.215],
        [-0.868, -0.215],
      ],
      0.182,
      0.323
    )
    box(hook, paint, -0.937, -0.119, 0.257, 0.224, 1.839, 0.476)
    for (const k of [-1, 1]) stud(hook, -0.94, k * 0.672 - 0.106, 0.496, 0.076)
    const catchPlate = group(g, 0.552, 0, 0.19)
    box(catchPlate, orange, 0, 0.238, 0, 0.479, 0.449, 0.331)
    box(catchPlate, iron, 0, 0.898, 0, 0.437, 1.049, 0.303)
    for (const s of [-1, 1]) box(g, brass, 0.552 + s * 0.414, 1.38, 0.164, 0.269, 0.67, 0.288)
    box(g, dark, 0.942, -0.898, 0.173, 3.21, 0.363, 0.295)
    box(g, iron, 1.887, 0.012, 0.158, 0.533, 1.435, 0.275)
    const flag = box(catchPlate, teal, 0, 0.713, 0.198, 0.271, 0.193, 0.067)
    return rig(
      (t, u) => {
        hook.position.x = travel * (smooth(phase(u, 0, 0.548)) - 1)
        catchPlate.position.y = drop * (1 - smooth(phase(u, 0.579, 0.965)))
      },
      tag('门钩', hook, 1.192, 0.194, 0.38),
      tag('锁止滑板', catchPlate, 0, 0.266, 0.182, -1),
      tag('到位标记', flag, 0, 0, 0.048)
    )
  },
})
