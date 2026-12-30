import {
  model,
  range,
  tan,
  deg,
  hypot,
  teal,
  iron,
  group,
  box,
  orange,
  steel,
  dark,
  disc,
  brass,
  place,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 141,
  modern: true,
  cat: '输送',
  facets: {
    motion: ['曲线轨迹', '直线 → 直线'],
    purpose: ['升降', '导向与支承'],
    scene: ['公共交通', '建筑与家具'],
  },
  title: '自动扶梯梯级调平',
  type: '曲线轨迹',
  desc: '主轮和副轮沿不同轨道运动，踏步从平面变成阶梯再展平。',
  detail:
    '每个踏步的两只轮子在水平和竖直方向都有固定偏距。副轨按相同偏距平移主轨轮廓，使两轮越过坡段时仍能保持踏面水平。演示截取平台到坡道的过渡段。',
  english: {
    title: 'Escalator step tracks',
    summary: 'Two offset rails keep each tread level as its elevation changes.',
    detail:
      'Each step has two rollers separated in height and fore-aft position. Translating the main track by the same offset preserves tread attitude through the transitions.',
  },
  keywords: '坡度 两轨高差',
  angle: 89,
  controls: [range('梯路坡度', 17, 34, 1, 28, '°'), range('两轨高差', 0.27, 0.57, 0.01, 0.45)],
  build(g, [grade, drop]) {
    panel(g, 10.159, 5.17)
    function elevation(x) {
      return 0.5 * tan(grade * deg) * (hypot(x + 1.974, 0.223) - hypot(x - 1.974, 0.223))
    }
    for (const s of [-1, 1]) {
      const track = ribbon(g, s < 0 ? teal : iron, s < 0 ? 0.127 : 0.812, 0.125, 0.211, 156)
      track.bend(v => {
        const x = 8.691 * (v - 0.5)
        const slope = (elevation(x + 0.001) - elevation(x - 0.001)) / 0.002
        const offset = 0.223 / hypot(1, slope)
        return [x + s * 0.248 + offset * slope, elevation(x) + (s > 0 ? 0 : -drop) - 0.301 - offset]
      })
    }
    const steps = Array.from({ length: 7 }, (_, i) => {
      const o = group(g)
      box(o, i === 3 ? orange : steel, 0, 0.139, 0.993, 0.992, 0.151, 0.915)
      box(o, dark, 0.456, -0.113, 0.925, 0.073, 0.367, 0.816)
      box(o, iron, 0, -drop / 2 - 0.166, 0.49, 0.668, drop + 0.437, 0.276)
      const rollers = [-1, 1].map(s => {
        const y = (s > 0 ? 0 : -drop) - 0.301
        disc(o, brass, s * 0.248, y, s < 0 ? 0.301 : 0.688, 0.076, s < 0 ? 0.068 : 0.113)
        const wheel = group(o, s * 0.248, y, s < 0 ? 0.176 : 0.817)
        disc(wheel, dark, 0, 0, 0, 0.136, 0.118, 28)
        disc(wheel, brass, 0.064, 0, 0.067, 0.034, 0.025, 16)
        return wheel
      })
      return { o, rollers, i }
    })
    return rig(
      (t, u) => {
        for (const { o, rollers, i } of steps) {
          const x = (i - 3) * 1.066 + 1.943 * (u - 0.5)
          place(o, [x, elevation(x)])
          rollers.forEach(w => (w.rotation.z = -x / 0.136))
        }
      },
      tag('水平踏步', steps[3].o, 0, 0.243, 1.413),
      tag('主轨轮', steps[2].rollers[1], 0, 0, 0.114, -1),
      tag('副轨轮', steps[5].rollers[0], 0, 0, 0.114, 1, 1)
    )
  },
})
