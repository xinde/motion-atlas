import { PI, model, range, pick, bench, box, turned, tube, tag, orange, dark, glass } from '../lib/solid.js'
import { flow, pipe, pool, socket, vapor } from '../lib/flow.js'

export default model({
  refs: [475, 476],
  cat: '气动',
  facets: { motion: ['流体 → 流体'], purpose: ['泵送'], scene: ['供水与灌溉', '泵与压缩机'], also: ['水泵'] },
  title: '射流引水泵',
  type: '高速喷流 → 卷吸排水',
  desc: '喷嘴朝排出管喷气，把周围的水卷入混合流。吸水管中的流体不断补进来，泵体内部没有往复零件。',
  detail:
    '金色点代表动力气流，蓝色点代表被引入的水。切换单管和双管，可以看到两种汇流路径。流点沿预定路径移动，不代表实际流量或真空度。',
  english: {
    title: 'Jet pump',
    summary:
      'A gas jet in the discharge pipe entrains water, drawing more up the suction pipe without a piston.',
    detail:
      'Gold dots represent the driving gas and blue dots the induced water flow. Switch between one and two inlets to compare how the streams merge. The dots follow preset paths and give no measure of flow rate or suction pressure.',
    aliases: { 475: 'Single-inlet ejector', 476: 'Twin-inlet steam siphon' },
    keywords: 'steam injector|ejector|siphon',
  },
  controls: [
    pick('吸入口', ['单管侧喷', '双管汇流']),
    range('喷嘴半径', 0.083, 0.185, 0.003, 0.125),
    range('喷流相对速度', 1, 4, 0.1, 2.2, '×'),
  ],
  aliases: { 475: '单管喷射排水泵', 476: '双管蒸汽虹吸泵' },
  presets: { 476: [1, 0.125, 2.2] },
  keywords: '蒸汽喷射 引射器 虹吸',
  build(g, [dual, r, v]) {
    const h = -2.761
    bench(g, h, 5.814, 3.476)
    pool(g, 0, h + 0.788, 0, 5.509, 2.918, 0.696)
    const body = turned(
      g,
      glass,
      0,
      0,
      0,
      [
        [-0.953, dual ? 0.766 : 0.369],
        [-0.724, 0.835],
        [-0.282, 0.849],
        [0.169, 0.642],
        [0.67, 0.347],
        [1.043, 0.29],
        [1.693, 0.417],
        [2.446, 0.477],
      ],
      0.265
    )
    body.rotation.x = -PI / 2
    socket(g, 0, 2.357, 0, 0.48)
    socket(g, 0, 0.921, 0, 0.324, 'y', dark)
    const paths = []
    for (const i of dual ? [-1, 1] : [0]) {
      const x = i * 1.142
      const points = [
        [x, -2.429, 0],
        [x, -1.633, 0],
        [x * 0.869, -1.243, 0],
        [i * 0.483, -0.877, 0],
        [i * 0.301, -0.388, 0],
        [i * 0.201, 0.331, 0.065],
        [0, 1.166, 0.015],
        [0.108 * i, 2.369, 0],
      ]
      paths.push(flow(g, points, { r: 0.057, fill: 0.086, count: 22 }))
      pipe(g, points.slice(0, 4), 0.257)
      socket(g, x, -2.286, 0, 0.269)
    }
    const steam = dual
      ? [
          [2.161, 0.584, 0],
          [1.829, 0.028, 0.44],
          [1.328, -0.427, 0.654],
          [0, -0.436, 0.264],
          [0, -0.048, 0],
        ]
      : [
          [2.326, -0.411, 0.191],
          [1.233, -0.411, 0.175],
          [0.243, -0.411, 0.076],
          [0, -0.278, 0],
          [0, -0.048, 0],
        ]
    tube(g, orange, steam, r + 0.072, true)
    box(g, dark, dual ? 2.121 : 2.236, dual ? -1.114 : -1.511, 0.094, 0.244, dual ? 3.294 : 2.393, 0.329)
    const jet = flow(
      g,
      [
        [0, -0.149, 0],
        [0, 1.147, 0],
        [0, 2.446, 0],
      ],
      { r: r * 0.731, count: 15, m: vapor }
    )
    return {
      move(t) {
        paths.forEach(f => f(t))
        jet(v * t)
      },
      labels: [
        tag('动力喷嘴', g, 0.292, -0.375, 0.213),
        tag('吸水管', g, dual ? -1.142 : 0, -1.619, 0.279, -1),
      ],
    }
  },
})
