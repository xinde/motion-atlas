import {
  T,
  PI,
  TAU,
  sin,
  model,
  range,
  round,
  bench,
  box,
  disc,
  rodX,
  ball,
  tag,
  orange,
  iron,
  bright,
  dark,
  steel,
  brass,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [112],
  cat: '螺旋',
  facets: { motion: ['直线 → 旋转'], purpose: ['换向', '切削与成形'], scene: ['手动工具', '木工'] },
  title: '推拉螺旋钻',
  type: '手部推拉 → 钻轴正反转',
  desc: '把手柄推下再提起。螺旋槽限制手柄与钻轴的相对位移，迫使钻轴交替旋转。',
  detail:
    '将螺距调小，同一次推拉就能使钻头多转几圈。顶端的轴承帽保持静止。与丝杠进给比较，输入与输出在这里交换了角色。',
  english: {
    title: 'Push drill',
    summary:
      'Push the handle down and pull it up. The spiral groove forces the drill spindle to reverse with each stroke.',
    detail:
      'A smaller pitch gives more turns of the bit for the same push and pull. The bearing cap on top stays still. Compare this with a lead screw feed, where rotation is the input and linear travel is the output.',
  },
  controls: [range('螺距', 0.511, 0.991, 0.01, 0.751), range('推拉行程', 0.837, 2.117, 0.01, 1.647)],

  build(g, [p, h]) {
    bench(g, -3.134, 4.143)
    const ax = gearbox(g),
      shaft = screw(ax, steel, 0, 0, 0, 0.152, 0.268, p, 3.87)
    disc(shaft, iron, 0, 0, -2.199, 0.161, 0.579)
    const bit = new T.ConeGeometry(0.185, 0.609, 24)
    bit.rotateX(-PI / 2)
    const tip = new T.Mesh(bit, bright)
    tip.position.z = -2.781
    shaft.add(tip)
    disc(shaft, brass, 0.156, 0, -2.159, 0.04, 0.559, 12)
    const handle = nut(ax, orange, 0, 0, 0, 0.152, 0.268, p, 0.769, { outer: 0.556 })
    for (const s of [-1, 1]) {
      rodX(handle, dark, s * 0.815, 0, 0, 0.133, 0.761)
      ball(handle, orange, s * 1.238, 0, 0, 0.191)
    }
    disc(ax, dark, 0, 0, 2.066, 0.546, 0.219)
    box(g, paint, -1.627, -0.534, -0.554, 0.221, 5.188, 0.23)
    box(g, iron, -0.815, 2.066, -0.442, 1.844, 0.192, 0.45)
    return {
      move(t) {
        handle.position.z = (sin(t) * h) / 2
        shaft.rotation.z = (-TAU * handle.position.z) / p
      },
      labels: [tag('推柄', handle, 0.937, 0, 0, 1), tag('钻头', shaft, 0, -0.135, -2.563, -1, 1)],
      metric: '单程转动 ' + round(h / p) + ' 圈',
    }
  },
})
