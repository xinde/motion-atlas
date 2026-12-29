import {
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  bench,
  group,
  model,
  range,
  pick,
  ring,
  box,
  disc,
  rodY,
  rodX,
  ball,
  tag,
  steel,
  orange,
  bright,
  iron,
  brass,
  dark,
  paint,
  turned,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { screw } from '../lib/helix.js'

export default model({
  refs: [262, 263, 265],
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['机床', '工业传动'] },
  title: '锥面随动变速',
  type: '锥轮转动 → 滚轮变速',
  desc: '锥面各处的半径不同。移动滚轮或使锥面随丝杠前进，都能改变接触位置。',
  detail:
    '图 262 和 263 分别是同一偏心锥轮的端视和侧视。图 265 改为移动滚轮，用弯曲的母线分配速度。模型以锥面和小滚子的几何位置演示，转速取有效接触半径的近似值。',
  english: {
    title: 'Cone and follower',
    summary:
      'A cone offers a range of contact radii. Shift the roller or use the screw to move the cone beneath it.',
    detail:
      'Figures 262 and 263 show end and side views of the same eccentric cone. In figure 265 the roller travels along a curved profile. The model estimates roller speed from the effective radius at the contact point.',
    aliases: { 262: 'Eccentric cone · end', 263: 'Eccentric cone · side', 265: 'Traveling friction roller' },
  },
  controls: [
    pick('移动件', ['偏心锥轮', '摩擦滚子']),
    range('偏心量', 0.071, 0.278, 0.003, 0.173),
    range('半径斜率', 0.14, 0.26, 0.01, 0.21),
  ],
  disabled: { 1: ([mode]) => (mode === 1 ? '仅移动锥轮时有效' : '') },
  views: { 262: '右侧', 263: '正面' },
  aliases: { 262: '偏心锥轮端视', 263: '偏心锥轮侧视', 265: '移动式摩擦滚轮' },
  presets: { 265: [1, 0.173, 0.21] },
  build(g, [k, e, s]) {
    const h = -2.163,
      R = 1.094,
      r = 0.372
    bench(g, h, 9.613, 3.717)
    for (const x of [-4.563, 3.427]) bearing(g, x, 0, h)
    const axis = lateral(g)
    const shaft = group(axis)
    const cone = group(shaft, 0, k ? 0 : e, 0)
    const rad = x => R - s * x + (k ? 0.035 * x * x : 0)
    turned(
      cone,
      iron,
      0,
      0,
      0,
      Array.from({ length: 81 }, (_, j) => [(j - 40) * 0.05, rad((j - 40) * 0.05)]),
      0.117
    )
    for (const i of [-1, 1]) {
      disc(shaft, steel, 0, 0, 2.061 * i, 0.429, 0.108)
      disc(shaft, brass, 0.283, 0, 2.124 * i, 0.062, 0.037)
    }
    disc(shaft, bright, 0, 0, -0.614, 0.106, 9.873)
    if (!k) screw(shaft, brass, 0, 0, -2.763, 0.146, 0.212, 0.329, 1.431)
    const follower = group(axis)
    const wheel = ball(follower, orange, 0, 0, 0, r)
    disc(follower, dark, 0, 0, -0.477, 0.109, 0.204)
    disc(wheel, steel, 0.144, 0, 0.326, 0.053, 0.052)
    box(g, paint, 2.832, 0.321, -1.167, 0.314, 4.974, 0.338)
    rodX(g, bright, 0.613, 2.721, -0.946, 0.091, 5.514)
    const block = group(g)
    ring(block, dark, 0, 2.721, -0.946, 0.221, 0.11, 0.451).rotation.y = PI / 2
    box(block, dark, 0, 2.715, -0.361, 0.388, 0.335, 0.811)
    const stem = rodY(block, brass, 0, 2.231, -0.587, 0.079, 1)
    box(follower, iron, 0.565, 0, 0, 0.234, 0.193, 0.922)
    return {
      move(t) {
        const u = sin(t),
          x = k ? 1.652 * u : 0.591 * u
        shaft.rotation.z = k ? t * 3.44 : (TAU * x) / 0.329
        shaft.position.z = k ? 0 : -x
        const slope = s - (k ? 0.07 * x : 0),
          v = k ? 0 : shaft.rotation.z
        const h = rad(x) + (r + 0.012) * sqrt(1 + slope * slope)
        const H = (k ? 0 : e * cos(v)) + sqrt(h * h - (k ? 0 : e * sin(v)) ** 2)
        follower.position.set(0, H, k ? x : 0)
        block.position.x = k ? x : 0
        wheel.rotation.z = (-shaft.rotation.z * R) / r
        stem.scale.z = 2.538 - H - 0.104
        stem.position.y = (2.538 + H + 0.104) / 2
      },
      labels: [tag('摩擦滚子', follower, 0, 0.441, 0), tag('锥轮', cone, 0, -R, -1.113, -1, 1)],
    }
  },
})
