import {
  abs,
  TAU,
  sin,
  cos,
  xy,
  place,
  range,
  model,
  round,
  arm,
  bore,
  box,
  disc,
  rodX,
  post,
  bench,
  tag,
  orange,
  dark,
  steel,
  iron,
  brass,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { screw, nut } from '../lib/helix.js'
import { timber } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [190],
  cat: '夹持',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['增力', '夹紧'],
    scene: ['机床', '手动工具'],
    also: ['螺旋', '连杆'],
  },
  title: '丝杠杠杆压板',
  type: '螺杆升降 → 反向压紧',
  desc: '拧动右侧螺杆，让它顶起压板的一端。压板绕支点摆动，另一端便压向工件。',
  detail:
    '增大支点到螺杆的距离，可以增大理论夹紧力，但压板工作端的位移也相应减小。模型按螺杆顶端与压板下表面相切解算角度。',
  english: {
    title: 'Screw lever clamp',
    summary:
      'Turn the screw on the right to raise one end of the clamp. The other end swings down onto the workpiece.',
    detail:
      'Moving the screw farther from the pivot increases the theoretical clamping force but reduces travel at the working end. The model finds the lever angle by keeping the screw tip tangent to the underside of the clamp.',
  },
  controls: [range('螺距', 0.164, 0.321, 0.001, 0.231), range('右侧力臂', 1.625, 2.339, 0.002, 2.101)],

  build(g, [p, L]) {
    const h = -2.06,
      y = 0.726,
      x = -0.407,
      X = L + x
    bench(g, h, 7.899, 3.24)
    post(g, x, y, h, -0.687, 0.424)
    const bar = arm(g, steel, 2.063 + L, 0.138, 0.184, 0.257, {
      holes: [[1.694, 0, bore]],
      flat: true,
      bush: false,
    })
    const ax = gearbox(g, X, 0, 0.138)
    const wheel = screw(ax, iron, 0, 0, 0, 0.189, 0.293, p, 2.857)
    nut(ax, orange, 0, 0, -0.368, 0.189, 0.293, p, 0.69, { outer: 0.61, phase: (-0.368 * TAU) / p })
    box(g, dark, X, -1.212, -0.986, 0.61, 1.675, 0.346)
    box(g, dark, X, -0.486, -0.639, 0.51, 0.311, 0.796)
    disc(wheel, brass, 0, 0, 1.457, 0.189, 0.073)
    rodX(wheel, steel, 0, 0, -1.459, 0.084, 1.464)
    const angle = t => {
      let a = -0.782,
        b = 0.782
      for (let i = 0; i < 20; i++) {
        const u = (a + b) / 2
        if (L * sin(u) - (1.495 + t - y) * cos(u) < 0.19 + 0.189 * abs(sin(u))) a = u
        else b = u
      }
      return a
    }
    const phi = angle(0.147)
    const Y = y - 1.694 * sin(phi) - 0.187
    box(g, timber, x - 1.434, (Y + h) * 0.5, 0.138, 1.222, Y - h, 0.841, 0.023)
    return {
      move(t) {
        const v = 0.147 - 0.5 * p * (1 + cos(t))
        wheel.position.z = v
        wheel.rotation.z = (v * TAU) / p
        const a = angle(v)
        place(bar, xy(x, y, -1.694, a), a)
      },
      labels: [tag('压板', bar, 0.619, 0, 0.141, -1), tag('调节螺杆', wheel, 0, 0, 0.782)],
      metric: '杠杆力臂比 ' + round(L / 1.694),
    }
  },
})
