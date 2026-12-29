import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  floor,
  model,
  pick,
  range,
  tag,
  bench,
  post,
  disc,
  arm,
  pulley,
  orange,
  steel,
  brass,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [360, 390],
  cat: '棘轮',
  facets: {
    motion: ['摆动 → 旋转', '往复 → 步进'],
    purpose: ['单向传动', '动力传递'],
    scene: ['工业传动', '手动工具'],
    also: ['滑轮'],
  },
  title: '摇梁绳轮传动',
  type: '往复输入 → 单向转动',
  desc: '摇梁两端收放绳索，绳轮随之往复摆转。棘爪只在推进方向带动输出轮。',
  detail:
    '图 360 用一组绳和棘轮，在一个方向工作。图 390 加上交叉带和第二组单向件，回程也能继续推动输出轮。切到端面比较两条传动路径。',
  english: {
    title: 'Beam and cord drive',
    summary:
      'The beam alternately takes up and pays out cord, rocking the drum. A pawl drives the wheel on the working stroke.',
    detail:
      'Figure 360 uses one cord and ratchet to drive on one stroke. In figure 390 a crossed belt and a second one-way drive keep the output turning on the return stroke as well. Look along the shaft to compare the two paths.',
    aliases: { 360: 'Ratchet beam drum', 390: 'Twin belt rectifier' },
  },
  controls: [pick('棘轮组', ['单路', '开口带与交叉带']), range('单程齿数', 1, 4, 1, 2, ' 齿')],
  aliases: { 360: '摇梁棘轮绳鼓', 390: '双带棘轮整流' },
  presets: { 390: [1, 2] },
  build(g, [k, a]) {
    const X = 1.858,
      x = -1.927,
      h = -1.972,
      R = 1.162,
      r = 0.793,
      n = 16,
      L = (a * TAU) / n
    bench(g, h, 7.842, 4.018)
    post(g, X, 0, h, -1.647, 1.737)
    post(g, x, 0, h, -1.556, 1.446)
    const rocker = pulley(g, x, 0, -0.753, R, iron, 0.314, 5)
    const lever = connecting(rocker, orange, 1.632, 1.973)
    lever.rotation.z = PI / 2
    disc(lever, brass, 1.632, 0, 0.122, 0.187, 0.334)
    const out = pulley(g, X, 0, -1.147, 1.548, iron, 0.232, 6)
    const set = Array.from({ length: k + 1 }, (_, i) => {
      const z = i ? 0.362 : -0.751
      if (i) pulley(rocker, 0, 0, 1.113, R, iron, 0.338, 5)
      const p = pulley(g, X, 0, z, r, brass, 0.318, 0)
      band(
        g,
        [
          [x, 0, R],
          [X, 0, i ? -r : r],
        ],
        z,
        0.19,
        0.048,
        i ? (j, u) => (j ? 1 : -1) * 0.188 * sin(PI * u) ** 2 : null
      )
      const w = ratchet(g, X, 0, z + 0.456, 0.823, n, steel, 0.192)
      const pawl = ratchetPawl(g, w, 0, orange, 0.033)
      arm(pawl, iron, 0.998, 0.286, 0.16, 0.118, { bush: false })
      return { p, w, pawl }
    })
    return {
      move(t) {
        const f = (1 - cos(t)) / 2,
          u = mod(t),
          v = (floor(t / TAU) * (1 + k) + (u < PI ? f : k ? 2 - f : 1)) * L
        rocker.rotation.z = (f * L * r) / R
        out.rotation.z = v
        set.forEach(({ p, w, pawl }, i) => {
          const a = (i ? -1 : 1) * f * L
          p.rotation.z = a
          w.rotation.z = v
          pawl.set(a, v)
        })
      },
      labels: [tag('摇臂', lever, 1.214, 0, 0.096, -1), tag('棘轮', set[k].w, 0, 0, 0.286)],
      metric: '每周期前进 ' + (k + 1) * a + ' 齿',
    }
  },
})
