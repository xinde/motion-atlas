import {
  TAU,
  model,
  pick,
  range,
  round,
  group,
  bench,
  post,
  box,
  ring,
  pulley,
  tag,
  orange,
  iron,
  steel,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [376, 377],
  cat: '传动轮',
  facets: { motion: ['直线 → 旋转'], purpose: ['动力转换', '动力传递'], scene: ['农业机械', '起重搬运'] },
  title: '踏轮动力机构',
  type: '交替踏压 → 持续旋转',
  desc: '踏板布置在鼓轮内侧或外侧，作用在偏离轴线位置的向下力使轮子旋转。',
  detail:
    '比较两种踏板位置。从侧面看，踏板把压力传到轮缘，再把转矩传给轴。模型只保留踏轮机构，省略原图的人、动物和外围传动。',
  english: {
    title: 'Treadwheel',
    summary:
      'Steps line the inside or outside of the drum. A downward force applied off the shaft axis turns the wheel.',
    detail:
      'Switch between the two step layouts. From the side, follow the force from a step to the rim and the resulting torque to the shaft. The model leaves out the people, animals and surrounding transmission in the book.',
    aliases: { 376: 'Internal treadwheel', 377: 'External treadwheel' },
  },
  controls: [pick('踏板面', ['轮内', '轮外']), range('踏板数', 10, 26, 1, 18, ' 块')],
  aliases: { 376: '内踏轮', 377: '外踏轮' },
  presets: { 377: [1, 14] },
  build(g, [k, n]) {
    const r = 1.969,
      h = -2.633
    bench(g, h, 5.323, 4.398)
    post(g, 0, 0, h, -1.839, 1.517)
    const drum = group(g)
    pulley(drum, 0, 0, -1.094, r, iron, 0.231, 6)
    ring(drum, dark, 0, 0, 1.119, r, r - 0.149, 0.17)
    for (let j = 0; j < n; j++) {
      const b = group(drum)
      b.rotation.z = (j * TAU) / n
      const p = box(
        b,
        j % 4 ? steel : orange,
        r + (k ? 0.116 : -0.222),
        0,
        0,
        k ? 0.466 : 0.183,
        k ? 0.132 : Math.min(0.583, 9.553 / n),
        2.213
      )
      p.rotation.z = k ? 0.196 : 0
    }
    return {
      move(t) {
        drum.rotation.z = t
      },
      labels: [tag('踏板', drum, r, 0, 0.891), tag('转轴', g, 0, 0, 1.623, -1)],
      metric: '相邻踏板夹角 ' + round(360 / n) + '°',
    }
  },
})
