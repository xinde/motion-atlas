import {
  model,
  range,
  bench,
  group,
  glass,
  teal,
  rodY,
  dark,
  steel,
  disc,
  box,
  orange,
  iron,
  mix,
  asin,
  sin,
  tag,
} from '../lib/solid.js'
import { washerY, pillar, rubber, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 159,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['直线 → 摆动', '摆动 → 摆动'],
    purpose: ['夹紧', '锁定与释放'],
    scene: ['日用器具', '清洁护理'],
  },
  title: '漱口杯倒扣沥水架',
  type: '直线 → 摆动',
  desc: '杯口压下活动托座，成对小臂在自重作用下向内包住杯缘。',
  detail:
    '倒扣杯口先压下中央托座，左右短臂同时向内摆动。夹头位置随杯径调整，靠近杯壁后停止。抬起杯子时托座上移，侧臂随之退开。',
  english: {
    title: 'Gravity cup gripper',
    summary: 'An inverted tumbler lowers a cradle and closes the side arms.',
    detail:
      'The cradle drives both arms inward until the pads touch the cup. Cup diameter sets the closing angle. Raising the tumbler opens the arms again.',
  },
  keywords: '杯径 支点高度',
  angle: 137,
  controls: [range('杯口直径', 1.46, 2.56, 0.02, 2.02), range('夹臂支点高度', -0.68, -0.2, 0.01, -0.46)],
  build(g, [diameter, height]) {
    bench(g, -2.277, 6.037, 3.784)
    const r = diameter / 2
    const cup = group(g)
    washerY(cup, glass, 0, 1.121, 0, r, r - 0.099, 2.156)
    washerY(cup, teal, 0, 0.087, 0, r + 0.039, r - 0.124, 0.158)
    rodY(cup, glass, 0, 2.232, 0, r, 0.096)
    washerY(g, dark, 0, -1.686, 0, 0.481, 0.267, 1.136)
    const post = rodY(g, steel, 0, -1.131, 0, 0.239, 1.478)
    const arms = [-1, 1].map(s => {
      const x = s * (r + 0.694)
      pillar(g, x, -2.277, height - 0.185, 0, 0.251, 0.563)
      disc(g, steel, x, height, 0, 0.162, 0.684)
      const arm = group(g, x, height, 0)
      box(arm, orange, 0, 0.689, 0, 0.212, 1.026, 0.332)
      disc(arm, rubber, 0, 1.319, 0, 0.137, 0.647)
      box(arm, iron, -s * 0.456, 0, 0, 0.539, 0.166, 0.213)
      return { s, arm }
    })
    const tray = group(g)
    rodY(tray, steel, 0, -0.119, 0, r + 0.057, 0.153)
    return rig(
      (t, u) => {
        const a = mix(-0.308, asin((0.694 - 0.163) / 1.319), u)
        const y = height - 0.721 * sin(a) + 0.413
        tray.position.y = cup.position.y = y
        post.position.y = y - 0.955
        for (const { s, arm } of arms) arm.rotation.z = s * a
      },
      tag('活动托座', tray, 0, -0.098, r, 1, 1),
      tag('夹翼', arms[0].arm, 0, 0.843, 0.174, -1),
      tag('倒扣杯', cup, r * 0.533, 2.27, 0)
    )
  },
})
