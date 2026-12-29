import {
  PI,
  TAU,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  rodX,
  ring,
  bore,
  disc,
  polygon,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'

export default model({
  refs: [485],
  cat: '风轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能', '农业机械'] },
  title: '水平轴风车',
  type: '迎风 → 横轴转动',
  desc: '风沿轮轴吹来，带有安装角的翼面受到切向推力。所有叶片的安装方向相同，力矩汇集到同一根轴上。',
  detail:
    '旋转到侧视角能看到翼面并不与轮面重合。改变安装角后比较风轮的正面投影。塔架与尾舵保持静止，模型只展示风轮与主轴之间的关系。',
  english: {
    title: 'Horizontal-axis windmill',
    summary:
      'Wind along the shaft pushes on the angled sails. Their matching pitch lets all the sails turn the same shaft.',
    detail:
      'From the side, compare the sail angle with the plane of the wheel. Change the pitch and check the area facing the wind from the front. The tower and tail stay still so you can focus on the rotor and shaft.',
  },
  controls: [range('风翼数量', 3, 7, 1, 4, ' 片'), range('安装角', 9, 43, 1, 27, '°')],
  angle: 21,
  build(g, [n, a]) {
    const h = -2.976
    bench(g, h, 5.891, 4.547)
    post(g, 0, 0, h, -0.446, 1.031, 0.104, 0.411, 0.769)
    disc(g, steel, 0, 0, -1.576, 0.09, 1.521)
    const tail = polygon(
      g,
      brass,
      [
        [-0.521, -0.609],
        [0.783, -0.241],
        [0.783, 0.241],
        [-0.521, 0.609],
      ],
      0,
      0.112
    )
    tail.position.z = -1.875
    tail.rotation.y = -PI / 2
    const p = group(g, 0, 0, 0.761)
    ring(p, dark, 0, 0, 0, 0.383, bore, 0.416)
    for (let j = 0; j < n; j++) {
      const q = group(p)
      q.rotation.z = (j * TAU) / n
      q.rotateX(a * deg)
      rodX(q, steel, 1.316, 0, 0, 0.064, 2.118)
      polygon(
        q,
        j === 0 ? orange : iron,
        [
          [0.718, -0.187],
          [2.447, -0.498],
          [2.447, 0.481],
          [0.718, 0.139],
        ],
        0,
        0.09
      )
      for (let i = 0; i < 5; i++) {
        const x = 0.926 + i * 0.337
        box(q, brass, x, 0, 0.053, 0.04, 0.272 + x * 0.239, 0.029, 0.008)
      }
    }
    return {
      move(t) {
        p.rotation.z = t
      },
      labels: [tag('风翼', p, 1.741, 0, 0.118), tag('尾舵', tail, -0.304, 0.276, 0.069, -1)],
    }
  },
})
