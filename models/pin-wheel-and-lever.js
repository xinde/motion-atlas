import {
  PI,
  TAU,
  xy,
  place,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pulley,
  disc,
  rodY,
  rodX,
  box,
  pin,
  tag,
  steel,
  brass,
  iron,
  orange,
  dark,
  bright,
} from '../lib/solid.js'
import { rockerAngle } from '../lib/cam.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [153, 154],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['往复驱动'],
    scene: ['自动化', '金属加工'],
    also: ['间歇'],
  },
  title: '销轮拨杆机构',
  type: '间断接触 → 往复输出',
  desc: '轮缘上的销钉依次经过摇杆。接触时推起一端，离开后从动杆在下一根销或重物的作用下返回。',
  detail:
    '图 153 用拨钉和肘杆交替推动及复位，图 154 靠重物回拉。这里用销列的外包络计算杠杆角度，输出端用连杆和配重示意两种回程。',
  english: {
    title: 'Pin wheel and lever',
    summary:
      'Each rim pin lifts one end of the rocker. After it passes, the next pin or a weight returns the lever.',
    detail:
      'Fig. 153 uses pins and a bell crank for alternating drive and return. Fig. 154 uses a weight for the return. The model finds the lever angle from the outer envelope of the pins. A link and a counterweight show the two return arrangements.',
    aliases: { 153: 'Pin wheel pushrod', 154: 'Gravity return pin wheel' },
  },
  controls: [
    range('轮缘销数', 3, 7, 1, 4, ' 根'),
    pick('回位件', ['推杆', '配重']),
    range('销圆半径', 0.731, 1.219, 0.001, 1.052),
  ],
  aliases: { 153: '销轮推杆回程', 154: '销轮重力回程' },
  presets: { 154: [3, 1, 1.052] },
  build(g, [n, k, r]) {
    const x = -1.229,
      y = -0.671,
      h = -2.366,
      d = 2.162
    bench(g, h, 7.366, 3.593)
    post(g, x, y, h, -1.052, -0.139)
    const disk = pulley(g, x, y, -0.488, r + 0.209, iron, 0.378)
    const pts = []
    for (let j = 0; j < n; j++) {
      const [X, Y] = xy(0, 0, r, (j * TAU) / n)
      disc(disk, brass, X, Y, 0.429, 0.109, 0.566)
      for (let a = 0; a < 32; a++) pts.push(xy(X, Y, 0.109, (TAU * a) / 32))
    }
    const U = r + 0.096,
      P = [x + d, y + U]
    post(g, ...P, h, -0.821, 0.83)
    const lever = group(g, ...P, 0)
    const arm1 = connecting(lever, orange, d + 1.183, 0)
    arm1.rotation.z = PI
    const arm2 = connecting(lever, steel, 1.465, 0.266)
    arm2.rotation.z = k ? 0 : PI / 2
    pin(arm2, 1.465, 0, -0.125, 0.525)
    const out = group(g)
    if (k) {
      rodY(out, bright, 0, -0.824, 0.948, 0.068, 1.627)
      box(out, dark, 0, -1.708, 0.948, 0.683, 0.516, 0.527)
    } else {
      rodX(out, bright, -0.813, 0, 0.961, 0.084, 4.447)
      box(out, brass, 0, 0, 0.954, 0.166, 0.198, 0.156)
    }
    return {
      move(t) {
        disk.rotation.z = t
        const a = rockerAngle(pts, t, d, U, 0.171)
        lever.rotation.z = a
        place(out, xy(...P, 1.465, a + arm2.rotation.z))
      },
      labels: [tag('拨钉', disk, r, 0, 0.735, -1), tag(k ? '配重' : '推杆', out, 0, k ? -1.717 : 0, 1.157)],
    }
  },
})
