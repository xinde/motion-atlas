import {
  model,
  range,
  group,
  polygon,
  steel,
  box,
  iron,
  disc,
  brass,
  paint,
  orange,
  dark,
  smooth,
  phase,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 94,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['直线 → 直线', '触发 → 启停'],
    purpose: ['锁定与释放', '动力传递'],
    scene: ['手动工具', '机床'],
  },
  title: '快换钻头锁套',
  type: '直线 → 直线',
  desc: '滚珠被套筒压入纵槽，钻头仍能有限轴向移动并传递扭矩。',
  detail:
    '锁球落入封闭的纵槽后，钻柄仍有一段轴向浮动量。拉回锁套，球沿让位槽抬升，钻柄才可越过原有止点。侧面键槽用来表示独立的传扭路径。',
  english: {
    title: 'Slotted tool retention',
    summary: 'A locking ball allows limited axial travel within a closed slot.',
    detail:
      'The shank can float while retained. Sliding the outer sleeve exposes a relief, letting the ball rise and the shank move past the previous stop. A separate key carries torque.',
  },
  keywords: '槽长 套筒行程',
  angle: 46,
  controls: [range('纵槽长度', 0.94, 1.71, 0.01, 1.39), range('套筒行程', 0.64, 1.06, 0.02, 0.88)],
  build(g, [slotLength, slide]) {
    panel(g, 8.525, 3.978)
    const w = slotLength / 2
    const shank = group(g)
    polygon(
      shank,
      steel,
      [
        [-2.864, -0.483],
        [1.734, -0.483],
        [1.734, 0.482],
        [w, 0.482],
        [w, 0.114],
        [-w, 0.114],
        [-w, 0.482],
        [-2.864, 0.482],
      ],
      0.242,
      0.417
    )
    box(shank, iron, -1.324, -0.219, 0.477, 2.263, 0.126, 0.059)
    const ball = disc(g, brass, 0, 0, 0.256, 0.241, 0.41)
    for (const x of [-0.459, 0.459]) box(g, paint, x, 0.735, 0.213, 0.319, 0.437, 0.371)
    const sleeve = group(g)
    polygon(
      sleeve,
      orange,
      [
        [-1.614, 0.978],
        [0.151, 0.978],
        [0.361, 1.292],
        [1.713, 1.292],
        [1.713, 1.526],
        [-1.614, 1.526],
      ],
      0.256,
      0.446
    )
    box(sleeve, dark, 0, 1.627, 0.211, 2.871, 0.197, 0.37)
    box(g, iron, 1.184, -0.792, 0.19, 3.451, 0.546, 0.321)
    return rig(
      (t, u) => {
        const unlock = smooth(phase(u, 0.564, 0.762))
        sleeve.position.x = -slide * unlock
        ball.position.y = 0.576 + 0.39 * smooth(phase(u, 0.752, 0.835))
        shank.position.x =
          (w - 0.295) * sin(2 * PI * smooth(phase(u, 0, 0.563))) - 1.091 * smooth(phase(u, 0.841, 1))
      },
      tag('快换套筒', sleeve, -0.926, 1.313, 0.482, -1),
      tag('锁球', ball, 0, 0, 0.211),
      tag('浮动钻柄', shank, -1.719, 0, 0.467, -1, 1)
    )
  },
})
