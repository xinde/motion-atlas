import {
  PI,
  TAU,
  cos,
  group,
  bench,
  sector,
  ring,
  rodY,
  box,
  tag,
  model,
  range,
  round,
  iron,
  steel,
  dark,
  orange,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { nut, screw } from '../lib/helix.js'

export default model({
  refs: [399],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['张紧', '连接与紧固'], scene: ['起重搬运', '船舶', '手动工具'] },
  title: '双螺母收紧链环',
  type: '螺母转动 → 链环缩短',
  desc: '每个半环一边是螺杆，另一边是活动螺母。两只螺母同时调节，使链环两侧等量缩短。',
  detail:
    '两根螺杆朝相反方向。以同一观察方向计，两边的螺母反向旋转。改变螺距，可以比较同样圈数下的长度变化。示例固定下半环，保留两侧的转动接头。',
  english: {
    title: 'Chain tensioner',
    summary:
      'Each half-link carries a screw and a swivel nut at opposite ends. Turning both nuts shortens the sides equally.',
    detail:
      'The screws point in opposite directions, so the nuts turn opposite ways when viewed from the same end. Change the pitch to compare shortening over the same number of turns. The model fixes the lower half-link and retains both swivel joints.',
  },
  controls: [range('螺距', 0.164, 0.302, 0.002, 0.232), range('行程圈数', 1, 4, 1, 3, ' 圈')],

  build(g, [p, n]) {
    const h = -3.181
    bench(g, h, 4.617, 3.042)
    const top = group(g)
    const nuts = []
    for (const i of [-1, 1]) {
      const p1 = i > 0 ? top : g
      sector(p1, i > 0 ? steel : iron, 0, 1.84 * i, 0, 1.167, 0.736, i < 0 ? PI : 0, i < 0 ? TAU : PI, 0.448)
      const A = gearbox(p1, 0.957 * i)
      rodY(p1, iron, 0.957 * i, 1.577 * i, 0, 0.218, 0.659)
      screw(A, steel, 0, 0, 0, 0.161, 0.248, p, 2.693)
      const rr = gearbox(i < 0 ? top : g, 0.957 * i)
      const N = nut(rr, orange, 0, 0, 0, 0.161, 0.248, p, 0.636, { outer: 0.395 })
      nuts.push([N, i])
      ring(rr, dark, 0, 0, -i * 0.837, 0.339, 0.266, 1.014)
      rodY(i < 0 ? top : g, iron, 0.957 * i, -1.609 * i, 0, 0.281, 0.477)
    }
    box(g, dark, 0, -3.07, 0, 1.595, 0.22, 0.811)
    return {
      move(t) {
        const v = PI * n * (1 + cos(t))
        top.position.y = (v * p) / TAU
        for (const [N, i] of nuts) N.rotation.z = -v * i
      },
      labels: [tag('套筒螺母', nuts[0][0], 0, -0.374, 0.169, -1), tag('上半环', top, 0.413, 2.724, 0.239)],
      metric: '总调节量 ' + round(p * n),
    }
  },
})
