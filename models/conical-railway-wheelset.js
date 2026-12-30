import {
  model,
  range,
  bench,
  group,
  rodX,
  steel,
  box,
  iron,
  dark,
  mesh,
  T,
  PI,
  teal,
  orange,
  ball,
  sin,
  atan2,
  tag,
} from '../lib/solid.js'
import { visual } from '../lib/flow.js'
import { laser } from '../lib/assemblies/optics.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 163,
  modern: true,
  cat: '传动轮',
  facets: {
    motion: ['空间复合运动', '旋转 → 旋转'],
    purpose: ['推进与操舵', '平衡与补偿'],
    scene: ['公共交通'],
  },
  title: '锥形踏面轮对',
  type: '空间复合运动',
  desc: '轮对横移后左右有效滚动半径发生差异，比较直线与曲线走行。',
  detail:
    '两只轮子固定在同一根轴上，以相同角速度转动。轮对横移后，一侧接触半径增大，另一侧减小。模型同步微调轮轴倾角以贴近两条平行轨面，色点标出滚动位置。',
  english: {
    title: 'Conical railway wheelset',
    summary: 'A rigid wheelset rolls on two tapered treads.',
    detail:
      'Both wheels turn at one angular speed. A lateral shift increases one contact radius and decreases the other. Axle roll adjusts to the rail heights. Dots indicate the contact locations.',
  },
  keywords: '锥度 横移量',
  angle: 93,
  controls: [range('踏面锥度', 0.04, 0.21, 0.01, 0.14), range('横移量', 0.06, 0.3, 0.01, 0.24)],
  build(g, [slope, offset]) {
    bench(g, -1.783, 7.997, 5.053)
    const axle = group(g)
    rodX(axle, steel, 0, 0, 0, 0.224, 6.323)
    for (const s of [-1, 1]) {
      const x = s * 1.922
      box(g, iron, x, -1.383, 0, 0.186, 0.777, 4.522)
      box(g, dark, x, -1.677, 0, 0.672, 0.163, 4.557)
      const w = mesh(
        axle,
        new T.CylinderGeometry(0.913 - s * slope * 0.614, 0.913 + s * slope * 0.614, 1.228, 60),
        steel,
        x,
        0,
        0
      )
      w.rotation.z = -PI / 2
      rodX(axle, teal, x - s * 0.679, 0, 0, 1.169, 0.112)
      rodX(axle, orange, x + s * 0.626, 0.663, 0, 0.118, 0.066)
      visual(ball(g, laser, x, -0.965, 0.095, 0.104))
    }
    return rig(
      t => {
        const shift = offset * sin(t)
        axle.position.set(shift, -0.038, 0)
        axle.rotation.set(2 * t, 0, atan2(shift * slope, 1.922), 'ZYX')
      },
      tag('刚性轮轴', axle, 0, 0, 0.181),
      tag('锥形踏面', axle, 2.358, 0.577, 0.653),
      tag('钢轨', g, -1.91, -1.001, 1.981, -1, 1)
    )
  },
})
