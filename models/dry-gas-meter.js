import {
  PI,
  sin,
  round,
  model,
  range,
  group,
  bench,
  box,
  rodX,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { pipe } from '../lib/flow.js'
import { bellows } from '../lib/pumps.js'

export default model({
  refs: [483],
  cat: '气动',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 直线'],
    purpose: ['计数与测量', '配气与控流'],
    scene: ['仪器仪表', '管道系统'],
    also: ['量具'],
  },
  title: '双膜盒干式气表',
  type: '交替充排 → 往复计量',
  desc: '两只伸缩气室面对面。一个膨胀，另一个就被压缩。中间隔板带动上方配气滑阀，切换进出气路。',
  detail:
    '从正面看两端的固定压板。中间隔板每走一个全行程，都会排出一侧对应的气体。褶皱用等距波纹表示，不模拟膜材变形阻力。',
  english: {
    title: 'Dry gas meter',
    summary:
      'As one chamber expands, the other contracts. The partition between them shifts a slide valve to switch gas paths.',
    detail:
      'From the front, find the fixed end plates. Each full stroke of the partition expels the corresponding volume of gas from one chamber. Evenly spaced folds represent the bellows. The model omits resistance to bending.',
  },
  controls: [range('计量半程', 0.34, 1.06, 0.003, 0.838), range('膜盒半径', 0.754, 1.165, 0.003, 0.913)],

  build(g, [a, r]) {
    const h = -1.892,
      D = 1.982
    bench(g, h, 5.355, 3.716)
    const slider = group(g)
    rodX(slider, orange, 0, 0, 0, r + 0.134, 0.162)
    box(slider, steel, 0, r + 0.513, 0, 0.124, 1.01, 0.196)
    box(slider, orange, 0, r + 1.027, 0, 0.742, 0.226, 0.529)
    const bags = [-1, 1].map(i => {
      const bag = bellows(g, i * D, 0, 0, r, 5, i < 0 ? iron : brass)
      bag.rotation.set(0, (-i * PI) / 2, 0)
      rodX(g, dark, i * (D + 0.119), 0, 0, r + 0.087, 0.212)
      box(g, paint, i * (D + 0.123), (h - 0.483) / 2, 0, 0.208, -h + 0.589, 0.872)
      return bag
    })
    const y = r + 1.036
    for (const i of [-1, 1]) box(g, iron, 0, y, i * 0.391, 3.438, 0.36, 0.184)
    for (const i of [-1, 1]) {
      const x = (D + 0.113) * i
      pipe(
        g,
        [
          [x, r - 0.058, 0],
          [x, y - 0.228, 0],
          [x - 0.129 * i, y, 0],
          [i * 1.553, y, 0],
        ],
        0.168,
        steel
      )
      box(g, dark, 1.671 * i, y, 0, 0.204, 0.473, 1.046)
    }
    return {
      move(t) {
        const x = a * sin(t)
        slider.position.x = x
        bags[0].scale.z = D + x - 0.083
        bags[1].scale.z = D - x - 0.083
      },
      labels: [tag('隔板', slider, 0, r, 0.221, -1), tag('配气滑阀', slider, 0.178, y, 0.248)],
      metric: '隔板全行程 ' + round(2 * a),
    }
  },
})
