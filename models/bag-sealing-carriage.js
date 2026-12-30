import {
  model,
  range,
  dark,
  box,
  teal,
  orange,
  glass,
  mix,
  smooth,
  phase,
  TAU,
  cos,
  abs,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, frame, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 30,
  modern: true,
  cat: '输送',
  facets: { motion: ['直线 → 直线'], purpose: ['夹紧', '密封'], scene: ['日用器具', '包装设备'] },
  title: '自动垃圾桶封袋框',
  type: '直线 → 直线',
  desc: '两组收拢杆依序将袋口聚到一处，压合后退回。',
  detail:
    '第一组横杆收拢袋口，另一组纵杆稍后从两侧夹紧。薄膜沿周边起皱，最后夹缝保留薄膜厚度。演示的是收口次序，未模拟加热和熔接。',
  english: {
    title: 'Bag sealing carriage',
    summary: 'Two pairs of jaws gather a bin liner in sequence.',
    detail:
      'Horizontal bars approach first. Side jaws follow, leaving space for the gathered film. Wrinkles show the mouth collapsing. Heating and welding are omitted.',
  },
  keywords: '框宽 两组相位差',
  angle: 104,
  controls: [range('框宽', 3.8, 5.8, 0.1, 4.9), range('交叠相位差', 0.12, 0.49, 0.01, 0.31)],
  build(g, [width, delay]) {
    panel(g, width + 1.167, 4.971)
    frame(g, dark, 0, 0, 0.165, width + 0.757, 4.533, 0.242, 0.303)
    const rails = [],
      press = []
    for (const s of [-1, 1]) {
      const rail = box(g, teal, 0, 0, 0.124, width + 0.191, 0.235, 0.208)
      rails.push([rail, s])
      const jaw = box(g, orange, 0, 0, 0.357, 0.216, 4.041, 0.211)
      press.push([jaw, s])
    }
    const film = gridSurface(g, glass, 17, 96)
    const seam = gridSurface(g, ceramic, 1, 96)
    return rig(
      (t, u) => {
        const x = mix(width / 2 - 0.171, 0.279, smooth(phase(u, delay, 0.975)))
        const y = mix(1.811, 0.246, smooth(phase(u, 0, 0.486)))
        rails.forEach(([o, s]) => (o.position.y = y * s))
        press.forEach(([o, s]) => (o.position.x = x * s))
        function loop(a) {
          const v = TAU * a
          return [Math.sign(cos(v)) * abs(cos(v)) ** 0.4, Math.sign(sin(v)) * abs(sin(v)) ** 0.4, cos(18 * v)]
        }
        film.reshape((v, a) => {
          const [c, s, w] = loop(a)
          return [
            mix(x - 0.146, width / 2 - 0.186, v) * c,
            mix(y - 0.162, 1.745, v) * s,
            0.51 + (0.635 + 0.111 * w * u) * v,
          ]
        })
        seam.reshape((v, a) => {
          const [c, s] = loop(a)
          return [(x - 0.132) * c, (y - 0.148) * s, 0.478 + v * 0.027]
        })
      },
      tag('横向收口杆', rails[1][0], -0.641, 0, 0.126, -1),
      tag('封口夹', press[1][0], 0, -0.618, 0.118),
      tag('袋口', seam, 0.081, 0.082, 0.53)
    )
  },
})
