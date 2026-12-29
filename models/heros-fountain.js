import {
  TAU,
  sin,
  cos,
  mod,
  clamp,
  smooth,
  model,
  range,
  bench,
  rodY,
  tag,
  brass,
  dark,
  steel,
  iron,
  glass,
  water,
} from '../lib/solid.js'
import { flow, socket, visual, pipe } from '../lib/flow.js'
import { bandY } from '../lib/pumps.js'

export default model({
  refs: [464],
  cat: '水力',
  facets: {
    motion: ['流体 → 流体'],
    purpose: ['配气与控流', '泵送'],
    scene: ['教学演示', '供水与灌溉'],
    also: ['气动'],
  },
  title: '希罗喷泉',
  type: '水位差 → 空气传压喷水',
  desc: '上盘的水沿右管流到底瓶，压缩空气。空气经另一根管子进入中瓶，把水挤进中央喷管。',
  detail:
    '右侧下水管与左侧通气管承担不同作用。中瓶水位逐渐下降，能量来自水的重力势能。中瓶排空后喷泉停止，演示末段回到加水状态以便重复观察。',
  english: {
    title: 'Hero’s fountain',
    summary:
      'Water falls from the basin into the bottom jar, compressing air that forces water from the middle jar up the jet.',
    detail:
      'Trace the water down the right pipe and the air up the left one. The falling water supplies the energy. As the middle vessel empties the fountain stops. The last part of the cycle resets the water levels for another demonstration.',
  },
  controls: [range('初始储水量', 42, 83, 1, 68, '%'), range('容器半径', 0.869, 1.391, 0.003, 1.166)],
  angle: 135,
  build(g, [v, r]) {
    const h = -2.638
    bench(g, h, 4.831, 3.814)
    const layers = []
    for (const Y of [-1.746, 0.022]) {
      bandY(g, glass, 0, Y, 0, r, r - 0.031, 1.469)
      for (const i of [-1, 1]) {
        rodY(g, steel, 0, Y + i * 0.729, 0, r + 0.063, 0.107)
        bandY(g, dark, 0, Y + i * 0.674, 0, r + 0.076, r, 0.096)
      }
      layers.push(visual(rodY(g, water, 0, Y, 0, r - 0.047, 1)))
    }
    rodY(g, dark, 0, h + 0.079, 0, r + 0.161, 0.158)
    for (const i of [-1, 1]) rodY(g, iron, i * r, 0.058, -0.539, 0.099, 3.282)
    rodY(g, brass, 0, 1.516, 0, r + 0.197, 0.101)
    bandY(g, steel, 0, 1.714, 0, r + 0.216, r + 0.144, 0.439)
    visual(rodY(g, water, 0, 1.687, 0, r + 0.14, 0.219))
    const x = 0.664 * r
    const fill = [
      [x, 1.675, 0],
      [r + 0.481, 1.395, 0],
      [r + 0.499, -1.662, 0],
      [0.879 * r, -1.995, 0],
    ]
    const air = [
      [-x, -1.224, 0],
      [-r - 0.268, -0.947, 0],
      [-r - 0.219, 0.392, 0],
      [-x, 0.534, 0],
    ]
    const duct = [
      [0, -0.479, 0],
      [0, 0.467, 0],
      [0, 2.177, 0],
    ]
    const streams = [fill, air, duct].map((pts, j) => {
      pipe(g, pts, 0.118, glass)
      return flow(g, pts, { count: 11, r: 0.046, fill: j === 1 ? 0 : 0.061 })
    })
    socket(g, 0, 2.179, 0, 0.123)
    const sprays = Array.from({ length: 7 }, (_, i) =>
      flow(
        g,
        u => [
          u * 0.824 * cos((TAU * i) / 7),
          2.21 + 3.214 * u * (1 - u) - 0.463 * u,
          0.824 * u * sin((TAU * i) / 7),
        ],
        { count: 10, r: 0.032 }
      )
    )
    return {
      move(t) {
        const q = mod(t) / TAU,
          u = clamp(q / 0.851, 0, 1) - smooth(clamp((q - 0.89) / 0.11, 0, 1))
        layers.forEach((o, i) => {
          o.scale.y = 0.099 + v * 0.0128 * (i ? 1 - u : u)
          o.position.y = (i ? -0.634 : -2.407) + o.scale.y / 2
        })
        for (const f of [...streams, ...sprays]) f(t * 3, q < 0.851)
      },
      labels: [tag('储水瓶', g, -r, 0.334, 0.191, -1), tag('下水管', g, r + 0.498, 0.119, 0.084)],
    }
  },
})
