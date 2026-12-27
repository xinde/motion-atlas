import {
  PI,
  TAU,
  sin,
  cos,
  clamp,
  smooth,
  xy,
  place,
  round,
  deg,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  rodY,
  rodX,
  ring,
  turned,
  pin,
  pulley,
  bore,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { cord, routing } from '../lib/bands.js'
import { wheel } from '../lib/runner.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

const steering = model(
  490,
  '船舶',
  '绳索操舵装置',
  '舵轮转动 → 舵柄摆动',
  '转动舵轮，卷筒一边收绳，一边放绳。两根绳经过导轮后拉动同一根舵柄，使舵轴转向。',
  '观察上下两条绳路。模型按舵柄端点的轨迹求出两条切线与包角，以绳长变化的差值反算舵轮转角。实际装置还需补偿少量松弛。',
  [range('转舵角', 15, 36, 1, 31, '°'), range('卷筒半径', 0.347, 0.59, 0.003, 0.461)],
  (g, [v, R]) => {
    const h = -2.595,
      X = -2.077,
      P = [2.432, 0],
      L = 2.241
    bench(g, h, 7.785, 4.468)
    post(g, X, 0, h, -1.493, 1.133)
    post(g, ...P, h, -1.662, 0.944)
    const drum = group(g, X)
    ring(drum, iron, 0, 0, 0, R, bore, 0.871)
    for (const i of [-1, 1]) ring(drum, brass, 0, 0, i * 0.481, R + 0.111, bore, 0.085)
    const helm = wheel(drum, 1.049, 8, 0.853, 0.116, orange, 0.185)
    for (let i = 0; i < 8; i++) {
      const q = group(helm)
      q.rotation.z = (TAU * i) / 8
      rodX(q, dark, 1.163, 0, 0, 0.067, 0.276)
    }
    const lever = arm(g, steel, L, 0.436, 0.19, 0.184, { flat: true })
    pin(lever, L, 0, -0.908, 0.169)
    const lines = [-1, 1].map(i => {
      const x = -1.036,
        y = i * 1.792
      post(g, x, y, h, i > 0 ? -1.236 : -0.826, 0.441)
      const guide = pulley(g, x, y, 0, 0.313, iron, 0.566, 0)
      const cordage = cord(g, brass, 0.041, 127)
      return Q => {
        const circles = [
          [X, 0, -i * (R + 0.053)],
          [x, y, -i * 0.365],
          [...Q, -i * 0.166],
        ]
        const route = routing(circles, false)
        cordage.setPath(u => [...route.point(route.L * u), i * 0.146])
        guide.rotation.z = (-i * route.L) / 0.365
        return route.L
      }
    })
    const home = xy(...P, -L, 0)
    const neutral = lines[0](home) - lines[1](home)
    return {
      move(t) {
        const a = v * deg * sin(t),
          Q = xy(...P, -L, a)
        place(lever, P, PI + a)
        drum.rotation.z = (lines[0](Q) - lines[1](Q) - neutral) / (2 * R)
      },
      labels: [tag('舵轮', drum, -0.826, 0.576, 0.897, -1), tag('舵柄', lever, L * 0.418, 0, 0.151)],
    }
  }
)

const capstan = model(
  491,
  '船舶',
  '止回绞盘',
  '水平推杆 → 绞缆',
  '长杆带动立式绞盘收缆，底部棘爪在棘齿上逐齿越过。反向受力时，陡直的齿面能挡住棘爪。',
  '把相位停在棘爪上升和落下的位置，比较棘齿两侧。推杆越长，同样的手力能产生越大的转矩。绳索用在鼓面上的螺旋路径表示。',
  [range('手杆长度', 1.811, 2.825, 0.003, 2.363), range('底轮齿数', 12, 24, 1, 18, ' 齿')],
  (g, [L, n]) => {
    const h = -1.991
    bench(g, h, 6.323, 4.801)
    const G = group(g)
    G.rotation.x = -PI / 2
    pin(G, 0, 0, h + 0.064, 1.743)
    disc(G, dark, 0, 0, h + 0.166, 1.423, 0.33)
    const wheel = ratchet(G, 0, 0, -1.492, 1.031, n, iron, 0.241)
    const pawl = ratchetPawl(G, wheel, 0.322, orange, 0.04)
    box(pawl, dark, 1.213, 0, -0.149, 0.178, 0.267, 0.083)
    const p = group(G)
    turned(
      p,
      iron,
      0,
      0,
      0,
      [
        [-1.312, 0.811],
        [-1.067, 0.896],
        [-0.886, 0.772],
        [-0.683, 0.609],
        [-0.526, 0.558],
        [0.643, 0.558],
        [0.966, 0.692],
        [1.147, 0.901],
        [1.219, 0.917],
      ],
      bore
    )
    ring(p, orange, 0, 0, 1.402, 0.896, bore, 0.357)
    for (let i = 0; i < 4; i++) {
      const q = group(p)
      q.rotation.z = (i * PI) / 2
      rodX(q, brass, (L + 0.802) / 2, 0, 1.413, 0.09, L - 0.802)
      rodX(q, dark, L - 0.133, 0, 1.413, 0.108, 0.312)
    }
    const cord = Array.from({ length: 194 }, (_, i) => {
      const a = i / 193
      return [0.635 * cos(TAU * 4.5 * a), 0.635 * sin(TAU * 4.5 * a), -0.453 + a * 1.006]
    })
    tube(
      G,
      brass,
      [
        [0.635, -2.216, -0.453],
        [0.635, -0.196, -0.453],
        ...cord,
        [-0.635, -0.167, 0.557],
        [-0.635, -2.229, 0.557],
      ],
      0.067,
      true
    )
    return {
      move(t) {
        wheel.rotation.z = t
        p.rotation.z = t
        pawl.set(0, t)
      },
      labels: [tag('推杆', p, L - 0.177, 0, 1.518), tag('棘爪', pawl, 1.174, 0, 0.116, -1)],
      metric: '每齿 ' + round(360 / n) + '°',
    }
  }
)

function release(t) {
  const s = (1 - cos(t)) / 2
  return [
    smooth(clamp(s / 0.284, 0, 1)),
    smooth(clamp((s - 0.295) / 0.329, 0, 1)),
    smooth(clamp((s - 0.648) / 0.258, 0, 1)),
  ]
}
const hook = model(
  492,
  '船舶',
  '脱钩舌与锁杆',
  '拉动锁杆 → 释放吊环',
  '锁杆的套口扣住横舌，吊环挂在舌上。扳动锁杆退开套口后，横舌能绕左侧的销轴转起，让吊环滑脱。',
  '观察套口、横舌和吊环的先后动作。这里把吊环的离开路径和复位过程分开显示，省略船两端的同步拉索。演示仅用来说明几何约束。',
  [range('横舌转角', 37, 64, 1, 56, '°'), range('锁杆长', 1.328, 1.964, 0.003, 1.658)],
  (g, [v, L]) => {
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
  { detachedAt: t => release(t)[2] > 0.79, angle: 32 }
)
export default [steering, capstan, hook]
