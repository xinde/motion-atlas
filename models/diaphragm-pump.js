import {
  PI,
  sin,
  cos,
  max,
  model,
  range,
  group,
  box,
  rodY,
  rodX,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { barrel, checkValve, bandY, diaphragm } from '../lib/pumps.js'
import { flow, pipe } from '../lib/flow.js'
import { foundation, intake } from '../lib/assemblies/pump-inlet.js'

export default model({
  refs: [454],
  cat: '水泵',
  facets: { motion: ['机械运动 → 流体'], purpose: ['泵送'], scene: ['供水与灌溉', '泵与压缩机'] },
  title: '隔膜压水泵',
  type: '柔性变形 → 吸水排水',
  desc: '圆形隔膜的边缘固定，中心随推杆上下起伏。膜片把驱动件隔在水腔外，腔内体积改变时两只阀门交替打开。',
  detail:
    '观察橙色膜片。中间被推杆带动，外圈始终留在夹紧环处。这里用光滑曲面近似弹性挠曲，展示泵腔变化，不计算膜片的应力。',
  english: {
    title: 'Diaphragm pump',
    summary:
      'A diaphragm separates drive and water. As the center flexes up and down, the two valves open in turn.',
    detail:
      'Watch the orange diaphragm. The pushrod moves its center while the clamping ring holds its rim. A smooth curve approximates the flexing that changes the pump volume. The model omits stresses in the diaphragm.',
  },
  controls: [range('中心挠度', 0.165, 0.507, 0.003, 0.384), range('夹环半径', 0.915, 1.452, 0.003, 1.212)],

  build(g, [a, r]) {
    const h = -2.456
    foundation(g, h, 5.965)
    barrel(g, 0, -0.631, 0, r, 1.239)
    const skin = diaphragm(g, 0, 0, 0, r, orange, 0.17)
    bandY(g, steel, 0, 0, 0, r + 0.148, r + 0.001, 0.136)
    const p = group(g)
    disc(p, brass, 0, 0, 0, 0.169, 0.145, 56).rotation.x = -PI / 2
    rodY(p, bright, 0, 0.994, 0, 0.086, 2.037)
    rodX(p, dark, 0, 1.999, 0, 0.139, 0.821)
    bandY(g, dark, 0, 1.028, 0, 0.262, 0.098, 0.261)
    box(g, paint, 0, 0.501, -r - 0.206, 0.254, 1.308, 0.249)
    box(g, iron, 0, 1.046, -r * 0.5 - 0.202, 0.195, 0.157, r + 0.081)
    const inlet = checkValve(g, 0, -1.246, 0, 0.167, r + 0.125)
    const stream = intake(g, 0, -1.246, h)
    const pipepath = [
      [r, -0.895, 0],
      [1.842, -0.896, 0],
      [2.124, -0.774, 0],
      [2.13, -0.443, 0],
      [2.13, 0.947, 0],
    ]
    pipe(g, pipepath, 0.189)
    const jet = flow(g, pipepath, { count: 12 })
    const out = checkValve(g, 2.132, -0.253, 0, 0.142, 0.263)
    return {
      move(t) {
        const v = a * sin(t),
          w = Math.tanh(5 * cos(t))
        p.position.y = v
        skin.lift(v)
        inlet.lift(max(w, 0))
        out.lift(max(-w, 0))
        stream(3 * t, w > 0.019)
        jet(3 * t, w < -0.019)
      },
      labels: [tag('柔性膜片', skin, -r * 0.873, 0.041, 0.448, -1), tag('排出阀', out, 0, 0.071, 0.149)],
    }
  },
})
