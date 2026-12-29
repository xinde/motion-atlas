import { bearing, trio } from '../lib/transmission.js'
import {
  model,
  range,
  pick,
  round,
  bench,
  ring,
  rodX,
  disc,
  tag,
  orange,
  iron,
  dark,
  bright,
  brass,
} from '../lib/solid.js'
import { bevelAngle } from '../lib/bevel.js'

export default model({
  refs: [503, 495],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['运动合成', '动力传递'],
    scene: ['汽车', '工业传动'],
    also: ['齿轮'],
  },
  title: '锥齿差速器',
  type: '两轴转动 → 合成旋转',
  desc: '改变两边半轴的转速差，观察行星锥齿轮何时自转、何时只跟随行星架公转。',
  detail:
    '两侧转速的平均值就是行星架转速。差速模式下左轴转速为 1，两侧同速同向则行星轮不再自转。选择行星架驱动，把右半轴设为 0，就得到图 495 的固定锥轮装配，左侧绳鼓转速是行星架的两倍。',
  english: {
    title: 'Bevel differential',
    summary:
      'Vary the speeds of the two half-shafts. Watch when the planet spins and when it simply orbits with the carrier.',
    detail:
      'Carrier speed is the average of the two shaft speeds. In differential mode the left shaft runs at 1. Matching speeds and directions stop the planet spinning on its pin. Drive the carrier and set the right shaft to 0 for figure 495. The left drum then turns twice as fast as the carrier.',
    aliases: { 495: 'Fixed bevel multiplier', 503: 'Bevel differential' },
    keywords: 'planet gear|automotive differential',
  },
  controls: [
    range('右轴相对转速', -1, 2, 0.05, 0.35, '×'),
    range('锥轮齿数', 14, 26, 2, 18, ' 齿'),
    pick('输入方式', ['左半轴驱动', '行星架驱动']),
  ],
  aliases: { 495: '固定锥轮倍速器', 503: '锥齿差速器' },
  presets: { 495: [0, 18, 1] },
  keywords: '行星轮 差动 汽车差速器',
  build(g, [q, n, mode]) {
    const h = -2.21
    bench(g, h, 5.816, 4.016)
    const { l, r, fork, w, upright } = trio(g, n, 2.056 / n, { carrier: true })
    for (const x of [-2.134, 2.134]) bearing(g, x, 0, h)
    rodX(g, bright, 0, 0, 0, 0.104, 4.903)
    for (const [i, a] of [
      [-1, l],
      [1, r],
    ]) {
      ring(a, iron, 0, 0, (w + 1.827) / 2, 0.221, 0.122, 1.827 - w)
      disc(a, i < 0 ? orange : brass, 0, 0, 2.512, 0.271, 0.12)
      disc(a, dark, 0.163, 0, 2.578, 0.052, 0.03)
    }
    if (mode) {
      ring(l, dark, 0, 0, 1.548, 0.482, 0.23, 0.421)
      for (const z of [1.315, 1.778]) ring(l, brass, 0, 0, z, 0.619, 0.226, 0.058)
    }
    const speed = mode ? 2 - q : 1
    return {
      move(t) {
        fork.rotation.x = (t * (q + speed)) / 2
        l.rotation.z = bevelAngle(0, n, n, -1) - speed * t
        r.rotation.z = bevelAngle(0, n, n) + q * t
        upright.rotation.z = (t * (speed - q)) / 2
      },
      labels: [tag('行星轮', upright, 0, 0, w + 0.24, -1), tag('右半轴', r, 0, 0, 2.61)],
      metric: mode ? '绳鼓相对转速 ' + round(speed, 3) + '×' : '行星架相对转速 ' + round((1 + q) / 2, 3) + '×',
    }
  },
})
