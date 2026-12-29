import {
  PI,
  sin,
  atan2,
  hypot,
  model,
  range,
  pick,
  round,
  bench,
  pin,
  bore,
  pulley,
  ring,
  box,
  group,
  rodY,
  strut,
  tag,
  steel,
  dark,
  iron,
  brass,
  orange,
  rope,
} from '../lib/solid.js'
import { sheave, load, lineCord, bowCord } from '../lib/hoist.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [129, 352],
  cat: '滑轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['升降', '增力'], scene: ['起重搬运'] },
  title: '差动绞盘',
  type: '同轴卷绕 → 缓慢提升',
  desc: '同轴的两只卷筒一收一放。只有收放长度之差会用来提起下方动滑轮。',
  detail:
    '大筒每圈多收的绳长等于两个圆周长之差，重物两侧各分担一半。半径差越小，提升越慢。仔细看，动滑轮虽然升得慢，却转得很快。这里示意单层收放绳。',
  english: {
    title: 'Differential windlass',
    summary: 'One drum winds rope in as the other pays it out. The difference lifts the moving pulley below.',
    detail:
      'The drums share a shaft. Each turn takes up a net length equal to the difference between the drum circumferences. The two supporting strands share the change equally. As the radii approach one another, the moving pulley rises slowly while spinning rapidly. The rope winds in a single layer.',
    aliases: { 129: 'Differential windlass', 352: 'Framed windlass' },
    keywords: 'Chinese windlass|differential drum|mechanical advantage',
  },
  controls: [
    range('大筒半径', 0.649, 0.934, 0.005, 0.799),
    range('半径差', 0.054, 0.304, 0.005, 0.189),
    pick('悬挂形式', ['单吊轮', '三角支架']),
  ],
  keywords: '中国绞盘 差动卷筒 省力',
  aliases: { 129: '差动绞盘', 352: '支架式差动绞盘' },
  presets: { 352: [0.804, 0.214, 1] },
  build(g, [R, d, k]) {
    const r = R - d,
      y = 1.892,
      h = -3.611,
      q = 0.806,
      L = hypot(2 * q, d) / 2,
      z = (R + r) / 2 + 0.041
    bench(g, h, 6.454, 3.786)
    const axis = lateral(g)
    for (const x of [-2.521, 2.521]) bearing(g, x, y, h)
    pin(axis, 0, y, -2.869, 2.985)
    const spool = group(axis, 0, y)
    const lines = [lineCord(g), lineCord(g)]
    for (const i of [-1, 1]) {
      const radius = i === -1 ? R : r
      pulley(spool, 0, 0, i * q, radius, i < 0 ? orange : iron, 1.434, 0)
      for (const s of [-1, 1]) ring(spool, dark, 0, 0, i * q + s * 0.693, radius + 0.093, bore, 0.107)
      for (let k = 0; k < 5; k++)
        ring(spool, rope, 0, 0, i * q + i * (k + 1) * 0.093, radius + 0.074, radius + 0.001, 0.071, 0.022)
    }
    const p = group(g, 0, 0, z)
    p.rotation.y = atan2(d, 2 * q)
    const wheel = sheave(p, 0, 0, 0, L, steel, 0.318)
    pin(p, 0, 0, -0.334, 0.364)
    bowCord(p, 0, 0, 0, L, false)
    rodY(p, iron, 0, -0.61, 0.305, 0.046, 1.254)
    load(p, 0, -1.149, 0.303, 1.027, 0.587)
    if (k)
      for (const i of [-1, 1]) {
        strut(p, steel, [0, 0.077, 0.322], [i * 0.754, -1.118, 0.322], 0.052)
        box(p, brass, 0, -1.111, 0.334, 1.73, 0.116, 0.136)
      }
    return {
      move(t) {
        const u = PI * sin(t)
        spool.rotation.z = u
        p.position.y = -0.967 - (u * d) / 2
        wheel.rotation.z = (u * (R + r)) / (2 * L)
        for (let j = 0; j < 2; j++) {
          const x = j ? q : -q,
            w = (j ? r : R) + 0.041
          lines[j].join([x, p.position.y, w], [x, y, w])
        }
      },
      labels: [tag('大卷筒', spool, 0, R, -q, -1), tag('动滑轮', p, 0, 0, 0.427)],
      metric: '每圈提升 ' + round(d * PI, 3),
    }
  },
})
