import {
  PI,
  sin,
  cos,
  clamp,
  smooth,
  xy,
  place,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  rodY,
  rodX,
  ring,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'

function release(t) {
  const s = (1 - cos(t)) / 2
  return [
    smooth(clamp(s / 0.284, 0, 1)),
    smooth(clamp((s - 0.295) / 0.329, 0, 1)),
    smooth(clamp((s - 0.648) / 0.258, 0, 1)),
  ]
}

export default model({
  refs: [492],
  cat: '船舶',
  facets: { motion: ['直线 → 摆动', '触发 → 启停'], purpose: ['锁定与释放'], scene: ['船舶', '起重搬运'] },
  title: '脱钩舌与锁杆',
  type: '拉动锁杆 → 释放吊环',
  desc: '锁杆的套口扣住横舌，吊环挂在舌上。扳动锁杆退开套口后，横舌能绕左侧的销轴转起，让吊环滑脱。',
  detail:
    '观察套口、横舌和吊环的先后动作。这里把吊环的离开路径和复位过程分开显示，省略船两端的同步拉索。演示仅用来说明几何约束。',
  english: {
    title: 'Releasing hook',
    summary:
      'A locking eye secures the tongue supporting the lifting ring. Retract the eye to let the tongue release the ring.',
    detail:
      'Follow the eye, tongue and ring in sequence. The tongue pivots about the pin on the left. The model shows the ring leaving and resetting separately, omitting the cable that synchronizes both ends of the boat. It illustrates only the geometry.',
  },
  controls: [range('横舌转角', 37, 64, 1, 56, '°'), range('锁杆长', 1.328, 1.964, 0.003, 1.658)],
  detachedAt: t => release(t)[2] > 0.79,
  angle: 32,
  build(g, [v, L]) {
    const h = -2.496,
      P = [-1.236, 0.791],
      Q = [0.958, 0.791 - L],
      len = 2.348
    bench(g, h, 5.714, 3.934)
    post(g, ...P, h, -1.071, 0.516)
    post(g, ...Q, h, -1.492, 0.583)
    const tongue = group(g, ...P)
    ring(tongue, iron, 0, 0, 0, 0.241, bore, 0.477)
    rodX(tongue, orange, (len + 0.176) / 2, 0, 0, 0.109, len - 0.176)
    const keeper = group(g, ...Q)
    ring(keeper, iron, 0, 0, 0, 0.189, bore, 0.443)
    box(keeper, iron, 0, L / 2 - 0.049, 0, 0.173, L - 0.391, 0.169)
    ring(keeper, brass, 0, L, 0, 0.262, 0.197, 0.161).rotation.y = PI / 2
    box(keeper, dark, 0, -0.511, 0, 0.194, 0.735, 0.174)
    disc(keeper, orange, 0, -0.861, 0, 0.139, 0.459)
    const loop = group(g)
    ring(loop, steel, 0, 0, 0, 0.372, 0.269, 0.094).rotation.y = PI / 2
    rodY(loop, dark, 0, 0.782, 0, 0.065, 0.897)
    return {
      move(t) {
        const [a, b, c] = release(t)
        keeper.rotation.z = -a * 0.847
        tongue.rotation.z = b * v * deg
        const X = xy(...P, 0.848 + 1.851 * c, b * v * deg)
        place(loop, [X[0] - 0.148 * sin(b * v * deg), X[1] + 0.148 * cos(b * v * deg)], b * v * deg)
      },
      labels: [tag('吊环', loop, 0, 0.32, 0.099, -1), tag('锁杆', keeper, 0, -0.638, 0.129)],
      metric: '先退出锁杆，再翻转横舌',
    }
  },
})
