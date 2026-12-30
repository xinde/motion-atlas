import {
  model,
  range,
  bench,
  box,
  dark,
  teal,
  orange,
  group,
  steel,
  iron,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { gridSurface, ribbon } from '../lib/assemblies/flexible.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 186,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['曲线轨迹', '柔性变形'],
    purpose: ['密封', '连接与紧固'],
    scene: ['日用器具', '包装设备'],
    also: ['弹性结构'],
  },
  title: '真空收纳袋滑压封口',
  type: '曲线轨迹',
  desc: '滑夹沿双层塑料条移动，通过倒扣形变形成连续密封。',
  detail:
    '剖开滑夹可以看到连续的箭头形凸条和双唇凹槽。滑夹前方两条分离，经过喉口时双唇向外张开，凸条通过后再收拢到颈部。沿长度方向观察连续密封截面。',
  english: {
    title: 'Interlocking profile seal',
    summary: 'A slider presses a continuous barbed profile through a pair of lips.',
    detail:
      'Ahead of the slider the two profiles are separate. As the arrowhead passes the throat the lips open and spring back around the neck, producing a continuous seal.',
  },
  keywords: '倒扣深度 压合间隙',
  angle: 88,
  controls: [range('倒扣深度', 0.11, 0.22, 0.01, 0.17), range('压合间隙', 0.02, 0.08, 0.005, 0.045)],
  build(g, [depth, gap]) {
    bench(g, -1.466, 9.517, 3.481)
    box(g, dark, 0, -0.856, 0, 8.764, 1.162, 0.998)
    const top = gridSurface(g, teal, 185, 13)
    const lips = [-1, 1].map(s => ({ s, o: gridSurface(g, orange, 185, 6) }))
    const slider = group(g)
    for (const s of [-1, 1]) box(slider, steel, 0, 0.452, s * 0.634, 1.169, 2.042, 0.181)
    const cover = ribbon(slider, iron, 0, 0.119, 1.396, 28)
    cover.bend(v => {
      const x = 1.153 * (v - 0.5)
      return [x, 0.731 + gap + 0.742 * smooth(phase(x, -0.674, 0.629))]
    })
    const wing = 0.107 + depth
    return rig(
      (t, u) => {
        const x = (slider.position.x = -3.496 + 6.992 * u)
        const gapAt = q => smooth(phase(q, x - 0.674, x + 0.629))
        const profile = [
          [0.023, 0],
          [0.213, wing],
          [0.313, wing],
          [0.32, 0.081],
          [0.659, 0.081],
          [0.659, 0.487],
          [0.766, 0.487],
          [0.766, -0.487],
          [0.659, -0.487],
          [0.659, -0.081],
          [0.32, -0.081],
          [0.313, -wing],
          [0.213, -wing],
          [0.023, 0],
        ]
        top.reshape((v, w, i, j) => {
          const X = (v - 0.5) * 8.446
          const [h, z] = profile[j]
          return [X, h + gap + 0.742 * gapAt(X) - 0.184, z]
        })
        for (const { s, o } of lips)
          o.reshape((v, w, i, j) => {
            const X = (v - 0.5) * 8.446,
              f = gapAt(X)
            const z =
              0.124 + (0.021 + wing - 0.124) * smooth(phase(f, 0, 0.046)) * (1 - smooth(phase(f, 0.683, 0.965)))
            const [Y, Z] = [
              [-0.253, wing + 0.069],
              [0.333, wing + 0.078],
              [0.337, z],
              [0.27, z],
              [0.251, wing + 0.033],
              [-0.245, wing + 0.038],
              [-0.253, wing + 0.069],
            ][j]
            return [X, Y, Z * s]
          })
      },
      tag('滑压夹', slider, 0, 1.096, 0.284),
      tag('连续凸条', top, -2.117, 0.541, 0, -1),
      tag('密封唇', lips[1].o, 0.539, 0.309, 0.393, 1, 1)
    )
  },
})
