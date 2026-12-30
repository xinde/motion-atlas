import {
  model,
  range,
  bench,
  dark,
  glass,
  iron,
  abs,
  TAU,
  group,
  orange,
  rodY,
  brass,
  mod,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, rig } from '../lib/assemblies/exhibit.js'
import { membrane } from '../lib/assemblies/flexible.js'
import { visual, flow, vapor } from '../lib/flow.js'

export default model({
  refs: [],
  project: 119,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['触发 → 启停', '流体 → 机械运动'],
    purpose: ['计数与测量', '分离与分拣'],
    scene: ['包装设备'],
  },
  title: '多头组合秤',
  type: '触发 → 启停',
  desc: '多只称量斗按组合选择依次开门，观察物料汇入同一漏斗。',
  detail:
    '从标有不同份量的料斗中枚举组合，优先选取总量最接近目标、所用斗数较少的一组。橙色料斗被选中后，底门依次开启。柱高表示相对份量，颗粒表示物料路径。',
  english: {
    title: 'Multihead weigher',
    summary: 'Selected hoppers release a combination close to the target weight.',
    detail:
      'All subsets are compared by error, then by hopper count. Orange highlights the chosen set. Column height represents relative portions. Tracers show the path to the collecting funnel.',
  },
  keywords: '斗数 目标份量',
  angle: 126,
  controls: [range('称量斗数量', 6, 9, 1, 8), range('目标份量', 6, 19, 1, 14)],
  build(g, [n, target]) {
    bench(g, -2.814, 7.292, 6.701)
    for (const s of [-1, 1]) pillar(g, 2.893 * s, -2.814, 0.326, 0, 0.217, 0.481)
    washerY(g, dark, 0, 0.29, 0, 2.852, 2.567, 0.216)
    const hopper = membrane(g, glass, 1, 64)
    hopper.form(v => [0.361 + 2.167 * v, -2.338 + 1.637 * v])
    washerY(g, iron, 0, -2.562, 0, 0.402, 0.277, 0.459)
    let best = { cost: Infinity }
    for (let subset = 1; subset < 1 << n; subset++) {
      const picks = []
      let sum = 0
      for (let i = 0; i < n; i++)
        if (subset & (1 << i)) {
          picks.push(i)
          sum += i + 1
        }
      const cost = abs(sum - target) * n + picks.length
      if (cost < best.cost) best = { cost, picks }
    }
    const chosen = []
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n,
        o = group(g)
      o.rotation.y = a
      const slot = best.picks.indexOf(i)
      const shell = group(o, 2.069, 0, 0)
      washerY(shell, slot < 0 ? iron : orange, 0, 1.017, 0, 0.537, 0.451, 1.222)
      const gate = group(shell, 0.45, 0.329, 0)
      rodY(gate, dark, -0.446, 0, 0, 0.456, 0.068)
      const cargo = visual(rodY(shell, brass, 0, 0.481, 0, 0.418, 0.211))
      const send = flow(
        o,
        [
          [2.079, 0.471, 0],
          [2.079, 0.095, 0],
          [1.818, -0.542, 0],
          [0.161, -2.386, 0],
        ],
        { m: vapor, count: 5, r: 0.075 }
      )
      chosen.push({ slot, gate, cargo, send, amount: 0.194 + 0.094 * i })
    }
    return rig(
      t => {
        const phaseIn = mod(t) / TAU
        for (const { slot, gate, cargo, send, amount } of chosen) {
          const v = phaseIn - (slot < 0 ? 2 : (0.371 * slot) / best.picks.length)
          const h = smooth(phase(v, 0.04, 0.132)) - smooth(phase(v, 0.392, 0.513))
          gate.rotation.z = 1.298 * h
          cargo.scale.y =
            (amount * (1 - 0.968 * (smooth(phase(v, 0.104, 0.331)) - smooth(phase(v, 0.496, 0.606))))) / 0.211
          cargo.position.y = 0.411 + 0.106 * cargo.scale.y
          send(31 * v, v > 0.135 && v < 0.389)
        }
      },
      tag('入选料斗', chosen[best.picks[0]].gate, 0, 1.147, 0),
      tag('收集漏斗', hopper, 1.788, -0.682, 0.241, -1, 1)
    )
  },
})
