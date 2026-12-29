import {
  PI,
  cos,
  asin,
  max,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ball,
  rodY,
  rodX,
  ring,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  glass,
} from '../lib/solid.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [478],
  cat: '配气',
  facets: {
    motion: ['状态变化 → 位移', '触发 → 启停'],
    purpose: ['配气与控流'],
    scene: ['管道系统', '发动机'],
  },
  title: '管胀式疏水阀',
  type: '管长变化 → 出口开闭',
  desc: '固定端不动，受热的长管朝塞头伸长，直到端口关闭。冷凝水使管子缩短，水便从球腔下方排走。',
  detail:
    '用滑杆观察塞头与管口的间隙。右侧配重把塞头压向限位，改变限位位置会改变冷态开度。为了便于观察，热膨胀量经过放大。',
  english: {
    title: 'Expansion pipe trap',
    summary:
      'Heat lengthens a pipe toward a plug until the outlet shuts. Condensate cools the pipe and drains below the chamber.',
    detail:
      'The far end of the pipe stays fixed. Move the slider to inspect the gap at the plug. The weight on the right presses the plug toward a stop. Adjust the stop to change the cold opening. Thermal expansion is exaggerated for clarity.',
  },
  controls: [range('冷态间隙', 0.176, 0.563, 0.003, 0.398), range('热胀量', 0.239, 0.689, 0.003, 0.545)],

  build(g, [gap, d]) {
    const h = -1.828
    bench(g, h, 7.756, 3.53)
    const C = 0.646,
      x = -3.107
    ball(g, glass, C, 0, 0, 1.091)
    rodY(g, iron, C, h + 0.473, 0, 0.257, 0.946)
    for (const X of [x + 0.316, 2.008]) {
      box(g, dark, X, (h - 0.296) / 2, 0, 0.394, -0.296 - h, 0.472)
      ring(g, steel, X, 0, 0, 0.404, 0.26, 0.459).rotation.y = PI / 2
    }
    const line = ring(g, orange, x, 0, 0, 0.227, 0.144, 1)
    line.rotation.y = PI / 2
    const rod = rodX(g, iron, 1.407, 0, 0, 0.147, 1)
    const plug = disc(g, brass, C, 0, 0, 0.299, 0.136)
    plug.rotation.y = PI / 2
    post(g, 2.576, 0.765, h, -0.714, 0.516)
    const rocker = group(g, 2.576, 0.765, 0.238)
    arm(rocker, steel, 0.794, 0, 0.177, 0.136, { bush: false, holes: [[0, 0, bore]] }).rotation.z = -PI / 2
    arm(rocker, dark, 0.715, 0, 0.186, 0.159, { holes: [[0, 0, bore]] })
    ball(rocker, brass, 0.747, 0, 0, 0.235)
    const drain = flow(
      g,
      [
        [C - 0.327, 0, 0],
        [C, -0.277, 0.072],
        [C, -1.521, 0.277],
      ],
      { count: 9 }
    )
    return {
      move(t) {
        const dx = (d * (1 - cos(t))) / 2,
          end = C - gap + dx,
          X = max(C, end)
        line.scale.z = end - x
        line.position.x = (x + end) * 0.5
        plug.position.x = X + 0.077
        rod.position.x = (X + 2.651) / 2
        rod.scale.z = 2.329 - X
        rocker.rotation.z = asin((X - C) / 0.794)
        drain(3 * t, end < C - 0.025)
      },
      labels: [tag('膨胀管', line, 0, 0, 0, -1), tag('塞头', plug, 0, 0.246, 0.067)],
    }
  },
})
