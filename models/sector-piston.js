import {
  PI,
  sin,
  cos,
  place,
  deg,
  model,
  range,
  arm,
  post,
  bench,
  box,
  rodX,
  tag,
  brass,
  steel,
  iron,
  black,
} from '../lib/solid.js'
import { fanCase, flap } from '../lib/assemblies/valve-chambers.js'

export default model({
  refs: [422],
  cat: '活塞',
  facets: { motion: ['流体 → 机械运动', '摆动 → 摆动'], purpose: ['动力转换', '往复驱动'], scene: ['发动机'] },
  title: '扇形摆动活塞',
  type: '交替进气 → 轴往复转动',
  desc: '扇形腔内的隔板就是活塞。两侧轮流进气和排气，活塞和底部的轴一起摆动。',
  detail:
    '普通活塞沿直线来回走，这里的活塞顶端沿圆弧移动，输出轴直接得到摆动。上方小滑阀随配气节奏切换，转过端点时交换方向。',
  english: {
    title: 'Sector piston',
    summary:
      'The divider in a sector-shaped chamber acts as a piston. Alternating pressure swings it and the shaft together.',
    detail:
      'The piston tip travels along an arc, giving the output shaft a rocking motion directly. A small slide valve above the chamber swaps admission and exhaust between the two sides at each end of the swing.',
  },
  controls: [range('单边摆角', 13, 37, 1, 27, '°'), range('摆叶长度', 2.5, 3.82, 0.01, 3.07)],

  build(g, [v, R]) {
    const h = -1.764,
      y = -1.154,
      a = v * deg,
      top = y + R + 0.299
    bench(g, h, 2.21 * R)
    post(g, 0, y, h, -0.969, 0.664)
    fanCase(g, 0, y, R, PI / 2 - a - 0.254, PI / 2 + a + 0.254)
    box(g, iron, 0, top - 0.134, 0, 1.844, 0.18, 0.606)
    for (const i of [-1, 1]) box(g, black, i * 0.488, top - 0.038, 0, 0.231, 0.019, 0.391)
    const valve = box(g, steel, 0, top + 0.049, 0, 0.989, 0.142, 0.444)
    const stem = rodX(g, brass, 1.162, top + 0.052, 0, 0.062, 1.428)
    const p = flap(g, 0, y, R)
    place(arm(p, steel, 0.663, 0.499, 0.175, 0.14, { bush: false }), [0, 0], -0.823)
    return {
      move(t) {
        p.rotation.z = PI / 2 + a * sin(t)
        valve.position.x = 0.397 * Math.tanh(4 * cos(t))
        stem.position.x = 1.165 + valve.position.x
      },
      labels: [tag('滑阀', valve, 0.32, 0, 0.213), tag('摆叶', p, R * 0.636, 0, 0.261, -1)],
      metric: '输出摆幅 ' + v * 2 + '°',
    }
  },
})
