import {
  model,
  range,
  bench,
  rodY,
  iron,
  glass,
  brass,
  ball,
  orange,
  water,
  ring,
  PI,
  sqrt,
  min,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { visual, pipe, flow, socket } from '../lib/flow.js'

export default model({
  refs: [],
  project: 126,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['流体 → 机械运动', '触发 → 启停'],
    purpose: ['密封', '配气与控流'],
    scene: ['家用电器', '供水与灌溉'],
  },
  title: '洗衣机排水防回流球',
  type: '流体 → 机械运动',
  desc: '水位推动浮球离开或贴紧弯管阀座，切换回流通道。',
  detail:
    '右侧支管液位上升时，浮球沿圆筒上浮并靠近上方锥座。球面与座口接触后，回流通道关闭。液位降低时浮球靠自身重量回落，恢复排水。',
  english: {
    title: 'Floating drain ball',
    summary: 'A floating ball closes a return path as the water rises.',
    detail:
      'Water in the side branch lifts the ball toward the upper seat. Once the spherical surface reaches the seat, the return path closes. The ball drops when the water level falls.',
  },
  keywords: '球体浮力 阀座高度',
  angle: 112,
  controls: [range('相对浮力', 0.68, 1.48, 0.04, 1.16), range('阀座高度', 0.59, 1.37, 0.02, 1.05)],
  build(g, [buoy, seat]) {
    bench(g, -2.279, 5.211, 3.293)
    const x = -0.554,
      R = 0.687
    rodY(g, iron, x, -2.072, 0, 1.09, 0.354)
    washerY(g, glass, x, (seat - 1.939) / 2, 0, 0.902, 0.725, seat + 1.81)
    washerY(g, brass, x, seat, 0, 1.058, 0.444, 0.193)
    washerY(g, iron, x, seat + 0.506, 0, 0.581, 0.448, 0.778)
    const ballValve = ball(g, orange, x, 0, 0, R)
    const waterLevel = visual(rodY(g, water, x, -1.671, 0, 0.706, 0.313))
    const path = [
      [0.382, -1.39, 0],
      [0.967, -1.39, 0],
      [1.542, -1.074, 0],
      [1.626, -0.544, 0],
      [1.626, 0.791, 0],
    ]
    pipe(g, path, 0.367)
    ring(g, brass, 0.503, -1.39, 0, 0.427, 0.354, 0.272).rotation.y = PI / 2
    const stream = flow(g, [[x, seat + 0.844, 0], [x, seat - 0.519, 0], ...path], { count: 10, r: 0.091 })
    socket(g, 1.626, 0.78, 0, 0.367)
    return rig(
      (t, u) => {
        const upper = seat - 0.124 - sqrt(R * R - 0.444 ** 2)
        ballValve.position.y = min(upper, -1.191 + (seat + 1.096) * buoy * u)
        const h = 0.157 + u * (seat + 1.543)
        waterLevel.scale.y = h / 0.313
        waterLevel.position.y = -1.856 + h / 2
        stream(3 * t, ballValve.position.y < upper - 0.034)
      },
      tag('防回流球', ballValve, 0, 0, 0.635, -1),
      tag('阀座', g, x, seat, 0.797),
      tag('排水弯管', g, 1.621, -0.934, 0.319, 1, 1)
    )
  },
})
