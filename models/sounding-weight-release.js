import {
  PI,
  cos,
  acos,
  smooth,
  model,
  range,
  group,
  box,
  ring,
  tag,
  rodY,
  orange,
  iron,
  dark,
  brass,
  steel,
} from '../lib/solid.js'
import { gantry, lineCord } from '../lib/hoist.js'
import { phase } from '../lib/motion.js'

export default model({
  refs: [247],
  cat: '间歇',
  facets: {
    motion: ['触发 → 启停', '直线 → 摆动'],
    purpose: ['锁定与释放', '计数与测量'],
    scene: ['船舶', '测绘制图'],
  },
  title: '测深铅锤脱扣',
  type: '底部触发 → 释放重物',
  desc: '探杆接触底面时先向上缩，锁舌随之退回。提起吊杆，沉锤便留在底部。',
  detail:
    '观察重物下方的横向挡舌和竖直探针。探针碰底以后，锁扣释放，吊杆独自回升。进度条后段倒序复位，便于重复观察。',
  english: {
    title: 'Sounding weight release',
    summary:
      'Contact with the bottom pushes the probe up and retracts the latch. The rod rises again, leaving the weight behind.',
    detail:
      'Watch the horizontal catch and vertical probe beneath the weight. When the probe touches bottom, the catch releases and the rod rises on its own. The final part of the cycle plays the sequence backward to reset the mechanism.',
  },
  controls: [range('下放行程', 1.594, 2.536, 0.003, 2.086), range('锤体半径', 0.744, 1.181, 0.001, 0.96)],
  angle: 82,
  detachedAt: t => {
    // The released mass falls freely until it touches the base.
    const f = acos(cos(t)) / PI
    return f > 0.659 && f < 0.717
  },
  build(g, [L, R]) {
    const h = -2.917,
      y = h + 0.86
    gantry(g, 4.218, 3.864, h, 3.351)
    const p = group(g),
      mass = group(g)
    const sleeve = ring(mass, dark, 0, 0, 0, R, 0.366, 1.174, 0.031)
    sleeve.rotation.x = PI / 2
    for (const i of [-1, 1])
      ring(mass, iron, 0, i * 0.451, 0, R + 0.057, 0.371, 0.157, 0.012).rotation.x = PI / 2
    const tip = group(p)
    rodY(tip, brass, 0, -0.727, 0, 0.071, 1.346)
    rodY(tip, orange, 0, -1.383, 0, 0.247, 0.118)
    ring(p, steel, 0, 0.797, 0, 0.211, 0.084, 2.637).rotation.x = PI / 2
    const stop = group(p)
    box(stop, orange, 0, -0.671, 0.152, 0.483, 0.133, 0.129)
    const rope = lineCord(g, 0.043)
    box(g, dark, 0, 3.851, -0.544, 0.33, 0.254, 1.394)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          down = smooth(phase(f, 0, 0.412)),
          press = smooth(phase(f, 0.412, 0.556)),
          unlock = smooth(phase(f, 0.578, 0.676)),
          up = smooth(phase(f, 0.688, 1))
        const Y = y + L * (1 - down) + 0.588 - 0.26 * press
        mass.position.y = Y - 0.595 * phase(f, 0.671, 0.716) ** 2
        p.position.y = Y + up * L
        tip.position.y = 0.26 * press
        stop.position.x = 0.272 - 0.25 * unlock
        rope.join([0, 3.714, 0], [0, p.position.y + 2.107, 0])
      },
      labels: [tag('测深锤', mass, R * 0.938, 0.203, 0), tag('探针', tip, 0, -1.413, 0.249, -1, 1)],
    }
  },
})
