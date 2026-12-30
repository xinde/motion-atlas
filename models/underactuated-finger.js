import {
  model,
  range,
  disc,
  teal,
  steel,
  orange,
  brass,
  bright,
  iron,
  angle,
  asin,
  min,
  dist,
  TAU,
  mix,
  smooth,
  phase,
  place,
  xy,
  PI,
  floor,
  tag,
} from '../lib/solid.js'
import { panel, stud, blade, drum, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 85,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['摆动 → 直线', '空间复合运动'],
    purpose: ['夹紧', '导向与支承'],
    scene: ['机器人'],
    also: ['索传动'],
  },
  title: '欠驱动自适应手指',
  type: '摆动 → 直线',
  desc: '单根腱索拉动多个指节，一个指节碰到物体后其他指节继续闭合。',
  detail:
    '指根先向圆柱靠拢。每节接近圆柱时，用切线方向限制进一步转动，剩余牵引量传给下一节。可以改变圆柱半径，比较指尖最终包络和接触顺序。',
  english: {
    title: 'Underactuated finger',
    summary: 'One tendon curls a finger around objects of different sizes.',
    detail:
      'A tangent constraint stops each segment at the cylinder. Further tendon travel curls the remaining joints. Adjust the radius to compare the order of contact and final grasp.',
  },
  keywords: '物体半径 腱索行程',
  angle: 139,
  controls: [range('物体半径', 0.52, 0.97, 0.01, 0.74), range('腱索收紧量', 0.6, 1, 0.02, 0.96)],
  build(g, [radius, pull]) {
    panel(g, 7.841, 6.574)
    const object = [0.052, -0.47],
      base = [-1.825, -1.069]
    disc(g, teal, ...object, 0.423, radius, 0.792)
    stud(g, ...object, 0.839, 0.158)
    const lengths = [2.073, 1.23, 0.913]
    const bones = lengths.map((L, i) => {
      const o = blade(g, i === 1 ? steel : orange, 0, 0, 0.143 + i * 0.263, L, 0.256, 0.218, false)
      disc(o, brass, 0, 0, 0.144, 0.117, 0.071)
      stud(o, L, 0, 0.083, 0.085)
      return o
    })
    const line = cord(g, bright, 0.023, 48, 6)
    drum(g, iron, -2.899, -1.618, 0.158, 0.522, 0.284)
    disc(g, brass, -2.899, -1.618, 0.602, 0.13, 0.556)
    return rig(
      (t, u) => {
        let p = base,
          a = 1.524
        const joints = [[-2.899, -1.618, 0.911]]
        bones.forEach((o, i) => {
          const limit = angle(p, object) + asin(min(1, (radius + 0.161) / dist(p, object)))
          const alpha = limit + TAU * Math.round((a - limit) / TAU)
          a = mix(a, min(a, alpha), smooth(phase(u * pull, 0.286 * i, 0.317 + 0.291 * i)))
          place(o, p, a)
          joints.push([...xy(...p, 0.079, a - PI / 2), 0.918])
          p = xy(...p, lengths[i], a)
        })
        joints.push([...p, 0.918])
        line.setPath(v => {
          const k = min(3, floor(4 * v))
          return joints[k].map((x, j) => mix(x, joints[k + 1][j], 4 * v - k))
        })
      },
      tag('近端指节', bones[0], 0.558, 0, 0.12, -1),
      tag('末端指节', bones[2], 0.506, 0, 0.12),
      tag('抓取物', g, 0.232, -0.685, 0.867, 1, 1)
    )
  },
})
