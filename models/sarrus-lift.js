import {
  model,
  range,
  bench,
  box,
  paint,
  group,
  teal,
  bright,
  PI,
  arm,
  orange,
  dark,
  pin,
  mix,
  deg,
  sin,
  xy,
  place,
  tag,
} from '../lib/solid.js'
import { frame } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 6,
  cat: '并联机构',
  facets: {
    motion: ['摆动 → 摆动', '摆动 → 直线'],
    purpose: ['升降', '导向与支承'],
    scene: ['机器人', '起重搬运'],
    also: ['连杆'],
  },
  title: '萨鲁斯直线升降架',
  type: '摆动 → 摆动',
  desc: '两组折臂朝不同方向打开，托台只能竖直升降。',
  detail:
    '每条支链有三根平行的铰轴，把平台运动限制在一个平面内。两组铰轴互相垂直，两个约束平面只剩一条公共直线。各节的长度保持不变。',
  tryIt: [
    '转到俯视图，拖动相位。两侧肘关节都在向外跑，台面中心却没有横移。',
    'Scrub in Top view. Both elbows swing out, but the center of the upper plate stays over the base.',
  ],
  reading: [
    {
      label: 'UC Berkeley · Straight-line linkages',
      url: 'https://people.eecs.berkeley.edu/~ronf/DESKTOP/prototyping/linkages.html',
    },
  ],
  english: {
    title: 'Sarrus linkage',
    summary: 'Perpendicular sets of folding links lift a platform without a sliding guide.',
    detail:
      'Each chain has three parallel hinges and constrains the platform to a plane. The two hinge directions are perpendicular, leaving only the vertical line shared by the planes.',
    keywords: 'Sarrus linkage|straight line lift',
  },
  keywords: '萨吕斯 六转动副 空间直线 无导轨',
  angle: 101,
  viewDirection: [-5, 5, 11],
  controls: [range('折臂长度', 1.33, 1.93, 0.02, 1.67), range('展开角上限', 47, 76, 1, 71, '°')],
  build(g, [length, limit]) {
    bench(g, -2.238, 6.733, 5.982, 0.464, -0.634)
    box(g, paint, 0, -2.085, 0, 3.173, 0.285, 3.173)
    const low = -1.666
    const stage = group(g)
    box(stage, teal, 0, 0.368, 0, 3.146, 0.219, 3.146)
    frame(stage, bright, 0, 0.493, 0, 2.935, 2.935, 0.074, 0.028).rotation.x = PI / 2
    const supports = []
    for (const theta of [0, PI / 2]) {
      const foot = group(g, 0, low, 0),
        cap = group(stage)
      foot.rotation.y = cap.rotation.y = theta
      const links = [-0.121, 0.121].map((z, j) =>
        arm(foot, j ? bright : orange, length, z, 0.221, 0.171, { flat: true })
      )
      for (const [holder, s] of [
        [foot, -1],
        [cap, 1],
      ]) {
        box(holder, dark, 1.131, 0.153 * s, -0.37, 0.298, 0.353, 0.178)
        box(holder, dark, 1.131, 0.153 * s, 0.37, 0.298, 0.353, 0.178)
        pin(holder, 1.131, 0, -0.287, 0.287, 0.104, 0)
      }
      const elbow = pin(foot, 0, 0, -0.243, 0.243, 0.104)
      supports.push({ links, elbow })
    }
    return measured(
      (t, u) => {
        const a = mix(16, limit, u) * deg
        stage.position.y = low + 2 * length * sin(a)
        for (const { links, elbow } of supports) {
          const p = xy(1.131, 0, length, a)
          place(links[0], [1.131, 0], a)
          place(links[1], p, PI - a)
          place(elbow, p)
        }
      },
      '铰轴层距',
      () => stage.position.y - low,
      '',
      tag('升降托台', stage, -0.775, 0.416, 1.194, -1),
      tag('外展铰', supports[0].elbow, 0, 0, 0.301),
      tag('正交支链', supports[1].links[1], length * 0.41, 0, 0.111, -1, 1)
    )
  },
})
