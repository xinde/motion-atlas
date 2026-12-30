import {
  model,
  pick,
  range,
  box,
  iron,
  steel,
  water,
  group,
  orange,
  rodY,
  teal,
  dark,
  brass,
  mod,
  TAU,
  smooth,
  phase,
  max,
  sin,
  PI,
  min,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { visual, flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 124,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 直线'],
    purpose: ['配气与控流', '计数与测量'],
    scene: ['供水与灌溉', '日用器具'],
  },
  title: '水箱双档排水阀',
  type: '流体 → 机械运动',
  desc: '两种操作改变浮筒的泄水时机，主阀在不同水位落座。',
  detail:
    '按键抬起排水阀后，浮筒使它暂时保持开启。改变档位和泄水孔面积，会改变阀芯回落时的剩余水位。循环后段回填水位以便重复比较。',
  english: {
    title: 'Dual-flush valve',
    summary: 'Two flush settings change how long a float holds the outlet open.',
    detail:
      'A button lifts the valve and the float delays closure. Bleed area and mode determine the remaining water level when the outlet reseats. The final part refills the tank for comparison.',
  },
  keywords: '浮筒高度 泄水孔面积',
  angle: 75,
  controls: [
    pick('排水档位', ['半排', '全排'], 0),
    range('浮筒高度', 0.36, 0.72, 0.01, 0.54),
    range('泄水孔面积', 0.16, 0.56, 0.01, 0.32),
  ],
  build(g, [mode, floatHeight, port]) {
    panel(g, 6.177, 5.747)
    for (const s of [-1, 1]) {
      box(g, iron, s * 2.433, 0, 0.219, 0.229, 4.477, 0.413)
      box(g, steel, s * 1.467, -1.838, 0.217, 1.875, 0.34, 0.403)
    }
    const tank = visual(box(g, water, 0, 0, 0.238, 4.621, 1, 0.438))
    const stem = group(g)
    box(stem, orange, 0, -1.479, 0.276, 1.721, 0.284, 0.463, 0.087)
    rodY(stem, steel, 0, 0.18, 0.269, 0.091, 3.112)
    for (const s of [-1, 1]) box(stem, teal, s * 0.574, -0.661, 0.222, 0.532, floatHeight, 0.404)
    box(stem, dark, 0, -0.625, 0.207, 1.287, 0.164, 0.327)
    const pad = box(g, brass, mode ? 0.585 : -0.585, 2.331, 0.229, 0.906, 0.217, 0.419)
    box(g, iron, mode ? -0.585 : 0.585, 2.331, 0.229, 0.906, 0.217, 0.419)
    const outlet = flow(
      g,
      [
        [0, -1.176, 0.241],
        [0, -2.654, 0.204],
      ],
      { r: 0.126, count: 4 }
    )
    return rig(
      t => {
        const u = mod(t) / TAU
        const end = 0.284 + 0.246 * mode + 0.127 * floatHeight - 0.136 * port
        const lift = smooth(phase(u, 0, 0.085)) - smooth(phase(u, end, end + 0.078))
        stem.position.y = 0.819 * lift
        pad.position.y = 2.331 - 0.323 * max(0, sin(PI * phase(u, 0, 0.148)))
        const drain = smooth(phase(min(u, end + 0.051), 0.063, 0.676))
        const h = (tank.scale.y = 3.531 - 3.327 * drain * (1 - smooth(phase(u, 0.742, 1))))
        tank.position.y = -1.654 + h / 2
        outlet(t * 5, lift > 0.086)
      },
      tag('双档按钮', pad, 0, 0, 0.237),
      tag('延时浮筒', stem, 0.565, -0.695, 0.431),
      tag('排水密封圈', stem, -0.387, -1.491, 0.541, -1, 1)
    )
  },
})
