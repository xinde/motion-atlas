import {
  PI,
  TAU,
  model,
  range,
  pick,
  group,
  bench,
  box,
  ball,
  rodY,
  ring,
  turned,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
} from '../lib/solid.js'
import { flow, pool, socket, bubbles, vapor } from '../lib/flow.js'

export default model({
  refs: [438, 474],
  cat: '水轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能', '教学演示'] },
  title: '反作用式转子',
  type: '切向喷流 → 反向旋转',
  desc: '弯管末端沿切向喷出介质，喷管和中心转子便向相反方向转动。水力反击器和汽转球利用了同一原理。',
  detail:
    '沿旋转轴观察喷流方向。水力工况从漏斗进水，立轴经横臂向外喷水。汽转球把介质沿轴线引到球内，喷流经弯嘴离开。转速为演示值，喷流轨迹用于指示方向。',
  english: {
    title: 'Reaction rotor',
    summary:
      'Tangential jets turn the rotor the opposite way. The water mill and the steam sphere use the same principle.',
    detail:
      'Look along the shaft to see the direction of the jets. In the mill, water enters the funnel and flows down the shaft to the arms. In the steam sphere, vapor enters axially and leaves through bent nozzles. The speed is illustrative and the jet paths show direction.',
    aliases: { 438: 'Barker’s mill', 474: 'Hero’s aeolipile' },
    keywords: 'steam|reaction wheel|water jet',
  },
  controls: [
    pick('装配', ['立轴喷水', '卧轴汽转球']),
    range('喷臂数量', 2, 6, 1, 4, ' 支'),
    range('喷臂半径', 1.43, 2.09, 0.01, 1.8),
  ],
  presets: { 474: [1, 2, 1.77] },
  aliases: { 438: '巴克反作用水磨', 474: '希罗汽转球' },
  keywords: '蒸汽 反冲 反力 喷水',
  build(g, [steam, n, R]) {
    const h = steam ? -3.439 : -1.435
    bench(g, h, 6.241, steam ? 3.989 : 5.729)
    const frame = group(g),
      p = group(frame)
    const streams = []
    if (steam) {
      const boiler = turned(
        g,
        iron,
        0,
        h,
        0,
        [
          [0, 0.958],
          [0.151, 1.036],
          [0.378, 1.221],
          [0.633, 1.199],
          [0.899, 0.968],
          [0.959, 0.556],
        ],
        0.084
      )
      boiler.rotation.x = -PI / 2
      ring(g, brass, 0, h + 0.884, 0, 1.045, 0.497, 0.136).rotation.x = -PI / 2
      for (const i of [-1, 1]) {
        tube(
          g,
          bright,
          [
            [0, h + 0.932, i * 0.462],
            [0, -2.137, i * 1.414],
            [0, -0.304, i * 1.414],
            [0, 0, i * 1.24],
            [0, 0, i * 0.979],
          ],
          0.084
        )
        disc(g, dark, 0, 0, i * 1.014, 0.134, 0.316)
      }
      ball(p, orange, 0, 0, 0, 0.848)
      ring(p, brass, 0, 0, 0, 0.879, 0.821, 0.141)
      for (const i of [-1, 1]) ring(p, dark, 0, 0, i * 0.853, 0.256, 0.147, 0.266)
    } else {
      frame.rotation.x = -PI / 2
      pool(g, 0, h + 0.461, 0, 5.907, 5.421, 0.366)
      rodY(g, dark, 0, h + 0.513, 0, 0.356, 1.026)
      disc(frame, bright, 0, 0, -0.188, 0.109, 0.676)
      turned(
        p,
        orange,
        0,
        0,
        0.721,
        [
          [-1.098, 0.221],
          [-0.836, 0.248],
          [-0.397, 0.248],
          [-0.241, 0.195],
          [0.874, 0.195],
          [1.178, 0.251],
          [1.674, 0.742],
        ],
        0.143
      )
      ring(frame, dark, 0, 0, 1.546, 0.362, 0.225, 0.212)
      box(g, iron, -1.491, 1.543, 0, 2.41, 0.189, 0.317)
      box(g, dark, -2.721, (h + 1.635) / 2, 0, 0.245, 1.635 - h, 0.267)
      streams.push(
        flow(
          g,
          [
            [0.743, 3.126, 0],
            [0.158, 2.612, 0],
            [0, 1.819, 0],
          ],
          { fill: 0.09, count: 9 }
        )
      )
    }
    for (let i = 0; i < n; i++) {
      const a = group(p)
      a.rotation.z = (TAU * i) / n
      tube(
        a,
        steel,
        [
          [steam ? 0.825 : 0.207, 0, 0],
          [R - 0.192, 0, 0],
          [R, -0.084, 0],
          [R, -0.407, 0],
        ],
        0.086
      )
      socket(a, R, -0.377, 0, 0.101)
      streams.push(
        flow(a, u => [R + u * 0.112, -0.442 - 1.097 * u, steam ? 0 : -u * u], {
          m: steam ? vapor : bubbles,
          count: 8,
          r: 0.056,
        })
      )
    }
    return {
      move(t) {
        p.rotation.z = t
        streams.forEach(j => j(4 * t))
      },
      labels: [
        tag(steam ? '汽转球' : '进水漏斗', p, 0, 0, steam ? 0.86 : 2.331, -1),
        tag('弯喷管', p, R, -0.379, 0.066),
      ],
    }
  },
})
