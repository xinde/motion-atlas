import {
  TAU,
  sin,
  group,
  bench,
  post,
  pin,
  rodY,
  tag,
  steel,
  orange,
  bright,
  brass,
  iron,
  range,
  model,
} from '../lib/solid.js'
import { ratchet } from '../lib/ratchet.js'
import { cord, routing } from '../lib/bands.js'
import { sheave, load } from '../lib/hoist.js'

export default model({
  refs: [320],
  cat: '钟表',
  facets: {
    motion: ['直线 → 旋转', '旋转 → 直线'],
    purpose: ['动力传递', '计时'],
    scene: ['钟表'],
    also: ['滑轮'],
  },
  title: '环绳续力装置',
  type: '收绳上链 → 保持驱动',
  desc: '闭合绳绕过两只上轮和两只吊重滑轮。收绳时一边升起，另一边下移，走时轮仍受牵引。',
  detail:
    '小配重负责保持绳的张力。可调节提拉幅度，观察两只滑轮的位移关系。以绳长守恒计算第二只动滑轮的位置，棘轮止回部分在后侧，省去轮系负载。',
  english: {
    title: 'Endless cord drive',
    summary:
      'An endless cord runs over two upper wheels and two weighted pulleys. The clock keeps running as one weight rises.',
    detail:
      'The smaller weight keeps tension on the cord. Change the winding stroke and compare the travel of the two moving pulleys. The fixed cord length determines the second pulley’s position. The ratchet sits at the back. The model omits the load of the gear train.',
  },
  controls: [range('提拉幅度', 0.291, 0.769, 0.002, 0.531), range('吊轮半径', 0.304, 0.553, 0.003, 0.442)],

  build(g, [a, r]) {
    const x = 1.292,
      y = 1.931,
      h = -3.586,
      R = 0.782
    bench(g, h, 5.991, 3.946)
    const fixed = [-1, 1].map(i => {
      post(g, x * i, y, h, -1.52, 0.613)
      return sheave(g, x * i, y, 0, R, i < 0 ? iron : orange, 0.442)
    })
    const frame = [-1, 1].map(i => {
      const p = group(g, x * i)
      const w = sheave(p, 0, 0, 0, r, steel, 0.467)
      pin(p, 0, 0, -0.468, 0.526)
      rodY(p, bright, 0, -0.414, 0.438, 0.062, 0.823)
      load(p, 0, -0.806, 0.432, i === 1 ? 1.16 : 0.642, i === 1 ? 0.659 : 0.433)
      return { p, w }
    })
    const wheel = ratchet(g, -x, y, -0.636, 0.926, 16, iron, 0.174)
    const cable = cord(g, brass, 0.034, 318, 10, true)
    function path(L, U) {
      return routing([
        [-x, L, -r - 0.046],
        [-x, y, -R - 0.046],
        [x, U, r + 0.046],
        [x, y, R + 0.046],
      ])
    }
    const initial = path(-0.901, -0.901).L
    return {
      move(t) {
        const left = -0.901 + a * sin(t)
        let lo = -2.385,
          hi = 0.493
        for (let i = 0; i < 18; i++) {
          const mid = (lo + hi) / 2
          if (path(left, mid).L < initial) hi = mid
          else lo = mid
        }
        const p = path(left, lo)
        cable.setPath(u => {
          const [x, y] = p.point(p.L * u)
          return [x, y, 0.087 * sin(TAU * u)]
        })
        frame[0].p.position.y = left
        frame[1].p.position.y = lo
        fixed[0].rotation.z = wheel.rotation.z = -t + (sin(t) * a) / R
        fixed[1].rotation.z = t
        frame.forEach(({ w }, i) => (w.rotation.z = ((i === 0 ? -1 : 1) * R * t) / r))
      },
      labels: [tag('走时轮', fixed[1], 0, 0, 0.661), tag('配重', frame[0].p, 0, -1.019, 0.689, -1)],
    }
  },
})
