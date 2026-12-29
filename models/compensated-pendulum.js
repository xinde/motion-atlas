import {
  PI,
  deg,
  sin,
  group,
  bench,
  post,
  tag,
  bore,
  ring,
  rodY,
  box,
  tube,
  model,
  pick,
  range,
  orange,
  brass,
  steel,
  iron,
  bright,
  dark,
  glass,
} from '../lib/solid.js'

export default model({
  refs: [316, 317],
  cat: '钟表',
  facets: { motion: ['状态变化 → 位移', '摆动 → 摆动'], purpose: ['平衡与补偿', '计时'], scene: ['钟表'] },
  title: '温度补偿摆',
  type: '温度变化 → 重心补偿',
  desc: '升温会让摆杆伸长。提高摆锤内部的液面，或让两侧配重上移，可以减小有效摆长的变化。',
  detail:
    '滑动温度参数，对照摆杆末端和液面或小砝码的位置。图 316 的水银柱用银色表示，图 317 用复合条带弯曲产生补偿。示例放大了微小位移，用于展示方向关系。',
  english: {
    title: 'Compensated pendulum',
    summary:
      'Heat lengthens the pendulum rod. A rising liquid column or a pair of rising weights offsets the change.',
    detail:
      'Adjust the temperature and compare the rod tip with the liquid level or weights. Figure 316 shows mercury in silver. In figure 317, bending composite strips raise the weights. The model magnifies these small shifts to show how they stabilize the effective length.',
    aliases: { 316: 'Liquid compensation', 317: 'Gridiron pendulum' },
  },
  controls: [
    pick('补偿件', ['液柱', '双金属片']),
    range('温度变化', -20, 40, 1, 15, ' °C'),
    range('摆幅', 7, 32, 1, 15, '°'),
  ],
  aliases: { 316: '液柱补偿摆', 317: '复合杆补偿摆' },
  presets: { 317: [1, 24, 14] },
  build(g, [k, temp, a]) {
    const h = -3.01,
      y = 2.42,
      d = temp * 0.0046,
      L = 3.128 + d
    bench(g, h, 4.936, 3.464)
    post(g, 0, y, h, -1.107, 0.879)
    const p = group(g, 0, y, 0.226)
    ring(p, dark, 0, 0, 0, 0.246, bore, 0.234)
    rodY(p, bright, 0, -L / 2, 0, 0.064, L - 0.314)
    if (k) {
      rodY(p, brass, 0, -L - 0.508, 0, 0.631, 1.458)
      for (const [i, m] of [iron, brass].entries()) {
        const pts = Array.from({ length: 45 }, (_, j) => {
          const x = 1.59 * (j / 22 - 1)
          return [x, -L + 0.392 + d * x * x * 0.781 + 0.07 * i, 0]
        })
        tube(p, m, pts, 0.044)
      }
      for (const i of [-1, 1]) box(p, orange, i * 1.591, -L + 0.436 + d * 1.974, 0, 0.423, 0.479, 0.507)
    } else {
      ring(p, glass, 0, -L + 0.073, 0, 0.621, 0.571, 2.436, 0.014).rotation.x = PI / 2
      rodY(p, dark, 0, -L + 0.981, 0, 0.651, 0.136)
      rodY(p, dark, 0, -L - 1.122, 0, 0.65, 0.14)
      const H = 1.249 + 2 * d
      rodY(p, steel, 0, -L - 1.051 + H / 2, 0, 0.555, H)
      rodY(p, orange, 0, -L - 1.051 + H, 0, 0.57, 0.064)
    }
    return {
      move(t) {
        p.rotation.z = a * deg * sin(t)
      },
      labels: [
        tag('摆杆', p, 0, -0.991, 0, -1),
        tag(k ? '配重' : '液面', p, k ? 1.581 : 0, k ? -L + 0.452 + d * 2 : -L + 0.197 + 2 * d, 0.371),
      ],
    }
  },
})
