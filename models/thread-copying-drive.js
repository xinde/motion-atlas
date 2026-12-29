import {
  TAU,
  sin,
  bench,
  pin,
  bore,
  ring,
  box,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  dark,
  brass,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [109],
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['进给', '动力传递'],
    scene: ['机床', '金属加工'],
    also: ['齿轮'],
  },
  title: '螺纹仿形进给',
  type: '丝杠与齿轮 → 螺距复制',
  desc: '左侧丝杠移动刀架，齿轮同时带动右侧工件。刀架走多远，工件转多少圈，决定了新螺纹的螺距。',
  detail:
    '让右轮的齿数增加，相同步距下工件转得更慢，加工出的螺距就会更大。这里展示切削点的相对运动，略去材料去除和空回间隙。',
  english: {
    title: 'Thread copying drive',
    summary:
      'The left screw feeds the tool as gears rotate the workpiece. Tool travel per workpiece turn sets the new pitch.',
    detail:
      'Add teeth to the right gear. For the same tool feed the workpiece turns more slowly, producing a coarser thread. The model follows relative motion at the cutting point and omits backlash and material removal.',
  },
  controls: [range('母丝杠螺距', 0.23, 0.49, 0.01, 0.34), range('工件轮齿数', 16, 32, 2, 24, ' 齿')],

  build(g, [p, N]) {
    const n = 20,
      D = 2.162,
      x = D / 2,
      h = -2.818
    bench(g, h, 6.135, 3.839)
    const axis = gearbox(g)
    for (const u of [-x, x]) {
      pin(axis, u, 0, h, 2.469, 0.097)
      ring(axis, paint, u, 0, h + 0.264, 0.296, bore, 0.52)
      box(g, iron, u, -0.148, -1.675, 0.212, 5.34, 0.203)
      box(g, dark, u, 2.276, -0.861, 0.269, 0.254, 1.814)
    }
    const L = gear(axis, -x, 0, -1.946, n, (2 * D) / (n + N), orange, { d: 0.326 })
    const R = gear(axis, x, 0, -1.946, N, (2 * D) / (n + N), iron, { d: 0.326 })
    const a = screw(axis, steel, -x, 0, 0.28, 0.178, 0.28, p, 3.659, { h: bore })
    const b = screw(axis, brass, x, 0, 0.28, 0.264, 0.323, (p * N) / n, 3.659, { h: bore, hand: -1 })
    const C = nut(axis, dark, -x, 0, 0.28, 0.178, 0.28, p, 0.604, { outer: 0.504 })
    box(C, iron, 0.92, 0, 0, 1.07, 0.364, 0.402)
    box(C, orange, 1.623, 0, 0, 0.41, 0.126, 0.094)
    return {
      move(t) {
        a.rotation.z = L.rotation.z = TAU * 2.341 * sin(t)
        R.rotation.z = meshAngle(L.rotation.z, n, N)
        b.rotation.z = (-L.rotation.z * n) / N
        C.position.z = 0.28 - (p * L.rotation.z) / TAU
      },
      labels: [tag('母丝杠', a, 0.201, 0, 0.711, -1), tag('进给刀架', C, 1.207, 0, 0.196)],
      metric: '复制螺距 ' + round((p * N) / n, 3),
    }
  },
})
