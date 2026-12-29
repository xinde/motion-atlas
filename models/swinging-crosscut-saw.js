import {
  PI,
  sin,
  xy,
  place,
  group,
  pin,
  disc,
  ring,
  box,
  tag,
  range,
  round,
  model,
  steel,
  brass,
  orange,
  dark,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { gantry } from '../lib/hoist.js'
import { blade, wood } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [378],
  cat: '加工',
  facets: {
    motion: ['摆动 → 直线'],
    purpose: ['切削与成形', '往复驱动'],
    scene: ['木工', '手动工具'],
    also: ['连杆'],
  },
  title: '摆动式横锯',
  type: '摆杆运动 → 锯片往复',
  desc: '两根吊杆让锯框近似水平地来回移动，靠摆动反复锯过下方工件。',
  detail:
    '吊杆摆到最低点时，锯片离工件最近。这里用等长吊杆演示摇摆锯框的轨迹，锯片与圆木之间保留观察间隙，省略原图的配重、绳组和材料移除。',
  english: {
    title: 'Swinging crosscut saw',
    summary:
      'Two hanging links carry the saw frame almost horizontally back and forth across the workpiece below.',
    detail:
      'The blade comes closest to the work at the bottom of the swing. Equal links show the path of the frame. A gap separates blade and log for clarity. The model omits the counterweight, tackle and cutting action.',
  },
  controls: [range('摆幅', 8, 26, 1, 18, '°'), range('吊杆长度', 2.044, 3.628, 0.003, 2.941)],

  build(g, [a, L]) {
    const Y = 1.274,
      h = Y - L - 1.929
    gantry(g, 7.134, Y + 0.364, h, 3.759, -1.328)
    const carriage = group(g)
    const links = [-1, 1].map(i => {
      const x = i * 1.688
      box(g, iron, x, Y + 0.099, -1.091, 0.316, 0.557, 0.629)
      pin(g, x, Y, -1.038, 0.686)
      const link = connecting(g, orange, L, 0.312)
      pin(carriage, x, 0, -0.352, 0.496)
      box(carriage, dark, x, -0.261, 0, 0.193, 0.731, 0.143)
      return { x, link }
    })
    box(carriage, steel, 0, 0, -0.145, 3.62, 0.166, 0.165)
    blade(carriage, 3.547, 0.192, 0).position.set(-1.766, -0.621, 0)
    disc(g, wood, 0, h + 0.571, 0, 0.566, 2.331)
    for (const r of [0.18, 0.36]) ring(g, brass, 0, h + 0.571, 1.171, r, r - 0.023, 0.014, 0.005)
    return {
      move(t) {
        const v = -PI / 2 + ((a * PI) / 180) * sin(t)
        links.forEach(({ x, link }) => place(link, [x, Y], v))
        place(carriage, xy(0, Y, L, v))
      },
      labels: [tag('摆杆', links[0].link, 1.455, 0, 0.084, -1), tag('锯片', carriage, 0.853, -0.516, 0.047)],
      metric: '横向行程 ' + round(2 * L * sin((a * PI) / 180)),
    }
  },
})
